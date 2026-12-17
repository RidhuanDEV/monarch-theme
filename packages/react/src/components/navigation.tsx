'use client';

import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type OlHTMLAttributes,
  type ReactNode,
} from 'react';

import { cn } from '../lib/cn.js';

export const Breadcrumb = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function Breadcrumb(
  { className, ...props },
  ref,
) {
  return (
    <nav
      ref={ref}
      aria-label="Breadcrumb"
      data-slot="breadcrumb"
      className={cn(className)}
      {...props}
    />
  );
});

export const BreadcrumbList = forwardRef<HTMLOListElement, OlHTMLAttributes<HTMLOListElement>>(
  function BreadcrumbList({ className, ...props }, ref) {
    return <ol ref={ref} data-slot="breadcrumb-list" className={cn(className)} {...props} />;
  },
);

export const BreadcrumbItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(
  function BreadcrumbItem({ className, ...props }, ref) {
    return <li ref={ref} data-slot="breadcrumb-item" className={cn(className)} {...props} />;
  },
);

export const BreadcrumbLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement>
>(function BreadcrumbLink({ className, ...props }, ref) {
  return <a ref={ref} data-slot="breadcrumb-link" className={cn(className)} {...props} />;
});

export const BreadcrumbPage = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function BreadcrumbPage({ className, ...props }, ref) {
    return (
      <span
        ref={ref}
        aria-current="page"
        data-slot="breadcrumb-page"
        className={cn(className)}
        {...props}
      />
    );
  },
);

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: LiHTMLAttributes<HTMLLIElement>) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      className={cn(className)}
      {...props}
    >
      {children ?? <ChevronRight size={14} />}
    </li>
  );
}

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  readonly page: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
  readonly siblingCount?: number;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
}

function buildPageRange(
  current: number,
  total: number,
  siblings: number,
): readonly (number | 'ellipsis')[] {
  if (total <= 1) return [1];
  const pages: (number | 'ellipsis')[] = [];
  const start = Math.max(2, current - siblings);
  const end = Math.min(total - 1, current + siblings);

  pages.push(1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push('ellipsis');
  if (total > 1) pages.push(total);
  return pages;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    totalPages,
    onPageChange,
    siblingCount = 1,
    previousLabel = 'Previous page',
    nextLabel = 'Next page',
    className,
    ...props
  },
  ref,
) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(safeTotal, Math.max(1, page));
  const items = buildPageRange(safePage, safeTotal, siblingCount);

  return (
    <nav
      ref={ref}
      aria-label="Pagination"
      data-slot="pagination"
      className={cn(className)}
      {...props}
    >
      <button
        type="button"
        aria-label={previousLabel}
        disabled={safePage <= 1}
        data-slot="pagination-button"
        onClick={() => {
          onPageChange(safePage - 1);
        }}
      >
        <ChevronLeft aria-hidden="true" size={15} />
      </button>
      {items.map((item, idx) =>
        item === 'ellipsis' ? (
          <span key={`ellipsis-${String(idx)}`} aria-hidden="true" data-slot="pagination-ellipsis">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === safePage ? 'page' : undefined}
            data-slot="pagination-button"
            data-active={item === safePage ? 'true' : undefined}
            onClick={() => {
              onPageChange(item);
            }}
          >
            {String(item)}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label={nextLabel}
        disabled={safePage >= safeTotal}
        data-slot="pagination-button"
        onClick={() => {
          onPageChange(safePage + 1);
        }}
      >
        <ChevronRight aria-hidden="true" size={15} />
      </button>
    </nav>
  );
});

export type StepStatus = 'completed' | 'current' | 'upcoming' | 'error';

export interface StepItemData {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly status?: StepStatus;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  readonly steps: readonly StepItemData[];
  readonly activeStep?: number;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly onStepSelect?: (index: number) => void;
}

export const Stepper = forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { steps, activeStep = 0, orientation = 'horizontal', onStepSelect, className, ...props },
  ref,
) {
  return (
    <ol
      ref={ref}
      data-slot="stepper"
      data-orientation={orientation}
      className={cn(className)}
      {...props}
    >
      {steps.map((step, index) => {
        const status: StepStatus =
          step.status ??
          (index < activeStep ? 'completed' : index === activeStep ? 'current' : 'upcoming');
        const indicatorContent: ReactNode =
          status === 'completed' ? <Check aria-hidden="true" size={14} /> : String(index + 1);

        const body = (
          <>
            <span data-slot="stepper-indicator" data-status={status}>
              {indicatorContent}
            </span>
            <span data-slot="stepper-copy">
              <span data-slot="stepper-title">{step.title}</span>
              {step.description ? (
                <span data-slot="stepper-description">{step.description}</span>
              ) : null}
            </span>
          </>
        );

        return (
          <li
            key={step.id}
            aria-current={status === 'current' ? 'step' : undefined}
            data-slot="stepper-item"
            data-status={status}
          >
            {onStepSelect ? (
              <button
                type="button"
                data-slot="stepper-trigger"
                onClick={() => {
                  onStepSelect(index);
                }}
              >
                {body}
              </button>
            ) : (
              <div data-slot="stepper-trigger">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
});
