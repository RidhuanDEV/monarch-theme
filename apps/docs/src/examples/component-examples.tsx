import { Plus, Settings2, ShieldAlert, Sparkles } from 'lucide-react';
import { useState, type ReactNode, type SyntheticEvent } from 'react';

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type ButtonSize,
  type ButtonVariant,
  type ButtonVfxMode,
  type PopoverAlign,
  type PopoverSide,
} from '@monarch/react';

import { ComponentPreview } from '@/components/docs/ComponentPreview';

export interface PropRow {
  readonly component: string;
  readonly prop: string;
  readonly type: string;
  readonly defaultValue: string;
  readonly description: string;
}

export interface ComponentExampleBlock {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly code: string;
  readonly render: () => ReactNode;
}

export interface ComponentDocSpec {
  readonly slug: 'button' | 'select' | 'popover' | 'dialog';
  readonly name: string;
  readonly version: string;
  readonly status: 'stable';
  readonly description: string;
  readonly usageCode: string;
  readonly renderInteractiveHero: () => ReactNode;
  readonly examples: readonly ComponentExampleBlock[];
  readonly propsTable: readonly PropRow[];
  readonly accessibility: readonly string[];
  readonly customization: {
    readonly summary: string;
    readonly tokens: readonly string[];
    readonly code: string;
  };
  readonly related: readonly { readonly slug: string; readonly name: string }[];
}

const BUTTON_VARIANTS: readonly ButtonVariant[] = [
  'monarch',
  'default',
  'secondary',
  'outline',
  'ghost',
  'destructive',
  'link',
];

const BUTTON_SIZES: readonly ButtonSize[] = ['sm', 'md', 'lg', 'icon'];

function ButtonHeroDemo() {
  const [variant, setVariant] = useState<ButtonVariant>('monarch');
  const [size, setSize] = useState<ButtonSize>('md');
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [vfx, setVfx] = useState<ButtonVfxMode>('brackets');
  const [sfx, setSfx] = useState(false);
  const [clicks, setClicks] = useState(0);

  const code = `import { Button } from '@monarch/react';

export function ActionButton() {
  return (
    <Button
      variant="${variant}"
      size="${size}"${loading ? '\n      loading' : ''}${disabled ? '\n      disabled' : ''}${vfx !== 'brackets' ? `\n      vfx={${typeof vfx === 'string' ? `'${vfx}'` : String(vfx)}}` : ''}${sfx ? '\n      sfx' : ''}
    >
      ${size === 'icon' ? '<Sparkles size={16} aria-hidden="true" />' : 'Accept Quest'}
    </Button>
  );
}`;

  return (
    <ComponentPreview
      title="Interactive Button"
      filename="ActionButton.tsx"
      code={code}
      controls={
        <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-[var(--mc-muted-foreground)]">Variant</span>
            <select
              value={variant}
              onChange={(e) => {
                const next = BUTTON_VARIANTS.find((v) => v === e.target.value);
                if (next) setVariant(next);
              }}
              className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 py-1.5 text-[var(--mc-foreground)]"
            >
              {BUTTON_VARIANTS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold text-[var(--mc-muted-foreground)]">Size</span>
            <select
              value={size}
              onChange={(e) => {
                const next = BUTTON_SIZES.find((s) => s === e.target.value);
                if (next) setSize(next);
              }}
              className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 py-1.5 text-[var(--mc-foreground)]"
            >
              {BUTTON_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold text-[var(--mc-muted-foreground)]">VFX Mode</span>
            <select
              value={String(vfx)}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'brackets' || val === 'ring' || val === 'sparks' || val === 'scan') {
                  setVfx(val);
                } else {
                  setVfx(false);
                }
              }}
              className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 py-1.5 text-[var(--mc-foreground)]"
            >
              <option value="brackets">brackets</option>
              <option value="ring">ring</option>
              <option value="sparks">sparks</option>
              <option value="scan">scan</option>
              <option value="false">false (off)</option>
            </select>
          </label>

          <div className="flex flex-wrap items-end gap-3 pb-1">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={loading}
                onChange={(e) => {
                  setLoading(e.target.checked);
                }}
              />
              <span>Loading</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={disabled}
                onChange={(e) => {
                  setDisabled(e.target.checked);
                }}
              />
              <span>Disabled</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={sfx}
                onChange={(e) => {
                  setSfx(e.target.checked);
                }}
              />
              <span>SFX</span>
            </label>
          </div>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-3">
        <Button
          variant={variant}
          size={size}
          loading={loading}
          disabled={disabled}
          vfx={vfx}
          sfx={sfx}
          aria-label={size === 'icon' ? 'Accept Quest' : undefined}
          onClick={() => {
            setClicks((n) => n + 1);
          }}
        >
          {size === 'icon' ? <Sparkles size={16} aria-hidden="true" /> : 'Accept Quest'}
        </Button>
        <p className="font-mono text-xs text-[var(--mc-muted-foreground)]">Activations: {clicks}</p>
      </div>
    </ComponentPreview>
  );
}

