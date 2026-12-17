'use client';

import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ClipboardEvent,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { cn } from '../lib/cn.js';

/* ---- Combobox (Searchable Single / Multi / Creatable) ---- */

export interface ComboboxOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface ComboboxProps {
  readonly options: readonly ComboboxOption[];
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (values: readonly string[]) => void;
  readonly multiple?: boolean;
  readonly creatable?: boolean;
  readonly placeholder?: string;
  readonly emptyMessage?: string;
  readonly disabled?: boolean;
  readonly 'aria-label'?: string;
  readonly className?: string;
}

export function Combobox({
  options,
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  multiple = false,
  creatable = false,
  placeholder = 'Search or select...',
  emptyMessage = 'No matching options.',
  disabled = false,
  'aria-label': ariaLabel = 'Combobox',
  className,
}: ComboboxProps) {
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [customOptions, setCustomOptions] = useState<readonly ComboboxOption[]>([]);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isControlled = controlledValue !== undefined;
  const selected = isControlled ? controlledValue : uncontrolled;
  const allOptions = useMemo(() => [...options, ...customOptions], [customOptions, options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions;
    return allOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false),
    );
  }, [allOptions, query]);

  const commit = useCallback(
    (next: readonly string[]) => {
      if (!isControlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const toggleOption = (val: string): void => {
    if (multiple) {
      const next = selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val];
      commit(next);
    } else {
      commit([val]);
      setOpen(false);
      setQuery('');
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [open]);

  const trimmedQuery = query.trim();
  const canCreate =
    creatable &&
    trimmedQuery.length > 0 &&
    !allOptions.some((o) => o.label.toLowerCase() === trimmedQuery.toLowerCase());

  return (
    <div ref={rootRef} data-slot="combobox" className={cn(className)}>
      <div data-slot="combobox-control" data-disabled={disabled ? 'true' : undefined}>
        <div data-slot="combobox-values">
          {selected.map((val) => {
            const label = allOptions.find((o) => o.value === val)?.label ?? val;
            return (
              <span key={val} data-slot="tag-chip">
                <span>{label}</span>
                {!disabled ? (
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    data-slot="badge-dismiss"
                    onClick={() => {
                      commit(selected.filter((item) => item !== val));
                    }}
                  >
                    <X aria-hidden="true" size={11} />
                  </button>
                ) : null}
              </span>
            );
          })}
          <input
            type="text"
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={open}
            aria-controls={listId}
            disabled={disabled}
            value={query}
            placeholder={selected.length === 0 ? placeholder : ''}
            data-slot="combobox-input"
            onFocus={() => {
              setOpen(true);
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false);
              } else if (event.key === 'Backspace' && query.length === 0 && selected.length > 0) {
                commit(selected.slice(0, -1));
              }
            }}
          />
        </div>
        <button
          type="button"
          aria-label="Toggle options"
          disabled={disabled}
          data-slot="input-action"
          onClick={() => {
            setOpen((prev) => !prev);
          }}
        >
          <ChevronDown aria-hidden="true" size={15} />
        </button>
      </div>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          data-slot="combobox-list"
        >
          {filtered.length === 0 && !canCreate ? (
            <div data-slot="command-empty">{emptyMessage}</div>
          ) : null}
          {filtered.map((opt) => {
            const isSelected = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                disabled={opt.disabled}
                aria-selected={isSelected}
                data-slot="select-item"
                data-state={isSelected ? 'checked' : 'unchecked'}
                onClick={() => {
                  toggleOption(opt.value);
                }}
              >
                <span>{opt.label}</span>
                {isSelected ? <Check aria-hidden="true" size={14} /> : null}
              </button>
            );
          })}
          {canCreate ? (
            <button
              type="button"
              data-slot="select-item"
              onClick={() => {
                const slug = trimmedQuery.toLowerCase().replace(/\s+/g, '-');
                const newOpt: ComboboxOption = { value: slug, label: trimmedQuery };
                setCustomOptions((prev) => [...prev, newOpt]);
                toggleOption(slug);
                setQuery('');
              }}
            >
              <span>Create &ldquo;{trimmedQuery}&rdquo;</span>
              <Plus aria-hidden="true" size={14} />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ---- TagInput (Chips Input) ---- */

export interface TagInputProps {
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (tags: readonly string[]) => void;
  readonly maxTags?: number;
  readonly placeholder?: string;
  readonly 'aria-label'?: string;
  readonly className?: string;
}

export function TagInput({
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  maxTags = 20,
  placeholder = 'Add tag and press Enter...',
  'aria-label': ariaLabel = 'Tag input',
  className,
}: TagInputProps) {
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const [draft, setDraft] = useState('');
  const isControlled = controlledValue !== undefined;
  const tags = isControlled ? controlledValue : uncontrolled;

  const update = (next: readonly string[]): void => {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  };

  const addTag = (raw: string): void => {
    const cleaned = raw.trim();
    if (!cleaned || tags.length >= maxTags || tags.includes(cleaned)) return;
    update([...tags, cleaned]);
    setDraft('');
  };

  return (
    <div data-slot="combobox-control" className={cn(className)}>
      <div data-slot="combobox-values">
        {tags.map((tag) => (
          <span key={tag} data-slot="tag-chip">
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              data-slot="badge-dismiss"
              onClick={() => {
                update(tags.filter((t) => t !== tag));
              }}
            >
              <X aria-hidden="true" size={11} />
            </button>
          </span>
        ))}
        <input
          type="text"
          aria-label={ariaLabel}
          value={draft}
          placeholder={tags.length < maxTags ? placeholder : 'Max tags reached'}
          disabled={tags.length >= maxTags}
          data-slot="combobox-input"
          onChange={(e) => {
            setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag(draft);
            } else if (e.key === 'Backspace' && draft.length === 0 && tags.length > 0) {
              update(tags.slice(0, -1));
            }
          }}
        />
      </div>
    </div>
  );
}

/* ---- NumberInput / CurrencyInput (Locale-aware Intl) ---- */

export interface NumberInputProps {
  readonly value?: number;
  readonly defaultValue?: number;
  readonly onValueChange?: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly locale?: string;
  readonly currency?: string;
  readonly disabled?: boolean;
  readonly 'aria-label'?: string;
  readonly className?: string;
}

export function NumberInput({
  value: controlledValue,
  defaultValue = 0,
  onValueChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  locale = 'en-US',
  currency,
  disabled = false,
  'aria-label': ariaLabel = 'Number input',
  className,
}: NumberInputProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const current = isControlled ? controlledValue : uncontrolled;

  const clamp = (n: number): number => Math.min(max, Math.max(min, n));
  const setVal = (next: number): void => {
    const safe = clamp(next);
    if (!isControlled) setUncontrolled(safe);
    onValueChange?.(safe);
  };

  const formattedPreview = useMemo(() => {
    if (!currency) return null;
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(current);
    } catch {
      return null;
    }
  }, [currency, current, locale]);

  return (
    <div data-slot="number-input-wrap" className={cn(className)}>
      <div data-slot="input-group">
        <button
          type="button"
          aria-label="Decrease value"
          disabled={disabled || current <= min}
          data-slot="input-action"
          onClick={() => {
            setVal(current - step);
          }}
        >
          <Minus aria-hidden="true" size={14} />
        </button>
        <input
          type="number"
          aria-label={ariaLabel}
          disabled={disabled}
          min={Number.isFinite(min) ? min : undefined}
          max={Number.isFinite(max) ? max : undefined}
          step={step}
          value={String(current)}
          data-slot="input"
          className="mc-tabular-nums"
          style={{ textAlign: 'center' }}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (Number.isFinite(parsed)) setVal(parsed);
          }}
        />
        <button
          type="button"
          aria-label="Increase value"
          disabled={disabled || current >= max}
          data-slot="input-action"
          onClick={() => {
            setVal(current + step);
          }}
        >
          <Plus aria-hidden="true" size={14} />
        </button>
      </div>
      {formattedPreview ? (
        <span data-slot="form-description" className="mc-tabular-nums">
          {formattedPreview}
        </span>
      ) : null}
    </div>
  );
}

