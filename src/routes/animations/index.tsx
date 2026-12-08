import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Css3Icon, PlayIcon, ReactIcon, RepeatIcon } from '@hugeicons/core-free-icons'
import { animations } from '~/catalog/animations-catalog'
import { animationCategories, findAnimationCategory, isTextAnimation } from '~/catalog/categories'
import type { AnimationDefinition, Gesture } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { FitStage } from '~/components/preview/FitStage'
import { LazyMount } from '~/components/preview/LazyMount'
import { gestureInfo, PreviewCue } from '~/components/preview/PreviewCue'
import { Badge } from '~/components/ui'
import { Browse, EAGER_PREVIEWS } from '~/features/browse/Browse'
import { htmlAvailability, htmlFacet } from '~/features/browse/html-relation'
import { parseBrowseParams, useBrowse, type BrowseConfig } from '~/features/browse/use-browse'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'
import { animationsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/animations/')({
  validateSearch: (s: Record<string, unknown>) => parseBrowseParams(s, ['category', 'engine', 'gesture', 'html']),
  head: () => animationsHead(),
  staticData: { crumb: 'Animações', trail: [{ label: 'Biblioteca' }] },
  component: AnimationLab,
})

const triggerInfo = {
  timeline: { icon: PlayIcon, label: 'Automática', hint: 'Passe o mouse para repetir' },
  ...gestureInfo,
}

/** What people can do to the demo: its trigger, plus what an automatic demo also answers (a marquee you can drag). */
const gesturesOf = (a: AnimationDefinition): Gesture[] => [...(a.trigger === 'timeline' ? [] : [a.trigger]), ...(a.gestures ?? [])]

/** What the animation is made with: CSS works in any page (and in the HTML export); Motion needs React. */
const engines = [
  { id: 'css', name: 'CSS puro', icon: Css3Icon, description: 'Feitas só com CSS: funcionam em qualquer página, sem biblioteca, e também saem em HTML.' },
  { id: 'motion', name: 'Motion (React)', icon: ReactIcon, description: 'Feitas com Motion, a biblioteca de animação para React que o THOTH usa.' },
]

/** Filter by what a person does to the example (Hover, Press, Drag...). */
const gestureOptions = [
  { id: 'timeline', name: triggerInfo.timeline.label, icon: triggerInfo.timeline.icon, description: 'Tocam sozinhas, sem precisar de nenhuma interação.' },
  ...(['hover', 'press', 'drag', 'scroll'] as const).map((g) => ({ id: g, name: gestureInfo[g].label, icon: gestureInfo[g].icon, description: `${gestureInfo[g].hint}: respondem a este gesto.` })),
]

const config: BrowseConfig<AnimationDefinition> = {
  items: animations,
  key: (a) => a.id,
  noun: { one: 'animação', many: 'animações', feminine: true },
  favorites: 'animation',
  facets: [
    { param: 'category', label: 'Categoria', allLabel: 'Todas', select: 'single', options: animationCategories, of: (a) => a.category },
    { param: 'engine', label: 'Tecnologia', allLabel: 'Todas', select: 'single', options: engines, of: (a) => a.engine },
    { param: 'gesture', label: 'Gesto', allLabel: 'Todos', select: 'single', options: gestureOptions, of: (a) => (a.trigger === 'timeline' ? ['timeline', ...(a.gestures ?? [])] : gesturesOf(a)) },
    htmlFacet((a) => htmlAvailability('animation', a.id), animations),
  ],
  fields: (a) => [
    { value: a.name, weight: 4 },
    // The usual English name: "Ripple", "Typewriter".
    { value: a.term ?? '', weight: 4 },
    { value: a.tags, weight: 2.5 },
    { value: findAnimationCategory(a.category)?.name ?? '', weight: 2 },
    { value: [triggerInfo[a.trigger].label, ...(a.gestures ?? []).map((g) => triggerInfo[g].label)], weight: 1.5 },
    { value: a.description, weight: 1 },
  ],
}

