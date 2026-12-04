'use client';

import {
  forwardRef,
  useCallback,
  useRef,
  type ButtonHTMLAttributes,
  type ForwardedRef,
  type MouseEvent,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type ButtonVariant =
  'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link' | 'monarch';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';
export type ButtonVfxMode = boolean | 'brackets' | 'ring' | 'sparks' | 'scan';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly loading?: boolean;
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
      data-state={loading ? 'loading' : isDisabled ? 'disabled' : 'idle'}
      className={cn(className)}
      onClick={handleClick}
    >
      {loading ? <span aria-hidden="true" data-slot="button-spinner" /> : null}
      {children}
    </button>
  );
});