/* ---- OtpInput ---- */

export interface OtpInputProps {
  readonly length?: number;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (code: string) => void;
  readonly onComplete?: (code: string) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function OtpInput({
  length = 6,
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  onComplete,
  disabled = false,
  className,
}: OtpInputProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const isControlled = controlledValue !== undefined;
  const code = (isControlled ? controlledValue : uncontrolled).slice(0, length);

  const commit = (next: string): void => {
    const cleaned = next.replace(/[^0-9a-zA-Z]/g, '').slice(0, length);
    if (!isControlled) setUncontrolled(cleaned);
    onValueChange?.(cleaned);
    if (cleaned.length === length) onComplete?.(cleaned);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>): void => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text');
    commit(pasted);
    const focusIdx = Math.min(length - 1, pasted.length);
    refs.current[focusIdx]?.focus();
  };

  return (
    <div
      role="group"
      aria-label="One-time verification code"
      data-slot="otp-input"
      className={cn(className)}
    >
      {Array.from({ length }, (_, idx) => {
        const ch = code.charAt(idx);
        return (
          <input
            key={idx}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            disabled={disabled}
            aria-label={`Digit ${String(idx + 1)} of ${String(length)}`}
            value={ch}
            data-slot="otp-slot"
            onPaste={handlePaste}
            onChange={(event) => {
              const char = event.target.value.slice(-1);
              const chars = Array.from({ length }, (_, i) => code.charAt(i));
              chars[idx] = char;
              commit(chars.join(''));
              if (char && idx < length - 1) refs.current[idx + 1]?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !ch && idx > 0) {
                refs.current[idx - 1]?.focus();
              } else if (event.key === 'ArrowLeft' && idx > 0) {
                refs.current[idx - 1]?.focus();
              } else if (event.key === 'ArrowRight' && idx < length - 1) {
                refs.current[idx + 1]?.focus();
              }
            }}
          />
        );
      })}
    </div>
  );
}

