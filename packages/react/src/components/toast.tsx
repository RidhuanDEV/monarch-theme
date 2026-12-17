'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type ToastVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive';
export type ToastPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface ToastInput {
  readonly title: string;
  readonly description?: string;
  readonly variant?: ToastVariant;
  /** Duration in ms before auto-dismiss; set `0` for persistent toast. Default: `4500`. */
  readonly duration?: number;
  readonly action?: {
    readonly label: string;
    readonly onClick: () => void;
  };
}

export interface ToastRecord extends ToastInput {
  readonly id: string;
  readonly variant: ToastVariant;
  readonly duration: number;
}

export interface ToastContextValue {
  readonly toasts: readonly ToastRecord[];
  readonly toast: (input: ToastInput) => string;
  readonly dismiss: (id: string) => void;
  readonly dismissAll: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  readonly maxToasts?: number;
  readonly position?: ToastPosition;
  readonly children: ReactNode;
}

export function ToastProvider({
  maxToasts = 5,
  position = 'bottom-right',
  children,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<readonly ToastRecord[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const seqRef = useRef(0);
  const monarch = useMonarchOptional();

  const clearTimer = useCallback((id: string) => {
    const handle = timersRef.current.get(id);
    if (handle !== undefined) {
      window.clearTimeout(handle);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const dismissAll = useCallback(() => {
    for (const handle of timersRef.current.values()) {
      window.clearTimeout(handle);
    }
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const toast = useCallback(
    (input: ToastInput): string => {
      seqRef.current += 1;
      const id = `mc-toast-${String(seqRef.current)}`;
      const variant: ToastVariant = input.variant ?? 'default';
      const duration = input.duration ?? 4500;
      const record: ToastRecord = {
        ...input,
        id,
        variant,
        duration,
      };

      setToasts((prev) => {
        const next = [...prev, record];
        return next.length > maxToasts ? next.slice(next.length - maxToasts) : next;
      });

      if (monarch?.sfxEnabled) {
        monarch.playSfx(
          variant === 'destructive' ? 'error' : variant === 'success' ? 'success' : 'notification',
        );
      }

      if (duration > 0 && typeof window !== 'undefined') {
        const handle = window.setTimeout(() => {
          dismiss(id);
        }, duration);
        timersRef.current.set(id, handle);
      }

      return id;
    },
    [dismiss, maxToasts, monarch],
  );

  useEffect(
    () => () => {
      for (const handle of timersRef.current.values()) {
        window.clearTimeout(handle);
      }
      timersRef.current.clear();
    },
    [],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, toast, dismiss, dismissAll }),
    [toasts, toast, dismiss, dismissAll],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster position={position} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>.');
  }
  return ctx;
}

function ToastIcon({ variant }: { readonly variant: ToastVariant }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 aria-hidden="true" size={16} />;
    case 'warning':
      return <AlertTriangle aria-hidden="true" size={16} />;
    case 'destructive':
      return <AlertCircle aria-hidden="true" size={16} />;
    case 'info':
    case 'default':
      return <Info aria-hidden="true" size={16} />;
  }
}

export interface ToasterProps {
  readonly position?: ToastPosition;
  readonly className?: string;
}

export function Toaster({ position = 'bottom-right', className }: ToasterProps) {
  const ctx = useContext(ToastContext);
  if (!ctx || ctx.toasts.length === 0) return null;

  return (
    <div
      data-slot="toaster"
      data-position={position}
      aria-label="Notifications"
      className={cn(className)}
    >
      {ctx.toasts.map((item) => {
        const isAssertive = item.variant === 'destructive' || item.variant === 'warning';
        return (
          <div
            key={item.id}
            role={isAssertive ? 'alert' : 'status'}
            aria-live={isAssertive ? 'assertive' : 'polite'}
            data-slot="toast"
            data-variant={item.variant}
          >
            <span data-slot="toast-icon">
              <ToastIcon variant={item.variant} />
            </span>
            <div data-slot="toast-body">
              <div data-slot="toast-title">{item.title}</div>
              {item.description ? (
                <div data-slot="toast-description">{item.description}</div>
              ) : null}
              {item.action ? (
                <button
                  type="button"
                  data-slot="toast-action"
                  onClick={() => {
                    item.action?.onClick();
                    ctx.dismiss(item.id);
                  }}
                >
                  {item.action.label}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              data-slot="toast-close"
              onClick={() => {
                ctx.dismiss(item.id);
              }}
            >
              <X aria-hidden="true" size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