function SelectHeroDemo() {
  const [rank, setRank] = useState('s-rank');
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = `import { useState } from 'react';
import {
  Select, SelectContent, SelectGroup, SelectItem,
  SelectLabel, SelectSeparator, SelectTrigger, SelectValue,
} from '@monarch/react';

export function RankSelect() {
  const [rank, setRank] = useState('s-rank');

  return (
    <Select
      value={rank}
      onValueChange={setRank}
      disabled={${String(disabled)}}
      invalid={${String(invalid)}}
      name="hunterRank"
    >
      <SelectTrigger aria-label="Hunter rank">
        <SelectValue placeholder="Choose rank..." />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>National Authority</SelectLabel>
          <SelectItem value="monarch">Shadow Monarch</SelectItem>
          <SelectItem value="s-rank">S-Rank Hunter</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Standard Guild</SelectLabel>
          <SelectItem value="a-rank">A-Rank Hunter</SelectItem>
          <SelectItem value="b-rank">B-Rank Hunter</SelectItem>
          <SelectItem value="locked" disabled>Unawakened (Locked)</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}`;

  return (
    <ComponentPreview
      title="Interactive Select"
      filename="RankSelect.tsx"
      code={code}
      controls={
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={invalid}
              onChange={(e) => {
                setInvalid(e.target.checked);
              }}
            />
            <span>Invalid state</span>
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={disabled}
              onChange={(e) => {
                setDisabled(e.target.checked);
              }}
            />
            <span>Disabled</span>
          </label>
          <span className="font-mono text-[var(--mc-muted-foreground)]">
            Selected value: <strong>{rank}</strong>
          </span>
        </div>
      }
    >
      <div className="w-full max-w-xs">
        <Select
          value={rank}
          onValueChange={setRank}
          disabled={disabled}
          invalid={invalid}
          name="hunterRank"
        >
          <SelectTrigger aria-label="Hunter rank">
            <SelectValue placeholder="Choose rank..." />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>National Authority</SelectLabel>
              <SelectItem value="monarch">Shadow Monarch</SelectItem>
              <SelectItem value="s-rank">S-Rank Hunter</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Standard Guild</SelectLabel>
              <SelectItem value="a-rank">A-Rank Hunter</SelectItem>
              <SelectItem value="b-rank">B-Rank Hunter</SelectItem>
              <SelectItem value="locked" disabled>
                Unawakened (Locked)
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </ComponentPreview>
  );
}

function SelectFormDemo() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = formData.get('dungeonGate');
    setSubmitted(typeof value === 'string' && value.length > 0 ? value : '(empty)');
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-xs flex-col gap-3">
      <Select defaultValue="red-gate" name="dungeonGate">
        <SelectTrigger aria-label="Dungeon Gate">
          <SelectValue placeholder="Select gate type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="blue-gate">Blue Gate (Standard)</SelectItem>
          <SelectItem value="red-gate">Red Gate (Locked)</SelectItem>
          <SelectItem value="double-dungeon">Double Dungeon</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex items-center justify-between gap-2">
        <Button type="submit" variant="monarch" size="sm">
          Submit FormData
        </Button>
        {submitted ? (
          <span className="font-mono text-xs text-[var(--mc-primary)]">
            dungeonGate={submitted}
          </span>
        ) : null}
      </div>
    </form>
  );
}

