import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Hand, Pause, Play, Repeat, RotateCcw, TriangleAlert } from 'lucide-react'
import { getAnimation } from '~/catalog'
import { easings, getEasing } from '~/catalog/animations/runtime'
import { findAnimationCategory } from '~/catalog/categories'
import type { AnimationParams, Control } from '~/catalog/types'
import { originsFor } from '~/catalog/sources'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { CodePanel } from '~/components/code/CodePanel'
import { ControlField } from '~/components/preview/ControlField'
import { PreviewCanvas, PreviewToolbar, type PreviewTheme } from '~/components/preview/PreviewCanvas'
import { Badge, Button, Kbd, Tooltip } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { updateSettings, useSettings } from '~/data/stores/settings'
import { EasingCurve } from '~/features/animations/EasingCurve'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { SourceEquivalents } from '~/features/sources/SourceParts'
import { useHotkeys } from '~/lib/hotkeys'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/animations/$animationId')({
  loader: ({ params }) => {
    const def = getAnimation(params.animationId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Animation'} · Animation Lab · THOTH` }] }),
  staticData: { trail: [{ label: 'Animation Lab', to: '/animations' }] },
  component: AnimationDetail,
})

const triggerHint = {
  hover: 'Hover the subject in the canvas to trigger it.',
  press: 'Click or tap the subject in the canvas to trigger it.',
  scroll: 'Scroll inside the demo to drive it.',
}

