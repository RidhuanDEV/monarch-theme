// JSX & DOM types for all 33 Monarch UI controls plus System HUD elements (monarch-window, monarch-change, monarch-backdrop).

export type MonarchSfxCue = 'tick' | 'lock' | 'scan' | 'complete' | 'levelup' | 'error';

export interface MonarchPalette {
  bg: string;
  surface: string;
  frame: string;
  edge: string;
  accent: string;
  ok: string;
  warn: string;
  danger: string;
  ink: string;
  glow: string;
}

export interface MonarchFXApi {
  readonly version: number;
  paused: boolean;
  speed: number;
  sound: boolean;
  readonly P: MonarchPalette;
  readonly calm: boolean;
  readonly now: number;
  setPalette(next: Partial<MonarchPalette>): void;
  playSfx(name: MonarchSfxCue): void;
  advance(dt: number): void;
  later(ms: number, fn: () => void): void;
  ring(x: number, y: number, opts?: { r?: number; square?: boolean; life?: number; w?: number; col?: string; layer?: unknown }): void;
  sparks(x: number, y: number, opts?: { n?: number; spread?: number; speed?: number; size?: number; life?: number; col?: string; layer?: unknown }): void;
  brackets(x: number, y: number, w: number, h: number, opts?: { arm?: number; gap?: number; life?: number; col?: string; layer?: unknown }): void;
  scan(x: number, y: number, w: number, h: number, opts?: { life?: number; col?: string; dir?: number; layer?: unknown }): void;
  shards(x: number, y: number, opts?: { n?: number; speed?: number; size?: number; life?: number; dir?: number; arc?: number; col?: string; layer?: unknown }): void;
  ticks(x: number, y: number, opts?: { n?: number; r?: number; len?: number; dir?: number; life?: number; fan?: number; col?: string; layer?: unknown }): void;
  notice(label: string, x: number, y: number, opts?: { life?: number; col?: string; layer?: unknown }): void;
}

export interface MonarchButtonElement extends HTMLElement {
  readonly primary: boolean;
  disabled: boolean;
  impact(): void;
  done(hold?: number): void;
}
export interface MonarchToggleElement extends HTMLElement {
  checked: boolean;
  disabled: boolean;
  readonly value: string;
  flip(): void;
}
export interface MonarchSliderElement extends HTMLElement {
  value: string;
  readonly valueAsNumber: number;
  disabled: boolean;
}
export interface MonarchCheckboxElement extends HTMLElement {
  checked: boolean;
  disabled: boolean;
  readonly value: string;
}
export interface MonarchRadioElement extends HTMLElement {
  value: string;
  disabled: boolean;
}
export interface MonarchInputElement extends HTMLElement {
  value: string;
  disabled: boolean;
}
export interface MonarchTextareaElement extends HTMLElement {
  value: string;
  readonly maxLen: number;
  disabled: boolean;
}
export interface MonarchSelectElement extends HTMLElement {
  value: string;
  readonly open: boolean;
  disabled: boolean;
  show(): void;
  close(quiet?: boolean): void;
}
export interface MonarchCounterElement extends HTMLElement {
  value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  disabled: boolean;
}
export interface MonarchTagsElement extends HTMLElement {
  readonly tags: string[];
  value: string;
  disabled: boolean;
  add(text: string, quiet?: boolean): void;
  removeTag(index: number): void;
}
export interface MonarchOtpElement extends HTMLElement {
  value: string;
  readonly len: number;
  disabled: boolean;
  error(): void;
  clear(): void;
}
export interface MonarchUploadElement extends HTMLElement {
  readonly files: Array<File | { name: string; size?: number }>;
  disabled: boolean;
  ingest(fileList: Array<File | { name: string; size?: number }>): void;
  clear(): void;
}
export interface MonarchCalendarElement extends HTMLElement {
  value: string;
  disabled: boolean;
}
export interface MonarchColorElement extends HTMLElement {
  value: string;
  disabled: boolean;
}
export interface MonarchComboboxElement extends HTMLElement {
  value: string;
  readonly open: boolean;
  disabled: boolean;
  show(): void;
  close(quiet?: boolean): void;
}
export interface MonarchTabsElement extends HTMLElement {
  selected: number;
  readonly value: string;
}
export interface MonarchAccordionElement extends HTMLElement {
  open: boolean;
  disabled: boolean;
  toggle(): void;
}
export interface MonarchMenuElement extends HTMLElement {
  readonly open: boolean;
  disabled: boolean;
  show(focusFirst?: boolean): void;
  hide(quiet?: boolean): void;
}
export interface MonarchPaginationElement extends HTMLElement {
  page: number;
  total: number;
  go(page: number, quiet?: boolean): void;
}
export interface MonarchStepperElement extends HTMLElement {
  step: number;
  readonly count: number;
  next(): void;
  prev(): void;
  go(step: number, quiet?: boolean): void;
}
export interface MonarchSortableElement extends HTMLElement {
  readonly order: string[];
  disabled: boolean;
  move(from: number, to: number): void;
}
export interface MonarchCardElement extends HTMLElement {
  flipped: boolean;
  flip(): void;
}
export interface MonarchProgressElement extends HTMLElement {
  readonly value: number;
  readonly done: boolean;
  set(progress: number, instant?: boolean): void;
  reset(): void;
}
export interface MonarchSpinnerElement extends HTMLElement {
  readonly spinning: boolean;
  readonly isDone: boolean;
  done(): void;
  reset(): void;
}
export interface MonarchRatingElement extends HTMLElement {
  value: number;
  disabled: boolean;
}
export interface MonarchLikeElement extends HTMLElement {
  count: number;
  readonly combo: number;
  disabled: boolean;
  hit(): void;
}
export interface MonarchCopyElement extends HTMLElement {
  text: string;
  readonly copied: boolean;
  disabled: boolean;
  copy(): Promise<void>;
}
export interface MonarchToastElement extends HTMLElement {
  readonly open: boolean;
  show(text?: string): void;
  hide(): void;
}
export interface MonarchTooltipElement extends HTMLElement {
  readonly open: boolean;
  show(on?: boolean): void;
  hide(): void;
}
export interface MonarchModalElement extends HTMLElement {
  open: boolean;
  show(quiet?: boolean): void;
  hide(): void;
}
export interface MonarchDrawerElement extends HTMLElement {
  open: boolean;
  readonly side: 'right' | 'left' | 'bottom';
  show(quiet?: boolean): void;
  hide(): void;
}
export interface MonarchCommandElement extends HTMLElement {
  open: boolean;
  show(quiet?: boolean): void;
  hide(): void;
}
export interface MonarchAlertElement extends HTMLElement {
  readonly variant: 'info' | 'success' | 'warning' | 'danger';
  readonly open: boolean;
  shake(): void;
  dismiss(): void;
  show(quiet?: boolean): void;
}
export interface MonarchWindowElement extends HTMLElement {
  pulse(): void;
}
export interface MonarchChangeElement extends HTMLElement {
  pulse(): void;
}
export interface MonarchBackdropElement extends HTMLElement {}

