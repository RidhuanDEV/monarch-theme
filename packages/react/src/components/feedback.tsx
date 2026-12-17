'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';

export type StatusVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  readonly variant?: StatusVariant;
  readonly icon?: ReactNode;
  readonly dismissible?: boolean;
  readonly dismissLabel?: string;
  readonly onDismiss?: () => void;
  readonly action?: ReactNode;
}

function DefaultAlertIcon({ variant }: { readonly variant: StatusVariant }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 aria-hidden="true" size={18} />;
    case 'warning':
      return <AlertTriangle aria-hidden="true" size={18} />;
    case 'destructive':
      return <AlertCircle aria-hidden="true" size={18} />;
    case 'info':
    case 'default':
      return <Info aria-hidden="true" size={18} />;
  }
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    variant = 'default',
    icon,
    dismissible = false,
    dismissLabel = 'Dismiss alert',
    onDismiss,
    action,
    role,
    className,
    children,
    ...props
  },
  ref,
) {
  const resolvedRole =
    role ?? (variant === 'destructive' || variant === 'warning' ? 'alert' : 'status');
  return (
    <div
      ref={ref}
      role={resolvedRole}
      data-slot="alert"
      data-variant={variant}
      className={cn(className)}
      {...props}
    >
      <span data-slot="alert-icon">{icon ?? <DefaultAlertIcon variant={variant} />}</span>
      <div data-slot="alert-content">{children}</div>
      {action ? <div data-slot="alert-action">{action}</div> : null}
      {dismissible ? (
        <button
          type="button"
          aria-label={dismissLabel}
          data-slot="alert-dismiss"
          onClick={onDismiss}
        >
          <X aria-hidden="true" size={15} />
        </button>
      ) : null}
    </div>
  );
});

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="alert-title" className={cn(className)} {...props} />;
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="alert-description" className={cn(className)} {...props} />;
}

export type BadgeVariant =
  'default' | 'secondary' | 'outline' | 'primary' | 'success' | 'warning' | 'destructive' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly dot?: boolean;
  readonly onDismiss?: () => void;
  readonly dismissLabel?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = 'default',
    size = 'md',
    dot = false,
    onDismiss,
    dismissLabel = 'Remove',
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <span
      ref={ref}
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(className)}
      {...props}
    >
      {dot ? <span aria-hidden="true" data-slot="badge-dot" /> : null}
      <span>{children}</span>
      {onDismiss ? (
        <button
          type="button"
          aria-label={dismissLabel}
          data-slot="badge-dismiss"
          onClick={onDismiss}
        >
          <X aria-hidden="true" size={11} />
        </button>
      ) : null}
    </span>
  );
});

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  readonly value?: number;
  readonly max?: number;
  readonly indeterminate?: boolean;
  readonly variant?: 'primary' | 'success' | 'warning' | 'destructive';
  readonly size?: 'sm' | 'md' | 'lg';
  readonly label?: string;
  readonly showValue?: boolean;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value = 0,
    max = 100,
    indeterminate = false,
    variant = 'primary',
    size = 'md',
    label,
    showValue = false,
    className,
    ...props
  },
  ref,
) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(safeMax, Math.max(0, value));
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div ref={ref} data-slot="progress-wrapper" className={cn(className)} {...props}>
      {label || showValue ? (
        <div data-slot="progress-header">
          {label ? <span data-slot="progress-label">{label}</span> : <span />}
          {showValue && !indeterminate ? (
            <span data-slot="progress-value" className="mc-tabular-nums">
              {String(percent)}%
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        data-slot="progress"
        data-variant={variant}
        data-size={size}
        data-indeterminate={indeterminate ? 'true' : undefined}
      >
        <div
          data-slot="progress-indicator"
          style={indeterminate ? undefined : { width: `${String(percent)}%` }}
        />
      </div>
    </div>
  );
});

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  readonly size?: 'xs' | 'sm' | 'md' | 'lg';
  readonly label?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'md', label = 'Loading', className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      data-slot="spinner"
      data-size={size}
      className={cn(className)}
      {...props}
    />
  );
});

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  readonly width?: string;
  readonly height?: string;
  readonly circle?: boolean;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { width, height, circle = false, className, style, ...props },
  ref,
) {
  const mergedStyle: CSSProperties = {
    ...style,
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-circle={circle ? 'true' : undefined}
      className={cn(className)}
      style={mergedStyle}
      {...props}
    />
  );
});

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly icon?: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly action?: ReactNode;
  readonly secondaryAction?: ReactNode;
  readonly tone?: 'default' | 'error' | 'warning' | 'success';
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { icon, title, description, action, secondaryAction, tone = 'default', className, ...props },
  ref,
) {
  return (
    <div ref={ref} data-slot="empty-state" data-tone={tone} className={cn(className)} {...props}>
      {icon ? <div data-slot="empty-state-icon">{icon}</div> : null}
      <div data-slot="empty-state-title">{title}</div>
      {description ? <p data-slot="empty-state-description">{description}</p> : null}
      {action || secondaryAction ? (
        <div data-slot="empty-state-actions">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
});
