'use client';

import { X } from 'lucide-react';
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
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

interface DialogContextValue {
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly titleId: string;
  readonly descriptionId: string;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly vfx: boolean;
  readonly sfx: boolean;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(componentName: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error(`${componentName} must be rendered inside <Dialog>.`);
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

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly vfx?: boolean;
  readonly sfx?: boolean;
  readonly children: ReactNode;
}

export function Dialog(props: DialogProps) {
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

  const titleId = useId();
  const descriptionId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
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
    <DialogContext.Provider value={{ open, setOpen, titleId, descriptionId, triggerRef, vfx, sfx }}>
      {children}
    </DialogContext.Provider>
  );
}

export type DialogTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger(props, ref) {
    const { open, setOpen, triggerRef } = useDialogContext('DialogTrigger');
    const { onClick, type = 'button', className, children, ...rest } = props;

    const setRefs = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        assignRef(ref, node);
      },
      [ref, triggerRef],
    );

    return (
      <button
        {...rest}
        ref={setRefs}
        type={type}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-slot="dialog-trigger"
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            setOpen(true);
          }
        }}
      >
        {children}
      </button>
    );
  },
);

export interface DialogContentProps extends DialogHTMLAttributes<HTMLDialogElement> {
  readonly size?: DialogSize;
  readonly role?: 'dialog' | 'alertdialog';
  readonly closeOnBackdrop?: boolean;
  readonly closeOnEscape?: boolean;
  readonly showCloseButton?: boolean;
  readonly closeLabel?: string;
}

export const DialogContent = forwardRef<HTMLDialogElement, DialogContentProps>(
  function DialogContent(props, ref) {
    const { open, setOpen, titleId, descriptionId, triggerRef, vfx } =
      useDialogContext('DialogContent');
    const monarch = useMonarchOptional();
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    const {
      size = 'md',
      role = 'dialog',
      closeOnBackdrop = role !== 'alertdialog',
      closeOnEscape = true,
      showCloseButton = role !== 'alertdialog',
      closeLabel = 'Close dialog',
      className,
      children,
      onCancel,
      onClick,
      onKeyDown,
      ...rest
    } = props;

    const setRefs = useCallback(
      (node: HTMLDialogElement | null) => {
        dialogRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return undefined;

      if (open) {
        if (document.activeElement instanceof HTMLElement) {
          previousFocusRef.current = document.activeElement;
        }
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

        const focusables = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        const firstFocusable = focusables[0];
        if (firstFocusable) firstFocusable.focus();
        else dialog.focus();

        if (vfx && monarch) {
          monarch.playVfx('brackets', { target: dialog, duration: 420 });
        }

        return () => {
          document.body.style.overflow = prevOverflow;
        };
      }

      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }

      const restoreTarget = previousFocusRef.current ?? triggerRef.current;
      previousFocusRef.current = null;
      if (restoreTarget && restoreTarget.isConnected) {
        restoreTarget.focus();
      }
      return undefined;
    }, [open, triggerRef, vfx, monarch]);

    const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>): void => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        if (closeOnEscape) {
          setOpen(false);
        }
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (closeOnBackdrop && event.target === dialogRef.current) {
        setOpen(false);
      }
    };

    return (
      <dialog
        {...rest}
        ref={setRefs}
        role={role}
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-slot="dialog-content"
        data-size={size}
        data-state={open ? 'open' : 'closed'}
        className={cn(className)}
        onCancel={(event) => {
          onCancel?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            if (closeOnEscape) {
              setOpen(false);
            }
          }
        }}
        onClick={handleBackdropClick}
        onKeyDown={handleKeyDown}
      >
        <div data-slot="dialog-inner">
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

export function DialogHeader(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div {...rest} data-slot="dialog-header" className={cn(className)} />;
}

export function DialogTitle(props: HTMLAttributes<HTMLHeadingElement>) {
  const { titleId } = useDialogContext('DialogTitle');
  const { className, ...rest } = props;
  return <h2 {...rest} id={titleId} data-slot="dialog-title" className={cn(className)} />;
}

export function DialogDescription(props: HTMLAttributes<HTMLParagraphElement>) {
  const { descriptionId } = useDialogContext('DialogDescription');
  const { className, ...rest } = props;
  return (
    <p {...rest} id={descriptionId} data-slot="dialog-description" className={cn(className)} />
  );
}

export function DialogFooter(props: HTMLAttributes<HTMLDivElement>) {
  const { className, ...rest } = props;
  return <div {...rest} data-slot="dialog-footer" className={cn(className)} />;
}

export type DialogCloseProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose(props, ref) {
    const { setOpen } = useDialogContext('DialogClose');
    const { onClick, type = 'button', className, children, ...rest } = props;

    return (
      <button
        {...rest}
        ref={ref}
        type={type}
        data-slot="dialog-close"
        className={cn(className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            setOpen(false);
          }
        }}
      >
        {children}
      </button>
    );
  },
);
