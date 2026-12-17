'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';

export type TextSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type TextTone =
  'default' | 'muted' | 'primary' | 'accent' | 'success' | 'warning' | 'destructive';
export type TextWeight = 'normal' | 'medium' | 'semibold' | 'bold';

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  readonly as?: 'p' | 'span' | 'div' | 'caption';
  readonly size?: TextSize;
  readonly tone?: TextTone;
  readonly weight?: TextWeight;
  readonly mono?: boolean;
  readonly truncate?: boolean;
  readonly lineClamp?: 1 | 2 | 3 | 4;
  readonly tabularNums?: boolean;
}

export const Text = forwardRef<HTMLParagraphElement, TextProps>(function Text(
  {
    as = 'p',
    size = 'base',
    tone = 'default',
    weight = 'normal',
    mono = false,
    truncate = false,
    lineClamp,
    tabularNums = false,
    className,
    style,
    ...props
  },
  ref,
) {
  const mergedStyle =
    lineClamp !== undefined
      ? {
          ...style,
          display: '-webkit-box',
          WebkitLineClamp: lineClamp,
          WebkitBoxOrient: 'vertical' as const,
          overflow: 'hidden',
        }
      : style;

  const commonProps = {
    'data-slot': 'text',
    'data-size': size,
    'data-tone': tone,
    'data-weight': weight,
    'data-mono': mono ? 'true' : undefined,
    className: cn(
      truncate ? 'mc-truncate' : undefined,
      tabularNums ? 'mc-tabular-nums' : undefined,
      className,
    ),
    style: mergedStyle,
    ...props,
  };

  if (as === 'span') return <span {...commonProps} />;
  if (as === 'div') return <div {...commonProps} />;
  return <p ref={ref} {...commonProps} />;
});

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  readonly level?: HeadingLevel;
  readonly size?: HeadingSize;
  readonly display?: boolean;
}

const DEFAULT_HEADING_SIZE: Readonly<Record<HeadingLevel, HeadingSize>> = {
  1: '3xl',
  2: '2xl',
  3: 'xl',
  4: 'lg',
  5: 'md',
  6: 'sm',
};

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, size, display = true, className, ...props },
  ref,
) {
  const resolvedSize = size ?? DEFAULT_HEADING_SIZE[level];
  const commonProps = {
    ref,
    'data-slot': 'heading',
    'data-size': resolvedSize,
    'data-display': display ? 'true' : undefined,
    className: cn(className),
    ...props,
  };

  switch (level) {
    case 1:
      return <h1 {...commonProps} />;
    case 2:
      return <h2 {...commonProps} />;
    case 3:
      return <h3 {...commonProps} />;
    case 4:
      return <h4 {...commonProps} />;
    case 5:
      return <h5 {...commonProps} />;
    case 6:
      return <h6 {...commonProps} />;
  }
});

export interface CodeProps extends HTMLAttributes<HTMLElement> {
  readonly block?: boolean;
}

export const Code = forwardRef<HTMLElement, CodeProps>(function Code(
  { block = false, className, children, ...props },
  ref,
) {
  if (block) {
    return (
      <pre data-slot="code-block" className={cn(className)}>
        <code ref={ref} {...props}>
          {children}
        </code>
      </pre>
    );
  }
  return (
    <code ref={ref} data-slot="inline-code" className={cn(className)} {...props}>
      {children}
    </code>
  );
});

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  readonly keys?: readonly string[];
  readonly children?: ReactNode;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, className, children, ...props },
  ref,
) {
  if (keys && keys.length > 0) {
    return (
      <span data-slot="kbd-group" className={cn(className)}>
        {keys.map((key, idx) => (
          <kbd key={`${key}-${String(idx)}`} data-slot="kbd">
            {key}
          </kbd>
        ))}
      </span>
    );
  }
  return (
    <kbd ref={ref} data-slot="kbd" className={cn(className)} {...props}>
      {children}
    </kbd>
  );
});

export const Blockquote = forwardRef<HTMLQuoteElement, HTMLAttributes<HTMLQuoteElement>>(
  function Blockquote({ className, ...props }, ref) {
    return <blockquote ref={ref} data-slot="blockquote" className={cn(className)} {...props} />;
  },
);
