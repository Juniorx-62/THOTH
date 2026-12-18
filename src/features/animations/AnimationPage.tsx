/** An animation page: live demo, playback, settings, code and export. The route only resolves the id. */
import { Link, notFound } from '@tanstack/react-router'
import { use, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { MotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowRight02Icon, HandIcon, PauseIcon, PlayIcon, RepeatIcon, UndoIcon } from '@hugeicons/core-free-icons'
import type { AnimationDefinition } from '~/catalog/types'
import { catalogIndex } from '~/catalog/catalog-index'
import { loadAnimation } from '~/catalog/lazy-pieces'
import { neighbours } from '~/catalog/neighbours'
import { lazySources } from '~/catalog/animations/definitions/code-defaults'
import { easings, getEasing, offeredSettings } from '~/catalog/animations/runtime'
import { SceneModeContext } from '~/catalog/animations/scene-mode'
import { findAnimationCategory, isTextAnimation } from '~/catalog/categories'
import type { AnimationParams, Control } from '~/catalog/types'
import { ItemPager, RelatedItems, relatedActionClass } from '~/components/app/ItemPager'
import { Page } from '~/components/app/PageHeader'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { ControlField } from '~/components/preview/ControlField'
import { PreviewCanvas, PreviewToolbar, type PreviewTheme } from '~/components/preview/PreviewCanvas'
import { Badge, Button, Kbd, Tooltip } from '~/components/ui'
import { useMediaMatch } from '~/lib/use-media-query'
import { recordView } from '~/data/stores/history'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { EasingCurve } from '~/features/animations/EasingCurve'
import { ExportDetails } from '~/features/export/ExportDetails'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { PieceActions } from '~/features/library/PieceActions'
import { RelatedIdeas } from '~/features/ideas/RelatedIdeas'
import { useHotkeys } from '~/lib/hotkeys'
import { cn } from '~/lib/utils'

const triggerHint = {
  hover: 'Passe o mouse (ou toque, no celular) sobre o elemento da prévia para ver o efeito.',
  press: 'Clique ou toque no elemento da prévia para ver o efeito.',
  drag: 'Arraste o elemento da prévia com o mouse ou o dedo (ou use as setas do teclado) para ver o efeito.',
  scroll: 'Role dentro da prévia para controlar o efeito.',
}

/** Só o módulo desta animação é baixado (e não o catálogo inteiro): a página espera por ele aqui. */
export function AnimationPage({ id }: { id: string }) {
  const def = use(loadAnimation(id))
  if (!def) throw notFound()
  return <AnimationPageBody def={def} />
}

function AnimationPageBody({ def }: { def: AnimationDefinition }) {
  const systemReduced = useReducedMotionPreference()
  // Simula o movimento reduzido só nesta prévia, sem mexer no sistema nem nas Configurações.
  const [simulateReduced, setSimulateReduced] = useState(false)
  const reduced = systemReduced || simulateReduced
  const appTheme = useResolvedTheme()
  const motionPreference = useSetting('motion')
  const previewBackground = useSetting('previewBackground')
  const savedScene = useSetting('previewScene') ?? 'scene'
  // No celular a cena (uma página de computador num quadro de 260 px) fica ilegível: abre só o efeito,
  // e a pessoa pode voltar à cena pelo botão da barra.
  const phone = useMediaMatch('(max-width: 639px)')
  const [pickedScene, setPickedScene] = useState<'scene' | 'effect' | null>(null)
  const sceneMode = pickedScene ?? (phone ? 'effect' : savedScene)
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
    if (!reduced || optedIn) return
    setPlaying(false)
    // A new run, parked at rest: pausing the loop where it was could freeze the piece on an invisible frame.
    setIteration((i) => i + 1)
  }, [reduced, optedIn])

  const timeline = def.trigger === 'timeline'
  const motionAllowed = !reduced || optedIn
  const restart = () => {
    setOptedIn(true)
    setPlaying(true)
    setIteration((i) => i + 1)
  }
  // The first Play under reduced motion starts a new run: resuming the parked one, which began
  // with motion off, left the piece invisible for its whole duration and then made it pop in.
  const play = () => (motionAllowed ? setPlaying(true) : restart())

  useHotkeys({ ' ': () => (playing ? setPlaying(false) : play()), r: restart }, { enabled: timeline })

  const set = (k: string, v: unknown) => setParams((p) => ({ ...p, [k]: v as never }))
  // Some effects download their source after the page is up: re-run when it arrives.
  const sourcesLoaded = useSyncExternalStore(lazySources.subscribe, lazySources.version, () => 0)
  useEffect(() => {
    void lazySources.loadAll()
  }, [])
  const code = useMemo(() => def.code(params), [def, params, sourcesLoaded])
  // The export follows the parameters on the page (and re-runs once lazy sources arrive).
  const exportParams = useMemo(() => ({ ...params, __loaded: sourcesLoaded }) as AnimationParams, [params, sourcesLoaded])
  const exp = useExportState({ kind: 'animation', id: def.id }, { params: exportParams, defaultTech: def.engine === 'css' ? 'html' : 'react', fallbackFormats: ['react'] })
  // "Testar" goes to the tuning panel: on a phone it sits below the stage, so it scrolls there and takes the focus.
  const openTuning = () => {
    const panel = document.getElementById('ajustes')
    if (!panel) return
    panel.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    panel.focus({ preventScroll: true })
  }
  const changedCount = Object.keys(def.defaults).filter((k) => JSON.stringify(params[k]) !== JSON.stringify(def.defaults[k])).length
  const changed = changedCount > 0
  const category = findAnimationCategory(def.category)
  // O índice leve tem a mesma ordem do catálogo: os vizinhos e os irmãos não precisam das peças.
  const siblings = catalogIndex.animations.filter((a) => a.category === def.category)
  const { prev, next } = neighbours(catalogIndex.animations, def.id)
  const Demo = def.Demo
  const easing = getEasing(params.easing)

  const easingOptions = easings
    .filter((e) => def.supportsSpring || e.id !== 'spring' || def.defaults.easing === 'spring')
    .map((e) => ({ value: e.id, label: e.label }))

  const range = def.durationRange ?? { min: 50, max: 3000, step: 10 }
  // Base settings this page offers for the animation. The panel and the line under
  // the preview show the same ones, so nothing on screen is a setting the code ignores.
  const { duration: showDuration, delay: showDelay, easing: showEasing } = offeredSettings(def)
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
          <Link to="/animations" search={{ category: def.category }} className="inline-flex min-h-6 w-fit items-center gap-1.5 text-sm text-fg-subtle hover:text-fg">
            {category && <HugeiconsIcon icon={category.icon} className="size-3" aria-hidden />}
            {category?.name}
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{def.name}</h1>
          {def.term && (
            <p className="text-sm text-fg-subtle">
              Em inglês:{' '}
              <span lang="en" translate="no" className="text-fg-muted">
                {def.term}
              </span>
            </p>
          )}
          <p className="text-base text-fg-muted">{def.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Badge mono tone="primary">
              {def.engine === 'css' ? 'CSS puro (keyframes)' : 'Motion (React)'}
            </Badge>
            {/* Search words: useful on a wide screen, noise above the preview on a phone. */}
            {def.tags.slice(0, 6).map((t) => (
              <Badge key={t} tone="outline" className="max-sm:hidden">
                {t}
              </Badge>
            ))}
          </div>
        </div>
        <PieceActions
          kind="animação"
          favoriteKind="animation"
          id={def.id}
          name={def.name}
          exp={exp}
          what="esta animação, com os ajustes da tela"
          test={{ onClick: openTuning, hint: 'Vai ao painel Ajustes: duração, curva e os controles próprios desta animação.' }}
        />
      </header>

      {/* Only for animations that play by themselves: one that answers the mouse or a click never
          starts on its own, with or without reduced motion, so the notice said nothing there. */}
      {reduced && timeline && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2.5 text-sm">
          <HugeiconsIcon icon={Alert02Icon} className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <p className="text-fg-muted">
            {systemReduced
              ? `${motionPreference === 'reduce' ? 'Sua configuração no THOTH' : 'Seu sistema'} pede movimento reduzido: a animação não toca sozinha. Clique em Reproduzir para ver o efeito.`
              : 'Movimento reduzido ligado nesta prévia: é assim que fica para quem pede menos movimento, sem tocar sozinha. Clique em Reproduzir para ver o efeito.'}
          </p>
        </div>
      )}

      <div className="@container">
        {/* The toolbar sits over the preview column only: the settings panel starts level with the preview box. */}
        <div className="grid min-w-0 gap-x-6 gap-y-3 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:grid-rows-[auto_1fr]">
          <PreviewToolbar
            className="min-w-0 @4xl:col-start-1 @4xl:row-start-1"
            theme={theme ?? appTheme}
            onThemeChange={setTheme}
            background={previewBackground}
            onBackgroundChange={(b) => updateSettings({ previewBackground: b })}
            scene={def.hasScene ? sceneMode : undefined}
            onSceneChange={(s) => {
              setPickedScene(s)
              updateSettings({ previewScene: s })
            }}
          >
              <div className="ml-auto flex items-center gap-1.5">
                {/* Interactive demos always answer the gesture (MotionConfig 'never' below): the switch changed nothing for them. */}
                {!systemReduced && timeline && (
                  <Tooltip content="Ver como esta animação fica para quem pede movimento reduzido (só nesta prévia)">
                    <Button
                      size="sm"
                      variant={simulateReduced ? 'secondary' : 'ghost'}
                      aria-pressed={simulateReduced}
                      onClick={() => {
                        const next = !simulateReduced
                        setSimulateReduced(next)
                        setOptedIn(false)
                        setPlaying(!next)
                        setIteration((i) => i + 1)
                      }}
                    >
                      Movimento reduzido
                    </Button>
                  </Tooltip>
                )}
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

          <div className="flex min-w-0 flex-col gap-3 @4xl:col-start-1 @4xl:row-start-2">
            <MotionConfig reducedMotion={motionAllowed || !timeline ? 'never' : 'always'}>
              <PreviewCanvas
                theme={theme ?? appTheme}
                background={previewBackground}
                minHeight={def.previewMinHeight ?? 'clamp(260px, 30vw + 120px, 380px)'}
                allowMotion={motionAllowed || !timeline}
                label={`Demonstração: ${def.name}`}
              >
                {/* Only pieces with a scene have "Só o efeito": the phone's default 'effect' used to reach pieces
                    without one too, and stripped the props that stage their demo (Letreiro em curva came up empty). */}
                <SceneModeContext.Provider value={def.hasScene ? sceneMode : 'scene'}>
                  <div className={isTextAnimation(def.category) ? 'flex w-full justify-center text-center select-none' : 'contents select-none'}>
                      <Demo params={params} playing={timeline ? playing : true} iteration={iteration} loop={loop && motionAllowed} setParam={set} />
                    </div>
                </SceneModeContext.Provider>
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

          <aside id="ajustes" tabIndex={-1} aria-label="Ajustes da animação" className="scroll-mt-20 outline-none mt-3 flex h-fit flex-col rounded-xl border border-border bg-background-subtle @4xl:sticky @4xl:top-[calc(var(--layout-header)+1.5rem)] @4xl:col-start-2 @4xl:row-start-2 @4xl:mt-0">
            <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2">
              <h2 className="text-sm font-medium text-fg">Ajustes</h2>
              {/* Só aparece quando algo foi alterado: um botão apagado o tempo todo era ruído. */}
              {changed && <Badge tone="primary">{changedCount} {changedCount === 1 ? 'alterado' : 'alterados'}</Badge>}
              {changed && (
                <Button
                  variant="link"
                  size="sm"
                  leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
                  onClick={() => {
                    setParams(def.defaults)
                    setIteration((i) => i + 1)
                    // The button goes away with the changes: the focus stays in the panel instead of falling to the page.
                    document.getElementById('ajustes')?.focus({ preventScroll: true })
                  }}
                >
                  Voltar ao padrão
                </Button>
              )}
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

      {/* The whole width: it lays itself out in columns instead of leaving the right side empty. */}
      <div className="mt-12">
        <ExportDetails state={exp} />
      </div>

      <RelatedIdeas kind="animation" id={def.id} />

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
