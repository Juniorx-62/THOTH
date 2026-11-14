import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { MousePointerClick, Pointer, Play, ScrollText } from 'lucide-react'
import { catalog } from '~/catalog'
import { animationCategories, findAnimationCategory } from '~/catalog/categories'
import type { AnimationDefinition } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useReducedMotionPreference } from '~/components/app/preferences'
import { Badge, EmptyState, Tabs } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/animations/')({
  validateSearch: (s: Record<string, unknown>): { category?: string } => ({
    category: typeof s.category === 'string' ? s.category : undefined,
  }),
  head: () => ({ meta: [{ title: 'Animation Lab · THOTH' }] }),
  staticData: { crumb: 'Animation Lab', trail: [{ label: 'Library' }] },
  component: AnimationLab,
})

const triggerInfo = {
  timeline: { icon: Play, label: 'Timeline' },
  hover: { icon: Pointer, label: 'Hover' },
  press: { icon: MousePointerClick, label: 'Interact' },
  scroll: { icon: ScrollText, label: 'Scroll' },
}

function AnimationLab() {
  const { category } = Route.useSearch()
  const navigate = useNavigate({ from: '/animations/' })
  const reduced = useReducedMotionPreference()
  const list = useMemo(() => (category ? catalog.animations.filter((a) => a.category === category) : catalog.animations), [category])

  return (
    <Page>
      <PageHeader
        eyebrow="Library"
        title="Animation Lab"
        description="Motion recipes you can play, pause, restart and tune — duration, delay, easing and more — with the code updating as you go."
      />
      {reduced && (
        <p className="mb-5 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2 text-sm text-fg-muted">
          Reduced motion is on, so previews here stay still. Open an animation and press <strong className="text-fg">Play</strong> to preview it on purpose.
        </p>
      )}
      <Tabs
        aria-label="Animation categories"
        variant="pills"
        className="mb-6"
        value={category ?? 'all'}
        onValueChange={(v) => navigate({ search: { category: v === 'all' ? undefined : v }, replace: true })}
        items={[
          { id: 'all', label: 'All', badge: catalog.animations.length },
          ...animationCategories.map((c) => ({
            id: c.id,
            label: c.name,
            badge: catalog.animations.filter((a) => a.category === c.id).length,
          })),
        ]}
      />
      {list.length === 0 ? (
        <EmptyState variant="dashed" title="No animations in this category yet" description="Add one in src/catalog/animations/definitions." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <AnimationCard key={a.id} def={a} reduced={reduced} />
          ))}
        </div>
      )}
    </Page>
  )
}

function AnimationCard({ def, reduced }: { def: AnimationDefinition; reduced: boolean }) {
  const [hover, setHover] = useState(false)
  const [iteration, setIteration] = useState(0)
  const Demo = def.Demo
  const trig = triggerInfo[def.trigger]
  return (
    <article
      onPointerEnter={() => {
        setHover(true)
        setIteration((i) => i + 1)
      }}
      onPointerLeave={() => setHover(false)}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      <div inert aria-hidden className="relative flex h-48 items-center justify-center overflow-hidden border-b border-border bg-construction">
        <div className="pointer-events-none scale-[0.8]">
          <Demo params={def.defaults} playing={def.trigger === 'timeline' ? hover && !reduced : false} iteration={iteration} loop />
        </div>
        {def.trigger === 'timeline' && !hover && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md border border-border bg-surface/80 px-1.5 py-0.5 text-[10px] text-fg-subtle backdrop-blur">
            <Play className="size-2.5" /> hover to play
          </span>
        )}
      </div>
      <div className="flex items-start gap-2 p-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-sm font-medium text-fg">
            <Link to="/animations/$animationId" params={{ animationId: def.id }} className="outline-none after:absolute after:inset-0">
              {def.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-xs text-fg-muted">{def.description}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inscription text-fg-subtle">{findAnimationCategory(def.category)?.name}</span>
            <span className="text-fg-disabled">·</span>
            <Badge mono className={cn('h-4.5')}>
              <trig.icon /> {trig.label}
            </Badge>
            <Badge mono>{def.engine === 'css' ? 'CSS' : 'Motion'}</Badge>
            {def.defaults.duration > 0 && <Badge mono>{def.defaults.duration}ms</Badge>}
          </div>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="animation" id={def.id} name={def.name} />
        </div>
      </div>
    </article>
  )
}