const POPOVER_SIDES: readonly PopoverSide[] = ['bottom', 'top'];
const POPOVER_ALIGNS: readonly PopoverAlign[] = ['center', 'start', 'end'];

function PopoverHeroDemo() {
  const [side, setSide] = useState<PopoverSide>('bottom');
  const [align, setAlign] = useState<PopoverAlign>('center');

  const code = `import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@monarch/react';

export function QuickConfigPopover() {
  return (
    <Popover>
      <PopoverTrigger className="mc-btn mc-btn--outline mc-btn--md">
        Configure HUD
      </PopoverTrigger>
      <PopoverContent side="${side}" align="${align}">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Telemetry Overlay</p>
          <p className="text-xs text-[var(--mc-muted-foreground)]">
            Rendered in the browser Top Layer — never clipped by overflow-hidden ancestors.
          </p>
          <div className="flex justify-end pt-1">
            <PopoverClose className="mc-btn mc-btn--monarch mc-btn--sm">
              Done
            </PopoverClose>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}`;

  return (
    <ComponentPreview
      title="Interactive Popover"
      filename="QuickConfigPopover.tsx"
      code={code}
      controls={
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <span className="font-semibold text-[var(--mc-muted-foreground)]">Side</span>
            <select
              value={side}
              onChange={(e) => {
                const next = POPOVER_SIDES.find((s) => s === e.target.value);
                if (next) setSide(next);
              }}
              className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2 py-1 text-[var(--mc-foreground)]"
            >
              {POPOVER_SIDES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-2">
            <span className="font-semibold text-[var(--mc-muted-foreground)]">Align</span>
            <select
              value={align}
              onChange={(e) => {
                const next = POPOVER_ALIGNS.find((a) => a === e.target.value);
                if (next) setAlign(next);
              }}
              className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2 py-1 text-[var(--mc-foreground)]"
            >
              {POPOVER_ALIGNS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
        </div>
      }
    >
      <Popover>
        <PopoverTrigger className="mc-btn mc-btn--outline mc-btn--md">
          <Settings2 size={15} aria-hidden="true" />
          Configure HUD
        </PopoverTrigger>
        <PopoverContent side={side} align={align}>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-[var(--mc-foreground)]">Telemetry Overlay</p>
            <p className="text-xs leading-relaxed text-[var(--mc-muted-foreground)]">
              Rendered in the browser Top Layer — never clipped by overflow-hidden ancestors.
            </p>
            <div className="flex justify-end pt-1">
              <PopoverClose className="mc-btn mc-btn--monarch mc-btn--sm">Done</PopoverClose>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </ComponentPreview>
  );
}

function DialogHeroDemo() {
  const [open, setOpen] = useState(false);
  const [closeOnBackdrop, setCloseOnBackdrop] = useState(true);
  const [lastAction, setLastAction] = useState('Idle');

  const code = `import { useState } from 'react';
import {
  Button, Dialog, DialogClose, DialogContent,
  DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@monarch/react';

export function DungeonEntryDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="mc-btn mc-btn--monarch mc-btn--md">
        Open System Dialog
      </DialogTrigger>
      <DialogContent closeOnBackdrop={${String(closeOnBackdrop)}}>
        <DialogHeader>
          <DialogTitle>Enter Instant Dungeon?</DialogTitle>
          <DialogDescription>
            Native &lt;dialog&gt;.showModal() traps keyboard focus and restores it to the trigger on close.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose className="mc-btn mc-btn--outline mc-btn--md">Decline</DialogClose>
          <Button variant="monarch" onClick={() => setOpen(false)}>
            Accept Quest
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`;

  return (
    <ComponentPreview
      title="Interactive Dialog"
      filename="DungeonEntryDialog.tsx"
      code={code}
      controls={
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={closeOnBackdrop}
              onChange={(e) => {
                setCloseOnBackdrop(e.target.checked);
              }}
            />
            <span>Close on backdrop click</span>
          </label>
          <span className="font-mono text-[var(--mc-muted-foreground)]">
            Last action: <strong>{lastAction}</strong>
          </span>
        </div>
      }
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className="mc-btn mc-btn--monarch mc-btn--md">
          Open System Dialog
        </DialogTrigger>
        <DialogContent closeOnBackdrop={closeOnBackdrop}>
          <DialogHeader>
            <DialogTitle>Enter Instant Dungeon?</DialogTitle>
            <DialogDescription>
              Native &lt;dialog&gt;.showModal() traps keyboard focus inside the modal and restores
              focus to the trigger button when dismissed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              className="mc-btn mc-btn--outline mc-btn--md"
              onClick={() => {
                setLastAction('Declined');
              }}
            >
              Decline
            </DialogClose>
            <Button
              variant="monarch"
              onClick={() => {
                setLastAction('Accepted');
                setOpen(false);
              }}
            >
              Accept Quest
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ComponentPreview>
  );
}

export const COMPONENT_DOCS: Record<'button' | 'select' | 'popover' | 'dialog', ComponentDocSpec> =
  {
    button: {
      slug: 'button',
      name: 'Button',
      version: '0.1.0',
      status: 'stable',
      description:
        'Primary interactive action control with 7 semantic variants (including corner-bracket Monarch style), 4 sizes, accessible loading state, and optional Canvas VFX / WebAudio SFX.',
      usageCode: `import '@monarch/core/styles.css';
import '@monarch/react/styles.css';
import { Button, MonarchProvider } from '@monarch/react';

export function App() {
  return (
    <MonarchProvider>
      <Button variant="monarch" vfx="brackets">
        Arise
      </Button>
    </MonarchProvider>
  );
}`,
      renderInteractiveHero: () => <ButtonHeroDemo />,
      examples: [
        {
          id: 'variants',
          title: 'All Variants',
          description: 'Seven token-driven variants calibrated for both Dark and Light themes.',
          code: `<div className="flex flex-wrap gap-2">
  <Button variant="monarch">Monarch</Button>
  <Button variant="default">Default</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="ghost">Ghost</Button>
  <Button variant="destructive">Destructive</Button>
  <Button variant="link">Link</Button>
</div>`,
          render: () => (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="monarch">Monarch</Button>
              <Button variant="default">Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
            </div>
          ),
        },
        {
          id: 'sizes-and-loading',
          title: 'Sizes, Icons & Loading State',
          description:
            'Loading buttons expose aria-busy="true", disable re-entry, and keep layout width stable.',
          code: `<div className="flex flex-wrap items-center gap-2">
  <Button size="sm" variant="outline">Small</Button>
  <Button size="md" variant="default">Medium</Button>
  <Button size="lg" variant="monarch">Large</Button>
  <Button size="icon" variant="outline" aria-label="Create item">
    <Plus size={16} aria-hidden="true" />
  </Button>
  <Button loading variant="monarch">Syncing</Button>
</div>`,
          render: () => (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button size="sm" variant="outline">
                Small
              </Button>
              <Button size="md" variant="default">
                Medium
              </Button>
              <Button size="lg" variant="monarch">
                Large
              </Button>
              <Button size="icon" variant="outline" aria-label="Create item">
                <Plus size={16} aria-hidden="true" />
              </Button>
              <Button loading variant="monarch">
                Syncing
              </Button>
            </div>
          ),
        },
      ],
      propsTable: [
        {
          component: 'Button',
          prop: 'variant',
          type: "'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link' | 'monarch'",
          defaultValue: "'default'",
          description: 'Visual style bound to semantic --mc-* tokens.',
        },
        {
          component: 'Button',
          prop: 'size',
          type: "'sm' | 'md' | 'lg' | 'icon'",
          defaultValue: "'md'",
          description: 'Control dimensions; meets 44px touch guidance on coarse pointers.',
        },
        {
          component: 'Button',
          prop: 'loading',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Shows spinner, sets aria-busy="true", and prevents duplicate clicks.',
        },
        {
          component: 'Button',
          prop: 'vfx',
          type: "boolean | 'brackets' | 'ring' | 'sparks' | 'scan'",
          defaultValue: "'brackets' (monarch) / false",
          description: 'Plays an optional MonarchFX effect anchored to the button rect on click.',
        },
        {
          component: 'Button',
          prop: 'sfx',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Plays click/error cue only when MonarchProvider audio is opted-in.',
        },
      ],
      accessibility: [
        'Uses native <button type="button"> by default so accidental form submits do not occur.',
        'All 5 interactive states implemented: default, hover, active, :focus-visible (3:1 ring), and disabled (cursor: not-allowed).',
        'Loading sets aria-busy="true" and disabled without shifting sibling controls.',
        'Icon-only buttons (size="icon") require an accessible aria-label.',
        'Click VFX automatically downgrades or skips under prefers-reduced-motion or motion="off".',
      ],
      customization: {
        summary:
          'Override semantic CSS variables on any ancestor or pass Tailwind classes via className.',
        tokens: [
          '--mc-primary',
          '--mc-primary-foreground',
          '--mc-radius',
          '--mc-glow',
          '--mc-ring',
        ],
        code: `.custom-zone {
  --mc-primary: #10b981;
  --mc-primary-foreground: #031510;
  --mc-radius: 0.75rem;
}`,
      },
      related: [
        { slug: 'dialog', name: 'Dialog' },
        { slug: 'popover', name: 'Popover' },
      ],
    },

    select: {
      slug: 'select',
      name: 'Select',
      version: '0.1.0',
      status: 'stable',
      description:
        'Accessible compound dropdown rendered in the browser Top Layer (Popover API) with roving keyboard navigation, disabled items, invalid state, and native HTML FormData support.',
      usageCode: `import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@monarch/react';

export function RoleField() {
  return (
    <Select defaultValue="assassin" name="role">
      <SelectTrigger aria-label="Class">
        <SelectValue placeholder="Choose class" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="assassin">Assassin</SelectItem>
        <SelectItem value="mage">Shadow Mage</SelectItem>
        <SelectItem value="tank">Tank</SelectItem>
      </SelectContent>
    </Select>
  );
}`,
      renderInteractiveHero: () => <SelectHeroDemo />,
      examples: [
        {
          id: 'form-submission',
          title: 'Native FormData Integration',
          description:
            'Passing name renders a synced hidden input so standard HTML forms and server actions read the selected value automatically.',
          code: `<form onSubmit={handleSubmit}>
  <Select defaultValue="red-gate" name="dungeonGate">
    <SelectTrigger aria-label="Dungeon Gate">
      <SelectValue placeholder="Select gate type" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="blue-gate">Blue Gate (Standard)</SelectItem>
      <SelectItem value="red-gate">Red Gate (Locked)</SelectItem>
      <SelectItem value="double-dungeon">Double Dungeon</SelectItem>
    </SelectContent>
  </Select>
  <Button type="submit" variant="monarch" size="sm">Submit FormData</Button>
</form>`,
          render: () => <SelectFormDemo />,
        },
      ],
      propsTable: [
        {
          component: 'Select',
          prop: 'value / defaultValue',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Controlled or uncontrolled selected option value.',
        },
        {
          component: 'Select',
          prop: 'onValueChange',
          type: '(value: string) => void',
          defaultValue: 'undefined',
          description: 'Invoked when the user picks an enabled option.',
        },
        {
          component: 'Select',
          prop: 'name',
          type: 'string',
          defaultValue: 'undefined',
          description: 'Renders a hidden <input> for native HTML form serialization.',
        },
        {
          component: 'Select',
          prop: 'invalid',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Applies aria-invalid="true" and destructive border token to SelectTrigger.',
        },
        {
          component: 'SelectItem',
          prop: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Skips item during Arrow/Home/End keyboard traversal and prevents selection.',
        },
      ],
      accessibility: [
        'Trigger implements role="combobox" with aria-expanded, aria-controls, and aria-haspopup="listbox".',
        'Dropdown renders role="listbox" in Top Layer with aria-labelledby linked to the trigger.',
        'Full keyboard matrix: ArrowDown, ArrowUp, Home, End, Enter, Space, and Escape with focus restoration to trigger.',
        'Disabled options expose aria-disabled="true" and are skipped by keyboard navigation.',
      ],
      customization: {
        summary: 'Customize surface elevation, focus ring, and selected indicator with tokens.',
        tokens: [
          '--mc-surface-elevated',
          '--mc-border',
          '--mc-primary',
          '--mc-secondary',
          '--mc-destructive',
        ],
        code: `<SelectTrigger className="max-w-sm border-[var(--mc-primary)]">
  <SelectValue placeholder="Pick a region" />
</SelectTrigger>`,
      },
      related: [
        { slug: 'popover', name: 'Popover' },
        { slug: 'button', name: 'Button' },
      ],
    },

    popover: {
      slug: 'popover',
      name: 'Popover',
      version: '0.1.0',
      status: 'stable',
      description:
        'Floating overlay panel powered by the native Popover API (Top Layer) with viewport collision clamping, Escape/outside dismissal, and automatic focus restoration.',
      usageCode: `import {
  Popover, PopoverClose, PopoverContent, PopoverTrigger,
} from '@monarch/react';

export function InfoPopover() {
  return (
    <Popover>
      <PopoverTrigger className="mc-btn mc-btn--outline mc-btn--md">Inspect</PopoverTrigger>
      <PopoverContent side="bottom" align="start">
        <p>Top Layer content never clips behind overflow containers.</p>
        <PopoverClose className="mc-btn mc-btn--monarch mc-btn--sm">Close</PopoverClose>
      </PopoverContent>
    </Popover>
  );
}`,
      renderInteractiveHero: () => <PopoverHeroDemo />,
      examples: [
        {
          id: 'overflow-escape',
          title: 'Escaping overflow-hidden Containers',
          description:
            'Even when mounted inside a tight overflow-hidden card, PopoverContent promotes to the browser Top Layer and remains fully visible.',
          code: `<div className="overflow-hidden rounded border p-4">
  <Popover>
    <PopoverTrigger className="mc-btn mc-btn--secondary mc-btn--sm">
      Open inside overflow-hidden
    </PopoverTrigger>
    <PopoverContent side="top">
      <p className="text-xs">Never clipped by parent overflow: hidden.</p>
    </PopoverContent>
  </Popover>
</div>`,
          render: () => (
            <div className="overflow-hidden rounded-[var(--mc-radius)] border border-dashed border-[var(--mc-border)] bg-[var(--mc-surface)] p-4">
              <Popover>
                <PopoverTrigger className="mc-btn mc-btn--secondary mc-btn--sm">
                  Open inside overflow-hidden
                </PopoverTrigger>
                <PopoverContent side="top">
                  <p className="text-xs text-[var(--mc-foreground)]">
                    Never clipped by parent <code className="font-mono">overflow: hidden</code>.
                  </p>
                </PopoverContent>
              </Popover>
            </div>
          ),
        },
      ],
      propsTable: [
        {
          component: 'Popover',
          prop: 'open / defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Controlled or uncontrolled open state.',
        },
        {
          component: 'Popover',
          prop: 'onOpenChange',
          type: '(open: boolean) => void',
          defaultValue: 'undefined',
          description: 'Fires when opened or dismissed via Escape, outside click, or PopoverClose.',
        },
        {
          component: 'PopoverContent',
          prop: 'side',
          type: "'top' | 'bottom'",
          defaultValue: "'bottom'",
          description:
            'Preferred vertical side relative to trigger with automatic viewport clamping.',
        },
        {
          component: 'PopoverContent',
          prop: 'align',
          type: "'start' | 'center' | 'end'",
          defaultValue: "'start'",
          description: 'Cross-axis alignment against the trigger box.',
        },
        {
          component: 'PopoverContent',
          prop: 'sideOffset',
          type: 'number',
          defaultValue: '6',
          description: 'Pixel gap between trigger and floating surface.',
        },
      ],
      accessibility: [
        'Uses popover="manual" with Top Layer promotion and graceful fallback in JSDOM/older browsers.',
        'PopoverContent exposes role="dialog" labelled by the trigger id via aria-labelledby.',
        'Escape and outside clicks dismiss cleanly and restore keyboard focus to the trigger element.',
      ],
      customization: {
        summary:
          'Adjust popover surface elevation, border glow, and width via CSS tokens or className.',
        tokens: ['--mc-surface-elevated', '--mc-border', '--mc-radius', '--mc-shadow-lg'],
        code: `<PopoverContent className="w-80 border-[var(--mc-primary)]/40">
  ...
</PopoverContent>`,
      },
      related: [
        { slug: 'select', name: 'Select' },
        { slug: 'dialog', name: 'Dialog' },
      ],
    },

    dialog: {
      slug: 'dialog',
      name: 'Dialog',
      version: '0.1.0',
      status: 'stable',
      description:
        'Accessible modal dialog built on the native HTML <dialog>.showModal() Top Layer with circular Tab/Shift+Tab focus trapping, Escape handling, backdrop dismissal, and focus restoration.',
      usageCode: `import {
  Dialog, DialogClose, DialogContent,
  DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@monarch/react';

export function ConfirmModal() {
  return (
    <Dialog>
      <DialogTrigger className="mc-btn mc-btn--monarch mc-btn--md">Open Modal</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Extraction</DialogTitle>
          <DialogDescription>This action updates the active roster.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose className="mc-btn mc-btn--outline mc-btn--md">Cancel</DialogClose>
          <DialogClose className="mc-btn mc-btn--monarch mc-btn--md">Confirm</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
      renderInteractiveHero: () => <DialogHeroDemo />,
      examples: [
        {
          id: 'destructive-confirmation',
          title: 'Destructive Confirmation',
          description:
            'Combine destructive Button styling with DialogClose for irreversible actions.',
          code: `<Dialog>
  <DialogTrigger className="mc-btn mc-btn--destructive mc-btn--md">
    Revoke Guild License
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Revoke Guild License?</DialogTitle>
      <DialogDescription>
        Active raid permits will be suspended immediately.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose className="mc-btn mc-btn--outline mc-btn--md">Keep License</DialogClose>
      <DialogClose className="mc-btn mc-btn--destructive mc-btn--md">Revoke</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
          render: () => (
            <Dialog>
              <DialogTrigger className="mc-btn mc-btn--destructive mc-btn--md">
                <ShieldAlert size={15} aria-hidden="true" />
                Revoke Guild License
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Revoke Guild License?</DialogTitle>
                  <DialogDescription>
                    Active raid permits will be suspended immediately.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose className="mc-btn mc-btn--outline mc-btn--md">
                    Keep License
                  </DialogClose>
                  <DialogClose className="mc-btn mc-btn--destructive mc-btn--md">
                    Revoke
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ),
        },
      ],
      propsTable: [
        {
          component: 'Dialog',
          prop: 'open / defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Controlled or uncontrolled modal visibility.',
        },
        {
          component: 'Dialog',
          prop: 'onOpenChange',
          type: '(open: boolean) => void',
          defaultValue: 'undefined',
          description: 'Invoked whenever the modal opens or closes.',
        },
        {
          component: 'DialogContent',
          prop: 'closeOnBackdrop',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Allows closing when clicking the native modal backdrop.',
        },
        {
          component: 'DialogContent',
          prop: 'showCloseButton',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Renders the top-right accessible close button.',
        },
      ],
      accessibility: [
        'Uses native <dialog>.showModal() for inert background semantics and Top Layer stacking.',
        'Automatically links aria-labelledby to DialogTitle and aria-describedby to DialogDescription.',
        'Traps Tab and Shift+Tab inside focusable modal elements and restores focus to the trigger on close.',
        'Locks document body scrolling while open and cleans up on unmount.',
      ],
      customization: {
        summary: 'Style backdrop opacity, surface tokens, and width via CSS custom properties.',
        tokens: [
          '--mc-surface-elevated',
          '--mc-overlay',
          '--mc-border',
          '--mc-radius-lg',
          '--mc-glow',
          '--mc-shadow-lg',
        ],
        code: `<DialogContent className="max-w-xl">
  ...
</DialogContent>`,
      },
      related: [
        { slug: 'popover', name: 'Popover' },
        { slug: 'button', name: 'Button' },
      ],
    },
  };
