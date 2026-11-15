import { useState } from 'react'
import { Copy, Download, FileText, Pencil, Share2, Trash2 } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ContextMenu } from './ContextMenu'
import { HoverCard } from '../hover-card/HoverCard'
import { Tour } from '../tour/Tour'
import { Timeline, type TimelineEvent } from '../timeline/Timeline'
import { BannerQueue, type SystemBanner } from '../banner-queue/BannerQueue'
import { Avatar } from '../avatar/Avatar'
import { Button } from '../button/Button'
import source from './ContextMenu.tsx?raw'
import hoverSource from '../hover-card/HoverCard.tsx?raw'
import tourSource from '../tour/Tour.tsx?raw'
import timelineSource from '../timeline/Timeline.tsx?raw'
import bannerSource from '../banner-queue/BannerQueue.tsx?raw'
import floating from '../_shared/floating.ts?raw'

const ADDED = '2026-11-15T19:30:00Z'

/* ---------------------------------------------------------------------- */

function ContextDemo({ destructive }: { destructive: boolean }) {
  const [last, setLast] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-center gap-3">
      <ContextMenu
        label="File: design-review.fig"
        items={[
          { label: 'Open', icon: <FileText />, shortcut: 'Enter', onSelect: () => setLast('Open') },
          { label: 'Rename', icon: <Pencil />, shortcut: 'F2', onSelect: () => setLast('Rename') },
          { label: 'Duplicate', icon: <Copy />, shortcut: 'Ctrl D', onSelect: () => setLast('Duplicate') },
          { label: 'Share…', icon: <Share2 />, onSelect: () => setLast('Share') },
          { label: 'Download', icon: <Download />, disabled: true, onSelect: () => setLast('Download') },
          ...(destructive ? [{ type: 'separator' as const }, { label: 'Move to trash', icon: <Trash2 />, destructive: true, onSelect: () => setLast('Move to trash') }] : []),
        ]}
        className="rounded-xl"
      >
        <div className="flex w-64 flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-8 text-center">
          <FileText className="size-6 text-fg-subtle" aria-hidden />
          <span className="text-sm font-medium text-fg">design-review.fig</span>
          <span className="text-xs text-fg-subtle">Right-click, or focus and press Shift+F10</span>
        </div>
      </ContextMenu>
      <p className="h-4 font-mono text-xs text-fg-subtle" aria-live="polite">
        {last && `→ ${last}`}
      </p>
    </div>
  )
}

