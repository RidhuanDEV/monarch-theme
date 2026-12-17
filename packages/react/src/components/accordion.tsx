'use client';

import { ChevronDown } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type AccordionType = 'single' | 'multiple';

interface AccordionContextValue {
  readonly openValues: readonly string[];
  readonly toggleValue: (val: string) => void;
  readonly baseId: string;
}

interface AccordionItemContextValue {
  readonly value: string;
  readonly isOpen: boolean;
  readonly disabled: boolean;
  readonly triggerId: string;
  readonly contentId: string;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  readonly type?: AccordionType;
  readonly collapsible?: boolean;
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (values: readonly string[]) => void;
  readonly sfx?: boolean;
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    type = 'single',
    collapsible = true,
    value: controlledValue,
    defaultValue = [],
    onValueChange,
    sfx = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const openValues = isControlled ? controlledValue : uncontrolled;
  const monarch = useMonarchOptional();

  const toggleValue = useCallback(
    (val: string) => {
      const isCurrentlyOpen = openValues.includes(val);
      let next: readonly string[];
      if (type === 'single') {
        if (isCurrentlyOpen) {
          next = collapsible ? [] : openValues;
        } else {
          next = [val];
        }
      } else {
        next = isCurrentlyOpen ? openValues.filter((item) => item !== val) : [...openValues, val];
      }

      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
      if (sfx && monarch) monarch.playSfx(isCurrentlyOpen ? 'close' : 'open');
    },
    [collapsible, isControlled, monarch, onValueChange, openValues, sfx, type],
  );

  return (
    <AccordionContext.Provider value={{ openValues, toggleValue, baseId }}>
      <div ref={ref} data-slot="accordion" className={cn(className)} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
});

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  readonly value: string;
  readonly disabled?: boolean;
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { value, disabled = false, className, children, ...props },
  ref,
) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error('AccordionItem must be rendered inside <Accordion>.');

  const isOpen = ctx.openValues.includes(value);
  const triggerId = `${ctx.baseId}-acc-trigger-${value}`;
  const contentId = `${ctx.baseId}-acc-content-${value}`;

  return (
    <AccordionItemContext.Provider value={{ value, isOpen, disabled, triggerId, contentId }}>
      <div
        ref={ref}
        data-slot="accordion-item"
        data-state={isOpen ? 'open' : 'closed'}
        data-disabled={disabled ? 'true' : undefined}
        className={cn(className)}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
});

export interface AccordionTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly icon?: ReactNode;
}

export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger({ icon, className, onClick, children, ...props }, ref) {
    const acc = useContext(AccordionContext);
    const item = useContext(AccordionItemContext);
    if (!acc || !item) {
      throw new Error('AccordionTrigger must be rendered inside <AccordionItem>.');
    }

    return (
      <h3 data-slot="accordion-header">
        <button
          {...props}
          ref={ref}
          id={item.triggerId}
          type="button"
          disabled={item.disabled || props.disabled}
          aria-expanded={item.isOpen}
          aria-controls={item.contentId}
          data-slot="accordion-trigger"
          data-state={item.isOpen ? 'open' : 'closed'}
          className={cn(className)}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented && !item.disabled) {
              acc.toggleValue(item.value);
            }
          }}
        >
          <span data-slot="accordion-label">
            {icon}
            {children}
          </span>
          <ChevronDown aria-hidden="true" size={16} data-slot="accordion-chevron" />
        </button>
      </h3>
    );
  },
);

export type AccordionContentProps = HTMLAttributes<HTMLDivElement>;

export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent({ className, children, ...props }, ref) {
    const item = useContext(AccordionItemContext);
    if (!item) {
      throw new Error('AccordionContent must be rendered inside <AccordionItem>.');
    }

    return (
      <div
        ref={ref}
        id={item.contentId}
        role="region"
        aria-labelledby={item.triggerId}
        hidden={!item.isOpen}
        data-slot="accordion-content"
        data-state={item.isOpen ? 'open' : 'closed'}
        className={cn(className)}
        {...props}
      >
        <div data-slot="accordion-body">{children}</div>
      </div>
    );
  },
);
