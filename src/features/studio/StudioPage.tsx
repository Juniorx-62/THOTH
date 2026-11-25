/**
 * The studio: build your own gradient or shader, see it behind a test site and
 * copy the code. Everything lives in one state object (./model) with undo and
 * redo (./history); the preview and the code panel are two views of it.
 */
import { Suspense, lazy, useDeferredValue, useEffect, useMemo, useReducer, useRef, useState, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon, FullScreenIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { CodeBlock } from '~/catalog/components/code-block/CodeBlock'
import { siteTemplates } from '~/catalog/sites'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { ControlField } from '~/components/preview/ControlField'
import { Badge, Button, useToast } from '~/components/ui'
import { cn, copyText } from '~/lib/utils'
import { publishCurrent } from './apply'
import { COPY_NOTE, FORMATS, buildFiles, formatsFor, type ExportFormat } from './export'
import flowSource from './FlowShader.tsx?raw'
import glslSource from './GlslShader.tsx?raw'
import { GLSL_EXAMPLES, GLSL_UNIFORMS, errorLines as errorLineList, parseGlslErrors } from './glsl'
import { canRedo, canUndo, initHistory, push, redo, undo, type History } from './history'
import { DEFAULT_STATE, KINDS, MAX_STOPS, PRESETS, defaultSpot, encodeState, exportConfig, parseConfig, randomStops, verdict, worstContrast, type BgKind, type Motion, type StudioState, type TestSiteId, type TextTone } from './model'
import { removeBackground, saveBackground, useSavedBackgrounds } from './saved'
import { TestSite } from './TestSite'
import { studioPrompt } from './studio-prompt'
import { CopyPrompt } from '~/features/library/CopyPrompt'

const GlslEditor = lazy(() => import('./GlslEditor'))

const MOTIONS: Array<{ value: Motion; label: string }> = [
  { value: 'none', label: 'Parado' },
  { value: 'flow', label: 'Fluir' },
  { value: 'rotate', label: 'Girar' },
  { value: 'hue', label: 'Mudar o tom' },
]
const SITES: Array<{ value: TestSiteId; label: string }> = [
  { value: 'vazio', label: 'Só o fundo' },
  { value: 'saas', label: 'Aplicativo' },
  { value: 'loja', label: 'Loja' },
  { value: 'portfolio', label: 'Portfólio' },
]
const TEXTS: Array<{ value: TextTone; label: string }> = [
  { value: 'auto', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
]
const GROUPS = ['Degradês', 'Malhas', 'Shaders', 'Código'] as const

const Panel = ({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) => (
  <section className="rounded-xl border border-border bg-background-subtle">
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
      <h2 className="text-sm font-medium text-fg">{title}</h2>
      {aside}
    </div>
    <div className="flex flex-col gap-4 p-4">{children}</div>
  </section>
)

const chip = 'inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm whitespace-nowrap text-fg outline-none hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40'

const download = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type Action = { type: 'set'; next: StudioState | ((s: StudioState) => StudioState); key?: string } | { type: 'undo' } | { type: 'redo' }
function reducer(h: History<StudioState>, a: Action): History<StudioState> {
  if (a.type === 'undo') return undo(h)
  if (a.type === 'redo') return redo(h)
  return push(h, typeof a.next === 'function' ? a.next(h.present) : a.next, a.key)
}

export function StudioPage() {
  const [history, dispatch] = useReducer(reducer, DEFAULT_STATE, initHistory<StudioState>)
  const state = history.present
  const [name, setName] = useState('')
  const [format, setFormat] = useState<ExportFormat>('react')
  const [siteId, setSiteId] = useState(siteTemplates[0]?.id ?? '')
  const stage = useRef<HTMLDivElement>(null)
  const importer = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const saved = useSavedBackgrounds()
  const update = (next: StudioState | ((s: StudioState) => StudioState), key?: string) => dispatch({ type: 'set', next, key })
  const set = <K extends keyof StudioState>(k: K, v: StudioState[K]) => update((s) => ({ ...s, [k]: v }), String(k))
  const shader = state.kind === 'shader'
  const glsl = state.kind === 'glsl'
  const mesh = state.kind === 'mesh'
  const maxStops = shader || glsl ? 4 : MAX_STOPS
  const positioned = state.kind === 'linear' || state.kind === 'radial' || state.kind === 'conic'
  const [glslLog, setGlslLog] = useState('')
  const [jump, setJump] = useState({ line: 0, n: 0 })
  const [editPoints, setEditPoints] = useState(true)
  // Typing in the shader editor recompiles it: the preview follows a beat later, so typing stays light.
  const previewState = useDeferredValue(state)
  const errors = useMemo(() => parseGlslErrors(glslLog), [glslLog])
  const errorLines = useMemo(() => errorLineList(errors, previewState.glsl), [errors, previewState.glsl])

  const setStop = (i: number, patch: Partial<StudioState['stops'][number]>, key?: string) => update((s) => ({ ...s, stops: s.stops.map((st, j) => (j === i ? { ...st, ...patch } : st)) }), key ?? `stop${i}`)
  const addStop = () =>
    update((s) => {
      const last = s.stops[s.stops.length - 1]!
      return s.stops.length >= (s.kind === 'shader' || s.kind === 'glsl' ? 4 : MAX_STOPS) ? s : { ...s, stops: [...s.stops, { color: last.color, at: 100 }] }
    })
  const removeStop = (i: number) => update((s) => (s.stops.length <= 2 ? s : { ...s, stops: s.stops.filter((_, j) => j !== i) }))

  const formats = formatsFor(state.kind)
  const activeFormat = formats.includes(format) ? format : 'react'
  const ratio = worstContrast(state)
  const files = useMemo(() => buildFiles(state, activeFormat, { flow: flowSource, glsl: glslSource }), [state, activeFormat])

  // The other pages (the model sites) read the current background from here.
  useEffect(() => publishCurrent(state), [state])

  // Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y undo and redo the studio, except while typing in a field or in the shader editor (which has its own).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest('input:not([type=range]):not([type=color]), textarea, [contenteditable], .cm-editor')) return
      const k = e.key.toLowerCase()
      if (k === 'z') {
        e.preventDefault()
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' })
      } else if (k === 'y') {
        e.preventDefault()
        dispatch({ type: 'redo' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const copy = async () => {
    try {
      await copyText(files[0]!.code)
      toast({ title: 'Código copiado', description: `${files[0]!.name}: ${COPY_NOTE[glsl || shader ? 'react' : activeFormat]}`, variant: 'success' })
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
  const importFile = async (file: File | undefined) => {
    if (!file) return
    const result = parseConfig(await file.text())
    if (result.ok) {
      update(result.state)
      toast({ title: 'Configuração importada', description: file.name, variant: 'success' })
    } else toast({ title: 'Não foi possível importar', description: result.error, variant: 'error' })
  }
  const randomize = () =>
    update((s) => {
      const n = s.kind === 'shader' || s.kind === 'glsl' ? 4 : Math.max(3, Math.min(s.stops.length, 5))
      return { ...s, stops: randomStops(n) }
    })

  return (
    <Page wide className="max-w-[1600px]">
      <PageHeader
        eyebrow="Ferramentas"
        title="Estúdio de shaders e degradês"
        description="Crie o seu próprio degradê ou shader, veja atrás de um site de teste, aplique num modelo de site e copie o código pronto."
      />

      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start">
        {/* The stage comes first and stays in view while you adjust, so what you change is what you see. */}
        <div className="sticky top-(--layout-header) z-20 -mx-4 bg-background px-4 pb-2 sm:-mx-6 sm:px-6 lg:top-[calc(var(--layout-header)+0.5rem)] lg:col-start-2 lg:row-start-1 lg:mx-0 lg:p-0 lg:pb-2">
          <div ref={stage} role="region" aria-label="Palco: o fundo atrás do site de teste" className="relative h-[clamp(200px,34dvh,420px)] overflow-hidden rounded-2xl border border-border bg-black fullscreen:h-screen fullscreen:rounded-none lg:h-[clamp(300px,46vh,560px)]">
            <TestSite state={previewState} onGlslError={setGlslLog} />
            {mesh && editPoints && <MeshHandles stops={state.stops} onMove={(i, x, y) => setStop(i, { x: Math.round(x), y: Math.round(y) }, `ponto${i}`)} />}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Site de teste" className="inline-flex flex-wrap rounded-lg border border-border bg-surface p-0.5">
              {SITES.map((s) => (
                <button key={s.value} type="button" aria-pressed={state.site === s.value} onClick={() => set('site', s.value)} className={cn('rounded-md px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring', state.site === s.value ? 'bg-fg text-background' : 'text-fg-muted hover:text-fg')}>
                  {s.label}
                </button>
              ))}
            </div>
            {state.site !== 'vazio' && (
              <>
                <div role="group" aria-label="Cor do texto" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
                  {TEXTS.map((s) => (
                    <button key={s.value} type="button" aria-pressed={state.text === s.value} onClick={() => set('text', s.value)} className={cn('rounded-md px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring', state.text === s.value ? 'bg-fg text-background' : 'text-fg-muted hover:text-fg')}>
                      {s.label}
                    </button>
                  ))}
                </div>
                <span title="Menor contraste entre o texto e qualquer uma das cores do fundo">
                  <Badge tone={ratio >= 4.5 ? 'success' : ratio >= 3 ? 'warning' : 'error'}>
                    Contraste {ratio.toFixed(1)}:1 · {verdict(ratio)}
                  </Badge>
                </span>
              </>
            )}
            {mesh && (
              <Button variant="outline" aria-pressed={editPoints} onClick={() => setEditPoints((v) => !v)}>
                {editPoints ? 'Esconder pontos' : 'Editar pontos'}
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Ações do estúdio">
            <button type="button" className={chip} disabled={!canUndo(history)} onClick={() => dispatch({ type: 'undo' })} title="Desfazer (Ctrl+Z)">
              Desfazer
            </button>
            <button type="button" className={chip} disabled={!canRedo(history)} onClick={() => dispatch({ type: 'redo' })} title="Refazer (Ctrl+Shift+Z)">
              Refazer
            </button>
            <button type="button" className={chip} onClick={randomize} title="Sorteia uma paleta nova">
              Paleta aleatória
            </button>
            <button type="button" className={chip} onClick={() => download('fundo-thoth.json', exportConfig(state), 'application/json')}>
              Exportar JSON
            </button>
            <button type="button" className={chip} onClick={() => importer.current?.click()}>
              Importar JSON
            </button>
            <input
              ref={importer}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-label="Arquivo de configuração (JSON)"
              onChange={(e) => {
                void importFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href={`/studio/ver?d=${encodeState(state)}`} target="_blank" rel="noopener" className={chip}>
              Abrir em nova guia
            </a>
            <Button variant="outline" leftIcon={<HugeiconsIcon icon={FullScreenIcon} aria-hidden />} onClick={fullscreen}>
              Tela cheia
            </Button>
            <div className="flex items-center gap-1.5">
              <label className="sr-only" htmlFor="studio-site">Modelo de site para aplicar o fundo</label>
              <select id="studio-site" value={siteId} onChange={(e) => setSiteId(e.target.value)} className="h-9 max-w-44 rounded-lg border border-border bg-surface px-2 text-sm text-fg outline-none focus-visible:outline-2 focus-visible:outline-ring">
                {siteTemplates.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <a href={`/sites/ver/${siteId}?fundo=estudio`} target="_blank" rel="noopener" className={chip}>
                Aplicar no site
              </a>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <CopyPrompt getText={() => studioPrompt(state, files, activeFormat)} target={glsl || shader || activeFormat === 'react' ? 'react' : 'html'} what="a especificação e o código deste fundo, no formato aberto" />
              <Button onClick={copy}>Copiar código</Button>
            </div>
          </div>

          {glsl && (
            <Panel
              title="Código do shader"
              aside={
                <select aria-label="Trocar pelo exemplo" value="" onChange={(e) => e.target.value && set('glsl', GLSL_EXAMPLES[Number(e.target.value) - 1]!.source)} className="h-8 rounded-md border border-border bg-surface px-2 text-xs text-fg outline-none focus-visible:outline-2 focus-visible:outline-ring">
                  <option value="">Exemplos…</option>
                  {GLSL_EXAMPLES.map((ex, i) => (
                    <option key={ex.name} value={i + 1}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              }
            >
              <Suspense fallback={<textarea aria-label="Código do fragment shader (GLSL)" readOnly value={state.glsl} rows={12} className="w-full rounded-lg border border-border bg-surface p-3 font-mono text-xs text-fg" />}>
                <GlslEditor value={state.glsl} onChange={(v) => set('glsl', v)} errorLines={errorLines} jump={jump} />
              </Suspense>
              {errors.length > 0 ? (
                <ul role="alert" className="flex max-h-40 flex-col gap-1 overflow-auto rounded-lg border border-danger/40 bg-danger/10 p-2 font-mono text-xs text-fg">
                  {errors.map((e, i) => (
                    <li key={i}>
                      {e.line > 0 ? (
                        <button type="button" onClick={() => setJump((j) => ({ line: e.line, n: j.n + 1 }))} className="mr-2 rounded px-1.5 py-0.5 underline outline-none hover:bg-danger/20 focus-visible:outline-2 focus-visible:outline-ring">
                          linha {e.line}
                        </button>
                      ) : null}
                      {e.message}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-fg-subtle">Compilou sem erros. Uniformes: {GLSL_UNIFORMS.map((u) => u.name).join(', ')} (u_c0 a u_c3 são as cores, em ordem). Passe o mouse ou o dedo sobre o palco para mexer em u_mouse.</p>
              )}
            </Panel>
          )}

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Formato do código">
            {FORMATS.map((f) => {
              const ok = formats.includes(f.id)
              return (
                <button key={f.id} type="button" role="tab" aria-selected={activeFormat === f.id} disabled={!ok} title={ok ? undefined : 'Este tipo de fundo não existe neste formato'} onClick={() => setFormat(f.id)} className={cn('h-8 rounded-md border px-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-35', activeFormat === f.id ? 'border-fg bg-fg text-background' : 'border-border text-fg-muted hover:text-fg')}>
                  {f.label}
                </button>
              )
            })}
            {(shader || glsl) && <span className="text-xs text-fg-subtle">Shaders saem só como componente React (WebGL).</span>}
          </div>
          <CodeBlock files={files} maxHeight={420} />
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <Panel title="Ponto de partida">
            <div className="flex flex-col gap-3">
              {GROUPS.map((g) => (
                <div key={g} className="flex flex-col gap-1.5">
                  <span className="text-xs text-fg-subtle">{g}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS.filter((p) => p.group === g).map((p) => (
                      <button key={p.name} type="button" onClick={() => update((s) => ({ ...DEFAULT_STATE, site: s.site, ...p.state }))} className="rounded-full border border-border px-3 py-1 text-sm text-fg-muted outline-none hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Tipo">
            <ControlField name="kind" control={{ type: 'select', label: 'Tipo de fundo', options: KINDS.map((k) => ({ value: k.id, label: k.label })) }} value={state.kind} onChange={(v) => update((s) => ({ ...s, kind: v as BgKind, stops: v === 'shader' || v === 'glsl' ? s.stops.slice(0, 4) : s.stops }))} />
            {state.kind === 'linear' || state.kind === 'conic' ? <ControlField name="angle" control={{ type: 'number', label: 'Ângulo', min: 0, max: 360, step: 1, unit: '°' }} value={state.angle} onChange={(v) => set('angle', Number(v))} /> : null}
            {state.kind === 'radial' || state.kind === 'conic' ? (
              <>
                <ControlField name="x" control={{ type: 'number', label: 'Centro na horizontal', min: 0, max: 100, step: 1, unit: '%' }} value={state.x} onChange={(v) => set('x', Number(v))} />
                <ControlField name="y" control={{ type: 'number', label: 'Centro na vertical', min: 0, max: 100, step: 1, unit: '%' }} value={state.y} onChange={(v) => set('y', Number(v))} />
              </>
            ) : null}
          </Panel>

          <Panel title="Cores" aside={<Badge tone="outline">{state.stops.length}</Badge>}>
            <ul className="flex flex-col gap-2" aria-label="Cores do fundo">
              {state.stops.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input type="color" aria-label={`Cor ${i + 1}`} value={s.color} onChange={(e) => setStop(i, { color: e.target.value })} className="size-9 shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-0.5" />
                  <input
                    aria-label={`Código da cor ${i + 1}`}
                    value={s.color}
                    maxLength={7}
                    onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setStop(i, { color: e.target.value })}
                    className="h-9 w-24 rounded-md border border-border bg-surface px-2 font-mono text-xs text-fg outline-none focus-visible:outline-2 focus-visible:outline-ring"
                  />
                  {(positioned || shader) && <input type="range" aria-label={`Posição da cor ${i + 1}`} min={0} max={100} value={s.at} onChange={(e) => setStop(i, { at: Number(e.target.value) }, `pos${i}`)} className="min-w-0 flex-1" />}
                  <button type="button" aria-label={`Remover a cor ${i + 1}`} disabled={state.stops.length <= 2} onClick={() => removeStop(i)} className="ml-auto grid size-8 shrink-0 place-items-center rounded-md text-fg-subtle outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-30">
                    <HugeiconsIcon icon={Delete02Icon} className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" leftIcon={<HugeiconsIcon icon={PlusSignIcon} aria-hidden />} onClick={addStop} disabled={state.stops.length >= maxStops}>
              Adicionar cor
            </Button>
          </Panel>

          <Panel title="Movimento e textura">
            {glsl ? (
              <ControlField name="speed" control={{ type: 'number', label: 'Velocidade do tempo (u_time)', min: 0, max: 2, step: 0.05 }} value={state.speed} onChange={(v) => set('speed', Number(v))} />
            ) : shader ? (
              <>
                <ControlField name="speed" control={{ type: 'number', label: 'Velocidade do fluxo', min: 0, max: 2, step: 0.05 }} value={state.speed} onChange={(v) => set('speed', Number(v))} />
                <ControlField name="scale" control={{ type: 'number', label: 'Tamanho das formas', min: 0.5, max: 4, step: 0.1 }} value={state.scale} onChange={(v) => set('scale', Number(v))} />
                <ControlField name="warp" control={{ type: 'number', label: 'Quanto dobra', min: 0, max: 2.5, step: 0.05 }} value={state.warp} onChange={(v) => set('warp', Number(v))} />
              </>
            ) : (
              <>
                <ControlField name="motion" control={{ type: 'segmented', label: 'Movimento', options: MOTIONS }} value={state.motion} onChange={(v) => set('motion', v as Motion)} />
                {state.motion !== 'none' && <ControlField name="duration" control={{ type: 'number', label: 'Duração de uma volta', min: 2, max: 60, step: 1, unit: 's' }} value={state.duration} onChange={(v) => set('duration', Number(v))} />}
              </>
            )}
            <ControlField name="grain" control={{ type: 'number', label: 'Granulado', min: 0, max: 0.3, step: 0.01 }} value={state.grain} onChange={(v) => set('grain', Number(v))} />
          </Panel>

          <Panel title="Meus fundos" aside={<Badge tone="outline">{saved.length}</Badge>}>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                saveBackground(name, state)
                setName('')
                toast({ title: 'Fundo salvo', description: 'Fica guardado só neste navegador.', variant: 'success' })
              }}
            >
              <input aria-label="Nome do fundo" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do fundo" className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-fg outline-none placeholder:text-fg-subtle focus-visible:outline-2 focus-visible:outline-ring" />
              <Button type="submit" size="sm">
                Salvar
              </Button>
            </form>
            {saved.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {saved.map((b) => (
                  <li key={b.id} className="flex items-center gap-2">
                    <button type="button" onClick={() => update(b.state)} className="min-w-0 flex-1 truncate rounded-md border border-border px-3 py-1.5 text-left text-sm text-fg outline-none hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring">
                      {b.name}
                    </button>
                    <button type="button" aria-label={`Apagar ${b.name}`} onClick={() => removeBackground(b.id)} className="grid size-8 place-items-center rounded-md text-fg-subtle outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-subtle">Nada salvo ainda. Seus fundos ficam só neste navegador.</p>
            )}
          </Panel>
        </div>
      </div>
    </Page>
  )
}

const clamp = (n: number) => Math.min(100, Math.max(0, n))

/**
 * The blobs of a mesh, as handles over the stage: drag one (mouse or finger)
 * or focus it and use the arrows (Shift for bigger steps). The first colour is
 * the base of the mesh and has no handle.
 */
function MeshHandles({ stops, onMove }: { stops: StudioState['stops']; onMove: (i: number, x: number, y: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef<number | null>(null)
  const move = (i: number, e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect()
    if (r && r.width && r.height) onMove(i, clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100))
  }
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 z-20">
      {stops.slice(1).map((st, k) => {
        const i = k + 1
        const [dx, dy] = defaultSpot(k)
        const x = st.x ?? dx
        const y = st.y ?? dy
        return (
          <button
            key={i}
            type="button"
            aria-label={`Ponto da cor ${i + 1}, em ${Math.round(x)}% e ${Math.round(y)}%. Arraste ou use as setas.`}
            className="pointer-events-auto absolute size-8 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-white shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
            style={{ left: `${x}%`, top: `${y}%`, background: st.color }}
            onPointerDown={(e) => {
              dragging.current = i
              try {
                e.currentTarget.setPointerCapture(e.pointerId)
              } catch {
                /* no active pointer (a synthetic event): the drag still works inside the stage */
              }
            }}
            onPointerMove={(e) => dragging.current === i && move(i, e)}
            onPointerUp={() => (dragging.current = null)}
            onPointerCancel={() => (dragging.current = null)}
            onLostPointerCapture={() => (dragging.current = null)}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 5 : 1
              const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
              const delta = d[e.key]
              if (delta) {
                e.preventDefault()
                onMove(i, clamp(x + delta[0]), clamp(y + delta[1]))
              }
            }}
          />
        )
      })}
    </div>
  )
}
