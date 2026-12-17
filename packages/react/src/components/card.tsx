'use client';

import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { forwardRef, useState, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';

export type CardVariant = 'default' | 'elevated' | 'outline' | 'hud';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly variant?: CardVariant;
  readonly interactive?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'default', interactive = false, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="card"
      data-variant={variant}
      data-interactive={interactive ? 'true' : undefined}
      className={cn(variant === 'hud' ? 'mc-hud-panel' : undefined, className)}
      {...props}
    />
  );
});

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-header" className={cn(className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-title" className={cn(className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="card-description" className={cn(className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-content" className={cn(className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-footer" className={cn(className)} {...props} />;
}

export type TrendDirection = 'up' | 'down' | 'neutral';

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  readonly label: string;
  readonly value: ReactNode;
  readonly delta?: string;
  readonly trend?: TrendDirection;
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly variant?: CardVariant;
}

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(function StatCard(
  {
    label,
    value,
    delta,
    trend = 'neutral',
    description,
    icon,
    variant = 'default',
    className,
    ...props
  },
  ref,
) {
  return (
    <Card ref={ref} variant={variant} data-slot="stat-card" className={cn(className)} {...props}>
      <div data-slot="stat-card-top">
        <span data-slot="stat-card-label">{label}</span>
        {icon ? <span data-slot="stat-card-icon">{icon}</span> : null}
      </div>
      <div data-slot="stat-card-value" className="mc-tabular-nums">
        {value}
      </div>
      {delta || description ? (
        <div data-slot="stat-card-footer">
          {delta ? (
            <span data-slot="stat-card-delta" data-trend={trend}>
              {trend === 'up' ? (
                <ArrowUpRight aria-hidden="true" size={14} />
              ) : trend === 'down' ? (
                <ArrowDownRight aria-hidden="true" size={14} />
              ) : (
                <Minus aria-hidden="true" size={14} />
              )}
              {delta}
            </span>
          ) : null}
          {description ? <span data-slot="stat-card-description">{description}</span> : null}
        </div>
      ) : null}
    </Card>
  );
});

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type PresenceStatus = 'online' | 'busy' | 'away' | 'offline';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  readonly src?: string;
  readonly alt: string;
  readonly fallback?: string;
  readonly size?: AvatarSize;
  readonly status?: PresenceStatus;
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.charAt(0) ?? '';
  const second =
    parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? '') : (parts[0]?.charAt(1) ?? '');
  return `${first}${second}`.toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, fallback, size = 'md', status, className, ...props },
  ref,
) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src) && !imgFailed;

  return (
    <span
      ref={ref}
      role="img"
      aria-label={status ? `${alt} (${status})` : alt}
      data-slot="avatar"
      data-size={size}
      className={cn(className)}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          data-slot="avatar-image"
          onError={() => {
            setImgFailed(true);
          }}
        />
      ) : (
        <span aria-hidden="true" data-slot="avatar-fallback">
          {fallback ?? deriveInitials(alt)}
        </span>
      )}
      {status ? <span aria-hidden="true" data-slot="avatar-status" data-status={status} /> : null}
    </span>
  );
});

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly max?: number;
  readonly overflowCount?: number;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { overflowCount, className, children, ...props },
  ref,
) {
  return (
    <div ref={ref} role="group" data-slot="avatar-group" className={cn(className)} {...props}>
      {children}
      {overflowCount !== undefined && overflowCount > 0 ? (
        <span data-slot="avatar-overflow">+{String(overflowCount)}</span>
      ) : null}
    </div>
  );
});
