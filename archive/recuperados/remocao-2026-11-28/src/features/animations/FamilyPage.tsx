/**
 * The page of a family of effects (cursor, text, click, backgrounds...): ONE
 * piece with the effect chosen inside it. A big stage that gives the whole
 * height to the effect, a picker of thumbnails next to it, the settings of the
 * chosen effect under the picker, and the code of exactly what is on screen.
 */
import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { MotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FullScreenIcon, PauseIcon, PlayIcon, RepeatIcon, Search01Icon, UndoIcon } from '@hugeicons/core-free-icons'
import { getAnimation } from '~/catalog'
import { lazySources } from '~/catalog/animations/definitions/code-defaults'
import { EFFECT_KEY, FamilyStageContext, SCENES, SCENE_KEY, type SceneId } from '~/catalog/animations/families/family'
import { findAnimationCategory } from '~/catalog/categories'
import type { AnimationParams } from '~/catalog/types'
import { Page } from '~/components/app/PageHeader'
import { StageInvite } from './StageInvite'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { ControlField } from '~/components/preview/ControlField'
import { Badge, Button, useToast } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { ExportDetails } from '~/features/export/ExportDetails'
import { ExportPanel } from '~/features/export/ExportPanel'
import { useExportState } from '~/features/export/use-export'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { CopyPrompt } from '~/features/library/CopyPrompt'
import { cn, copyText } from '~/lib/utils'

/** Families whose effect answers the pointer: their stage plays a demonstration until the visitor takes over. */
const INVITE_FAMILIES = new Set(['hover-effects', 'menu-effects'])
/** Families that answer a press: the stage shows a tip until the first press. */
const TAP_FAMILIES = new Set(['click-effects'])

const triggerHint = {
  hover: 'Passe o mouse sobre o palco para ver o efeito.',
  press: 'Clique ou toque no palco para ver o efeito.',
  drag: 'Arraste no palco, com o mouse ou o dedo.',
  scroll: 'Role dentro do palco para controlar o efeito.',
  timeline: '',
} as const

