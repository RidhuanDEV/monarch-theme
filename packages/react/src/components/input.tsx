'use client';

import { Eye, EyeOff, Search, X } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ForwardedRef,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

import { cn } from '../lib/cn.js';

export type InputSize = 'sm' | 'md' | 'lg';

interface FormFieldContextValue {
  readonly id: string;
  readonly descriptionId: string;
  readonly errorId: string;
  readonly hasDescription: boolean;
  readonly hasError: boolean;
  readonly required: boolean;
  readonly disabled: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

function assignRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    ref.current = value;
  }
}

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  readonly required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required, htmlFor, className, children, ...props },
  ref,
) {
  const field = useContext(FormFieldContext);
  const resolvedFor = htmlFor ?? field?.id;
  const isRequired = required ?? field?.required ?? false;

  return (
    <label
      ref={ref}
      htmlFor={resolvedFor}
      data-slot="label"
      data-required={isRequired ? 'true' : undefined}
      className={cn(className)}
      {...props}
    >
      {children}
      {isRequired ? (
        <span aria-hidden="true" data-slot="label-required">
          *
        </span>
      ) : null}
    </label>
  );
});

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  readonly id?: string;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
}

/**
 * Composable accessible form field that wires `htmlFor`, `aria-describedby`, and `aria-invalid`
 * automatically to nested Monarch inputs and selects.
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  {
    id,
    label,
    description,
    error,
    required = false,
    disabled = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;
  const hasDescription = Boolean(description);
  const hasError = Boolean(error);

  return (
    <FormFieldContext.Provider
      value={{
        id: fieldId,
        descriptionId,
        errorId,
        hasDescription,
        hasError,
        required,
        disabled,
      }}
    >
      <div
        ref={ref}
        data-slot="form-field"
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className={cn(className)}
        {...props}
      >
        {label ? (
          <Label htmlFor={fieldId} required={required}>
            {label}
          </Label>
        ) : null}
        {children}
        {description ? (
          <p id={descriptionId} data-slot="form-description">
            {description}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" data-slot="form-error">
            {error}
          </p>
        ) : null}
      </div>
    </FormFieldContext.Provider>
  );
});

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  readonly size?: InputSize;
  readonly invalid?: boolean;
  readonly leftAddon?: ReactNode;
  readonly rightAddon?: ReactNode;
  readonly clearable?: boolean;
  readonly clearLabel?: string;
  readonly onClear?: () => void;
  readonly onValueChange?: (value: string) => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const field = useContext(FormFieldContext);
  const {
    id,
    size = 'md',
    invalid,
    disabled,
    required,
    leftAddon,
    rightAddon,
    clearable = false,
    clearLabel = 'Clear input',
    onClear,
    onValueChange,
    onChange,
    value,
    defaultValue,
    className,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props;

  const localRef = useRef<HTMLInputElement | null>(null);
  const [uncontrolledVal, setUncontrolledVal] = useState<string>(
    defaultValue !== undefined ? String(defaultValue) : '',
  );
  const isControlled = value !== undefined;
  const currentValue = isControlled ? String(value) : uncontrolledVal;

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      localRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const isInvalid = invalid ?? field?.hasError ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const isRequired = required ?? field?.required ?? false;

  const describedByParts: string[] = [];
  if (ariaDescribedBy) describedByParts.push(ariaDescribedBy);
  if (field?.hasDescription) describedByParts.push(field.descriptionId);
  if (field?.hasError) describedByParts.push(field.errorId);
  const computedDescribedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (!isControlled) setUncontrolledVal(event.target.value);
    onChange?.(event);
    onValueChange?.(event.target.value);
  };

  const handleClear = (): void => {
    if (!isControlled) {
      setUncontrolledVal('');
      if (localRef.current) localRef.current.value = '';
    }
    onValueChange?.('');
    onClear?.();
    localRef.current?.focus();
  };

  const showClear = clearable && !isDisabled && !rest.readOnly && currentValue.length > 0;
  const inputControl = (
    <input
      {...rest}
      ref={setRefs}
      id={id ?? field?.id}
      disabled={isDisabled}
      required={isRequired}
      value={isControlled ? value : undefined}
      defaultValue={isControlled ? undefined : defaultValue}
      aria-invalid={isInvalid || undefined}
      aria-describedby={computedDescribedBy}
      data-slot="input"
      data-size={size}
      data-invalid={isInvalid ? 'true' : undefined}
      className={cn(leftAddon || rightAddon || clearable ? undefined : className)}
      onChange={handleChange}
    />
  );

  if (!leftAddon && !rightAddon && !clearable) {
    return inputControl;
  }

  return (
    <div
      data-slot="input-group"
      data-size={size}
      data-invalid={isInvalid ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
      className={cn(className)}
    >
      {leftAddon ? <span data-slot="input-addon-left">{leftAddon}</span> : null}
      {inputControl}
      {showClear ? (
        <button type="button" aria-label={clearLabel} data-slot="input-clear" onClick={handleClear}>
          <X aria-hidden="true" size={14} />
        </button>
      ) : null}
      {rightAddon ? <span data-slot="input-addon-right">{rightAddon}</span> : null}
    </div>
  );
});

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'rightAddon'> {
  readonly showLabel?: string;
  readonly hideLabel?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { showLabel = 'Show password', hideLabel = 'Hide password', ...props },
    ref,
  ) {
    const [visible, setVisible] = useState(false);
    return (
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightAddon={
          <button
            type="button"
            aria-label={visible ? hideLabel : showLabel}
            aria-pressed={visible}
            data-slot="input-action"
            onClick={() => {
              setVisible((prev) => !prev);
            }}
          >
            {visible ? (
              <EyeOff aria-hidden="true" size={15} />
            ) : (
              <Eye aria-hidden="true" size={15} />
            )}
          </button>
        }
        {...props}
      />
    );
  },
);

export type SearchInputProps = Omit<InputProps, 'type' | 'leftAddon'>;

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { clearable = true, ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="search"
      clearable={clearable}
      leftAddon={<Search aria-hidden="true" size={15} />}
      {...props}
    />
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly invalid?: boolean;
  readonly showCount?: boolean;
  readonly onValueChange?: (value: string) => void;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(props, ref) {
    const field = useContext(FormFieldContext);
    const {
      id,
      invalid,
      disabled,
      required,
      showCount = false,
      maxLength,
      value,
      defaultValue,
      onChange,
      onValueChange,
      className,
      'aria-describedby': ariaDescribedBy,
      ...rest
    } = props;

    const [uncontrolledVal, setUncontrolledVal] = useState<string>(
      defaultValue !== undefined ? String(defaultValue) : '',
    );
    const isControlled = value !== undefined;
    const currentLength = isControlled ? String(value).length : uncontrolledVal.length;

    const isInvalid = invalid ?? field?.hasError ?? false;
    const isDisabled = disabled ?? field?.disabled ?? false;
    const isRequired = required ?? field?.required ?? false;

    const describedByParts: string[] = [];
    if (ariaDescribedBy) describedByParts.push(ariaDescribedBy);
    if (field?.hasDescription) describedByParts.push(field.descriptionId);
    if (field?.hasError) describedByParts.push(field.errorId);
    const computedDescribedBy =
      describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

    const control = (
      <textarea
        {...rest}
        ref={ref}
        id={id ?? field?.id}
        disabled={isDisabled}
        required={isRequired}
        maxLength={maxLength}
        value={isControlled ? value : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        aria-invalid={isInvalid || undefined}
        aria-describedby={computedDescribedBy}
        data-slot="textarea"
        data-invalid={isInvalid ? 'true' : undefined}
        className={cn(className)}
        onChange={(event) => {
          if (!isControlled) setUncontrolledVal(event.target.value);
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
      />
    );

    if (!showCount) return control;

    return (
      <div data-slot="textarea-wrapper">
        {control}
        <span data-slot="textarea-count" aria-live="polite">
          {maxLength !== undefined
            ? `${String(currentLength)} / ${String(maxLength)}`
            : String(currentLength)}
        </span>
      </div>
    );
  },
);