declare global {
  interface Window {
    MonarchFX?: MonarchFXApi;
  }
  interface HTMLElementTagNameMap {
    'monarch-button': MonarchButtonElement;
    'monarch-toggle': MonarchToggleElement;
    'monarch-slider': MonarchSliderElement;
    'monarch-checkbox': MonarchCheckboxElement;
    'monarch-radio': MonarchRadioElement;
    'monarch-input': MonarchInputElement;
    'monarch-textarea': MonarchTextareaElement;
    'monarch-select': MonarchSelectElement;
    'monarch-counter': MonarchCounterElement;
    'monarch-tags': MonarchTagsElement;
    'monarch-otp': MonarchOtpElement;
    'monarch-upload': MonarchUploadElement;
    'monarch-calendar': MonarchCalendarElement;
    'monarch-color': MonarchColorElement;
    'monarch-combobox': MonarchComboboxElement;
    'monarch-tabs': MonarchTabsElement;
    'monarch-accordion': MonarchAccordionElement;
    'monarch-menu': MonarchMenuElement;
    'monarch-pagination': MonarchPaginationElement;
    'monarch-stepper': MonarchStepperElement;
    'monarch-sortable': MonarchSortableElement;
    'monarch-card': MonarchCardElement;
    'monarch-progress': MonarchProgressElement;
    'monarch-spinner': MonarchSpinnerElement;
    'monarch-rating': MonarchRatingElement;
    'monarch-like': MonarchLikeElement;
    'monarch-copy': MonarchCopyElement;
    'monarch-toast': MonarchToastElement;
    'monarch-tooltip': MonarchTooltipElement;
    'monarch-modal': MonarchModalElement;
    'monarch-drawer': MonarchDrawerElement;
    'monarch-command': MonarchCommandElement;
    'monarch-alert': MonarchAlertElement;
    'monarch-window': MonarchWindowElement;
    'monarch-change': MonarchChangeElement;
    'monarch-backdrop': MonarchBackdropElement;
  }
  namespace JSX {
    interface IntrinsicElements {
      'monarch-button': Record<string, unknown>;
      'monarch-toggle': Record<string, unknown>;
      'monarch-slider': Record<string, unknown>;
      'monarch-checkbox': Record<string, unknown>;
      'monarch-radio': Record<string, unknown>;
      'monarch-input': Record<string, unknown>;
      'monarch-textarea': Record<string, unknown>;
      'monarch-select': Record<string, unknown>;
      'monarch-counter': Record<string, unknown>;
      'monarch-tags': Record<string, unknown>;
      'monarch-otp': Record<string, unknown>;
      'monarch-upload': Record<string, unknown>;
      'monarch-calendar': Record<string, unknown>;
      'monarch-color': Record<string, unknown>;
      'monarch-combobox': Record<string, unknown>;
      'monarch-tabs': Record<string, unknown>;
      'monarch-accordion': Record<string, unknown>;
      'monarch-menu': Record<string, unknown>;
      'monarch-pagination': Record<string, unknown>;
      'monarch-stepper': Record<string, unknown>;
      'monarch-sortable': Record<string, unknown>;
      'monarch-card': Record<string, unknown>;
      'monarch-progress': Record<string, unknown>;
      'monarch-spinner': Record<string, unknown>;
      'monarch-rating': Record<string, unknown>;
      'monarch-like': Record<string, unknown>;
      'monarch-copy': Record<string, unknown>;
      'monarch-toast': Record<string, unknown>;
      'monarch-tooltip': Record<string, unknown>;
      'monarch-modal': Record<string, unknown>;
      'monarch-drawer': Record<string, unknown>;
      'monarch-command': Record<string, unknown>;
      'monarch-alert': Record<string, unknown>;
      'monarch-window': Record<string, unknown>;
      'monarch-change': Record<string, unknown>;
      'monarch-backdrop': Record<string, unknown>;
    }
  }
}
