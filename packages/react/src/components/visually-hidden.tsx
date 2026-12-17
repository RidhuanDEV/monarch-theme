'use client';

import { forwardRef, type HTMLAttributes } from 'react';

import { cn } from '../lib/cn.js';

export type VisuallyHiddenProps = HTMLAttributes<HTMLSpanElement>;

/**
 * Accessible primitive that hides content visually while keeping it readable by screen readers.
 */
export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  function VisuallyHidden({ className, ...props }, ref) {
    return (
      <span
        ref={ref}
        data-slot="visually-hidden"
        className={cn('mc-sr-only', className)}
        {...props}
      />
    );
  },
);
