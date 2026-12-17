'use client';

import { Check, Minus } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import { useMonarchOptional } from '../hooks/use-monarch.js';
import { cn } from '../lib/cn.js';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'value' | 'defaultChecked'
> {
  readonly checked?: CheckedState;
  readonly defaultChecked?: CheckedState;
  readonly onCheckedChange?: (checked: boolean) => void;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly name?: string;
  readonly value?: string;
  readonly required?: boolean;
  readonly invalid?: boolean;
  readonly vfx?: boolean;
  readonly sfx?: boolean;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(props, ref) {
  const {
    checked: controlledChecked,
    defaultChecked = false,
    onCheckedChange,
    label,
    description,
    name,
    value = 'on',
    required = false,
    invalid = false,
    disabled = false,
    vfx = false,
    sfx = false,
    id,
    className,
    onClick,
    ...rest
  } = props;

  const [uncontrolled, setUncontrolled] = useState<CheckedState>(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const state: CheckedState = isControlled ? controlledChecked : uncontrolled;
  const isChecked = state === true;
  const isIndeterminate = state === 'indeterminate';

  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-desc`;
  const monarch = useMonarchOptional();

  const toggle = (targetEl: HTMLButtonElement): void => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
    if (vfx && monarch) {
      monarch.playVfx('sparks', { target: targetEl, count: 6 });
    }
    if (sfx && monarch) {
      monarch.playSfx(next ? 'confirm' : 'click');
    }
  };

  const buttonEl = (
    <button
      {...rest}
      ref={ref}
      id={controlId}
      type="button"
      role="checkbox"
      disabled={disabled}
      aria-checked={isIndeterminate ? 'mixed' : isChecked}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-describedby={description ? descriptionId : undefined}
      data-slot="checkbox"
      data-state={isIndeterminate ? 'indeterminate' : isChecked ? 'checked' : 'unchecked'}
      data-invalid={invalid ? 'true' : undefined}
      className={cn(label || description ? undefined : className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          toggle(event.currentTarget);
        }
      }}
    >
      {isIndeterminate ? (
        <Minus aria-hidden="true" size={13} strokeWidth={3} />
      ) : isChecked ? (
        <Check aria-hidden="true" size={13} strokeWidth={3} />
      ) : null}
    </button>
  );

  const hiddenInput = name ? (
    <input
      type="checkbox"
      name={name}
      value={value}
      checked={isChecked}
      required={required}
      disabled={disabled}
      tabIndex={-1}
      aria-hidden="true"
      readOnly
      className="mc-sr-only"
    />
  ) : null;

  if (!label && !description) {
    return (
      <>
        {hiddenInput}
        {buttonEl}
      </>
    );
  }

  return (
    <div
      data-slot="checkbox-field"
      data-disabled={disabled ? 'true' : undefined}
      className={cn(className)}
    >
      {hiddenInput}
      {buttonEl}
      <div data-slot="checkbox-copy">
        {label ? (
          <label htmlFor={controlId} data-slot="checkbox-label">
            {label}
          </label>
        ) : null}
        {description ? (
          <p id={descriptionId} data-slot="checkbox-description">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
});

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  readonly checked?: boolean;
  readonly defaultChecked?: boolean;
  readonly onCheckedChange?: (checked: boolean) => void;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: 'sm' | 'md';
  readonly name?: string;
  readonly sfx?: boolean;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(props, ref) {
  const {
    checked: controlledChecked,
    defaultChecked = false,
    onCheckedChange,
    label,
    description,
    size = 'md',
    name,
    disabled = false,
    sfx = false,
    id,
    className,
    onClick,
    ...rest
  } = props;

  const [uncontrolled, setUncontrolled] = useState<boolean>(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : uncontrolled;
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-desc`;
  const monarch = useMonarchOptional();

  const control = (
    <button
      {...rest}
      ref={ref}
      id={controlId}
      type="button"
      role="switch"
      disabled={disabled}
      aria-checked={checked}
      aria-describedby={description ? descriptionId : undefined}
      data-slot="switch"
      data-size={size}
      data-state={checked ? 'checked' : 'unchecked'}
      className={cn(label || description ? undefined : className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          const next = !checked;
          if (!isControlled) setUncontrolled(next);
          onCheckedChange?.(next);
          if (sfx && monarch) monarch.playSfx(next ? 'open' : 'close');
        }
      }}
    >
      <span aria-hidden="true" data-slot="switch-thumb" />
    </button>
  );

  const hiddenInput = name ? (
    <input
      type="checkbox"
      name={name}
      checked={checked}
      disabled={disabled}
      tabIndex={-1}
      aria-hidden="true"
      readOnly
      className="mc-sr-only"
    />
  ) : null;

  if (!label && !description) {
    return (
      <>
        {hiddenInput}
        {control}
      </>
    );
  }

  return (
    <div
      data-slot="switch-field"
      data-disabled={disabled ? 'true' : undefined}
      className={cn(className)}
    >
      {hiddenInput}
      {control}
      <div data-slot="checkbox-copy">
        {label ? (
          <label htmlFor={controlId} data-slot="checkbox-label">
            {label}
          </label>
        ) : null}
        {description ? (
          <p id={descriptionId} data-slot="checkbox-description">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
});

interface RadioGroupContextValue {
  readonly name: string;
  readonly value: string;
  readonly disabled: boolean;
  readonly select: (val: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly name?: string;
  readonly orientation?: 'vertical' | 'horizontal';
  readonly disabled?: boolean;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    value: controlledValue,
    defaultValue = '',
    onValueChange,
    name,
    orientation = 'vertical',
    disabled = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const generatedName = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolled;

  const select = useCallback(
    (next: string) => {
      if (disabled) return;
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [disabled, isControlled, onValueChange],
  );

  return (
    <RadioGroupContext.Provider value={{ name: name ?? generatedName, value, disabled, select }}>
      <div
        ref={ref}
        role="radiogroup"
        aria-orientation={orientation}
        data-slot="radio-group"
        data-orientation={orientation}
        className={cn(className)}
        {...props}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
});

export interface RadioGroupItemProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'checked' | 'onChange'
> {
  readonly value: string;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
}

export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  function RadioGroupItem({ value, label, description, disabled, id, className, ...props }, ref) {
    const ctx = useContext(RadioGroupContext);
    if (!ctx) {
      throw new Error('RadioGroupItem must be rendered inside <RadioGroup>.');
    }
    const generatedId = useId();
    const controlId = id ?? generatedId;
    const isChecked = ctx.value === value;
    const isDisabled = disabled ?? ctx.disabled;

    return (
      <label
        htmlFor={controlId}
        data-slot="radio-item"
        data-state={isChecked ? 'checked' : 'unchecked'}
        data-disabled={isDisabled ? 'true' : undefined}
        className={cn(className)}
      >
        <input
          {...props}
          ref={ref}
          id={controlId}
          type="radio"
          name={ctx.name}
          value={value}
          checked={isChecked}
          disabled={isDisabled}
          className="mc-sr-only"
          onChange={() => {
            ctx.select(value);
          }}
        />
        <span aria-hidden="true" data-slot="radio-indicator">
          {isChecked ? <span data-slot="radio-dot" /> : null}
        </span>
        {label || description ? (
          <span data-slot="checkbox-copy">
            {label ? <span data-slot="checkbox-label">{label}</span> : null}
            {description ? <span data-slot="checkbox-description">{description}</span> : null}
          </span>
        ) : null}
      </label>
    );
  },
);

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> {
  readonly value?: number;
  readonly defaultValue?: number;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly label?: ReactNode;
  readonly showValue?: boolean;
  readonly formatValue?: (val: number) => string;
  readonly onValueChange?: (value: number) => void;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    value: controlledValue,
    defaultValue = 50,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue = false,
    formatValue,
    onValueChange,
    id,
    className,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const current = isControlled ? controlledValue : uncontrolled;
  const display = formatValue ? formatValue(current) : String(current);

  return (
    <div data-slot="slider" className={cn(className)}>
      {label || showValue ? (
        <div data-slot="slider-header">
          {label ? (
            <label htmlFor={controlId} data-slot="label">
              {label}
            </label>
          ) : (
            <span />
          )}
          {showValue ? (
            <span data-slot="slider-value" className="mc-tabular-nums">
              {display}
            </span>
          ) : null}
        </div>
      ) : null}
      <input
        {...props}
        ref={ref}
        id={controlId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        data-slot="slider-input"
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!isControlled) setUncontrolled(next);
          onValueChange?.(next);
        }}
      />
    </div>
  );
});
