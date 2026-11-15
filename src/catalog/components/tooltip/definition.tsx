import { useState } from 'react'
import { Bold, Italic, Link2, Settings2, Underline } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { TextField } from '../input/Input'
import { Switch } from '../switch/Switch'
import { Tooltip } from './Tooltip'
import { Popover } from '../popover/Popover'
import type { Side, Align } from '../_shared/floating'
import source from './Tooltip.tsx?raw'
import popoverSource from '../popover/Popover.tsx?raw'
import floating from '../_shared/floating.ts?raw'

interface TooltipDemoProps {
  side: Side
  delay: number
  shortcut: boolean
  content: string
  skipDelay: number
}

export const tooltipDefinition = defineComponent<TooltipDemoProps>({
  id: 'tooltip',
  name: 'Tooltip',
  description: 'Hover/focus label with optional shortcut hint, viewport flipping and Escape dismissal. Shows instantly on keyboard focus, and neighbours open instantly while one is warm.',
  category: 'tooltips',
  tags: ['hint', 'label', 'shortcut', 'hover', 'toolbar', 'warm-up'],
  addedAt: '2026-11-14T10:34:00Z',
  files: [
    { name: 'Tooltip.tsx', source },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Tooltip', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/' },
  defaultProps: { side: 'top', delay: 350, shortcut: true, content: 'Bold', skipDelay: 400 },
  controls: {
    content: { type: 'text', label: 'Text (first button)' },
    side: { type: 'segmented', label: 'Side', options: options('top', 'right', 'bottom', 'left') },
    delay: { type: 'number', label: 'Hover delay', min: 0, max: 1200, step: 50, unit: 'ms' },
    shortcut: { type: 'boolean', label: 'Shortcut hint' },
    skipDelay: { type: 'number', label: 'Warm-up window', min: 0, max: 1500, step: 50, unit: 'ms', description: 'After one closes, the next opens instantly. 0 turns it off.' },
  },
  variants: [
    { name: 'Toolbar', props: { side: 'top' } },
    { name: 'No warm-up', props: { skipDelay: 0 } },
    { name: 'Instant', props: { delay: 0 } },
    { name: 'Below', props: { side: 'bottom', shortcut: false } },
  ],
  Preview: ({ side, delay, shortcut, content, skipDelay }) => {
    const tools = [
      { icon: <Bold />, label: content || 'Bold', key: 'Ctrl B' },
      { icon: <Italic />, label: 'Italic', key: 'Ctrl I' },
      { icon: <Underline />, label: 'Underline', key: 'Ctrl U' },
      { icon: <Link2 />, label: 'Insert link', key: 'Ctrl K' },
    ]
    return (
      <div role="toolbar" aria-label="Formatting" className="flex gap-0.5 rounded-lg border border-border bg-surface p-1 shadow-sm">
        {tools.map((t) => (
          <Tooltip key={t.label} content={t.label} side={side} delay={delay} skipDelay={skipDelay} shortcut={shortcut ? t.key : undefined}>
            <Button variant="ghost" size="icon-sm" aria-label={t.label}>
              {t.icon}
            </Button>
          </Tooltip>
        ))}
      </div>
    )
  },
  usage: (p) =>
    `import { Tooltip } from './Tooltip'\n\n` +
    jsx('Tooltip', { content: p.content, side: p.side, delay: p.delay, skipDelay: p.skipDelay, shortcut: p.shortcut ? 'Ctrl B' : undefined }, {
      defaults: { side: 'top', delay: 350, skipDelay: 400 },
      children: '<Button size="icon" aria-label="Bold"><Bold /></Button>',
    }),
  a11y: [
    'Never put essential information only in a tooltip.',
    'Linked with aria-describedby while visible; Escape hides it without moving focus.',
    'The warm-up window is shared by every tooltip on the page: sweep the toolbar and each label appears at once.',
  ],
})

interface PopoverDemoProps {
  side: Side
  align: Align
  label: string
  sheetBelow: number
}

export const popoverDefinition = defineComponent<PopoverDemoProps>({
  id: 'popover',
  name: 'Popover',
  description: 'Floating panel for quick settings and inline forms; moves focus inside, returns it on close, and can become a bottom sheet on phones.',
  category: 'popovers',
  tags: ['floating', 'panel', 'inline form', 'settings', 'bottom sheet', 'mobile'],
  addedAt: '2026-11-14T10:36:00Z',
  files: [
    { name: 'Popover.tsx', source: popoverSource },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'MDN — Popover API concepts', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API' },
  defaultProps: { side: 'bottom', align: 'center', label: 'Preview settings', sheetBelow: 640 },
  controls: {
    side: { type: 'segmented', label: 'Side', options: options('top', 'right', 'bottom', 'left') },
    align: { type: 'segmented', label: 'Align', options: options('start', 'center', 'end') },
    label: { type: 'text', label: 'Accessible label' },
    sheetBelow: { type: 'number', label: 'Sheet below', min: 0, max: 1200, step: 40, unit: 'px', description: 'Viewport width under which it opens as a bottom sheet. 0 = always anchored.' },
  },
  variants: [
    { name: 'Below', props: { side: 'bottom' } },
    { name: 'Right, start', props: { side: 'right', align: 'start' } },
    { name: 'Always a sheet', props: { sheetBelow: 4000 } },
  ],
  Preview: ({ side, align, label, sheetBelow }) => {
    const [grid, setGrid] = useState(true)
    return (
      <Popover
        side={side}
        align={align}
        label={label}
        sheetBelow={sheetBelow}
        content={(close) => (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">
              <h4 className="text-sm font-medium text-fg">{label}</h4>
              <p className="text-xs text-fg-subtle">Applies to this canvas only.</p>
            </div>
            <TextField label="Width" defaultValue="1280" inputSize="sm" />
            <Switch checked={grid} onCheckedChange={setGrid} label="Show grid" size="sm" />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={close}>
                Cancel
              </Button>
              <Button size="sm" onClick={close}>
                Apply
              </Button>
            </div>
          </div>
        )}
      >
        <Button variant="secondary" leftIcon={<Settings2 />}>
          Canvas settings
        </Button>
      </Popover>
    )
  },
  usage: (p) =>
    `import { Popover } from './Popover'\n\n` +
    jsx('Popover', { label: p.label, side: p.side, align: p.align, sheetBelow: p.sheetBelow, content: raw('(close) => <Settings onDone={close} />') }, {
      defaults: { side: 'bottom', align: 'center', sheetBelow: 0 },
      children: '<Button>Canvas settings</Button>',
      multiline: true,
    }),
  a11y: [
    'Trigger exposes aria-expanded/aria-controls; panel is role="dialog" with an accessible name.',
    'Closes on outside click and Escape, returning focus to the trigger.',
    'As a bottom sheet it is aria-modal, sits above a backdrop that closes it, and respects the safe-area inset.',
  ],
})
