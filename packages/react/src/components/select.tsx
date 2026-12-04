'use client';

import { Check, ChevronDown } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

interface RegisteredOption {
  readonly value: string;
  readonly label: string;
  readonly disabled: boolean;
}

interface SelectContextValue {
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly value: string;
  readonly selectValue: (next: string) => void;
  readonly highlightedIndex: number;
  readonly setHighlightedIndex: (index: number) => void;
  readonly disabled: boolean;
  readonly invalid: boolean;
  readonly listboxId: string;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly contentRef: RefObject<HTMLDivElement | null>;
  readonly registerOption: (opt: RegisteredOption) => () => void;
  readonly getOptions: () => readonly RegisteredOption[];
  readonly selectedLabel: string | undefined;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext(componentName: string): SelectContextValue {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error(`${componentName} must be rendered inside <Select>.`);
  }
  return ctx;
}

function assignRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    ref.current = value;
  }
}

function toggleNativePopover(el: HTMLElement, open: boolean): void {
  if (open) {
    if (typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) el.showPopover();
      } catch {
        // Fallback display toggling remains active.
      }
    }
  } else if (typeof el.hidePopover === 'function') {
    try {
      if (el.matches(':popover-open')) el.hidePopover();
    } catch {
      // Ignore if already hidden.
    }
  }
}

export interface SelectProps {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly name?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly invalid?: boolean;
  readonly vfx?: boolean;
  readonly sfx?: boolean;
  readonly children: ReactNode;
}

export function Select(props: SelectProps) {
  const {
    value: controlledValue,
    defaultValue = '',
    onValueChange,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    name,
    required = false,
    disabled = false,
    invalid = false,
    vfx = false,
    sfx = false,
    children,
  } = props;

  const [uncontrolledValue, setUncontrolledValue] = useState<string>(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);
  const [labelsMap, setLabelsMap] = useState<ReadonlyMap<string, string>>(() => new Map());

  const isValueControlled = controlledValue !== undefined;
  const isOpenControlled = controlledOpen !== undefined;
  const value = isValueControlled ? controlledValue : uncontrolledValue;
  const open = isOpenControlled ? controlledOpen : uncontrolledOpen;

  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const optionsRef = useRef<RegisteredOption[]>([]);
  const monarch = useMonarchOptional();

  const registerOption = useCallback((opt: RegisteredOption): (() => void) => {
    const existingIdx = optionsRef.current.findIndex((item) => item.value === opt.value);
    if (existingIdx >= 0) {
      optionsRef.current[existingIdx] = opt;
    } else {
      optionsRef.current.push(opt);
    }
    setLabelsMap((prev) => {
      if (prev.get(opt.value) === opt.label) return prev;
      const next = new Map(prev);
      next.set(opt.value, opt.label);
      return next;
    });
    return () => {
      optionsRef.current = optionsRef.current.filter((item) => item.value !== opt.value);
    };
  }, []);

  const getOptions = useCallback((): readonly RegisteredOption[] => optionsRef.current, []);

  const setOpen = useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      if (!isOpenControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (next) {
        const idx = optionsRef.current.findIndex((o) => o.value === value && !o.disabled);
        const firstEnabled = optionsRef.current.findIndex((o) => !o.disabled);
        setHighlightedIndex(idx >= 0 ? idx : Math.max(0, firstEnabled));
      }
      if (sfx && monarch) {
        monarch.playSfx(next ? 'open' : 'close');
      }
    },
    [disabled, isOpenControlled, onOpenChange, value, sfx, monarch],
  );

  const selectValue = useCallback(
    (next: string) => {
      if (!isValueControlled) setUncontrolledValue(next);
      onValueChange?.(next);
      setOpen(false);
      if (vfx && monarch && triggerRef.current) {
        monarch.playVfx('brackets', { target: triggerRef.current, duration: 300 });
      }
      if (sfx && monarch) {
        monarch.playSfx('confirm');
      }
      triggerRef.current?.focus();
    },
    [isValueControlled, onValueChange, setOpen, vfx, sfx, monarch],
  );

  const selectedLabel = value.length > 0 ? labelsMap.get(value) : undefined;

  return (
    <SelectContext.Provider
      value={{
        open,
        setOpen,
        value,
        selectValue,
        highlightedIndex,
        setHighlightedIndex,
        disabled,
        invalid,
        listboxId,
        triggerRef,
        contentRef,
        registerOption,
        getOptions,
        selectedLabel,
      }}
    >
      <span data-slot="select" data-state={open ? 'open' : 'closed'}>
        {name ? (
          <input type="hidden" name={name} value={value} required={required} disabled={disabled} />
        ) : null}
        {children}
      </span>
    </SelectContext.Provider>
  );
}

