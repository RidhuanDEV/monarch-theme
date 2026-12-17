'use client';

import { Search, X } from 'lucide-react';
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
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  readonly content: ReactNode;
  readonly side?: TooltipSide;
  readonly disabled?: boolean;
  readonly children: ReactNode;
  readonly className?: string;
}

export function Tooltip({
  content,
  side = 'top',
  disabled = false,
  children,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  if (disabled) return <>{children}</>;

  return (
    <span
      data-slot="tooltip-wrapper"
      className={cn(className)}
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        setOpen(false);
      }}
      onFocusCapture={() => {
        setOpen(true);
      }}
      onBlurCapture={() => {
        setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <span aria-describedby={open ? tooltipId : undefined} data-slot="tooltip-trigger">
        {children}
      </span>
      <span
        id={tooltipId}
        role="tooltip"
        data-slot="tooltip-content"
        data-side={side}
        data-state={open ? 'open' : 'closed'}
      >
        {content}
      </span>
    </span>
  );
}

/* ---- Drawer / Sheet (Native <dialog> Top-Layer) ---- */
export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';

interface DrawerContextValue {
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly titleId: string;
  readonly descriptionId: string;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawerContext(name: string): DrawerContextValue {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <Drawer>.`);
  return ctx;
}

export interface DrawerProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly sfx?: boolean;
  readonly children: ReactNode;
}

export function Drawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  sfx = false,
  children,
}: DrawerProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolled;
  const titleId = useId();
  const descriptionId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const monarch = useMonarchOptional();

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
      if (sfx && monarch) monarch.playSfx(next ? 'open' : 'close');
    },
    [isControlled, monarch, onOpenChange, sfx],
  );

  return (
    <DrawerContext.Provider value={{ open, setOpen, titleId, descriptionId, triggerRef }}>
      {children}
    </DrawerContext.Provider>
  );
}

export const DrawerTrigger = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function DrawerTrigger({ type = 'button', onClick, className, children, ...props }, ref) {
    const { open, setOpen, triggerRef } = useDrawerContext('DrawerTrigger');
    return (
      <button
        {...props}
        ref={(node) => {
          triggerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        type={type}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-slot="drawer-trigger"
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(true);
        }}
      >
        {children}
      </button>
    );
  },
);

export interface DrawerContentProps extends DialogHTMLAttributes<HTMLDialogElement> {
  readonly side?: DrawerSide;
  readonly closeOnBackdrop?: boolean;
  readonly showCloseButton?: boolean;
  readonly closeLabel?: string;
}

export const DrawerContent = forwardRef<HTMLDialogElement, DrawerContentProps>(
  function DrawerContent(
    {
      side = 'right',
      closeOnBackdrop = true,
      showCloseButton = true,
      closeLabel = 'Close drawer',
      className,
      children,
      onClick,
      onCancel,
      ...props
    },
    ref,
  ) {
    const { open, setOpen, titleId, descriptionId, triggerRef } = useDrawerContext('DrawerContent');
    const dialogRef = useRef<HTMLDialogElement | null>(null);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return undefined;

      if (open) {
        if (!dialog.open) {
          if (typeof dialog.showModal === 'function') {
            try {
              dialog.showModal();
            } catch {
              dialog.setAttribute('open', '');
            }
          } else {
            dialog.setAttribute('open', '');
          }
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = prevOverflow;
        };
      }

      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      if (triggerRef.current?.isConnected) triggerRef.current.focus();
      return undefined;
    }, [open, triggerRef]);

    const handleClick = (event: MouseEvent<HTMLDialogElement>): void => {
      onClick?.(event);
      if (!event.defaultPrevented && closeOnBackdrop && event.target === dialogRef.current) {
        setOpen(false);
      }
    };

    return (
      <dialog
        {...props}
        ref={(node) => {
          dialogRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-slot="drawer-content"
        data-side={side}
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        onCancel={(event) => {
          onCancel?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        onClick={handleClick}
      >
        <div data-slot="drawer-inner">
          {showCloseButton ? (
            <button
              type="button"
              aria-label={closeLabel}
              data-slot="dialog-close-icon"
              onClick={() => {
                setOpen(false);
              }}
            >
              <X aria-hidden="true" size={16} />
            </button>
          ) : null}
          {children}
        </div>
      </dialog>
    );
  },
);

export function DrawerHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-header" className={cn(className)} {...props} />;
}

export function DrawerTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  const { titleId } = useDrawerContext('DrawerTitle');
  return <h2 id={titleId} data-slot="dialog-title" className={cn(className)} {...props} />;
}

export function DrawerDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const { descriptionId } = useDrawerContext('DrawerDescription');
  return (
    <p id={descriptionId} data-slot="dialog-description" className={cn(className)} {...props} />
  );
}

export function DrawerFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-footer" className={cn(className)} {...props} />;
}

export const DrawerClose = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function DrawerClose({ type = 'button', onClick, className, ...props }, ref) {
    const { setOpen } = useDrawerContext('DrawerClose');
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        data-slot="drawer-close"
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(false);
        }}
      />
    );
  },
);

/* ---- Command Palette Primitive ---- */
interface CommandContextValue {
  readonly query: string;
  readonly setQuery: (next: string) => void;
  readonly activeIndex: number;
  readonly setActiveIndex: (index: number) => void;
  readonly registerVisibleItem: (id: string, onSelect: () => void) => () => void;
  readonly getVisibleItems: () => readonly { readonly id: string; readonly onSelect: () => void }[];
  readonly listId: string;
}

const CommandContext = createContext<CommandContextValue | null>(null);

function useCommandContext(name: string): CommandContextValue {
  const ctx = useContext(CommandContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <Command>.`);
  return ctx;
}

export interface CommandProps extends HTMLAttributes<HTMLDivElement> {
  readonly value?: string;
  readonly onValueChange?: (value: string) => void;
}

export const Command = forwardRef<HTMLDivElement, CommandProps>(function Command(
  { value: controlledQuery, onValueChange, className, children, ...props },
  ref,
) {
  const [uncontrolledQuery, setUncontrolledQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const itemsRef = useRef<{ readonly id: string; readonly onSelect: () => void }[]>([]);
  const listId = useId();
  const isControlled = controlledQuery !== undefined;
  const query = isControlled ? controlledQuery : uncontrolledQuery;

  const setQuery = useCallback(
    (next: string) => {
      if (!isControlled) setUncontrolledQuery(next);
      onValueChange?.(next);
      setActiveIndex(0);
    },
    [isControlled, onValueChange],
  );

  const registerVisibleItem = useCallback((id: string, onSelect: () => void): (() => void) => {
    const existingIdx = itemsRef.current.findIndex((item) => item.id === id);
    if (existingIdx >= 0) {
      itemsRef.current[existingIdx] = { id, onSelect };
    } else {
      itemsRef.current.push({ id, onSelect });
    }
    return () => {
      itemsRef.current = itemsRef.current.filter((item) => item.id !== id);
    };
  }, []);

  const getVisibleItems = useCallback(() => itemsRef.current, []);

  return (
    <CommandContext.Provider
      value={{
        query,
        setQuery,
        activeIndex,
        setActiveIndex,
        registerVisibleItem,
        getVisibleItems,
        listId,
      }}
    >
      <div ref={ref} data-slot="command" className={cn(className)} {...props}>
        {children}
      </div>
    </CommandContext.Provider>
  );
});

export type CommandInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>;

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(function CommandInput(
  { placeholder = 'Type a command or search...', className, onKeyDown, ...props },
  ref,
) {
  const { query, setQuery, activeIndex, setActiveIndex, getVisibleItems, listId } =
    useCommandContext('CommandInput');

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const visible = getVisibleItems();
    if (visible.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((activeIndex + 1) % visible.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((activeIndex - 1 + visible.length) % visible.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      visible[activeIndex]?.onSelect();
    }
  };

  return (
    <div data-slot="command-input-wrap">
      <Search aria-hidden="true" size={16} data-slot="command-search-icon" />
      <input
        {...props}
        ref={ref}
        type="search"
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder={placeholder}
        value={query}
        data-slot="command-input"
        className={cn(className)}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
});

export const CommandList = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CommandList({ className, ...props }, ref) {
    const { listId } = useCommandContext('CommandList');
    return (
      <div
        ref={ref}
        id={listId}
        role="listbox"
        data-slot="command-list"
        className={cn(className)}
        {...props}
      />
    );
  },
);

export function CommandEmpty({
  className,
  children = 'No matching commands.',
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="command-empty" className={cn(className)} {...props}>
      {children}
    </div>
  );
}

export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly heading?: string;
}

export function CommandGroup({ heading, className, children, ...props }: CommandGroupProps) {
  return (
    <div
      role="group"
      aria-label={heading}
      data-slot="command-group"
      className={cn(className)}
      {...props}
    >
      {heading ? <div data-slot="command-group-heading">{heading}</div> : null}
      {children}
    </div>
  );
}

export interface CommandItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onSelect'
> {
  readonly value: string;
  readonly keywords?: readonly string[];
  readonly shortcut?: string;
  readonly icon?: ReactNode;
  readonly onSelect?: (value: string) => void;
}

export const CommandItem = forwardRef<HTMLButtonElement, CommandItemProps>(function CommandItem(
  {
    value,
    keywords = [],
    shortcut,
    icon,
    disabled = false,
    onSelect,
    className,
    children,
    ...props
  },
  ref,
) {
  const { query, activeIndex, setActiveIndex, registerVisibleItem, getVisibleItems } =
    useCommandContext('CommandItem');
  const itemId = useId();
  const normalizedQuery = query.trim().toLowerCase();
  const haystack = `${value} ${keywords.join(' ')}`.toLowerCase();
  const matches = normalizedQuery.length === 0 || haystack.includes(normalizedQuery);

  const handleSelect = useCallback(() => {
    if (!disabled) onSelect?.(value);
  }, [disabled, onSelect, value]);

  useEffect(() => {
    if (!matches || disabled) return undefined;
    return registerVisibleItem(itemId, handleSelect);
  }, [disabled, handleSelect, itemId, matches, registerVisibleItem]);

  if (!matches) return null;

  const visibleIdx = getVisibleItems().findIndex((entry) => entry.id === itemId);
  const isActive = visibleIdx >= 0 && visibleIdx === activeIndex;

  return (
    <button
      {...props}
      ref={ref}
      type="button"
      role="option"
      disabled={disabled}
      aria-selected={isActive}
      data-slot="command-item"
      data-active={isActive ? 'true' : undefined}
      className={cn(className)}
      onPointerEnter={() => {
        if (visibleIdx >= 0) setActiveIndex(visibleIdx);
      }}
      onClick={handleSelect}
    >
      <span data-slot="command-item-main">
        {icon ? <span aria-hidden="true">{icon}</span> : null}
        <span>{children}</span>
      </span>
      {shortcut ? <kbd data-slot="kbd">{shortcut}</kbd> : null}
    </button>
  );
});

export function CommandSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="separator" data-slot="command-separator" className={cn(className)} {...props} />
  );
}
