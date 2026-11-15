import { ArrowUpRight, GitBranch, MoreHorizontal } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { Card, CardFooter, CardHeader, LayerCard, type CardPadding, type CardVariant } from './Card'
import source from './Card.tsx?raw'

interface CardDemoProps {
  variant: CardVariant | 'two-layer'
  padding: CardPadding
  content: 'project' | 'stat' | 'media'
  footer: boolean
}

function Body({ content }: { content: CardDemoProps['content'] }) {
  if (content === 'stat')
    return (
      <div className="flex flex-col gap-1">
        <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Build time · p95</span>
        <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">1m 42s</span>
        <span className="text-xs text-success">−18% vs last week</span>
      </div>
    )
  if (content === 'media')
    return (
      <div className="flex flex-col gap-3">
        <div className="aspect-[16/9] rounded-lg border border-border bg-construction" />
        <CardHeader title="Construction grid" description="16px dotted grid used behind every preview canvas." />
      </div>
    )
  return (
    <CardHeader
      title="thoth-web"
      description="Production · deployed 12 minutes ago"
      action={
        <Button variant="ghost" size="icon-sm" aria-label="Project actions">
          <MoreHorizontal />
        </Button>
      }
    />
  )
}

export const cardDefinition = defineComponent<CardDemoProps>({
  id: 'card',
  name: 'Card',
  description: 'Composable container with five surface treatments, header with action slot and a divided footer — plus a two-layer shell that carries the title bar outside the content.',
  category: 'cards',
  tags: ['container', 'surface', 'panel', 'elevation', 'layer card'],
  addedAt: '2026-11-14T10:26:00Z',
  files: [{ name: 'Card.tsx', source }],
  reference: { label: 'Material Design 3 — Cards', url: 'https://m3.material.io/components/cards/overview' },
  defaultProps: { variant: 'default', padding: 'md', content: 'project', footer: true },
  controls: {
    variant: { type: 'select', label: 'Variant', options: options('default', 'elevated', 'outline', 'interactive', 'ghost', 'two-layer') },
    padding: { type: 'segmented', label: 'Padding', options: options('sm', 'md', 'lg') },
    content: { type: 'segmented', label: 'Content', options: options('project', 'stat', 'media') },
    footer: { type: 'boolean', label: 'Footer' },
  },
  variants: [
    { name: 'Default', props: { variant: 'default' } },
    { name: 'Elevated', props: { variant: 'elevated' } },
    { name: 'Outline', props: { variant: 'outline' } },
    { name: 'Interactive', props: { variant: 'interactive', footer: false } },
    { name: 'Ghost', props: { variant: 'ghost', footer: false, content: 'stat' } },
    { name: 'Two-layer', props: { variant: 'two-layer', content: 'stat' } },
  ],
  Preview: ({ variant, padding, content, footer }) =>
    variant === 'two-layer' ? (
      <LayerCard
        className="w-80 max-w-full"
        padding={padding}
        title="Build health"
        action={
          <a href="#builds" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-0.5 rounded hover:text-fg">
            View all <ArrowUpRight className="size-3" aria-hidden />
          </a>
        }
        footer={footer ? 'Sample data · updated 2 minutes ago' : undefined}
      >
        <Body content={content} />
      </LayerCard>
    ) : (
    <Card variant={variant as CardVariant} padding={padding} className="w-80 max-w-full">
      <Body content={content} />
      {footer && (
        <CardFooter>
          <span className="inline-flex flex-1 items-center gap-1.5 font-mono text-xs text-fg-subtle">
            <GitBranch className="size-3.5" aria-hidden /> main
          </span>
          <Button variant="secondary" size="sm" rightIcon={<ArrowUpRight />}>
            Open
          </Button>
        </CardFooter>
      )}
    </Card>
  ),
  usage: (p) =>
    p.variant === 'two-layer'
      ? `import { LayerCard } from './Card'\n\n` +
        jsx('LayerCard', { title: 'Build health', action: raw('<a href="/builds">View all</a>'), footer: p.footer ? 'Updated 2 minutes ago' : undefined, padding: p.padding }, {
          defaults: { padding: 'md' },
          children: '<Stat />',
          multiline: true,
        })
      : `import { Card, CardHeader, CardFooter } from './Card'\n\n` +
    jsx('Card', { variant: p.variant, padding: p.padding }, {
      defaults: { variant: 'default', padding: 'md' },
      children: `<CardHeader title="thoth-web" description="Production" />${p.footer ? '\n<CardFooter>…</CardFooter>' : ''}`,
    }),
  a11y: [
    'Interactive cards should contain a real link or button; the card shows its focus ring via :has(:focus-visible).',
    'Two-layer cards are a <section> named by their title heading, so they show up in the landmarks/headings list.',
  ],
})