/* ---- DatePicker (Locale-aware Calendar Popover) ---- */

export interface DatePickerProps {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (isoDate: string) => void;
  readonly locale?: string;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

function toIsoDate(year: number, monthZero: number, day: number): string {
  const m = String(monthZero + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${String(year)}-${m}-${d}`;
}

export function DatePicker({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  locale = 'en-US',
  placeholder = 'Select date',
  disabled = false,
  className,
}: DatePickerProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolled;

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const monthLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
        new Date(viewYear, viewMonth, 1),
      );
    } catch {
      return `${String(viewYear)}-${String(viewMonth + 1)}`;
    }
  }, [locale, viewMonth, viewYear]);

  const selectDate = (day: number): void => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    if (!isControlled) setUncontrolled(iso);
    onValueChange?.(iso);
    setOpen(false);
  };

  return (
    <div data-slot="date-picker" className={cn(className)}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        data-slot="select-trigger"
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        <span data-slot="select-value" data-placeholder={!value ? 'true' : undefined}>
          {value || placeholder}
        </span>
        <Calendar aria-hidden="true" size={15} />
      </button>

      {open ? (
        <div role="dialog" aria-label="Choose date" data-slot="calendar-popover">
          <div data-slot="calendar-header">
            <button
              type="button"
              aria-label="Previous month"
              data-slot="data-table-toolbtn"
              onClick={() => {
                if (viewMonth === 0) {
                  setViewMonth(11);
                  setViewYear((y) => y - 1);
                } else {
                  setViewMonth((m) => m - 1);
                }
              }}
            >
              <ChevronLeft aria-hidden="true" size={14} />
            </button>
            <span data-slot="calendar-month">{monthLabel}</span>
            <button
              type="button"
              aria-label="Next month"
              data-slot="data-table-toolbtn"
              onClick={() => {
                if (viewMonth === 11) {
                  setViewMonth(0);
                  setViewYear((y) => y + 1);
                } else {
                  setViewMonth((m) => m + 1);
                }
              }}
            >
              <ChevronRight aria-hidden="true" size={14} />
            </button>
          </div>
          <div data-slot="calendar-grid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} data-slot="calendar-weekday">
                {d}
              </span>
            ))}
            {Array.from({ length: firstWeekday }, (_, i) => (
              <span key={`pad-${String(i)}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isSelected = value === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={isSelected}
                  data-slot="calendar-day"
                  data-selected={isSelected ? 'true' : undefined}
                  onClick={() => {
                    selectDate(day);
                  }}
                >
                  {String(day)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ---- FileUpload Dropzone with Validation ---- */

export interface UploadedFileItem {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly type: string;
  readonly status: 'ready' | 'error';
  readonly error?: string;
}

export interface FileUploadProps {
  readonly accept?: readonly string[];
  readonly maxSizeBytes?: number;
  readonly maxFiles?: number;
  readonly onFilesAccepted?: (files: readonly File[]) => void;
  readonly className?: string;
}

export function FileUpload({
  accept,
  maxSizeBytes = 10 * 1024 * 1024,
  maxFiles = 5,
  onFilesAccepted,
  className,
}: FileUploadProps) {
  const [items, setItems] = useState<readonly UploadedFileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const processFiles = (fileList: FileList | null): void => {
    if (!fileList) return;
    const incoming = Array.from(fileList).slice(0, maxFiles);
    const accepted: File[] = [];
    const records: UploadedFileItem[] = incoming.map((file, idx) => {
      const sizeExceeded = file.size > maxSizeBytes;
      const typeDisallowed =
        accept !== undefined &&
        accept.length > 0 &&
        !accept.some((rule) =>
          rule.startsWith('.')
            ? file.name.toLowerCase().endsWith(rule.toLowerCase())
            : file.type === rule,
        );
      if (sizeExceeded) {
        return {
          id: `${file.name}-${String(idx)}`,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'error',
          error: `Exceeds max size (${String(Math.round(maxSizeBytes / 1024))} KB)`,
        };
      }
      if (typeDisallowed) {
        return {
          id: `${file.name}-${String(idx)}`,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'error',
          error: 'Unsupported file type',
        };
      }
      accepted.push(file);
      return {
        id: `${file.name}-${String(idx)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'ready',
      };
    });

    setItems(records);
    if (accepted.length > 0) onFilesAccepted?.(accepted);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragging(false);
    processFiles(event.dataTransfer.files);
  };

  return (
    <div data-slot="file-upload" className={cn(className)}>
      <div
        role="button"
        tabIndex={0}
        data-slot="file-dropzone"
        data-dragging={dragging ? 'true' : undefined}
        onClick={() => {
          inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => {
          setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <Upload aria-hidden="true" size={20} />
        <div data-slot="file-dropzone-title">Drop files here or click to browse</div>
        <div data-slot="form-description">
          Max {String(Math.round(maxSizeBytes / (1024 * 1024)))} MB per file (client validation
          complements server validation)
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple={maxFiles > 1}
          accept={accept?.join(',')}
          className="mc-sr-only"
          aria-label="Upload files"
          onChange={(e) => {
            processFiles(e.target.files);
          }}
        />
      </div>

      {items.length > 0 ? (
        <ul data-slot="file-queue">
          {items.map((item) => (
            <li key={item.id} data-slot="file-queue-item" data-status={item.status}>
              <div>
                <div data-slot="file-name">{item.name}</div>
                <div data-slot="form-description">
                  {item.error ?? `${String(Math.max(1, Math.round(item.size / 1024)))} KB · Ready`}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                data-slot="input-action"
                onClick={() => {
                  setItems((prev) => prev.filter((entry) => entry.id !== item.id));
                }}
              >
                <X aria-hidden="true" size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ---- DropdownMenu ---- */

interface DropdownMenuContextValue {
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly menuId: string;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export function DropdownMenu({ children }: { readonly children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e: PointerEvent): void => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, menuId }}>
      <div ref={rootRef} data-slot="dropdown-menu">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export const DropdownMenuTrigger = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function DropdownMenuTrigger({ type = 'button', onClick, className, ...props }, ref) {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx) throw new Error('DropdownMenuTrigger must be rendered inside <DropdownMenu>.');
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.menuId}
      data-slot="dropdown-trigger"
      className={cn(className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx.setOpen(!ctx.open);
      }}
    />
  );
});

export function DropdownMenuContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx || !ctx.open) return null;
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape') ctx.setOpen(false);
  };
  return (
    <div
      {...props}
      id={ctx.menuId}
      role="menu"
      data-slot="dropdown-content"
      className={cn(className)}
      onKeyDown={handleKeyDown}
    />
  );
}

export interface DropdownMenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly destructive?: boolean;
  readonly shortcut?: string;
}

export function DropdownMenuItem({
  destructive = false,
  shortcut,
  onClick,
  className,
  children,
  ...props
}: DropdownMenuItemProps) {
  const ctx = useContext(DropdownMenuContext);
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      data-slot="dropdown-item"
      data-destructive={destructive ? 'true' : undefined}
      className={cn(className)}
      onClick={(e) => {
        onClick?.(e);
        ctx?.setOpen(false);
      }}
    >
      <span>{children}</span>
      {shortcut ? <kbd data-slot="kbd">{shortcut}</kbd> : null}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <div role="separator" data-slot="select-separator" />;
}
