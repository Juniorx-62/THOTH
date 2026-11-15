import { useEffect, useState } from 'react'
import { FolderSearch, Plus } from 'lucide-react'
import { defineComponent, options, toneOptions } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { Spinner, type SpinnerTone, type SpinnerVariant } from './Spinner'
import { Meter, Progress, type ProgressTone } from '../progress/Progress'
import { SkeletonFrom, SkeletonPreset, type SkeletonAnimation } from '../skeleton/Skeleton'
import { EmptyState } from '../empty-state/EmptyState'
import source from './Spinner.tsx?raw'
import progressSource from '../progress/Progress.tsx?raw'
import skeletonSource from '../skeleton/Skeleton.tsx?raw'
import emptySource from '../empty-state/EmptyState.tsx?raw'

interface SpinnerDemoProps {
  variant: SpinnerVariant
  size: 'sm' | 'md' | 'lg'
  tone: SpinnerTone
  label: string
  delay: number
}

export const spinnerDefinition = defineComponent<SpinnerDemoProps>({
  id: 'spinner',
  name: 'Spinner',
  description: 'Indeterminate loaders — ring, dots, bars and THOTH’s own stylus loader — announced as a status.',
  category: 'loaders',
  tags: ['loading', 'busy', 'indeterminate', 'brand'],
  addedAt: '2026-11-14T10:50:00Z',
  files: [{ name: 'Spinner.tsx', source }],
  reference: { label: 'MDN — ARIA status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/status_role' },
  defaultProps: { variant: 'ring', size: 'md', tone: 'primary', label: 'Loading', delay: 0 },
  controls: {
    variant: { type: 'segmented', label: 'Variant', options: options('ring', 'dots', 'bars', 'stylus') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg') },
    tone: { type: 'color', label: 'Tone', options: toneOptions('primary', 'success', 'warning', 'error') },
    label: { type: 'text', label: 'Accessible label' },
    delay: { type: 'number', label: 'Appear after', min: 0, max: 1000, step: 50, unit: 'ms', description: 'Fast responses never flash a spinner' },
  },
  variants: [
    { name: 'Ring', props: { variant: 'ring' } },
    { name: 'Dots', props: { variant: 'dots' } },
    { name: 'Bars', props: { variant: 'bars', tone: 'success' } },
    { name: 'Stylus (brand)', props: { variant: 'stylus', size: 'lg' } },
    { name: 'Delayed (250 ms)', props: { delay: 250 } },
  ],
  Preview: ({ variant, size, tone, label, delay }) => <Spinner key={delay} variant={variant} size={size} tone={tone} label={label} delay={delay} />,
  usage: (p) => `import { Spinner } from './Spinner'\n\n` + jsx('Spinner', { variant: p.variant, size: p.size, tone: p.tone, label: p.label, delay: p.delay }, { defaults: { variant: 'ring', size: 'md', tone: 'primary', label: 'Loading', delay: 0 } }),
  a11y: ['role="status" with an aria-label; decorative SVG is hidden.', 'Animations stop under prefers-reduced-motion (the spinner stays visible).'],
})

interface ProgressDemoProps {
  value: number
  indeterminate: boolean
  size: 'sm' | 'md' | 'lg'
  tone: ProgressTone
  showValue: boolean
  simulate: boolean
  delay: number
  kind: 'progress' | 'meter'
}

export const progressDefinition = defineComponent<ProgressDemoProps>({
  id: 'progress',
  name: 'Progress Bar',
  description: 'Determinate and indeterminate progress with label, percentage readout, semantic tones and a delayed start — plus a Meter for quotas and capacity.',
  category: 'loaders',
  tags: ['upload', 'percentage', 'progressbar', 'meter'],
  addedAt: '2026-11-14T10:52:00Z',
  files: [{ name: 'Progress.tsx', source: progressSource }],
  reference: { label: 'MDN — ARIA progressbar role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role' },
  defaultProps: { value: 64, indeterminate: false, size: 'md', tone: 'primary', showValue: true, simulate: false, delay: 0, kind: 'progress' },
  controls: {
    kind: { type: 'segmented', label: 'Kind', options: options('progress', 'meter'), description: 'Progress = a task finishing; Meter = an amount in a range' },
    value: { type: 'number', label: 'Value', min: 0, max: 100, unit: '%' },
    indeterminate: { type: 'boolean', label: 'Indeterminate' },
    simulate: { type: 'boolean', label: 'Simulate upload', description: 'Animates 0 → 100%' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg') },
    tone: { type: 'color', label: 'Tone', options: toneOptions('primary', 'success', 'warning', 'error', 'accent') },
    showValue: { type: 'boolean', label: 'Show value' },
    delay: { type: 'number', label: 'Delay (indeterminate)', min: 0, max: 1000, step: 50, unit: 'ms', description: 'Hidden until the wait passes this' },
  },
  variants: [
    { name: 'Upload', props: { simulate: true } },
    { name: 'Indeterminate', props: { indeterminate: true } },
    { name: 'Delayed (250 ms)', props: { indeterminate: true, delay: 250 } },
    { name: 'Storage meter', props: { kind: 'meter', value: 92 } },
  ],
  Preview: ({ value, indeterminate, size, tone, showValue, simulate, delay, kind }) => {
    const [run, setRun] = useState(0)
    const [sim, setSim] = useState(0)
    useEffect(() => {
      if (!simulate) return
      setSim(0)
      const id = setInterval(() => setSim((v) => (v >= 100 ? 0 : v + 4)), 160)
      return () => clearInterval(id)
    }, [simulate])
    if (kind === 'meter')
      return (
        <Meter className="w-80 max-w-full" label="Storage" value={(value / 100) * 50} max={50} high={40} valueText={`${((value / 100) * 50).toFixed(1)} of 50 GB`} />
      )
    return (
      <div className="flex w-80 max-w-full flex-col items-center gap-3">
        <div className="h-8 w-full">
          <Progress
            key={run}
            label={simulate ? 'Uploading reference.png' : indeterminate ? 'Loading projects' : 'Storage used'}
            value={indeterminate ? undefined : simulate ? sim : value}
            size={size}
            tone={tone}
            showValue={showValue}
            delay={delay}
          />
        </div>
        {indeterminate && delay > 0 && (
          <button type="button" onClick={() => setRun((r) => r + 1)} className="text-xs text-fg-muted underline underline-offset-2 hover:text-fg">
            Replay the wait
          </button>
        )}
      </div>
    )
  },
  usage: (p) =>
    p.kind === 'meter'
      ? `import { Meter } from './Progress'\n\n` + jsx('Meter', { label: 'Storage', value: 46, max: 50, high: 40, valueText: '46 of 50 GB' })
      : `import { Progress } from './Progress'\n\n` +
        jsx('Progress', { label: 'Storage used', value: p.indeterminate ? undefined : p.value, size: p.size, tone: p.tone, showValue: p.showValue, delay: p.indeterminate && p.delay ? p.delay : undefined }, { defaults: { size: 'md', tone: 'primary' } }),
  a11y: [
    'role="progressbar" with aria-valuenow/min/max; omitted value means indeterminate.',
    'With a delay, quick loads render nothing at all — no flash of a loader that is gone before it can be read.',
    'Meter wraps a native <meter> (min, max, high, optimum) under the visible bar, so assistive tech reports it as a gauge, not a task.',
  ],
})

interface SkeletonDemoProps {
  mode: 'auto' | 'presets'
  preset: 'card' | 'list' | 'profile' | 'table'
  animation: SkeletonAnimation
  rows: number
}

export const skeletonDefinition = defineComponent<SkeletonDemoProps>({
  id: 'skeleton',
  name: 'Skeleton',
  description: 'Automatic skeletons generated from the real content, plus placeholder primitives (rect, circle, text) and four presets — shimmer, pulse or static.',
  category: 'skeletons',
  tags: ['loading', 'placeholder', 'shimmer', 'perceived performance'],
  addedAt: '2026-11-14T10:54:00Z',
  files: [{ name: 'Skeleton.tsx', source: skeletonSource }],
  reference: { label: 'Nielsen Norman Group — Skeleton screens', url: 'https://www.nngroup.com/articles/skeleton-screens/' },
  defaultProps: { mode: 'auto', preset: 'card', animation: 'shimmer', rows: 4 },
  controls: {
    mode: { type: 'segmented', label: 'Mode', options: options('auto', 'presets'), description: 'Auto: the real card becomes its own skeleton' },
    preset: { type: 'segmented', label: 'Preset', options: options('card', 'list', 'profile', 'table') },
    animation: { type: 'segmented', label: 'Animation', options: options('shimmer', 'pulse', 'none') },
    rows: { type: 'number', label: 'Rows', min: 1, max: 8, description: 'List and table presets' },
  },
  variants: [
    { name: 'Automatic', props: { mode: 'auto' } },
    { name: 'Card', props: { mode: 'presets', preset: 'card' } },
    { name: 'List', props: { mode: 'presets', preset: 'list' } },
    { name: 'Profile', props: { mode: 'presets', preset: 'profile' } },
    { name: 'Table', props: { mode: 'presets', preset: 'table', animation: 'pulse' } },
  ],
  Preview: ({ mode, preset, animation, rows }) =>
    mode === 'auto' ? (
      <AutoSkeletonDemo animation={animation} />
    ) : (
      <div className="w-[min(420px,100%)]">
        <SkeletonPreset preset={preset} animation={animation} rows={rows} />
      </div>
    ),
  usage: (p) =>
    p.mode === 'auto'
      ? `import { SkeletonFrom } from './Skeleton'\n\n<SkeletonFrom loading={isLoading}${p.animation !== 'shimmer' ? ` animation="${p.animation}"` : ''}>\n  <ProfileCard user={user ?? placeholderUser} />\n</SkeletonFrom>`
      : `import { SkeletonPreset, Skeleton } from './Skeleton'\n\n` + jsx('SkeletonPreset', { preset: p.preset, animation: p.animation, rows: p.rows }, { defaults: { animation: 'shimmer', rows: 4 } }),
  a11y: [
    'Placeholders are aria-hidden; each preset is a role="status" container with a label.',
    'SkeletonFrom marks the content aria-busy and inert while loading (nothing focusable inside) and announces a status label.',
  ],
})

function AutoSkeletonDemo({ animation }: { animation: SkeletonAnimation }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(t)
  }, [loading])
  return (
    <div className="flex w-[min(400px,100%)] flex-col items-center gap-4">
      <SkeletonFrom loading={loading} animation={animation} label="Loading profile" className="w-full">
        <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <span role="img" aria-label="Ada Okafor" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/14 text-sm font-semibold text-primary-emphasis">
              AO
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm font-medium text-fg">Ada Okafor</span>
              <span className="text-xs text-fg-muted">Design lead · Lisbon</span>
            </div>
          </div>
          <p className="text-sm text-fg-muted">Builds the component library and runs the weekly design critique.</p>
          <div className="flex gap-2">
            <Button size="sm">Message</Button>
            <Button size="sm" variant="secondary">
              View profile
            </Button>
          </div>
        </article>
      </SkeletonFrom>
      <Button size="sm" variant="ghost" onClick={() => setLoading(true)} disabled={loading}>
        {loading ? 'Loading…' : 'Reload'}
      </Button>
    </div>
  )
}

