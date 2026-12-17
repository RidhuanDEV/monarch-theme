import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  Badge,
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  GaugeChart,
  Input,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  StatCard,
  Switch,
  SystemPanel,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  type ButtonSize,
  type ButtonVariant,
  type CardVariant,
  type DialogSize,
  type InputSize,
  type PresenceStatus,
  type StatusVariant,
  type TextSize,
  type TextTone,
  type TextWeight,
  type TrendDirection,
} from '@monarch/react';

import { CodeBlock } from '@/components/shared/CodeBlock';

type StageTheme = 'inherit' | 'dark' | 'light';
type StageDensity = 'compact' | 'comfortable' | 'spacious';
type StageDirection = 'ltr' | 'rtl';

interface PlaygroundRenderResult {
  readonly controls: ReactNode;
  readonly preview: ReactNode;
  readonly code: string;
  readonly onReset: () => void;
}

const SAMPLE_TABLE_ROWS = [
  { id: '1', service: 'monarch-docs', region: 'us-east1', latency: 21 },
  { id: '2', service: 'registry-edge', region: 'asia-southeast2', latency: 29 },
  { id: '3', service: 'telemetry-api', region: 'europe-west1', latency: 36 },
] as const;

function usePlaygroundForSlug(slug: string): PlaygroundRenderResult | null {
  // Button state
  const [btnVariant, setBtnVariant] = useState<ButtonVariant>('monarch');
  const [btnSize, setBtnSize] = useState<ButtonSize>('md');
  const [btnLabel, setBtnLabel] = useState('Deploy Revision');
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [btnFullWidth, setBtnFullWidth] = useState(false);

  // Input state
  const [inputSize, setInputSize] = useState<InputSize>('md');
  const [inputPlaceholder, setInputPlaceholder] = useState('operator@monarch.dev');
  const [inputValue, setInputValue] = useState('ridhuan@monarch.dev');
  const [inputClearable, setInputClearable] = useState(true);
  const [inputInvalid, setInputInvalid] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);

  // Checkbox state
  const [chkLabel, setChkLabel] = useState('Require hardware security key');
  const [chkChecked, setChkChecked] = useState(true);
  const [chkIndeterminate, setChkIndeterminate] = useState(false);
  const [chkDisabled, setChkDisabled] = useState(false);

  // Select state
  const [selValue, setSelValue] = useState('us-east1');
  const [selInvalid, setSelInvalid] = useState(false);
  const [selDisabled, setSelDisabled] = useState(false);

  // Dialog state
  const [dlgSize, setDlgSize] = useState<DialogSize>('md');
  const [dlgAlert, setDlgAlert] = useState(false);
  const [dlgEscape, setDlgEscape] = useState(true);

  // Tabs state
  const [tabsOrient, setTabsOrient] = useState<'horizontal' | 'vertical'>('horizontal');
  const [tabsVariant, setTabsVariant] = useState<'default' | 'underline'>('underline');

  // Feedback state
  const [fbVariant, setFbVariant] = useState<StatusVariant>('info');
  const [fbProgress, setFbProgress] = useState(72);
  const [fbDot, setFbDot] = useState(true);

  // Card state
  const [cardVariant, setCardVariant] = useState<CardVariant>('elevated');
  const [cardTrend, setCardTrend] = useState<TrendDirection>('up');
  const [cardPresence, setCardPresence] = useState<PresenceStatus>('online');

  // SystemPanel state
  const [panelHeading, setPanelHeading] = useState('SYSTEM TELEMETRY');
  const [panelBrackets, setPanelBrackets] = useState(true);
  const [panelHatch, setPanelHatch] = useState(true);

  // Typography state
  const [txtSize, setTxtSize] = useState<TextSize>('base');
  const [txtTone, setTxtTone] = useState<TextTone>('default');
  const [txtWeight, setTxtWeight] = useState<TextWeight>('semibold');
  const [txtTruncate, setTxtTruncate] = useState(false);

  // DataTable state
  const [tblDensity, setTblDensity] = useState<StageDensity>('comfortable');
  const [tblSearchable, setTblSearchable] = useState(true);
  const [tblSelectable, setTblSelectable] = useState(true);
  const [tblCsv, setTblCsv] = useState(true);

  // Charts state
  const [chartStacked, setChartStacked] = useState(false);
  const [chartGauge, setChartGauge] = useState(68);

  if (slug === 'button') {
    const propsLines = [
      btnVariant !== 'default' ? `variant="${btnVariant}"` : null,
      btnSize !== 'md' ? `size="${btnSize}"` : null,
      btnLoading ? 'loading' : null,
      btnDisabled ? 'disabled' : null,
      btnFullWidth ? 'fullWidth' : null,
    ].filter((line): line is string => line !== null);

    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Variant</span>
            <Select
              value={btnVariant}
              onValueChange={(val) => {
                const variants: readonly ButtonVariant[] = [
                  'monarch',
                  'default',
                  'secondary',
                  'outline',
                  'ghost',
                  'subtle',
                  'destructive',
                  'success',
                  'warning',
                  'info',
                  'link',
                ];
                const match = variants.find((v) => v === val);
                if (match) setBtnVariant(match);
              }}
            >
              <SelectTrigger aria-label="Playground button variant">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(
                  [
                    'monarch',
                    'default',
                    'secondary',
                    'outline',
                    'ghost',
                    'subtle',
                    'destructive',
                    'success',
                    'warning',
                    'info',
                    'link',
                  ] as const
                ).map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Size</span>
            <Select
              value={btnSize}
              onValueChange={(val) => {
                if (val === 'xs' || val === 'sm' || val === 'md' || val === 'lg' || val === 'xl') {
                  setBtnSize(val);
                }
              }}
            >
              <SelectTrigger aria-label="Playground button size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Label</span>
            <Input
              size="sm"
              aria-label="Playground button label"
              value={btnLabel}
              onValueChange={setBtnLabel}
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <Switch label="Loading" checked={btnLoading} onCheckedChange={setBtnLoading} />
            <Switch label="Disabled" checked={btnDisabled} onCheckedChange={setBtnDisabled} />
            <Switch label="Full Width" checked={btnFullWidth} onCheckedChange={setBtnFullWidth} />
          </div>
        </>
      ),
      preview: (
        <Button
          variant={btnVariant}
          size={btnSize}
          loading={btnLoading}
          disabled={btnDisabled}
          fullWidth={btnFullWidth}
        >
          {btnLabel || 'Action'}
        </Button>
      ),
      code: `<Button${propsLines.length > 0 ? ` ${propsLines.join(' ')}` : ''}>\n  ${btnLabel || 'Action'}\n</Button>`,
      onReset: () => {
        setBtnVariant('monarch');
        setBtnSize('md');
        setBtnLabel('Deploy Revision');
        setBtnLoading(false);
        setBtnDisabled(false);
        setBtnFullWidth(false);
      },
    };
  }

  if (slug === 'input') {
    const propsLines = [
      inputSize !== 'md' ? `size="${inputSize}"` : null,
      `placeholder="${inputPlaceholder}"`,
      inputClearable ? 'clearable' : null,
      inputInvalid ? 'invalid' : null,
      inputDisabled ? 'disabled' : null,
    ].filter((line): line is string => line !== null);

    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Size</span>
            <Select
              value={inputSize}
              onValueChange={(val) => {
                if (val === 'sm' || val === 'md' || val === 'lg') setInputSize(val);
              }}
            >
              <SelectTrigger aria-label="Playground input size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">SM</SelectItem>
                <SelectItem value="md">MD</SelectItem>
                <SelectItem value="lg">LG</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">
              Placeholder
            </span>
            <Input
              size="sm"
              aria-label="Playground placeholder"
              value={inputPlaceholder}
              onValueChange={setInputPlaceholder}
            />
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Switch
              label="Clearable"
              checked={inputClearable}
              onCheckedChange={setInputClearable}
            />
            <Switch label="Invalid" checked={inputInvalid} onCheckedChange={setInputInvalid} />
            <Switch label="Disabled" checked={inputDisabled} onCheckedChange={setInputDisabled} />
          </div>
        </>
      ),
      preview: (
        <div className="w-full max-w-sm">
          <Input
            aria-label="Live input preview"
            size={inputSize}
            value={inputValue}
            onValueChange={setInputValue}
            placeholder={inputPlaceholder}
            clearable={inputClearable}
            invalid={inputInvalid}
            disabled={inputDisabled}
          />
        </div>
      ),
      code: `<Input ${propsLines.join(' ')} />`,
      onReset: () => {
        setInputSize('md');
        setInputPlaceholder('operator@monarch.dev');
        setInputValue('ridhuan@monarch.dev');
        setInputClearable(true);
        setInputInvalid(false);
        setInputDisabled(false);
      },
    };
  }

  if (slug === 'checkbox') {
    const stateVal = chkIndeterminate ? 'indeterminate' : chkChecked;
    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Label</span>
            <Input
              size="sm"
              aria-label="Playground checkbox label"
              value={chkLabel}
              onValueChange={setChkLabel}
            />
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Switch label="Checked" checked={chkChecked} onCheckedChange={setChkChecked} />
            <Switch
              label="Indeterminate"
              checked={chkIndeterminate}
              onCheckedChange={setChkIndeterminate}
            />
            <Switch label="Disabled" checked={chkDisabled} onCheckedChange={setChkDisabled} />
          </div>
        </>
      ),
      preview: (
        <Checkbox
          label={chkLabel}
          checked={stateVal}
          disabled={chkDisabled}
          onCheckedChange={(next) => {
            setChkIndeterminate(false);
            setChkChecked(next);
          }}
        />
      ),
      code: `<Checkbox\n  label="${chkLabel}"\n  checked={${chkIndeterminate ? '"indeterminate"' : String(chkChecked)}}${chkDisabled ? '\n  disabled' : ''}\n/>`,
      onReset: () => {
        setChkLabel('Require hardware security key');
        setChkChecked(true);
        setChkIndeterminate(false);
        setChkDisabled(false);
      },
    };
  }

  if (slug === 'select') {
    return {
      controls: (
        <div className="flex flex-wrap gap-4 pt-1">
          <Switch label="Invalid" checked={selInvalid} onCheckedChange={setSelInvalid} />
          <Switch label="Disabled" checked={selDisabled} onCheckedChange={setSelDisabled} />
        </div>
      ),
      preview: (
        <div className="w-full max-w-xs">
          <Select value={selValue} onValueChange={setSelValue} disabled={selDisabled}>
            <SelectTrigger aria-label="Deployment region" aria-invalid={selInvalid || undefined}>
              <SelectValue placeholder="Choose region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="us-east1">us-east1 (South Carolina)</SelectItem>
              <SelectItem value="asia-southeast2">asia-southeast2 (Jakarta)</SelectItem>
              <SelectItem value="europe-west1">europe-west1 (Belgium)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ),
      code: `<Select value="${selValue}"${selDisabled ? ' disabled' : ''}>\n  <SelectTrigger${selInvalid ? ' aria-invalid' : ''}>\n    <SelectValue placeholder="Choose region" />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="us-east1">us-east1 (South Carolina)</SelectItem>\n  </SelectContent>\n</Select>`,
      onReset: () => {
        setSelValue('us-east1');
        setSelInvalid(false);
        setSelDisabled(false);
      },
    };
  }

  if (slug === 'dialog') {
    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Size</span>
            <Select
              value={dlgSize}
              onValueChange={(val) => {
                if (
                  val === 'sm' ||
                  val === 'md' ||
                  val === 'lg' ||
                  val === 'xl' ||
                  val === 'full'
                ) {
                  setDlgSize(val);
                }
              }}
            >
              <SelectTrigger aria-label="Dialog size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Switch label='role="alertdialog"' checked={dlgAlert} onCheckedChange={setDlgAlert} />
            <Switch label="Close on Escape" checked={dlgEscape} onCheckedChange={setDlgEscape} />
          </div>
        </>
      ),
      preview: (
        <Dialog>
          <DialogTrigger className="mc-btn mc-btn--monarch mc-btn--md">
            Open Configured Dialog ({dlgSize.toUpperCase()})
          </DialogTrigger>
          <DialogContent
            size={dlgSize}
            role={dlgAlert ? 'alertdialog' : 'dialog'}
            closeOnEscape={dlgEscape}
          >
            <DialogHeader>
              <DialogTitle>
                {dlgAlert ? 'Confirm Destructive Action' : 'Dialog Preview'}
              </DialogTitle>
              <DialogDescription>
                Size: {dlgSize.toUpperCase()} · Escape dismiss: {dlgEscape ? 'enabled' : 'disabled'}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose className="mc-btn mc-btn--outline mc-btn--sm">Cancel</DialogClose>
              <DialogClose
                className={`mc-btn mc-btn--sm ${dlgAlert ? 'mc-btn--destructive' : 'mc-btn--default'}`}
              >
                Confirm
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ),
      code: `<Dialog>\n  <DialogTrigger className="mc-btn mc-btn--monarch mc-btn--md">Open</DialogTrigger>\n  <DialogContent size="${dlgSize}" role="${dlgAlert ? 'alertdialog' : 'dialog'}" closeOnEscape={${String(dlgEscape)}}>\n    ...\n  </DialogContent>\n</Dialog>`,
      onReset: () => {
        setDlgSize('md');
        setDlgAlert(false);
        setDlgEscape(true);
      },
    };
  }

  if (slug === 'tabs') {
    return {
      controls: (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">
              Orientation
            </span>
            <Select
              value={tabsOrient}
              onValueChange={(val) => {
                if (val === 'horizontal' || val === 'vertical') setTabsOrient(val);
              }}
            >
              <SelectTrigger aria-label="Tabs orientation">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="horizontal">Horizontal</SelectItem>
                <SelectItem value="vertical">Vertical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Variant</span>
            <Select
              value={tabsVariant}
              onValueChange={(val) => {
                if (val === 'default' || val === 'underline') setTabsVariant(val);
              }}
            >
              <SelectTrigger aria-label="Tabs variant">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="underline">Underline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      ),
      preview: (
        <div className="w-full max-w-md">
          <Tabs defaultValue="overview" orientation={tabsOrient} variant={tabsVariant}>
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
              <TabsTrigger value="audit">Audit</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">Live Monarch cluster overview.</TabsContent>
            <TabsContent value="metrics">P95 latency: 21ms · Error rate: 0.01%.</TabsContent>
            <TabsContent value="audit">Zero unauthorized access attempts.</TabsContent>
          </Tabs>
        </div>
      ),
      code: `<Tabs defaultValue="overview" orientation="${tabsOrient}" variant="${tabsVariant}">\n  <TabsList>\n    <TabsTrigger value="overview">Overview</TabsTrigger>\n  </TabsList>\n  <TabsContent value="overview">...</TabsContent>\n</Tabs>`,
      onReset: () => {
        setTabsOrient('horizontal');
        setTabsVariant('underline');
      },
    };
  }

  if (slug === 'feedback') {
    const progressVariant =
      fbVariant === 'success' || fbVariant === 'warning' || fbVariant === 'destructive'
        ? fbVariant
        : 'primary';
    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Status</span>
            <Select
              value={fbVariant}
              onValueChange={(val) => {
                if (
                  val === 'info' ||
                  val === 'success' ||
                  val === 'warning' ||
                  val === 'destructive'
                ) {
                  setFbVariant(val);
                }
              }}
            >
              <SelectTrigger aria-label="Feedback status variant">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">info</SelectItem>
                <SelectItem value="success">success</SelectItem>
                <SelectItem value="warning">warning</SelectItem>
                <SelectItem value="destructive">destructive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Slider
            label="Progress Value"
            showValue
            min={0}
            max={100}
            value={fbProgress}
            formatValue={(v) => `${String(v)}%`}
            onValueChange={setFbProgress}
          />
          <Switch label="Badge Status Dot" checked={fbDot} onCheckedChange={setFbDot} />
        </>
      ),
      preview: (
        <div className="flex w-full max-w-md flex-col gap-3">
          <div className="flex items-center gap-2">
            <Badge variant={fbVariant} dot={fbDot}>
              {fbVariant.toUpperCase()}
            </Badge>
            <span className="font-mono text-xs text-[var(--mc-muted-foreground)]">
              Progress {fbProgress}%
            </span>
          </div>
          <Progress value={fbProgress} variant={progressVariant} />
          <Alert variant={fbVariant}>
            <AlertTitle>System Status: {fbVariant.toUpperCase()}</AlertTitle>
            <AlertDescription>
              Live status banner synchronized with Monarch semantic tokens.
            </AlertDescription>
          </Alert>
        </div>
      ),
      code: `<Badge variant="${fbVariant}"${fbDot ? ' dot' : ''}>${fbVariant.toUpperCase()}</Badge>\n<Progress value={${String(fbProgress)}} variant="${progressVariant}" />\n<Alert variant="${fbVariant}">...</Alert>`,
      onReset: () => {
        setFbVariant('info');
        setFbProgress(72);
        setFbDot(true);
      },
    };
  }

  if (slug === 'card') {
    return {
      controls: (
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Card</span>
            <Select
              value={cardVariant}
              onValueChange={(val) => {
                if (val === 'default' || val === 'elevated' || val === 'outline') {
                  setCardVariant(val);
                }
              }}
            >
              <SelectTrigger aria-label="Card variant">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">default</SelectItem>
                <SelectItem value="elevated">elevated</SelectItem>
                <SelectItem value="outline">outline</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Trend</span>
            <Select
              value={cardTrend}
              onValueChange={(val) => {
                if (val === 'up' || val === 'down' || val === 'neutral') setCardTrend(val);
              }}
            >
              <SelectTrigger aria-label="StatCard trend">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="up">up</SelectItem>
                <SelectItem value="down">down</SelectItem>
                <SelectItem value="neutral">neutral</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Presence</span>
            <Select
              value={cardPresence}
              onValueChange={(val) => {
                if (val === 'online' || val === 'busy' || val === 'away' || val === 'offline') {
                  setCardPresence(val);
                }
              }}
            >
              <SelectTrigger aria-label="Avatar presence">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="online">online</SelectItem>
                <SelectItem value="busy">busy</SelectItem>
                <SelectItem value="away">away</SelectItem>
                <SelectItem value="offline">offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      ),
      preview: (
        <div className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
          <StatCard label="Throughput" value="68.4k/m" delta="+12.4%" trend={cardTrend} />
          <Card variant={cardVariant}>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <Avatar alt="Alya Pratama" status={cardPresence} />
                <div>
                  <CardTitle>Alya Pratama</CardTitle>
                  <CardDescription>{cardPresence}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>Principal SRE · us-east1</CardContent>
          </Card>
        </div>
      ),
      code: `<StatCard label="Throughput" value="68.4k/m" delta="+12.4%" trend="${cardTrend}" />\n<Card variant="${cardVariant}">\n  <Avatar alt="Alya Pratama" status="${cardPresence}" />\n</Card>`,
      onReset: () => {
        setCardVariant('elevated');
        setCardTrend('up');
        setCardPresence('online');
      },
    };
  }

  if (slug === 'system-panel') {
    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Title</span>
            <Input
              size="sm"
              aria-label="SystemPanel title"
              value={panelHeading}
              onValueChange={setPanelHeading}
            />
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Switch
              label="Corner Brackets"
              checked={panelBrackets}
              onCheckedChange={setPanelBrackets}
            />
            <Switch label="Status Badge" checked={panelHatch} onCheckedChange={setPanelHatch} />
          </div>
        </>
      ),
      preview: (
        <SystemPanel
          title={panelHeading}
          brackets={panelBrackets}
          status={
            panelHatch ? (
              <Badge variant="success" dot>
                ONLINE
              </Badge>
            ) : undefined
          }
          className="w-full max-w-md"
        >
          Monarch HUD panel with live token-driven corner brackets and hatch geometry.
        </SystemPanel>
      ),
      code: `<SystemPanel title="${panelHeading}" brackets={${String(panelBrackets)}}>\n  ...\n</SystemPanel>`,
      onReset: () => {
        setPanelHeading('SYSTEM TELEMETRY');
        setPanelBrackets(true);
        setPanelHatch(true);
      },
    };
  }

  if (slug === 'typography') {
    return {
      controls: (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Select
              value={txtSize}
              onValueChange={(v) => {
                if (v === 'xs' || v === 'sm' || v === 'base' || v === 'lg' || v === 'xl') {
                  setTxtSize(v);
                }
              }}
            >
              <SelectTrigger aria-label="Text size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(['xs', 'sm', 'base', 'lg', 'xl'] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={txtTone}
              onValueChange={(v) => {
                if (
                  v === 'default' ||
                  v === 'muted' ||
                  v === 'primary' ||
                  v === 'success' ||
                  v === 'warning' ||
                  v === 'destructive'
                ) {
                  setTxtTone(v);
                }
              }}
            >
              <SelectTrigger aria-label="Text tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(
                  ['default', 'muted', 'primary', 'success', 'warning', 'destructive'] as const
                ).map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={txtWeight}
              onValueChange={(v) => {
                if (v === 'normal' || v === 'medium' || v === 'semibold' || v === 'bold') {
                  setTxtWeight(v);
                }
              }}
            >
              <SelectTrigger aria-label="Text weight">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(['normal', 'medium', 'semibold', 'bold'] as const).map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Switch
            label="Truncate overflow"
            checked={txtTruncate}
            onCheckedChange={setTxtTruncate}
          />
        </>
      ),
      preview: (
        <div className="w-full max-w-xs">
          <Text size={txtSize} tone={txtTone} weight={txtWeight} truncate={txtTruncate}>
            Monarch Theme enterprise typography scales cleanly across dark, light, and high-contrast
            modes.
          </Text>
        </div>
      ),
      code: `<Text size="${txtSize}" tone="${txtTone}" weight="${txtWeight}"${txtTruncate ? ' truncate' : ''}>\n  Monarch Theme enterprise typography...\n</Text>`,
      onReset: () => {
        setTxtSize('base');
        setTxtTone('default');
        setTxtWeight('semibold');
        setTxtTruncate(false);
      },
    };
  }

  if (slug === 'data-table') {
    return {
      controls: (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--mc-muted-foreground)]">Density</span>
            <Select
              value={tblDensity}
              onValueChange={(v) => {
                if (v === 'compact' || v === 'comfortable' || v === 'spacious') setTblDensity(v);
              }}
            >
              <SelectTrigger aria-label="Table density">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compact">compact</SelectItem>
                <SelectItem value="comfortable">comfortable</SelectItem>
                <SelectItem value="spacious">spacious</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <Switch label="Searchable" checked={tblSearchable} onCheckedChange={setTblSearchable} />
            <Switch label="Selectable" checked={tblSelectable} onCheckedChange={setTblSelectable} />
            <Switch label="CSV Export" checked={tblCsv} onCheckedChange={setTblCsv} />
          </div>
        </>
      ),
      preview: (
        <div className="w-full">
          <DataTable
            data={SAMPLE_TABLE_ROWS}
            getRowId={(r) => r.id}
            density={tblDensity}
            searchable={tblSearchable}
            selectable={tblSelectable}
            enableCsvExport={tblCsv}
            columns={[
              { id: 'service', header: 'Service', accessor: (r) => r.service, sortable: true },
              { id: 'region', header: 'Region', accessor: (r) => r.region, sortable: true },
              {
                id: 'latency',
                header: 'P95 (ms)',
                accessor: (r) => r.latency,
                sortable: true,
                align: 'end',
              },
            ]}
          />
        </div>
      ),
      code: `<DataTable\n  data={rows}\n  columns={columns}\n  getRowId={(r) => r.id}\n  density="${tblDensity}"\n  searchable={${String(tblSearchable)}}\n  selectable={${String(tblSelectable)}}\n  enableCsvExport={${String(tblCsv)}}\n/>`,
      onReset: () => {
        setTblDensity('comfortable');
        setTblSearchable(true);
        setTblSelectable(true);
        setTblCsv(true);
      },
    };
  }

  if (slug === 'charts') {
    return {
      controls: (
        <>
          <Switch label="Stacked Bars" checked={chartStacked} onCheckedChange={setChartStacked} />
          <Slider
            label="Gauge Saturation"
            showValue
            min={0}
            max={100}
            value={chartGauge}
            formatValue={(v) => `${String(v)}%`}
            onValueChange={setChartGauge}
          />
        </>
      ),
      preview: (
        <div className="grid w-full items-center gap-4 sm:grid-cols-2">
          <BarChart
            labels={['Q1', 'Q2', 'Q3', 'Q4']}
            stacked={chartStacked}
            series={[
              { id: 'api', label: 'API', values: [42, 58, 64, 81] },
              { id: 'edge', label: 'Edge', values: [28, 36, 44, 52] },
            ]}
          />
          <div className="flex justify-center">
            <GaugeChart value={chartGauge} label="Cluster Load" />
          </div>
        </div>
      ),
      code: `<BarChart labels={['Q1', 'Q2', 'Q3', 'Q4']} series={series} stacked={${String(chartStacked)}} />\n<GaugeChart value={${String(chartGauge)}} label="Cluster Load" />`,
      onReset: () => {
        setChartStacked(false);
        setChartGauge(68);
      },
    };
  }

  return null;
}

