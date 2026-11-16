import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { HandGripIcon, MousePointerClickIcon, PlayIcon, PointerIcon, RepeatIcon, ScrollIcon } from '@hugeicons/core-free-icons'
import { catalog } from '~/catalog'
import { animationCategories, findAnimationCategory } from '~/catalog/categories'
import type { AnimationDefinition } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useReducedMotionPreference } from '~/components/app/preferences'
import { FitStage } from '~/components/preview/FitStage'
import { Badge, EmptyState, Tabs } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'
import { animationsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/animations/')({
  validateSearch: (s: Record<string, unknown>): { category?: string } => ({
    category: typeof s.category === 'string' ? s.category : undefined,
  }),
  head: () => animationsHead(),
  staticData: { crumb: 'Animações', trail: [{ label: 'Biblioteca' }] },
  component: AnimationLab,
})

const triggerInfo = {
  timeline: { icon: PlayIcon, label: 'Automática', hint: 'Passe o mouse para repetir' },
  hover: { icon: PointerIcon, label: 'Ao passar o mouse', hint: 'Passe o mouse no exemplo' },
  press: { icon: MousePointerClickIcon, label: 'Ao clicar', hint: 'Clique no exemplo' },
  drag: { icon: HandGripIcon, label: 'Ao arrastar', hint: 'Arraste no exemplo' },
  scroll: { icon: ScrollIcon, label: 'Ao rolar', hint: 'Role dentro do exemplo' },
}

