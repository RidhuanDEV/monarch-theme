'use client';

import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';

export type SpaceScale = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
export type SurfaceVariant = 'default' | 'elevated' | 'subtle' | 'outline' | 'hud';

export interface BoxProps extends HTMLAttributes<HTMLDivElement> {
  readonly padding?: SpaceScale;
}

export const Box = forwardRef<HTMLDivElement, BoxProps>(function Box(
  { padding, className, ...props },
  ref,
) {
  return (
    <div ref={ref} data-slot="box" data-padding={padding} className={cn(className)} {...props} />
  );
});

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  readonly size?: ContainerSize;
  readonly centered?: boolean;
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { size = 'xl', centered = true, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="container"
      data-size={size}
      data-centered={centered ? 'true' : 'false'}
      className={cn(className)}
      {...props}
    />
  );
});

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  readonly direction?: 'row' | 'column';
  readonly gap?: SpaceScale;
  readonly align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  readonly justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  readonly wrap?: boolean;
}

export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  {
    direction = 'column',
    gap = 'md',
    align = 'stretch',
    justify = 'start',
    wrap = false,
    className,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="stack"
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? 'true' : undefined}
      className={cn(className)}
      {...props}
    />
  );
});

export const HStack = forwardRef<HTMLDivElement, Omit<StackProps, 'direction'>>(
  function HStack(props, ref) {
    return <Stack ref={ref} direction="row" align="center" {...props} />;
  },
);

export const VStack = forwardRef<HTMLDivElement, Omit<StackProps, 'direction'>>(
  function VStack(props, ref) {
    return <Stack ref={ref} direction="column" {...props} />;
  },
);

export type FlexProps = StackProps;

export const Flex = forwardRef<HTMLDivElement, FlexProps>(function Flex(
  { direction = 'row', gap = 'sm', align = 'center', ...props },
  ref,
) {
  return <Stack ref={ref} direction={direction} gap={gap} align={align} {...props} />;
});

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  readonly columns?: 1 | 2 | 3 | 4 | 5 | 6 | 'auto';
  readonly minItemWidth?: string;
  readonly gap?: SpaceScale;
}

export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { columns = 'auto', minItemWidth, gap = 'md', className, style, ...props },
  ref,
) {
  const mergedStyle: CSSProperties | undefined =
    minItemWidth !== undefined
      ? {
          ...style,
          gridTemplateColumns: `repeat(auto-fit, minmax(min(${minItemWidth}, 100%), 1fr))`,
        }
      : style;

  return (
    <div
      ref={ref}
      data-slot="grid"
      data-columns={minItemWidth !== undefined ? undefined : String(columns)}
      data-gap={gap}
      className={cn(className)}
      style={mergedStyle}
      {...props}
    />
  );
});

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  readonly orientation?: 'horizontal' | 'vertical';
  readonly decorative?: boolean;
  readonly label?: ReactNode;
}

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(function Separator(
  { orientation = 'horizontal', decorative = true, label, className, ...props },
  ref,
) {
  if (label && orientation === 'horizontal') {
    return (
      <div
        ref={ref}
        role={decorative ? 'none' : 'separator'}
        aria-orientation={decorative ? undefined : orientation}
        data-slot="separator"
        data-orientation={orientation}
        data-labeled="true"
        className={cn(className)}
        {...props}
      >
        <span data-slot="separator-line" aria-hidden="true" />
        <span data-slot="separator-label">{label}</span>
        <span data-slot="separator-line" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      data-slot="separator"
      data-orientation={orientation}
      className={cn(className)}
      {...props}
    />
  );
});

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  readonly variant?: SurfaceVariant;
  readonly padding?: SpaceScale;
  readonly brackets?: boolean;
}

export const Surface = forwardRef<HTMLDivElement, SurfaceProps>(function Surface(
  { variant = 'default', padding = 'md', brackets = false, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="surface"
      data-variant={variant}
      data-padding={padding}
      className={cn(
        variant === 'hud' ? 'mc-hud-panel' : undefined,
        brackets ? 'mc-hud-brackets' : undefined,
        className,
      )}
      {...props}
    />
  );
});

export interface SystemPanelProps extends Omit<SurfaceProps, 'variant' | 'title'> {
  readonly title?: ReactNode;
  readonly subtitle?: ReactNode;
  readonly status?: ReactNode;
  readonly actions?: ReactNode;
}

/**
 * Monarch Signature HUD System Panel with geometric brackets, hatch texture, and status header.
 */
export const SystemPanel = forwardRef<HTMLDivElement, SystemPanelProps>(function SystemPanel(
  {
    title,
    subtitle,
    status,
    actions,
    brackets = true,
    padding = 'md',
    className,
    children,
    ...props
  },
  ref,
) {
  const hasHeader = Boolean(title || subtitle || status || actions);
  return (
    <Surface
      ref={ref}
      variant="hud"
      padding={padding}
      brackets={brackets}
      data-slot="system-panel"
      className={cn(className)}
      {...props}
    >
      {hasHeader ? (
        <div data-slot="system-panel-header">
          <div data-slot="system-panel-heading">
            {title ? <div data-slot="system-panel-title">{title}</div> : null}
            {subtitle ? <div data-slot="system-panel-subtitle">{subtitle}</div> : null}
          </div>
          {status || actions ? (
            <div data-slot="system-panel-meta">
              {status}
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
      <div data-slot="system-panel-body">{children}</div>
    </Surface>
  );
});

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  readonly maxHeight?: string;
  readonly orientation?: 'vertical' | 'horizontal' | 'both';
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { maxHeight, orientation = 'vertical', className, style, ...props },
  ref,
) {
  const mergedStyle: CSSProperties | undefined =
    maxHeight !== undefined ? { ...style, maxHeight } : style;

  return (
    <div
      ref={ref}
      data-slot="scroll-area"
      data-orientation={orientation}
      className={cn(className)}
      style={mergedStyle}
      tabIndex={0}
      {...props}
    />
  );
});
