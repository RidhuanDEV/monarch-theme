'use client';

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsVariant = 'default' | 'underline' | 'pills';

interface TabsContextValue {
  readonly baseId: string;
  readonly value: string;
  readonly setValue: (next: string) => void;
  readonly orientation: TabsOrientation;
  readonly variant: TabsVariant;
  readonly registerTrigger: (value: string, el: HTMLButtonElement | null) => void;
  readonly focusTriggerByOffset: (currentValue: string, step: number | 'first' | 'last') => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(name: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <Tabs>.`);
  return ctx;
}

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly orientation?: TabsOrientation;
  readonly variant?: TabsVariant;
  readonly sfx?: boolean;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value: controlledValue,
    defaultValue = '',
    onValueChange,
    orientation = 'horizontal',
    variant = 'default',
    sfx = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolled;
  const monarch = useMonarchOptional();

  const triggersRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const orderRef = useRef<string[]>([]);

  const registerTrigger = useCallback((val: string, el: HTMLButtonElement | null) => {
    if (el) {
      triggersRef.current.set(val, el);
      if (!orderRef.current.includes(val)) {
        orderRef.current.push(val);
      }
    } else {
      triggersRef.current.delete(val);
      orderRef.current = orderRef.current.filter((item) => item !== val);
    }
  }, []);

  const setValue = useCallback(
    (next: string) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
      if (sfx && monarch) monarch.playSfx('click');
    },
    [isControlled, monarch, onValueChange, sfx],
  );

  const focusTriggerByOffset = useCallback(
    (currentValue: string, step: number | 'first' | 'last') => {
      const enabledValues = orderRef.current.filter((val) => {
        const el = triggersRef.current.get(val);
        return el !== undefined && !el.disabled;
      });
      if (enabledValues.length === 0) return;

      let targetValue: string | undefined;
      if (step === 'first') {
        targetValue = enabledValues[0];
      } else if (step === 'last') {
        targetValue = enabledValues[enabledValues.length - 1];
      } else {
        const idx = enabledValues.indexOf(currentValue);
        const nextIdx = (idx + step + enabledValues.length) % enabledValues.length;
        targetValue = enabledValues[nextIdx];
      }

      if (targetValue !== undefined) {
        const targetEl = triggersRef.current.get(targetValue);
        targetEl?.focus();
        setValue(targetValue);
      }
    },
    [setValue],
  );

  return (
    <TabsContext.Provider
      value={{
        baseId,
        value,
        setValue,
        orientation,
        variant,
        registerTrigger,
        focusTriggerByOffset,
      }}
    >
      <div
        ref={ref}
        data-slot="tabs"
        data-orientation={orientation}
        data-variant={variant}
        className={cn(className)}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

export type TabsListProps = HTMLAttributes<HTMLDivElement>;

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, ...props },
  ref,
) {
  const { orientation, variant } = useTabsContext('TabsList');
  return (
    <div
      ref={ref}
      role="tablist"
      aria-orientation={orientation}
      data-slot="tabs-list"
      data-orientation={orientation}
      data-variant={variant}
      className={cn(className)}
      {...props}
    />
  );
});

export interface TabsTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly value: string;
  readonly icon?: ReactNode;
  readonly badge?: ReactNode;
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, icon, badge, disabled = false, className, onClick, onKeyDown, children, ...props },
  ref,
) {
  const {
    baseId,
    value: activeValue,
    setValue,
    orientation,
    registerTrigger,
    focusTriggerByOffset,
  } = useTabsContext('TabsTrigger');
  const isSelected = activeValue === value;
  const triggerId = `${baseId}-tab-${value}`;
  const panelId = `${baseId}-panel-${value}`;

  const setRefs = useCallback(
    (node: HTMLButtonElement | null) => {
      registerTrigger(value, node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref, registerTrigger, value],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

    if (event.key === nextKey) {
      event.preventDefault();
      focusTriggerByOffset(value, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      focusTriggerByOffset(value, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusTriggerByOffset(value, 'first');
    } else if (event.key === 'End') {
      event.preventDefault();
      focusTriggerByOffset(value, 'last');
    }
  };

  return (
    <button
      {...props}
      ref={setRefs}
      id={triggerId}
      type="button"
      role="tab"
      disabled={disabled}
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={isSelected ? 0 : -1}
      data-slot="tabs-trigger"
      data-state={isSelected ? 'active' : 'inactive'}
      className={cn(className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          setValue(value);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {icon ? (
        <span aria-hidden="true" data-slot="tabs-icon">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
      {badge}
    </button>
  );
});

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  readonly value: string;
  readonly forceMount?: boolean;
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { value, forceMount = false, className, children, ...props },
  ref,
) {
  const { baseId, value: activeValue } = useTabsContext('TabsContent');
  const isSelected = activeValue === value;
  const triggerId = `${baseId}-tab-${value}`;
  const panelId = `${baseId}-panel-${value}`;

  if (!isSelected && !forceMount) {
    return null;
  }

  return (
    <div
      ref={ref}
      id={panelId}
      role="tabpanel"
      aria-labelledby={triggerId}
      hidden={!isSelected}
      tabIndex={0}
      data-slot="tabs-content"
      data-state={isSelected ? 'active' : 'inactive'}
      className={cn(className)}
      {...props}
    >
      {children}
    </div>
  );
});