function AnimationLab() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/animations/' })
  const reduced = useReducedMotionPreference()
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )

  return (
    <Page>
      <PageHeader
        title="Animações"
        description="Efeitos que tocam ao aparecer na tela. Abra um para ajustar e copiar o código."
      />
      {reduced && (
        <p className="mb-5 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2 text-sm text-fg-muted">
          O movimento reduzido está ligado, então os exemplos ficam parados aqui. Abra uma animação e aperte{' '}
          <strong className="text-fg">Reproduzir</strong> para vê-la quando quiser.
        </p>
      )}
      <Browse
        browse={browse}
        searchLabel="Buscar animações"
        searchTip="Tente o efeito, como “entrada”, “mola” ou “3D”, ou o gesto, como “passar o mouse”."
        renderItem={(a, i, hidden) => <AnimationCard def={a} reduced={reduced} hidden={hidden} eager={i >= 0 && i < EAGER_PREVIEWS} />}
      />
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
 * - demos that answer a gesture (their trigger, or the `gestures` of an automatic
 *   one) become interactive under the mouse; automatic ones keep playing meanwhile.
 *
 * The demo itself renders when the card comes near the screen (`eager` for the
 * first ones). Memoized: filtering the list never re-renders a card that stays.
 */
const AnimationCard = memo(function AnimationCard({ def, reduced, eager, hidden }: { def: AnimationDefinition; reduced: boolean; eager: boolean; hidden: boolean }) {
  const theme = useResolvedTheme()
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.5 })
  const [hover, setHover] = useState(false)
  // Scroll demos have a scroll area of their own: one that slides under a resting mouse while
  // the page scrolls would take the wheel from the page, so it wakes up only once the mouse moves.
  const [moved, setMoved] = useState(false)
  const [run, setRun] = useState<Playback>({ playing: false, loop: false, iteration: 0 })
  const parkTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const timeline = def.trigger === 'timeline'
  const continuous = def.continuous ?? (def.category === 'loading' || def.category === 'ambient')
  const gestures = gesturesOf(def)
  const interactive = gestures.length > 0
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
      // Also runs when a filter hides the card: the mouse may never leave it.
      setHover(false)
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
  const live = interactive && hover && (!gestures.includes('scroll') || moved)
  // The hint in the corner: the (first) gesture the demo answers, or that hovering repeats it.
  const cue = interactive ? triggerInfo[gestures[0]] : timeline && !continuous ? { icon: RepeatIcon, hint: trig.hint } : undefined
  const playing = timeline ? run.playing : false
  // The same element while playback does not change: hiding the card (a filter) does not re-render the demo.
  const demo = useMemo(
    () => (
      <div className={isTextAnimation(def.category) ? 'flex w-full justify-center text-center select-none' : 'contents select-none'}>
        <Demo params={def.defaults} playing={playing} iteration={run.iteration} loop={run.loop} parked={!playing} />
      </div>
    ),
    [Demo, def.category, def.defaults, playing, run.iteration, run.loop],
  )

  return (
    <article
      ref={ref}
      hidden={hidden}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        setMoved(false)
        onEnter()
      }}
      // The page scrolling under a resting mouse moves nothing on screen (movement 0); a hand on the mouse does.
      onPointerMove={(e) => e.pointerType === 'mouse' && (e.movementX !== 0 || e.movementY !== 0) && setMoved(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onLeave()}
      className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      {/* Demos that answer a gesture sit above the card link while the mouse is over them, so
          hovering, clicking and dragging reach the demo; keyboard and touch users go through the
          link instead. Every other demo stays inert under the link: a click on it opens the page. */}
      <div
        inert={!live}
        aria-hidden
        className={cn('still-preview relative flex h-40 items-center justify-center overflow-hidden border-b border-border bg-construction sm:h-48', live && 'z-10')}
      >
        <LazyMount
          eager={eager}
          releaseMargin="2400px 0px"
          className="absolute inset-0"
          fallback={
            <img
              src={`/animations/thumbs/${def.id}-${theme}.webp`}
              alt=""
              loading="lazy"
              decoding="async"
              data-theme-image
              onError={(e) => (e.currentTarget.style.display = 'none')}
              className="size-full object-cover object-center"
            />
          }
        >
          <FitStage measure="box" maxScale={1} minScale={0.5} className="absolute inset-0" innerClassName={cn(!live && 'pointer-events-none')}>
            {demo}
          </FitStage>
        </LazyMount>
        {cue && !reduced && <PreviewCue icon={cue.icon} hint={cue.hint} hidden={hover} />}
      </div>
      <div className="flex flex-1 items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1 self-stretch">
          <h3 className="line-clamp-2 text-sm font-medium text-fg">
            <Link
              to="/animations/$animationId"
              params={{ animationId: def.id }}
              className="outline-none after:absolute after:inset-0"
            >
              {def.name}
            </Link>
          </h3>
          {def.term && (
            <span lang="en" translate="no" className="-mt-0.5 truncate text-2xs text-fg-subtle">
              {def.term}
            </span>
          )}
          <p className="line-clamp-2 min-h-10 text-sm text-fg-muted">{def.description}</p>
          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
            {/* The category name only when it adds something: "Ao passar o mouse" twice said nothing. */}
            {findAnimationCategory(def.category)?.name !== trig.label && (
              <span className="mr-0.5 text-xs text-fg-subtle">{findAnimationCategory(def.category)?.name}</span>
            )}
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
})
