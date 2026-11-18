import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { MotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowRight02Icon, HandIcon, PauseIcon, PlayIcon, RepeatIcon, UndoIcon } from '@hugeicons/core-free-icons'
import { animationsInCategory, catalog, getAnimation, neighbours } from '~/catalog'
import { lazySources } from '~/catalog/animations/definitions/code-defaults'
import { easings, getEasing, usesSetting } from '~/catalog/animations/runtime'
import { findAnimationCategory } from '~/catalog/categories'
import type { AnimationParams, Control } from '~/catalog/types'
import { ItemPager, RelatedItems, relatedActionClass } from '~/components/app/ItemPager'
import { Page } from '~/components/app/PageHeader'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { ControlField } from '~/components/preview/ControlField'
import { PreviewCanvas, PreviewToolbar, type PreviewTheme } from '~/components/preview/PreviewCanvas'
import { Badge, Button, Kbd, Tooltip } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { EasingCurve } from '~/features/animations/EasingCurve'
import { ExportDetails } from '~/features/export/ExportDetails'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { CopyForAi } from '~/features/library/CopyForAi'
import { useHotkeys } from '~/lib/hotkeys'
import { cn } from '~/lib/utils'
import { animationHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/animations/$animationId')({
  loader: ({ params }) => {
    const def = getAnimation(params.animationId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => animationHead(loaderData?.id),
  staticData: { trail: [{ label: 'Animações', to: '/animations' }] },
  component: AnimationDetail,
})

const triggerHint = {
  hover: 'Passe o mouse sobre o elemento da prévia para ver o efeito.',
  press: 'Clique ou toque no elemento da prévia para ver o efeito.',
  drag: 'Arraste o elemento da prévia com o mouse ou o dedo (ou use as setas do teclado) para ver o efeito.',
  scroll: 'Role dentro da prévia para controlar o efeito.',
}

function AnimationDetail() {
  const { id } = Route.useLoaderData()
  // Keyed: moving to another animation (Próximo, J/K, search) starts from its own
  // defaults instead of rendering one frame with the previous animation's state.
  return <AnimationPage key={id} id={id} />
}

function AnimationPage({ id }: { id: string }) {
  const def = getAnimation(id)!
  const reduced = useReducedMotionPreference()
  const appTheme = useResolvedTheme()
  const motionPreference = useSetting('motion')
  const previewBackground = useSetting('previewBackground')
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
  // Some effects download their source after the page is up: re-run when it arrives.
  const sourcesLoaded = useSyncExternalStore(lazySources.subscribe, lazySources.version, () => 0)
  useEffect(() => lazySources.loadAll(), [])
  const code = useMemo(() => def.code(params), [def, params, sourcesLoaded])
  // The export follows the parameters on the page (and re-runs once lazy sources arrive).
  const exportParams = useMemo(() => ({ ...params, __loaded: sourcesLoaded }) as AnimationParams, [params, sourcesLoaded])
  const exp = useExportState({ kind: 'animation', id: def.id }, { params: exportParams, defaultTech: def.engine === 'css' ? 'html' : 'react', fallbackFormats: ['react'] })
  const changed = JSON.stringify(params) !== JSON.stringify(def.defaults)
  const category = findAnimationCategory(def.category)
  const siblings = animationsInCategory(def.category)
  const { prev, next } = neighbours(catalog.animations, def.id)
  const Demo = def.Demo
  const easing = getEasing(params.easing)

  const easingOptions = easings
    .filter((e) => def.supportsSpring || e.id !== 'spring' || def.defaults.easing === 'spring')
    .map((e) => ({ value: e.id, label: e.label }))

  const range = def.durationRange ?? { min: 50, max: 3000, step: 10 }
  // Base settings this page offers for the animation. The panel and the line under
  // the preview show the same ones, so nothing on screen is a setting the code ignores.
  const showDuration = def.defaults.duration > 0 && usesSetting(def, 'duration')
  const showDelay = (def.trigger !== 'hover' || def.engine === 'css') && usesSetting(def, 'delay')
  const showEasing = usesSetting(def, 'easing') && (def.defaults.duration > 0 || def.engine === 'css' || !!def.supportsSpring)
  const baseControls: Record<string, Control> = {
    ...(showDuration
      ? { duration: { type: 'number', label: 'Duração', min: range.min, max: range.max, step: range.step ?? 10, unit: 'ms' } as Control }
      : {}),
    ...(showDelay ? { delay: { type: 'number', label: 'Atraso', min: 0, max: 2000, step: 10, unit: 'ms' } as Control } : {}),
  }
  // Loaders and backgrounds run non-stop by nature: "Repetir" would change nothing.
  const continuous = def.continuous ?? (def.category === 'loading' || def.category === 'ambient')
  const extra = Object.entries(def.controls ?? {}).filter(([k]) => k !== 'bounce' || params.easing === 'spring')

  return (
    <Page>
      <header className="flex flex-wrap items-start justify-between gap-4 pb-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <Link to="/animations" search={{ category: def.category }} className="inscription inline-flex w-fit items-center gap-1.5 text-fg-subtle hover:text-fg">
            {category && <HugeiconsIcon icon={category.icon} className="size-3" aria-hidden />}
            {category?.name}
          </Link>
          <h1 className="text-xl font-semibold tracking-tight text-fg">{def.name}</h1>
          <p className="text-base text-fg-muted">{def.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Badge mono tone="primary">
              {def.engine === 'css' ? 'CSS puro (keyframes)' : 'Motion (React)'}
            </Badge>
            {def.tags.map((t) => (
              <Badge key={t} tone="outline">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CopyForAi getText={() => exp.markdown()} target={exp.tech} />
          <FavoriteButton kind="animation" id={def.id} name={def.name} withLabel hotkey />
        </div>
      </header>

      {reduced && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2.5 text-sm">
          <HugeiconsIcon icon={Alert02Icon} className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <p className="text-fg-muted">
            {motionPreference === 'reduce' ? 'Sua configuração no THOTH' : 'Seu sistema'} pede movimento reduzido, por isso esta demonstração não começa sozinha.
            {timeline ? ' Clique em Reproduzir quando quiser ver o efeito.' : ' Interaja com a prévia para ver o efeito.'}
          </p>
        </div>
      )}

      <div className="@container">
        <div className="grid min-w-0 gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-3">
            <PreviewToolbar
              theme={theme ?? appTheme}
              onThemeChange={setTheme}
              background={previewBackground}
              onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
            >
              <div className="ml-auto flex items-center gap-1.5">
                {timeline ? (
                  <>
                    <Button
                      size="sm"
                      variant={playing ? 'secondary' : 'primary'}
                      leftIcon={playing ? <HugeiconsIcon icon={PauseIcon} aria-hidden /> : <HugeiconsIcon icon={PlayIcon} aria-hidden />}
                      onClick={() => (playing ? setPlaying(false) : play())}
                      aria-keyshortcuts="Space"
                    >
                      {playing ? 'Pausar' : 'Reproduzir'}
                    </Button>
                    <Tooltip content="Reiniciar" shortcut="R">
                      <Button size="icon-sm" variant="secondary" aria-label="Reiniciar" onClick={restart}>
                        <HugeiconsIcon icon={UndoIcon} aria-hidden />
                      </Button>
                    </Tooltip>
                    {!continuous && (
                      <Tooltip content={loop ? 'Repetir: ligado' : 'Repetir: desligado (toca uma vez)'}>
                        <Button size="icon-sm" variant={loop ? 'secondary' : 'ghost'} aria-label="Repetir" aria-pressed={loop} onClick={() => setLoop(!loop)}>
                          <HugeiconsIcon icon={RepeatIcon} aria-hidden className={cn(!loop && 'opacity-50')} />
                        </Button>
                      </Tooltip>
                    )}
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-fg-subtle">
                    <HugeiconsIcon icon={HandIcon} className="size-3.5" aria-hidden /> {triggerHint[def.trigger as keyof typeof triggerHint]}
                  </span>
                )}
              </div>
            </PreviewToolbar>

            <MotionConfig reducedMotion={motionAllowed || !timeline ? 'never' : 'always'}>
              <PreviewCanvas
                theme={theme ?? appTheme}
                background={previewBackground}
                minHeight="clamp(260px, 30vw + 120px, 380px)"
                allowMotion={motionAllowed || !timeline}
                label={`Demonstração: ${def.name}`}
              >
                <Demo params={params} playing={timeline ? playing : true} iteration={iteration} loop={loop && motionAllowed} />
              </PreviewCanvas>
            </MotionConfig>

            {(showDuration || showDelay || showEasing || timeline) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-fg-subtle">
                {showDuration && params.duration > 0 && (
                  <span>
                    duração <span className="text-fg">{params.duration} ms</span>
                  </span>
                )}
                {showDelay && (
                  <span>
                    atraso <span className="text-fg">{params.delay} ms</span>
                  </span>
                )}
                {showEasing && (
                  <span>
                    curva <span className="text-fg">{easing.bezier ? `cubic-bezier(${easing.bezier.join(', ')})` : `mola (bounce ${params.bounce ?? 0.3})`}</span>
                  </span>
                )}
                {timeline && (
                  <span className="ml-auto hidden items-center gap-1.5 lg:inline-flex">
                    <Kbd keys="space" /> reproduzir/pausar <Kbd keys="r" /> reiniciar
                  </span>
                )}
              </div>
            )}

            <ExportPanel
              state={exp}
              className="mt-3"
              maxHeight="420px"
              // The page's own code stays available where there is no export (snippets of a component).
              fallback={{
                react: [{ name: def.engine === 'css' ? 'animation.css' : 'animation.tsx', label: def.engine === 'css' ? 'CSS' : 'Trecho (Motion para React)', code }],
              }}
            />
          </div>

          <aside aria-label="Ajustes da animação" className="flex h-fit flex-col rounded-xl border border-border bg-background-subtle @4xl:sticky @4xl:top-[calc(var(--layout-header)+1.5rem)]">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-medium text-fg">Ajustes</h2>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
                disabled={!changed}
                onClick={() => {
                  setParams(def.defaults)
                  setIteration((i) => i + 1)
                }}
              >
                Voltar ao padrão
              </Button>
            </div>
            <div className="flex flex-col gap-4 p-4">
              {Object.entries(baseControls).map(([k, c]) => (
                <ControlField key={k} name={k} control={c} value={params[k]} onChange={(v) => set(k, v)} />
              ))}
              {showEasing ? (
                <div className="flex flex-col gap-2">
                  <ControlField
                    name="easing"
                    control={{ type: 'select', label: 'Curva de aceleração', options: easingOptions }}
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

      <div className="mt-12 max-w-3xl">
        <ExportDetails state={exp} />
      </div>

      {siblings.length > 1 && category && (
        <RelatedItems
          title={`Mais em ${category.name}`}
          items={siblings.filter((a) => a.id !== def.id).map((a) => ({ href: `/animations/${a.id}`, name: a.name }))}
          action={
            <Link to="/animations" search={{ category: def.category }} className={relatedActionClass}>
              Ver a categoria <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
            </Link>
          }
        />
      )}

      <ItemPager
        label="Animações vizinhas"
        context={category?.name}
        position={`${siblings.findIndex((a) => a.id === def.id) + 1} de ${siblings.length} em ${category?.name ?? 'esta categoria'}`}
        prev={prev && { href: `/animations/${prev.id}`, name: prev.name, context: findAnimationCategory(prev.category)?.name }}
        next={next && { href: `/animations/${next.id}`, name: next.name, context: findAnimationCategory(next.category)?.name }}
      />
    </Page>
  )
}