export const contextMenuDefinition = defineComponent<{ destructive: boolean }>({
  id: 'context-menu',
  name: 'Context Menu',
  description: 'Right-click menu that opens at the pointer — or from the keyboard with Shift+F10 — with shortcuts, disabled and destructive items, kept inside the viewport.',
  category: 'dropdowns',
  tags: ['right click', 'menu', 'shift+f10', 'keyboard', 'files'],
  addedAt: ADDED,
  files: [{ name: 'ContextMenu.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Menu', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/' },
  defaultProps: { destructive: true },
  controls: { destructive: { type: 'boolean', label: 'Destructive item' } },
  variants: [
    { name: 'File actions', props: {} },
    { name: 'Without destructive item', props: { destructive: false } },
  ],
  Preview: (p) => <ContextDemo {...p} />,
  usage: () =>
    `import { ContextMenu } from './ContextMenu'\n\n<ContextMenu\n  label="File: design-review.fig"\n  items={[\n    { label: 'Rename', icon: <Pencil />, shortcut: 'F2', onSelect: rename },\n    { type: 'separator' },\n    { label: 'Move to trash', icon: <Trash2 />, destructive: true, onSelect: trash },\n  ]}\n>\n  <FileCard file={file} />\n</ContextMenu>`,
  a11y: [
    'The area is focusable and announces that it has a menu; Shift+F10 or the Menu key opens it without a mouse.',
    'role="menu" with aria-activedescendant: ↑/↓/Home/End move, letters jump, Enter selects, Escape/Tab close and return focus.',
    'Never put the only way to do something in a context menu — mirror its actions in visible UI.',
  ],
})

/* ---------------------------------------------------------------------- */

export const hoverCardDefinition = defineComponent<{ side: 'bottom' | 'top' | 'right'; delay: number }>({
  id: 'hover-card',
  name: 'Hover Card',
  description: 'Preview card for links to people or records — opens after a short hover or on focus, stays while the pointer is over it, never on touch.',
  category: 'popovers',
  tags: ['preview', 'profile', 'mention', 'hover', 'popover'],
  addedAt: ADDED,
  files: [
    { name: 'HoverCard.tsx', source: hoverSource },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WCAG 1.4.13 — Content on hover or focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html' },
  defaultProps: { side: 'bottom', delay: 450 },
  controls: {
    side: { type: 'segmented', label: 'Side', options: options('bottom', 'top', 'right') },
    delay: { type: 'number', label: 'Open delay', min: 0, max: 1200, step: 50, unit: 'ms' },
  },
  variants: [
    { name: 'Profile preview', props: {} },
    { name: 'Instant', props: { delay: 0 } },
  ],
  Preview: ({ side, delay }) => (
    <p className="max-w-sm text-sm text-fg-muted">
      Reviewed by{' '}
      <HoverCard
        side={side}
        openDelay={delay}
        content={
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar name="Grace Hopper" size="md" status="online" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-fg">Grace Hopper</span>
                <span className="text-xs text-fg-subtle">Staff engineer · Compilers</span>
              </div>
            </div>
            <p className="text-sm text-fg-muted">Owns the build pipeline. Usually replies within an hour.</p>
            <span className="font-mono text-2xs text-fg-subtle">Local time 14:20 · Arlington</span>
          </div>
        }
      >
        <a href="#grace" onClick={(e) => e.preventDefault()} className="font-medium text-primary-emphasis underline-offset-2 hover:underline">
          @grace
        </a>
      </HoverCard>{' '}
      before the release went out.
    </p>
  ),
  usage: (p) =>
    `import { HoverCard } from './HoverCard'\n\n` +
    jsx('HoverCard', { content: raw('<ProfilePreview user={grace} />'), side: p.side, openDelay: p.delay }, { defaults: { side: 'bottom', openDelay: 450 }, children: '<a href="/people/grace">@grace</a>', multiline: true }),
  a11y: [
    'Opens on keyboard focus too, and Escape dismisses it (WCAG 1.4.13: dismissible, hoverable, persistent).',
    'The card describes the trigger (aria-describedby); the link itself still works and goes to the full page.',
    'Touch is ignored on purpose — a tap simply follows the link.',
  ],
})

/* ---------------------------------------------------------------------- */

function TourDemo() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  return (
    <div className="flex w-[min(460px,100%)] flex-col gap-4">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
        <span id="tour-demo-search" className="flex h-8 flex-1 items-center rounded-md border border-border px-2.5 text-sm text-fg-subtle">
          Search projects…
        </span>
        <span id="tour-demo-new" className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-fg">
          New project
        </span>
      </div>
      <div id="tour-demo-list" className="grid grid-cols-2 gap-2">
        {['Marketing site', 'Billing service'].map((p) => (
          <div key={p} className="rounded-lg border border-border bg-surface p-3 text-sm">
            {p}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => {
            setResult(null)
            setOpen(true)
          }}
        >
          Start tour
        </Button>
        <span className="font-mono text-xs text-fg-subtle" aria-live="polite">
          {result}
        </span>
      </div>
      <Tour
        open={open}
        onClose={(done) => {
          setOpen(false)
          setResult(done ? '→ Tour completed' : '→ Tour skipped')
        }}
        steps={[
          { target: '#tour-demo-search', title: 'Find anything', body: 'Search projects by name, owner or tag. Ctrl+K works from any page.' },
          { target: '#tour-demo-new', title: 'Start a project', body: 'Create one from scratch or from a template — you can rename it later.' },
          { target: '#tour-demo-list', title: 'Your projects', body: 'Everything you own or were invited to. Hover a card for its last deploy.' },
        ]}
      />
    </div>
  )
}

export const tourDefinition = defineComponent<Record<string, never>>({
  id: 'guided-tour',
  name: 'Guided Tour',
  description: 'Step-by-step product tour: a spotlight on the current element, a small dialog beside it, Back/Next with ←/→, and Skip that never traps anyone.',
  category: 'popovers',
  tags: ['onboarding', 'walkthrough', 'coach marks', 'spotlight'],
  addedAt: ADDED,
  files: [{ name: 'Tour.tsx', source: tourSource }],
  reference: { label: 'Nielsen Norman Group — Onboarding tutorials', url: 'https://www.nngroup.com/articles/onboarding-tutorials/' },
  defaultProps: {},
  controls: {},
  variants: [],
  Preview: () => <TourDemo />,
  usage: () =>
    `import { Tour } from './Tour'\n\n<Tour\n  open={open}\n  onClose={(completed) => { setOpen(false); markSeen(completed) }}\n  steps={[\n    { target: '#search', title: 'Find anything', body: 'Search by name, owner or tag.' },\n    { target: '#new-project', title: 'Start a project', body: 'From scratch or a template.' },\n  ]}\n/>`,
  a11y: [
    'Each step is a labelled, non-modal dialog that receives focus; “Step 2 of 3” is announced politely.',
    '←/→ step, Escape or Skip ends the tour at any point, and focus returns to where the person was.',
    'Offer tours, don’t force them — and never put information only inside a tour.',
  ],
})

/* ---------------------------------------------------------------------- */

const deploy: TimelineEvent[] = [
  { id: '1', title: 'Build queued', time: '14:02', state: 'done' },
  { id: '2', title: 'Dependencies installed', description: '1,284 packages in 18 s', time: '14:02', state: 'done' },
  { id: '3', title: 'Running tests', description: '412 of 530 passed so far', time: '14:03', state: 'current' },
  { id: '4', title: 'Deploy to production', state: 'upcoming' },
]
const failed: TimelineEvent[] = deploy.map((e) =>
  e.id === '3' ? { ...e, state: 'failed', description: '2 tests failed in billing/invoice.test.ts' } : e,
)
const activity: TimelineEvent[] = [
  { id: 'a', title: 'Grace approved the design review', time: '2h ago', marker: <Avatar name="Grace Hopper" size="xs" /> },
  { id: 'b', title: 'Alan commented on “Pricing page”', description: '“Can we show the yearly saving in money, not %?”', time: '4h ago', marker: <Avatar name="Alan Turing" size="xs" /> },
  { id: 'c', title: 'Ada created the project', time: 'Yesterday', marker: <Avatar name="Ada Okafor" size="xs" /> },
]

export const timelineDefinition = defineComponent<{ kind: 'progress' | 'failed' | 'activity' }>({
  id: 'timeline',
  name: 'Timeline',
  description: 'Vertical sequence for processes (deploys, orders, onboarding) and activity feeds — each step states its status in words, not just colour.',
  category: 'navigation',
  tags: ['activity', 'feed', 'history', 'status', 'process'],
  addedAt: ADDED,
  files: [{ name: 'Timeline.tsx', source: timelineSource }],
  reference: { label: 'MDN — <ol> (ordered list)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol' },
  defaultProps: { kind: 'progress' },
  controls: { kind: { type: 'segmented', label: 'Content', options: options('progress', 'failed', 'activity') } },
  variants: [
    { name: 'Deploy in progress', props: { kind: 'progress' } },
    { name: 'Failed step', props: { kind: 'failed' } },
    { name: 'Activity feed', props: { kind: 'activity' } },
  ],
  Preview: ({ kind }) => (
    <div className="w-[min(380px,100%)]">
      <Timeline
        label={kind === 'activity' ? 'Recent activity' : 'Deploy progress'}
        variant={kind === 'activity' ? 'activity' : 'progress'}
        events={kind === 'activity' ? activity : kind === 'failed' ? failed : deploy}
      />
    </div>
  ),
  usage: (p) =>
    `import { Timeline } from './Timeline'\n\n` +
    jsx('Timeline', { label: p.kind === 'activity' ? 'Recent activity' : 'Deploy progress', variant: p.kind === 'activity' ? 'activity' : 'progress', events: raw('events') }, { defaults: { variant: 'activity' } }),
  a11y: [
    'A labelled ordered list; the current step has aria-current="step".',
    'Every event says its state in words for screen readers (“— failed”), colour and icons are extra.',
  ],
})

/* ---------------------------------------------------------------------- */

const initialBanners: SystemBanner[] = [
  { id: 'card', tone: 'critical', message: 'Your last payment failed — update the card to keep projects online.', short: 'Payment failed', action: { label: 'Update card', onClick: () => {} } },
  { id: 'maint', tone: 'maintenance', message: 'Scheduled maintenance Sunday 02:00–03:00 UTC. Deploys pause during the window.', short: 'Maintenance Sunday 02:00 UTC', dismissible: true },
  { id: 'seats', tone: 'warning', message: 'You are using 9 of 10 seats.', action: { label: 'Add seats', onClick: () => {} }, dismissible: true },
  { id: 'new', tone: 'info', message: 'New: export any table to CSV from its menu.', dismissible: true },
]

function BannerDemo() {
  const [banners, setBanners] = useState(initialBanners)
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-background">
        <BannerQueue banners={banners} onDismiss={(id) => setBanners((b) => b.filter((x) => x.id !== id))} />
        <div className="flex h-24 items-center justify-center text-sm text-fg-subtle">App content</div>
      </div>
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setBanners(initialBanners)}>
        Reset banners
      </Button>
    </div>
  )
}

export const bannerQueueDefinition = defineComponent<Record<string, never>>({
  id: 'banner-queue',
  name: 'Banner Queue',
  description: 'Account-wide banners in one slot: the most urgent first, the rest behind “1 of 4” arrows, shorter text on narrow screens and critical ones not dismissible.',
  category: 'alerts',
  tags: ['system banner', 'announcement', 'maintenance', 'billing', 'queue'],
  addedAt: ADDED,
  files: [{ name: 'BannerQueue.tsx', source: bannerSource }],
  reference: { label: 'WAI-ARIA APG — Alert', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/' },
  defaultProps: {},
  controls: {},
  variants: [],
  layout: 'fill',
  Preview: () => <BannerDemo />,
  usage: () =>
    `import { BannerQueue } from './BannerQueue'\n\n<BannerQueue\n  banners={[\n    { id: 'card', tone: 'critical', message: 'Your last payment failed.', action: { label: 'Update card', onClick: openBilling } },\n    { id: 'maint', tone: 'maintenance', message: 'Maintenance Sunday 02:00 UTC.', dismissible: true },\n  ]}\n  onDismiss={dismiss}\n/>`,
  a11y: [
    'Critical messages use role="alert", the others role="status", inside a labelled region.',
    'Only one banner is visible at a time; the arrows are labelled buttons and the position reads “2 of 4”.',
    'Tone is also announced in words (“Critical:”) before the message.',
  ],
})