function AnimationDetail() {
  const { id } = Route.useLoaderData()
  const def = getAnimation(id)!
  const reduced = useReducedMotionPreference()
  const appTheme = useResolvedTheme()
  const { data: settings } = useSettings()
  const [theme, setTheme] = useState<PreviewTheme | null>(null)
  const [params, setParams] = useState<AnimationParams>(def.defaults)
  const [playing, setPlaying] = useState(!reduced)
  const [loop, setLoop] = useState(true)
  const [iteration, setIteration] = useState(0)
  /** With reduced motion, motion is only allowed after an explicit Play. */
  const [optedIn, setOptedIn] = useState(false)

  useEffect(() => {
    setParams(def.defaults)
    setIteration((i) => i + 1)
    recordView('animation', def.id)
  }, [def])
  useEffect(() => {
    if (reduced && !optedIn) setPlaying(false)
  }, [reduced, optedIn])

  const timeline = def.trigger === 'timeline'
  const motionAllowed = !reduced || optedIn
  const play = () => {
    setOptedIn(true)
    setPlaying(true)
  }
  const restart = () => {
    setOptedIn(true)
    setPlaying(true)
    setIteration((i) => i + 1)
  }

  useHotkeys({ ' ': () => (playing ? setPlaying(false) : play()), r: restart }, { enabled: timeline })

  const set = (k: string, v: unknown) => setParams((p) => ({ ...p, [k]: v as never }))
  const code = useMemo(() => def.code(params), [def, params])
  const changed = JSON.stringify(params) !== JSON.stringify(def.defaults)
  const category = findAnimationCategory(def.category)
  const Demo = def.Demo
  const easing = getEasing(params.easing)

  const easingOptions = easings
    .filter((e) => def.supportsSpring || e.id !== 'spring' || def.defaults.easing === 'spring')
    .map((e) => ({ value: e.id, label: e.label }))

  const baseControls: Record<string, Control> = {
    ...(def.defaults.duration > 0 ? { duration: { type: 'number', label: 'Duration', min: 50, max: 3000, step: 10, unit: 'ms' } as Control } : {}),
    ...(def.trigger !== 'hover' || def.engine === 'css' ? { delay: { type: 'number', label: 'Delay', min: 0, max: 2000, step: 10, unit: 'ms' } as Control } : {}),
  }
  const extra = Object.entries(def.controls ?? {}).filter(([k]) => k !== 'bounce' || params.easing === 'spring')

  return (
    <Page>
      <header className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <Link to="/animations" search={{ category: def.category }} className="inscription inline-flex w-fit items-center gap-1.5 text-fg-subtle hover:text-fg">
            {category && <category.icon className="size-3" aria-hidden />}
            {category?.name}
          </Link>
          <h1 className="text-xl font-semibold tracking-tight text-fg">{def.name}</h1>
          <p className="text-base text-fg-muted">{def.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Badge mono tone="primary">
              {def.engine === 'css' ? 'CSS keyframes' : 'Motion'}
            </Badge>
            {def.tags.map((t) => (
              <Badge key={t} tone="outline">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <FavoriteButton kind="animation" id={def.id} name={def.name} withLabel hotkey />
      </header>

      {reduced && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2.5 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <p className="text-fg-muted">
            Your {settings.motion === 'reduce' ? 'THOTH setting' : 'system'} asks for reduced motion, so this demo does not autoplay.
            {timeline ? ' Press Play to preview it once you are ready.' : ' Interacting with the demo plays it.'}
          </p>
        </div>
      )}

      <div className="@container">
        <div className="grid min-w-0 gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-3">
            <PreviewToolbar
              theme={theme ?? appTheme}
              onThemeChange={setTheme}
              background={settings.previewBackground}
              onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
            >
              <div className="ml-auto flex items-center gap-1.5">
                {timeline ? (
                  <>
                    <Button
                      size="sm"
                      variant={playing ? 'secondary' : 'primary'}
                      leftIcon={playing ? <Pause /> : <Play />}
                      onClick={() => (playing ? setPlaying(false) : play())}
                      aria-keyshortcuts="Space"
                    >
                      {playing ? 'Pause' : 'Play'}
                    </Button>
                    <Tooltip content="Restart" shortcut="R">
                      <Button size="icon-sm" variant="secondary" aria-label="Restart" onClick={restart}>
                        <RotateCcw />
                      </Button>
                    </Tooltip>
                    <Tooltip content={loop ? 'Looping' : 'Play once'}>
                      <Button size="icon-sm" variant={loop ? 'secondary' : 'ghost'} aria-label="Loop" aria-pressed={loop} onClick={() => setLoop(!loop)}>
                        <Repeat className={cn(!loop && 'opacity-50')} />
                      </Button>
                    </Tooltip>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-fg-subtle">
                    <Hand className="size-3.5" aria-hidden /> {triggerHint[def.trigger as keyof typeof triggerHint]}
                  </span>
                )}
              </div>
            </PreviewToolbar>

            <MotionConfig reducedMotion={motionAllowed || !timeline ? 'never' : 'always'}>
              <PreviewCanvas
                theme={theme ?? appTheme}
                background={settings.previewBackground}
                minHeight="clamp(260px, 30vw + 120px, 380px)"
                allowMotion={motionAllowed || !timeline}
                label={`${def.name} demo`}
              >
                <Demo params={params} playing={timeline ? playing : true} iteration={iteration} loop={loop && motionAllowed} />
              </PreviewCanvas>
            </MotionConfig>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-fg-subtle">
              {params.duration > 0 && (
                <span>
                  duration <span className="text-fg">{params.duration}ms</span>
                </span>
              )}
              <span>
                delay <span className="text-fg">{params.delay}ms</span>
              </span>
              <span>
                easing <span className="text-fg">{easing.bezier ? `cubic-bezier(${easing.bezier.join(', ')})` : `spring(bounce ${params.bounce ?? 0.3})`}</span>
              </span>
              {timeline && (
                <span className="ml-auto hidden items-center gap-1.5 lg:inline-flex">
                  <Kbd keys="space" /> play/pause <Kbd keys="r" /> restart
                </span>
              )}
            </div>

            <CodePanel
              key={def.id}
              className="mt-3"
              files={[{ name: def.engine === 'css' ? 'animation.css' : 'animation.tsx', label: def.engine === 'css' ? 'CSS' : 'Motion (React)', code }]}
              maxHeight="420px"
            />
            {originsFor('animation', def.id).length > 0 && (
              <section className="mt-8">
                <SectionHeader title="In the source projects" />
                <SourceEquivalents kind="animation" id={def.id} />
              </section>
            )}
          </div>

          <aside aria-label="Animation parameters" className="flex h-fit flex-col rounded-xl border border-border bg-background-subtle @4xl:sticky @4xl:top-[calc(var(--layout-header)+1.5rem)]">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-medium text-fg">Parameters</h2>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw />}
                disabled={!changed}
                onClick={() => {
                  setParams(def.defaults)
                  setIteration((i) => i + 1)
                }}
              >
                Reset
              </Button>
            </div>
            <div className="flex flex-col gap-4 p-4">
              {Object.entries(baseControls).map(([k, c]) => (
                <ControlField key={k} name={k} control={c} value={params[k]} onChange={(v) => set(k, v)} />
              ))}
              {def.defaults.duration > 0 || def.engine === 'css' || def.supportsSpring ? (
                <div className="flex flex-col gap-2">
                  <ControlField
                    name="easing"
                    control={{ type: 'select', label: 'Easing', options: easingOptions }}
                    value={params.easing}
                    onChange={(v) => set('easing', v)}
                  />
                  <EasingCurve easing={params.easing} bounce={Number(params.bounce ?? 0.3)} className="mx-auto size-28" />
                </div>
              ) : null}
              {extra.map(([k, c]) => (
                <ControlField key={k} name={k} control={c} value={params[k]} onChange={(v) => set(k, v)} />
              ))}
            </div>
          </aside>
        </div>
      </div>
    </Page>
  )
}