export function FamilyPage({ id }: { id: string }) {
  const def = getAnimation(id)!
  const api = def.family!
  const reduced = useReducedMotionPreference()
  const theme = useResolvedTheme()
  const { toast } = useToast()
  const category = findAnimationCategory(def.category)
  const stage = useRef<HTMLDivElement>(null)
  const [params, setParams] = useState<AnimationParams>(def.defaults)
  const [playing, setPlaying] = useState(!reduced)
  const [loop, setLoop] = useState(true)
  const [iteration, setIteration] = useState(0)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setParams(def.defaults)
    recordView('animation', def.id)
  }, [def])

  const member = api.chosen(params)
  const scene = api.scene(params)
  const set = (k: string, v: unknown) => setParams((p) => ({ ...p, [k]: v as never }))
  const choose = (memberId: string) => {
    set(EFFECT_KEY, memberId)
    setIteration((i) => i + 1)
    setPlaying(!reduced)
  }
  const controls = api.controls(params)
  const touched = Object.keys(params).some((k) => k.startsWith(`${member.id}.`))
  const resetMember = () => {
    setParams((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith(`${member.id}.`))) as AnimationParams)
    setIteration((i) => i + 1)
  }

  // Some effects download their source after the page is up: re-run when it arrives.
  const sourcesLoaded = useSyncExternalStore(lazySources.subscribe, lazySources.version, () => 0)
  useEffect(() => {
    void lazySources.loadAll()
  }, [])
  const code = useMemo(() => def.code(params), [def, params, sourcesLoaded])
  const exportParams = useMemo(() => ({ ...params, __loaded: sourcesLoaded }) as AnimationParams, [params, sourcesLoaded])
  const exp = useExportState({ kind: 'animation', id: def.id }, { params: exportParams, defaultTech: member.engine === 'css' ? 'html' : 'react', fallbackFormats: ['react'] })

  const timeline = member.trigger === 'timeline' && !member.continuous
  const hint = triggerHint[member.trigger as keyof typeof triggerHint] || (member.gestures?.includes('hover') ? triggerHint.hover : '')
  const shown = api.members.filter((m) => !query.trim() || `${m.name} ${m.term ?? ''} ${m.tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))

  const copy = async () => {
    try {
      await copyText(code)
      toast({ title: 'Código copiado', description: `${member.name}, com os ajustes que estão na tela.`, variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' })
    }
  }
  const fullscreen = () => {
    const el = stage.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }

  const Demo = def.Demo
  return (
    <Page wide className="max-w-[1600px]">
      <header className="flex flex-wrap items-start justify-between gap-4 pb-5">
        <div className="flex max-w-2xl flex-col gap-2">
          <Link to="/animations" search={{ category: def.category }} className="inscription inline-flex min-h-6 w-fit items-center gap-1.5 text-fg-subtle hover:text-fg">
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
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CopyPrompt getText={() => exp.markdown()} target={exp.tech} what="a especificação e o código do efeito escolhido, com os ajustes da tela" />
          <FavoriteButton kind="animation" id={def.id} name={def.name} withLabel hotkey />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Stage */}
        <div className="flex min-w-0 flex-col gap-3">
          <MotionConfig reducedMotion={!reduced || playing ? 'never' : 'always'}>
            <div
              ref={stage}
              data-theme="dark"
              role="region"
              aria-label={`Palco: ${member.name}`}
              className="relative h-[clamp(340px,62vh,760px)] overflow-hidden rounded-2xl border border-border bg-[#08090c] text-fg fullscreen:h-screen fullscreen:rounded-none"
            >
              <div className="grid size-full place-items-center select-none">
                <FamilyStageContext.Provider value>
                  <Demo params={params} playing={playing} iteration={iteration} loop={loop} />
                </FamilyStageContext.Provider>
              </div>
              <StageInvite stage={stage} active={(INVITE_FAMILIES.has(def.id) || TAP_FAMILIES.has(def.id)) && (!reduced || playing)} tap={TAP_FAMILIES.has(def.id)} touchHint="Demonstração: toque e arraste o dedo no palco" />
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white/90 backdrop-blur">{member.name}</span>
            </div>
          </MotionConfig>

          <div className="flex flex-wrap items-center gap-2">
            {member.hasScene && (
            <div role="group" aria-label="Como o palco apresenta o efeito" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
              {(Object.keys(SCENES) as SceneId[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  title={SCENES[s].hint}
                  aria-pressed={scene === s}
                  onClick={() => set(SCENE_KEY, s)}
                  className={cn('rounded-md px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring', scene === s ? 'bg-fg text-background' : 'text-fg-muted hover:text-fg')}
                >
                  {SCENES[s].label}
                </button>
              ))}
            </div>
            )}
            {timeline && (
              <>
                <Button variant="outline" leftIcon={<HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} aria-hidden />} onClick={() => setPlaying((v) => !v)}>
                  {playing ? 'Pausar' : 'Reproduzir'}
                </Button>
                <Button
                  variant="outline"
                  leftIcon={<HugeiconsIcon icon={RepeatIcon} aria-hidden />}
                  onClick={() => {
                    setPlaying(true)
                    setIteration((i) => i + 1)
                  }}
                >
                  Reiniciar
                </Button>
                <label className="inline-flex items-center gap-2 text-sm text-fg-muted">
                  <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
                  Repetir
                </label>
              </>
            )}
            <div className="ml-auto flex gap-2">
              <Button variant="outline" leftIcon={<HugeiconsIcon icon={FullScreenIcon} aria-hidden />} onClick={fullscreen}>
                Tela cheia
              </Button>
              <Button onClick={copy}>Copiar este efeito</Button>
            </div>
          </div>
          {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
        </div>

        {/* Picker and settings */}
        <aside aria-label="Efeito e ajustes" className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--layout-header)+1rem)] lg:h-fit">
          <section className="rounded-xl border border-border bg-background-subtle">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <h2 className="text-sm font-medium text-fg">Efeito</h2>
              <Badge tone="outline">{api.members.length}</Badge>
            </div>
            {api.members.length > 8 && (
              <label className="relative block border-b border-border">
                <span className="sr-only">Buscar efeito</span>
                <HugeiconsIcon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar efeito…"
                  className="h-10 w-full bg-transparent pr-4 pl-10 text-sm text-fg outline-none placeholder:text-fg-subtle focus-visible:bg-surface"
                />
              </label>
            )}
            <ul className="grid max-h-[340px] grid-cols-2 gap-2 overflow-y-auto p-3" aria-label="Efeitos">
              {shown.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    aria-pressed={m.id === member.id}
                    onClick={() => choose(m.id)}
                    className={cn(
                      'group flex w-full flex-col overflow-hidden rounded-lg border bg-surface text-left outline-none focus-visible:outline-2 focus-visible:outline-ring',
                      m.id === member.id ? 'border-fg' : 'border-border hover:border-border-strong',
                    )}
                  >
                    <span className="block aspect-[16/10] w-full bg-construction">
                      <img
                        src={`/animations/thumbs/${m.id}-${theme}.webp`}
                        alt=""
                        loading="lazy"
                        draggable={false}
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                        className="size-full object-cover"
                      />
                    </span>
                    <span className="truncate px-2 py-1.5 text-xs font-medium text-fg">{m.name}</span>
                  </button>
                </li>
              ))}
              {shown.length === 0 && <li className="col-span-2 py-6 text-center text-sm text-fg-muted">Nenhum efeito com “{query}”.</li>}
            </ul>
          </section>

          <section className="rounded-xl border border-border bg-background-subtle">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-medium text-fg">Ajustes de {member.name}</h2>
              <Button variant="ghost" size="sm" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />} disabled={!touched} onClick={resetMember}>
                Padrão
              </Button>
            </div>
            <div className="flex flex-col gap-4 p-4">
              <p className="text-sm text-fg-muted">{member.description}</p>
              {controls.map((c) => (
                <ControlField key={c.key} name={c.key} control={c.control} value={c.value} onChange={(v) => set(c.key, v)} />
              ))}
              {controls.length === 0 && <p className="text-sm text-fg-subtle">Este efeito não tem ajustes.</p>}
            </div>
          </section>
        </aside>
      </div>

      <ExportPanel
        state={exp}
        className="mt-6"
        maxHeight="480px"
        fallback={{ react: [{ name: member.engine === 'css' ? 'animation.css' : 'animation.tsx', label: member.engine === 'css' ? 'CSS' : 'Trecho (Motion para React)', code }] }}
      />
      <div className="mt-12">
        <ExportDetails state={exp} />
      </div>
    </Page>
  )
}