export type SelectTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger(props, ref) {
    const {
      open,
      setOpen,
      disabled,
      invalid,
      listboxId,
      triggerRef,
      highlightedIndex,
      setHighlightedIndex,
      getOptions,
      selectValue,
    } = useSelectContext('SelectTrigger');

    const { className, children, onKeyDown, onClick, ...rest } = props;

    const setRefs = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        assignRef(ref, node);
      },
      [ref, triggerRef],
    );

    const moveHighlight = (step: number): void => {
      const opts = getOptions();
      if (opts.length === 0) return;
      let cursor = highlightedIndex;
      for (let attempts = 0; attempts < opts.length; attempts++) {
        cursor = (cursor + step + opts.length) % opts.length;
        const candidate = opts[cursor];
        if (candidate && !candidate.disabled) {
          setHighlightedIndex(cursor);
          return;
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      const opts = getOptions();
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!open) setOpen(true);
        else moveHighlight(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!open) setOpen(true);
        else moveHighlight(-1);
      } else if (event.key === 'Home' && open) {
        event.preventDefault();
        const first = opts.findIndex((o) => !o.disabled);
        if (first >= 0) setHighlightedIndex(first);
      } else if (event.key === 'End' && open) {
        event.preventDefault();
        for (let i = opts.length - 1; i >= 0; i--) {
          if (!opts[i]?.disabled) {
            setHighlightedIndex(i);
            break;
          }
        }
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      } else if ((event.key === 'Enter' || event.key === ' ') && open) {
        event.preventDefault();
        const target = opts[highlightedIndex];
        if (target && !target.disabled) {
          selectValue(target.value);
        }
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const ch = event.key.toLowerCase();
        const match = opts.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(ch));
        if (match >= 0) {
          setHighlightedIndex(match);
          if (!open) {
            const matchedOpt = opts[match];
            if (matchedOpt) selectValue(matchedOpt.value);
          }
        }
      }
    };

    return (
      <button
        {...rest}
        ref={setRefs}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={invalid || undefined}
        data-slot="select-trigger"
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !disabled) {
            setOpen(!open);
          }
        }}
        onKeyDown={handleKeyDown}
      >
        {children}
        <ChevronDown aria-hidden="true" size={16} data-slot="select-icon" />
      </button>
    );
  },
);

export interface SelectValueProps extends HTMLAttributes<HTMLSpanElement> {
  readonly placeholder?: string;
}

export function SelectValue(props: SelectValueProps) {
  const { selectedLabel } = useSelectContext('SelectValue');
  const { placeholder = 'Select an option', className, ...rest } = props;
  const isPlaceholder = selectedLabel === undefined;

  return (
    <span
      {...rest}
      data-slot="select-value"
      data-placeholder={isPlaceholder ? 'true' : undefined}
      className={cn(className)}
    >
      {selectedLabel ?? placeholder}
    </span>
  );
}

export type SelectContentProps = HTMLAttributes<HTMLDivElement>;

export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(
  function SelectContent(props, ref) {
    const { open, setOpen, listboxId, triggerRef, contentRef } = useSelectContext('SelectContent');
    const { className, children, style, ...rest } = props;

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        assignRef(ref, node);
      },
      [ref, contentRef],
    );

    const place = useCallback(() => {
      const trigger = triggerRef.current;
      const content = contentRef.current;
      if (!trigger || !content || typeof window === 'undefined') return;

      const tr = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.max(tr.width, 160);
      const below = vh - tr.bottom - 12;
      const above = tr.top - 12;
      const openUp = below < 160 && above > below;

      content.style.width = `${String(Math.round(Math.min(width, vw - 16)))}px`;
      content.style.left = `${String(Math.round(Math.max(8, Math.min(tr.left, vw - width - 8))))}px`;
      content.style.maxHeight = `${String(Math.round(Math.min(256, Math.max(110, openUp ? above : below))))}px`;
      if (openUp) {
        content.style.top = 'auto';
        content.style.bottom = `${String(Math.round(vh - tr.top + 6))}px`;
      } else {
        content.style.bottom = 'auto';
        content.style.top = `${String(Math.round(tr.bottom + 6))}px`;
      }
    }, [contentRef, triggerRef]);

    useEffect(() => {
      const content = contentRef.current;
      if (!content) return undefined;

      toggleNativePopover(content, open);
      if (!open) return undefined;

      place();
      const onPointerDown = (event: PointerEvent): void => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (content.contains(target) || triggerRef.current?.contains(target)) return;
        setOpen(false);
      };

      document.addEventListener('pointerdown', onPointerDown, true);
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);

      return () => {
        document.removeEventListener('pointerdown', onPointerDown, true);
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', place, true);
      };
    }, [open, contentRef, triggerRef, place, setOpen]);

    return (
      <div
        {...rest}
        ref={setRefs}
        id={listboxId}
        role="listbox"
        hidden={!open}
        popover="manual"
        data-slot="select-content"
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        style={style}
      >
        {children}
      </div>
    );
  },
);

export interface SelectItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  readonly value: string;
  readonly textValue?: string;
}

export const SelectItem = forwardRef<HTMLButtonElement, SelectItemProps>(
  function SelectItem(props, ref) {
    const {
      value: selectedValue,
      selectValue,
      registerOption,
      getOptions,
      highlightedIndex,
      setHighlightedIndex,
    } = useSelectContext('SelectItem');

    const { value, textValue, disabled = false, className, children, onClick, ...rest } = props;
    const labelText = textValue ?? (typeof children === 'string' ? children : value);

    useEffect(
      () => registerOption({ value, label: labelText, disabled }),
      [registerOption, value, labelText, disabled],
    );

    const index = getOptions().findIndex((o) => o.value === value);
    const isSelected = selectedValue === value;
    const isHighlighted = index >= 0 && index === highlightedIndex;

    return (
      <button
        {...rest}
        ref={ref}
        type="button"
        role="option"
        disabled={disabled}
        aria-selected={isSelected}
        aria-disabled={disabled || undefined}
        data-slot="select-item"
        data-state={isSelected ? 'checked' : 'unchecked'}
        data-highlighted={isHighlighted ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className={cn(className)}
        onPointerEnter={() => {
          if (!disabled && index >= 0) setHighlightedIndex(index);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !disabled) {
            selectValue(value);
          }
        }}
      >
        <span>{children}</span>
        {isSelected ? (
          <Check aria-hidden="true" size={14} data-slot="select-item-indicator" />
        ) : null}
      </button>
    );
  },
);

export function SelectGroup(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div {...rest} role="group" data-slot="select-group" className={cn(className)} />;
}

export function SelectLabel(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div {...rest} data-slot="select-label" className={cn(className)} />;
}

export function SelectSeparator(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div {...rest} role="separator" data-slot="select-separator" className={cn(className)} />;
}