interface EmptyDemoProps {
  variant: 'inline' | 'compact' | 'default' | 'dashed' | 'page'
  title: string
  description: string
  actions: boolean
}

export const emptyStateDefinition = defineComponent<EmptyDemoProps>({
  id: 'empty-state',
  name: 'Empty State',
  description: 'Explains why a view is empty and offers the next step, drawn with THOTH’s concentric “disc” motif — at the scale of a table row, a panel or a whole page.',
  category: 'empty-states',
  tags: ['zero state', 'onboarding', 'no results', 'brand'],
  addedAt: '2026-11-14T10:56:00Z',
  files: [{ name: 'EmptyState.tsx', source: emptySource }],
  reference: { label: 'Nielsen Norman Group — Designing empty states', url: 'https://www.nngroup.com/articles/empty-state-interface-design/' },
  defaultProps: { variant: 'dashed', title: 'No references yet', description: 'Save a site, screenshot or pattern you want to come back to while you build.', actions: true },
  controls: {
    variant: { type: 'select', label: 'Level', options: options('inline', 'compact', 'default', 'dashed', 'page') },
    title: { type: 'text', label: 'Title' },
    description: { type: 'text', label: 'Description' },
    actions: { type: 'boolean', label: 'Actions' },
  },
  variants: [
    { name: 'First run', props: { variant: 'dashed' } },
    { name: 'No results', props: { variant: 'default', title: 'No components match “carosel”', description: 'Check the spelling or clear the category filter.', actions: false } },
    { name: 'Compact', props: { variant: 'compact', title: 'Nothing favourited', description: 'Star items to pin them here.', actions: false } },
    { name: 'Table row', props: { variant: 'inline', title: 'No invoices yet.', description: 'They appear here after the first sale.', actions: false } },
    { name: 'Whole page', props: { variant: 'page', title: 'Start your first project', description: 'Projects hold your components, tokens and references. Create one from scratch or from a template.' } },
  ],
  Preview: ({ variant, title, description, actions }) => (
    <EmptyState
      className={variant === 'page' ? 'w-full' : 'w-[min(480px,100%)]'}
      variant={variant}
      icon={<FolderSearch />}
      title={title}
      description={description}
      actions={
        actions ? (
          <>
            <Button leftIcon={<Plus />}>New reference</Button>
            <Button variant="ghost">Import</Button>
          </>
        ) : undefined
      }
    />
  ),
  usage: (p) =>
    `import { EmptyState } from './EmptyState'\n\n` +
    jsx('EmptyState', { variant: p.variant, title: p.title, description: p.description, icon: { __raw: '<FolderSearch />' }, actions: p.actions ? { __raw: '<Button>New reference</Button>' } : undefined }, { defaults: { variant: 'default' }, multiline: true }),
  a11y: [
    'Uses a real heading for the title so the state is discoverable with heading navigation (h1 at page level).',
    'The inline level is a role="status" line, so a table that empties after filtering is announced.',
  ],
})