export function LivePropPlayground(props: { readonly slug: string; readonly name: string }) {
  const { slug, name } = props;
  const [stageTheme, setStageTheme] = useState<StageTheme>('inherit');
  const [stageDensity, setStageDensity] = useState<StageDensity>('comfortable');
  const [stageDir, setStageDir] = useState<StageDirection>('ltr');

  const config = usePlaygroundForSlug(slug);
  if (!config) return null;

  return (
    <section
      aria-label={`${name} Live Prop Playground`}
      className="overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mc-border)] bg-[var(--mc-muted)]/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} aria-hidden="true" className="text-[var(--mc-primary)]" />
          <span className="font-[var(--mc-font-display)] text-sm font-semibold text-[var(--mc-foreground)]">
            Live Prop Playground
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-28">
            <Select
              value={stageTheme}
              onValueChange={(v) => {
                if (v === 'inherit' || v === 'dark' || v === 'light') setStageTheme(v);
              }}
            >
              <SelectTrigger aria-label="Playground stage theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inherit">Theme: Auto</SelectItem>
                <SelectItem value="dark">Theme: Dark</SelectItem>
                <SelectItem value="light">Theme: Light</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-32">
            <Select
              value={stageDensity}
              onValueChange={(v) => {
                if (v === 'compact' || v === 'comfortable' || v === 'spacious') setStageDensity(v);
              }}
            >
              <SelectTrigger aria-label="Playground stage density">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compact">Compact</SelectItem>
                <SelectItem value="comfortable">Comfortable</SelectItem>
                <SelectItem value="spacious">Spacious</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            size="sm"
            variant={stageDir === 'rtl' ? 'default' : 'outline'}
            onClick={() => {
              setStageDir((prev) => (prev === 'ltr' ? 'rtl' : 'ltr'));
            }}
          >
            {stageDir.toUpperCase()}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Reset playground props"
            onClick={() => {
              config.onReset();
              setStageTheme('inherit');
              setStageDensity('comfortable');
              setStageDir('ltr');
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
        <div
          data-mc-theme={stageTheme === 'inherit' ? undefined : stageTheme}
          data-mc-density={stageDensity}
          dir={stageDir}
          className="flex min-h-[200px] items-center justify-center bg-[var(--mc-background)] p-6 text-[var(--mc-foreground)]"
        >
          {config.preview}
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--mc-border)] bg-[var(--mc-surface)] p-4 lg:border-t-0 lg:border-s">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--mc-muted-foreground)]">
            Live Props
          </span>
          {config.controls}
        </div>
      </div>

      <div className="border-t border-[var(--mc-border)]">
        <CodeBlock code={config.code} language="tsx" filename={`${slug}-playground.tsx`} />
      </div>
    </section>
  );
}
