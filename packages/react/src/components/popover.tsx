'use client';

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
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type PopoverSide = 'bottom' | 'top';
export type PopoverAlign = 'start' | 'center' | 'end';

interface PopoverContextValue {
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly triggerId: string;
  readonly contentId: string;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly contentRef: RefObject<HTMLDivElement | null>;
  readonly vfx: boolean;
  readonly sfx: boolean;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(componentName: string): PopoverContextValue {
  const ctx = useContext(PopoverContext);
  if (!ctx) {
    throw new Error(`${componentName} must be rendered inside <Popover>.`);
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
        // Fallback CSS visibility remains active in environments without Popover API.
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

export interface PopoverProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly vfx?: boolean;
  readonly sfx?: boolean;
  readonly children: ReactNode;
}

export function Popover(props: PopoverProps) {
  const {
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    vfx = false,
    sfx = false,
    children,
  } = props;

  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const triggerId = useId();
  const contentId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const monarch = useMonarchOptional();

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (sfx && monarch) {
        monarch.playSfx(next ? 'open' : 'close');
      }
    },
    [isControlled, onOpenChange, sfx, monarch],
  );

  return (
    <PopoverContext.Provider
      value={{ open, setOpen, triggerId, contentId, triggerRef, contentRef, vfx, sfx }}
    >
      <span data-slot="popover" data-state={open ? 'open' : 'closed'}>
        {children}
      </span>
    </PopoverContext.Provider>
  );
}

export type PopoverTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  function PopoverTrigger(props, ref) {
    const { open, setOpen, triggerId, contentId, triggerRef } = usePopoverContext('PopoverTrigger');
    const { id, onClick, className, type = 'button', children, ...rest } = props;

    const setRefs = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        assignRef(ref, node);
      },
      [ref, triggerRef],
    );

    const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
      onClick?.(event);
      if (!event.defaultPrevented) {
        setOpen(!open);
      }
    };

    return (
      <button
        {...rest}
        ref={setRefs}
        id={id ?? triggerId}
        type={type}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={contentId}
        data-slot="popover-trigger"
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        onClick={handleClick}
      >
        {children}
      </button>
    );
  },
);

export interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> {
  readonly side?: PopoverSide;
  readonly align?: PopoverAlign;
  readonly sideOffset?: number;
}

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(props, ref) {
    const { open, setOpen, triggerId, contentId, triggerRef, contentRef, vfx } =
      usePopoverContext('PopoverContent');
    const monarch = useMonarchOptional();
    const {
      side = 'bottom',
      align = 'start',
      sideOffset = 6,
      className,
      children,
      style,
      ...rest
    } = props;

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        assignRef(ref, node);
      },
      [ref, contentRef],
    );

    const positionContent = useCallback(() => {
      const trigger = triggerRef.current;
      const content = contentRef.current;
      if (!trigger || !content || typeof window === 'undefined') return;

      const tr = trigger.getBoundingClientRect();
      const cr = content.getBoundingClientRect();
      const width = Math.max(cr.width || 220, 160);
      const height = cr.height || 120;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 8;

      const spaceBelow = vh - tr.bottom - margin;
      const spaceAbove = tr.top - margin;
      const resolvedSide: PopoverSide =
        side === 'bottom'
          ? spaceBelow < height && spaceAbove > spaceBelow
            ? 'top'
            : 'bottom'
          : spaceAbove < height && spaceBelow > spaceAbove
            ? 'bottom'
            : 'top';

      let left = tr.left;
      if (align === 'center') left = tr.left + tr.width / 2 - width / 2;
      else if (align === 'end') left = tr.right - width;
      left = Math.max(margin, Math.min(left, vw - width - margin));

      content.style.left = `${String(Math.round(left))}px`;
      if (resolvedSide === 'top') {
        content.style.top = 'auto';
        content.style.bottom = `${String(Math.round(vh - tr.top + sideOffset))}px`;
      } else {
        content.style.bottom = 'auto';
        content.style.top = `${String(Math.round(tr.bottom + sideOffset))}px`;
      }
      content.setAttribute('data-side', resolvedSide);
    }, [align, contentRef, side, sideOffset, triggerRef]);

    useEffect(() => {
      const content = contentRef.current;
      if (!content) return undefined;

      toggleNativePopover(content, open);
      if (!open) return undefined;

      positionContent();
      if (vfx && monarch) {
        monarch.playVfx('brackets', { target: content, duration: 320 });
      }

      const onPointerDown = (event: PointerEvent): void => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (content.contains(target) || triggerRef.current?.contains(target)) return;
        setOpen(false);
      };

      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }
      };

      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('keydown', onKeyDown);
      window.addEventListener('resize', positionContent);
      window.addEventListener('scroll', positionContent, true);

      return () => {
        document.removeEventListener('pointerdown', onPointerDown, true);
        document.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', positionContent);
        window.removeEventListener('scroll', positionContent, true);
      };
    }, [open, contentRef, triggerRef, positionContent, setOpen, vfx, monarch]);

    const ariaLabelledBy =
      rest['aria-label'] !== undefined
        ? rest['aria-labelledby']
        : (rest['aria-labelledby'] ?? triggerId);

    return (
      <div
        {...rest}
        ref={setRefs}
        id={contentId}
        role="dialog"
        aria-labelledby={ariaLabelledBy}
        hidden={!open}
        popover="manual"
        data-slot="popover-content"
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        style={style}
      >
        {children}
      </div>
    );
  },
);

export type PopoverCloseProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(
  function PopoverClose(props, ref) {
    const { setOpen, triggerRef } = usePopoverContext('PopoverClose');
    const { onClick, type = 'button', className, children, ...rest } = props;

    return (
      <button
        {...rest}
        ref={ref}
        type={type}
        data-slot="popover-close"
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            setOpen(false);
            triggerRef.current?.focus();
          }
        }}
      >
        {children}
      </button>
    );
  },
);
