'use client';

import { Check, Copy } from 'lucide-react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ForwardedRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type ButtonVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'success'
  | 'warning'
  | 'info'
  | 'subtle'
  | 'outline'
  | 'ghost'
  | 'link'
  | 'monarch';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon';
export type ButtonVfxMode = boolean | 'brackets' | 'ring' | 'sparks' | 'scan';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly loading?: boolean;
  readonly loadingText?: string;
  readonly fullWidth?: boolean;
  readonly leftIcon?: ReactNode;
  readonly rightIcon?: ReactNode;
  /** Optional interaction VFX (defaults to `'brackets'` on `monarch` variant, `false` otherwise). */
  readonly vfx?: ButtonVfxMode;
  /** Optional opt-in SFX cue when global audio is enabled in `MonarchProvider`. */
  readonly sfx?: boolean;
}

function assignRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    ref.current = value;
  }
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = 'default',
    size = 'md',
    loading = false,
    loadingText,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled = false,
    vfx,
    sfx = false,
    type = 'button',
    className,
    onClick,
    children,
    ...rest
  } = props;

  const monarch = useMonarchOptional();
  const localRef = useRef<HTMLButtonElement | null>(null);
  const isDisabled = disabled || loading;

  const setRefs = useCallback(
    (node: HTMLButtonElement | null) => {
      localRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }

    const target = localRef.current;
    const effectiveVfx = vfx ?? (variant === 'monarch' ? 'brackets' : false);
    if (effectiveVfx && target && monarch) {
      const effectName = effectiveVfx === true ? 'brackets' : effectiveVfx;
      monarch.playVfx(effectName, { target });
      if (variant === 'monarch' && effectName === 'brackets') {
        monarch.playVfx('scan', { target, duration: 280 });
      }
    }

    if (sfx && monarch) {
      monarch.playSfx(variant === 'destructive' ? 'error' : 'click');
    }

    onClick?.(event);
  };

  return (
    <button
      {...rest}
      ref={setRefs}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth ? 'true' : undefined}
      data-state={loading ? 'loading' : isDisabled ? 'disabled' : 'idle'}
      className={cn(className)}
      onClick={handleClick}
    >
      {loading ? (
        <span aria-hidden="true" data-slot="button-spinner" />
      ) : leftIcon ? (
        <span aria-hidden="true" data-slot="button-icon">
          {leftIcon}
        </span>
      ) : null}
      {loading && loadingText ? loadingText : children}
      {!loading && rightIcon ? (
        <span aria-hidden="true" data-slot="button-icon">
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'aria-label'> {
  readonly 'aria-label': string;
  readonly size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { size = 'icon', ...props },
  ref,
) {
  return <Button ref={ref} size={size} data-icon-only="true" {...props} />;
});

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly orientation?: 'horizontal' | 'vertical';
  readonly attached?: boolean;
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', attached = false, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      data-attached={attached ? 'true' : undefined}
      className={cn(className)}
      {...props}
    />
  );
});

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick'> {
  readonly value: string;
  readonly copiedLabel?: string;
  readonly resetDelayMs?: number;
  readonly onCopied?: (value: string) => void;
}

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {
    value,
    copiedLabel = 'Copied',
    resetDelayMs = 1800,
    onCopied,
    variant = 'outline',
    size = 'sm',
    children = 'Copy',
    ...props
  },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = (): void => {
    const write = async (): Promise<void> => {
      if (typeof navigator !== 'undefined' && 'clipboard' in navigator) {
        await navigator.clipboard.writeText(value);
      }
      setCopied(true);
      onCopied?.(value);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, resetDelayMs);
    };
    void write().catch(() => undefined);
  };

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      data-copied={copied ? 'true' : 'false'}
      leftIcon={copied ? <Check size={14} /> : <Copy size={14} />}
      onClick={handleCopy}
      {...props}
    >
      <span aria-live="polite">{copied ? copiedLabel : children}</span>
    </Button>
  );
});
