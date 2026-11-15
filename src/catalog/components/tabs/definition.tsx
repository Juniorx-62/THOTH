import { Activity, Code2, Eye, Settings } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TabPanel, Tabs, type TabsVariant } from './Tabs'
import { Accordion } from '../accordion/Accordion'
import source from './Tabs.tsx?raw'
import accordionSource from '../accordion/Accordion.tsx?raw'

interface TabsDemoProps {
  variant: TabsVariant
  size: 'sm' | 'md'
  icons: boolean
  badges: boolean
  fullWidth: boolean
  many: boolean
}

const items = [
  { id: 'preview', label: 'Preview', icon: <Eye /> },
  { id: 'code', label: 'Code', icon: <Code2 /> },
  { id: 'activity', label: 'Activity', icon: <Activity />, badge: 3 },
  { id: 'settings', label: 'Settings', icon: <Settings /> },
]

const manyItems = ['Overview', 'Members', 'Roles', 'Billing', 'Invoices', 'Usage', 'Integrations', 'Webhooks', 'API keys', 'Audit log', 'Security', 'Advanced'].map(
  (label, i) => ({ id: label.toLowerCase().replace(/\s+/g, '-'), label, badge: i === 1 ? 12 : i === 9 ? 3 : undefined }),
)

const panels: Record<string, string> = {
  preview: 'The rendered component in a scoped theme.',
  code: 'Source files and a generated usage snippet.',
  activity: 'Three changes since you last opened this item.',
  settings: 'Per-item preferences.',
}

export const tabsDefinition = defineComponent<TabsDemoProps>({
  id: 'tabs',
  name: 'Tabs',
  description: 'Tab list with roving focus, a spring-animated indicator in underline, pills and segmented styles, count badges and edge arrows when the tabs overflow.',
  category: 'tabs',
  tags: ['navigation', 'segmented control', 'switcher', 'keyboard', 'overflow'],
  addedAt: '2026-11-14T10:42:00Z',
  files: [{ name: 'Tabs.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Tabs (automatic activation)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/' },
  defaultProps: { variant: 'underline', size: 'md', icons: true, badges: true, fullWidth: false, many: false },
  controls: {
    variant: { type: 'segmented', label: 'Variant', options: options('underline', 'pills', 'segmented') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md') },
    icons: { type: 'boolean', label: 'Icons' },
    badges: { type: 'boolean', label: 'Count badge' },
    fullWidth: { type: 'boolean', label: 'Full width' },
    many: { type: 'boolean', label: 'Many tabs', description: 'Twelve tabs in a narrow column — arrows appear at the edges' },
  },
  variants: [
    { name: 'Underline', props: { variant: 'underline' } },
    { name: 'Pills', props: { variant: 'pills' } },
    { name: 'Segmented', props: { variant: 'segmented', icons: false, badges: false } },
    { name: 'Overflowing', props: { many: true } },
  ],
  Preview: ({ variant, size, icons, badges, fullWidth, many }) => {
    const [tab, setTab] = useSyncedState(many ? 'overview' : 'preview')
    if (many) {
      return (
        <div className="flex w-[min(420px,100%)] flex-col gap-4">
          <Tabs
            aria-label="Workspace settings"
            idBase="demo-many"
            variant={variant}
            size={size}
            value={tab}
            onValueChange={setTab}
            items={manyItems.map((i) => ({ ...i, badge: badges ? i.badge : undefined }))}
          />
          <p className="rounded-lg border border-dashed border-border-strong p-4 text-sm text-fg-muted">
            {manyItems.find((i) => i.id === tab)?.label} — use ← → or the edge arrows; the selected tab always scrolls into view.
          </p>
        </div>
      )
    }
    return (
      <div className="flex w-[min(520px,100%)] flex-col gap-4">
        <Tabs
          aria-label="Item views"
          idBase="demo-tabs"
          variant={variant}
          size={size}
          fullWidth={fullWidth}
          value={tab}
          onValueChange={setTab}
          items={items.map((i) => ({ ...i, icon: icons ? i.icon : undefined, badge: badges ? i.badge : undefined }))}
        />
        {items.map((i) => (
          <TabPanel key={i.id} idBase="demo-tabs" tabId={i.id} active={tab === i.id} className="rounded-lg border border-dashed border-border-strong p-4 text-sm text-fg-muted">
            {panels[i.id]}
          </TabPanel>
        ))}
      </div>
    )
  },
  usage: (p) =>
    `import { Tabs, TabPanel } from './Tabs'\n\n` +
    jsx('Tabs', { 'aria-label': 'Item views', idBase: 'item', items: raw('items'), value: raw('tab'), onValueChange: raw('setTab'), variant: p.variant, size: p.size, fullWidth: p.fullWidth }, {
      defaults: { variant: 'underline', size: 'md' },
      multiline: true,
    }) +
    `\n<TabPanel idBase="item" tabId="preview" active={tab === 'preview'}>…</TabPanel>`,
  a11y: ['← → Home End move between tabs (automatic activation); only the active tab is in the Tab order.', 'Panels reference their tab with aria-labelledby.'],
})

interface AccordionDemoProps {
  variant: 'separated' | 'bordered' | 'flush'
  multiple: boolean
  icon: 'chevron' | 'plus'
}

export const accordionDefinition = defineComponent<AccordionDemoProps>({
  id: 'accordion',
  name: 'Accordion',
  description: 'Disclosure list with single or multiple expansion and height animation that respects reduced motion.',
  category: 'accordions',
  tags: ['faq', 'disclosure', 'collapse', 'expand'],
  addedAt: '2026-11-14T10:44:00Z',
  files: [{ name: 'Accordion.tsx', source: accordionSource }],
  reference: { label: 'WAI-ARIA APG — Accordion', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/' },
  defaultProps: { variant: 'bordered', multiple: false, icon: 'chevron' },
  controls: {
    variant: { type: 'segmented', label: 'Variant', options: options('bordered', 'separated', 'flush') },
    icon: { type: 'segmented', label: 'Icon', options: options('chevron', 'plus') },
    multiple: { type: 'boolean', label: 'Multiple open' },
  },
  variants: [
    { name: 'Bordered', props: { variant: 'bordered' } },
    { name: 'Separated', props: { variant: 'separated', icon: 'plus' } },
    { name: 'Flush FAQ', props: { variant: 'flush', multiple: true } },
  ],
  Preview: ({ variant, multiple, icon }) => (
    <Accordion
      key={`${variant}-${multiple}`}
      className="w-[min(480px,100%)]"
      variant={variant}
      multiple={multiple}
      icon={icon}
      defaultOpen={['storage']}
      items={[
        { id: 'storage', title: 'Where is my data stored?', content: 'In your browser’s IndexedDB. Nothing leaves your machine unless you export it.' },
        { id: 'export', title: 'Can I export design tokens?', content: 'Yes — as CSS variables or JSON from the Design System Studio.' },
        { id: 'motion', title: 'Does it respect reduced motion?', content: 'Yes. Animations are disabled unless you explicitly press Play in the Animation Lab.' },
      ]}
    />
  ),
  usage: (p) =>
    `import { Accordion } from './Accordion'\n\n` +
    jsx('Accordion', { items: raw('faq'), variant: p.variant, multiple: p.multiple, icon: p.icon }, { defaults: { variant: 'bordered', multiple: false, icon: 'chevron' } }),
  a11y: ['Headers are buttons inside headings with aria-expanded/aria-controls; panels are labelled regions.'],
})