function AnimationLab() {
  const { category } = Route.useSearch()
  const navigate = useNavigate({ from: '/animations/' })
  const reduced = useReducedMotionPreference()
  const list = useMemo(() => (category ? catalog.animations.filter((a) => a.category === category) : catalog.animations), [category])

  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Animações"
        description="Cada exemplo toca sozinho quando aparece na tela e repete enquanto o mouse estiver em cima. Abra um deles para pausar, reiniciar e ajustar duração, atraso e curva, com o código mudando junto."
      />
      {reduced && (
        <p className="mb-5 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2 text-sm text-fg-muted">
          O movimento reduzido está ligado, então os exemplos ficam parados aqui. Abra uma animação e aperte{' '}
          <strong className="text-fg">Reproduzir</strong> para vê-la quando quiser.
        </p>
      )}
      <Tabs
        aria-label="Categorias de animação"
        variant="pills"
        // From lg up every category fits on two rows: a scroller there hid four of
        // them (3D included) behind a drag. Phones keep the single scrolling row.
        className="mb-6 lg:flex-wrap"
        value={category ?? 'all'}
        onValueChange={(v) => navigate({ search: { category: v === 'all' ? undefined : v }, replace: true })}
        items={[
          { id: 'all', label: 'Todas', badge: catalog.animations.length },
          ...animationCategories.map((c) => ({
            id: c.id,
            label: c.name,
            badge: catalog.animations.filter((a) => a.category === c.id).length,
          })),
        ]}
      />
      {list.length === 0 ? (
        <EmptyState variant="dashed" title="Ainda não há animações nesta categoria" description="Adicione uma em src/catalog/animations/definitions." />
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

/** How long one run takes, plus a beat to see the final frame. */
const runLength = (def: AnimationDefinition) => (def.cycle?.(def.defaults) ?? def.defaults.delay + def.defaults.duration) + 900

interface Playback {
  playing: boolean
  loop: boolean
  /** Bumping it restarts the demo (or parks it on its resting frame when not playing). */
  iteration: number
}

/**
 * Card playback:
 * - automatic demos play once when the card scrolls into view and loop while hovered;
 * - continuous ones (loaders, backgrounds) run while the card is on screen;
 * - hover, click and scroll demos become interactive under the mouse.
 */
function AnimationCard({ def, reduced }: { def: AnimationDefinition; reduced: boolean }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.5 })
  const [hover, setHover] = useState(false)
  const [run, setRun] = useState<Playback>({ playing: false, loop: false, iteration: 0 })
  const parkTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const timeline = def.trigger === 'timeline'
  const continuous = def.continuous ?? (def.category === 'loading' || def.category === 'ambient')
  const interactive = !timeline
  const auto = timeline && !reduced

  const park = () => setRun((r) => ({ playing: false, loop: false, iteration: r.iteration + 1 }))
  const playOnce = () => {
    setRun((r) => ({ playing: true, loop: false, iteration: r.iteration + 1 }))
    clearTimeout(parkTimer.current)
    // Back to the resting frame once the run is over, so exits do not leave an empty card.
    parkTimer.current = setTimeout(park, runLength(def))
  }

  useEffect(() => {
    if (!auto || hover) return
    if (continuous) setRun((r) => ({ ...r, playing: inView, loop: true }))
    else if (inView) playOnce()
    else {
      clearTimeout(parkTimer.current)
      park()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, auto])

  useEffect(
    () => () => {
      clearTimeout(parkTimer.current)
      clearTimeout(intentTimer.current)
    },
    [],
  )

  // Hover intent: the loop starts only when the mouse rests on the card, so
  // sweeping across the grid doesn't restart (and flash) every card it crosses.
  const intentTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const loopStart = useRef(0)
  const onEnter = () => {
    setHover(true)
    if (!auto) return
    clearTimeout(intentTimer.current)
    intentTimer.current = setTimeout(() => {
      clearTimeout(parkTimer.current)
      loopStart.current = performance.now()
      if (continuous) setRun((r) => ({ ...r, playing: true, loop: true }))
      else setRun((r) => ({ playing: true, loop: true, iteration: r.iteration + 1 }))
    }, 180)
  }
  const onLeave = () => {
    setHover(false)
    clearTimeout(intentTimer.current)
    if (!auto) return
    if (continuous) return setRun((r) => ({ ...r, playing: inView }))
    if (!run.loop) return
    // Let the first run finish instead of cutting it off mid-way.
    clearTimeout(parkTimer.current)
    parkTimer.current = setTimeout(park, Math.max(0, runLength(def) - (performance.now() - loopStart.current)))
  }

  const Demo = def.Demo
  const trig = triggerInfo[def.trigger]
  const live = interactive && hover

  return (
    <article
      ref={ref}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onEnter()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onLeave()}
      className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      {/* Interactive demos sit above the card link while the mouse is over them, so hovering
          and clicking reach the demo; keyboard and touch users go through the link instead. */}
      <div
        inert={!live}
        aria-hidden
        className={cn('still-preview relative flex h-48 items-center justify-center overflow-hidden border-b border-border bg-construction', live && 'z-10')}
      >
        <FitStage measure="box" maxScale={1} minScale={0.5} className="absolute inset-0" innerClassName={cn(!live && 'pointer-events-none')}>
          <Demo params={def.defaults} playing={timeline ? run.playing : false} iteration={run.iteration} loop={run.loop} />
        </FitStage>
        {(interactive || (timeline && !continuous)) && !reduced && (
          <span
            className={cn(
              'pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md border border-border bg-surface/80 px-1.5 py-0.5 text-3xs text-fg-subtle backdrop-blur transition-opacity pointer-coarse:hidden',
              hover && 'opacity-0',
            )}
          >
            {timeline ? <HugeiconsIcon icon={RepeatIcon} aria-hidden className="size-2.5" /> : <HugeiconsIcon icon={trig.icon} aria-hidden className="size-2.5" />} {trig.hint}
          </span>
        )}
      </div>
      <div className="flex items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-sm font-medium text-fg">
            <Link to="/animations/$animationId" params={{ animationId: def.id }} className="outline-none after:absolute after:inset-0">
              {def.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-fg-muted">{def.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="inscription mr-0.5 text-fg-subtle">{findAnimationCategory(def.category)?.name}</span>
            <Badge mono>
              <HugeiconsIcon icon={trig.icon} aria-hidden /> {trig.label}
            </Badge>
            <Badge mono>
              {def.engine === 'css' ? 'CSS' : 'Motion'}
              {def.defaults.duration > 0 && ` · ${def.defaults.duration} ms`}
            </Badge>
          </div>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="animation" id={def.id} name={def.name} />
        </div>
      </div>
    </article>
  )
}
