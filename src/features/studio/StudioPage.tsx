/**
 * The studio: build your own gradient or shader, see it behind a test site and
 * copy the code. Everything lives in one state object (./model); the preview
 * and the code panel are two views of it.
 */
import { useDeferredValue, useMemo, useRef, useState, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon, FullScreenIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { withDefaults } from '~/catalog/animations/definitions/code-defaults'
import { CodeBlock } from '~/catalog/components/code-block/CodeBlock'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { ControlField } from '~/components/preview/ControlField'
import { Badge, Button, useToast } from '~/components/ui'
import { cn, copyText } from '~/lib/utils'
import flowSource from './FlowShader.tsx?raw'
import glslSource from './GlslShader.tsx?raw'
import { DEFAULT_GLSL, DEFAULT_STATE, KINDS, MAX_STOPS, PRESETS, buildCss, defaultSpot, encodeState, verdict, worstContrast, type BgKind, type Motion, type StudioState, type TestSiteId, type TextTone } from './model'
import { removeBackground, saveBackground, useSavedBackgrounds } from './saved'
import { TestSite } from './TestSite'

const MOTIONS: Array<{ value: Motion; label: string }> = [
  { value: 'none', label: 'Parado' },
  { value: 'flow', label: 'Fluir' },
  { value: 'rotate', label: 'Girar' },
  { value: 'hue', label: 'Mudar o tom' },
]
const SITES: Array<{ value: TestSiteId; label: string }> = [
  { value: 'saas', label: 'Aplicativo' },
  { value: 'loja', label: 'Loja' },
  { value: 'portfolio', label: 'Portfólio' },
  { value: 'vazio', label: 'Só o fundo' },
]
const TEXTS: Array<{ value: TextTone; label: string }> = [
  { value: 'auto', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
]

const Panel = ({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) => (
  <section className="rounded-xl border border-border bg-background-subtle">
    <div className="flex items-center justify-between border-b border-border px-4 py-3">
      <h2 className="text-sm font-medium text-fg">{title}</h2>
      {aside}
    </div>
    <div className="flex flex-col gap-4 p-4">{children}</div>
  </section>
)

export function StudioPage() {
  const [state, setState] = useState<StudioState>(DEFAULT_STATE)
  const [name, setName] = useState('')
  const stage = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const saved = useSavedBackgrounds()
  const set = <K extends keyof StudioState>(k: K, v: StudioState[K]) => setState((s) => ({ ...s, [k]: v }))
  const shader = state.kind === 'shader'
  const glsl = state.kind === 'glsl'
  const mesh = state.kind === 'mesh'
  const maxStops = shader || glsl ? 4 : MAX_STOPS
  const positioned = state.kind === 'linear' || state.kind === 'radial' || state.kind === 'conic'
  const [glslError, setGlslError] = useState('')
  const [editPoints, setEditPoints] = useState(true)
  // Typing in the shader editor recompiles it: the preview follows a beat later, so typing stays light.
  const previewState = useDeferredValue(state)

  const setStop = (i: number, patch: Partial<StudioState['stops'][number]>) => setState((s) => ({ ...s, stops: s.stops.map((st, j) => (j === i ? { ...st, ...patch } : st)) }))
  const addStop = () =>
    setState((s) => {
      const last = s.stops[s.stops.length - 1]!
      return s.stops.length >= (s.kind === 'shader' || s.kind === 'glsl' ? 4 : MAX_STOPS) ? s : { ...s, stops: [...s.stops, { color: last.color, at: 100 }] }
    })
  const removeStop = (i: number) => setState((s) => (s.stops.length <= 2 ? s : { ...s, stops: s.stops.filter((_, j) => j !== i) }))

  const ratio = worstContrast(state)
  const css = useMemo(() => (shader ? '' : buildCss(state)), [state, shader])
  const files = useMemo(() => {
    if (glsl) {
      // The shader goes into the component as a template string, so backslashes, backticks and ${ are escaped.
      const escaped = state.glsl.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
      const code = withDefaults(glslSource, { colors: state.stops.map((s) => s.color), speed: state.speed, grain: state.grain }).replace(/\/\*GLSL_START\*\/[\s\S]*?\/\*GLSL_END\*\//, () => `/*GLSL_START*/ \`${escaped}\` /*GLSL_END*/`)
      return [
        { name: 'GlslShader.tsx', code },
        { name: 'Uso.tsx', code: `import { GlslShader } from './GlslShader'\n\nexport function Hero() {\n  return (\n    <section className="relative isolate min-h-dvh overflow-hidden">\n      <div className="absolute inset-0 -z-10">\n        <GlslShader />\n      </div>\n      {/* seu conteúdo aqui */}\n    </section>\n  )\n}\n` },
      ]
    }
    if (shader) {
      const colors = [...state.stops].sort((a, b) => a.at - b.at).map((s) => s.color)
      return [
        { name: 'FlowShader.tsx', code: withDefaults(flowSource, { colors, speed: state.speed, scale: state.scale, warp: state.warp, grain: state.grain }) },
        { name: 'Uso.tsx', code: `import { FlowShader } from './FlowShader'\n\nexport function Hero() {\n  return (\n    <section className="relative isolate min-h-dvh overflow-hidden">\n      <div className="absolute inset-0 -z-10">\n        <FlowShader />\n      </div>\n      {/* seu conteúdo aqui */}\n    </section>\n  )\n}\n` },
      ]
    }
    return [
      { name: 'fundo.css', code: css },
      { name: 'index.html', code: `<section class="fundo">\n  <!-- seu conteúdo aqui -->\n</section>\n` },
    ]
  }, [shader, glsl, state, css])

  const copy = async () => {
    try {
      await copyText(files[0]!.code)
      toast({ title: 'Código copiado', description: glsl ? 'Componente GlslShader.tsx com o seu shader.' : shader ? 'Componente FlowShader.tsx com os valores do estúdio.' : 'CSS do fundo com os valores do estúdio.', variant: 'success' })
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

  return (
    <Page wide className="max-w-[1600px]">
      <PageHeader
        eyebrow="Ferramentas"
        title="Estúdio de shaders e degradês"
        description="Crie o seu próprio degradê ou shader, veja atrás de um site de teste, confira o contraste do texto e copie o código pronto."
      />

      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Ponto de partida">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setState((s) => ({ ...DEFAULT_STATE, site: s.site, ...p.state }))}
                  className="rounded-full border border-border px-3 py-1 text-sm text-fg-muted outline-none hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Tipo">
            <ControlField name="kind" control={{ type: 'select', label: 'Tipo de fundo', options: KINDS.map((k) => ({ value: k.id, label: k.label })) }} value={state.kind} onChange={(v) => set('kind', v as BgKind)} />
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
                  {(positioned || shader) && (
                    <input type="range" aria-label={`Posição da cor ${i + 1}`} min={0} max={100} value={s.at} onChange={(e) => setStop(i, { at: Number(e.target.value) })} className="min-w-0 flex-1" />
                  )}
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
                    <button type="button" onClick={() => setState(b.state)} className="min-w-0 flex-1 truncate rounded-md border border-border px-3 py-1.5 text-left text-sm text-fg outline-none hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring">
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

        <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-[calc(var(--layout-header)+1rem)] lg:h-fit">
          <div ref={stage} role="region" aria-label="Site de teste" className="relative h-[clamp(380px,66vh,780px)] overflow-hidden rounded-2xl border border-border bg-black fullscreen:h-screen fullscreen:rounded-none">
            <TestSite state={previewState} onGlslError={setGlslError} />
            {mesh && editPoints && <MeshHandles stops={state.stops} onMove={(i, x, y) => setStop(i, { x: Math.round(x), y: Math.round(y) })} />}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Site de teste" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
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
            <div className="ml-auto flex flex-wrap gap-2">
              <a href={`/studio/ver?d=${encodeState(state)}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm whitespace-nowrap text-fg outline-none hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring">
                Abrir em nova guia
              </a>
              <Button variant="outline" leftIcon={<HugeiconsIcon icon={FullScreenIcon} aria-hidden />} onClick={fullscreen}>
                Tela cheia
              </Button>
              <Button onClick={copy}>Copiar código</Button>
            </div>
          </div>
          {glsl && (
            <Panel title="Código do shader" aside={<Button variant="ghost" size="sm" onClick={() => set('glsl', DEFAULT_GLSL)}>Restaurar exemplo</Button>}>
              <label className="sr-only" htmlFor="studio-glsl">Código do fragment shader (GLSL)</label>
              <textarea
                id="studio-glsl"
                value={state.glsl}
                onChange={(e) => set('glsl', e.target.value)}
                spellCheck={false}
                autoCapitalize="off"
                rows={18}
                aria-invalid={!!glslError}
                aria-describedby={glslError ? 'studio-glsl-erro' : undefined}
                className="w-full resize-y rounded-lg border border-border bg-surface p-3 font-mono text-xs leading-relaxed text-fg outline-none focus-visible:outline-2 focus-visible:outline-ring"
              />
              {glslError ? (
                <pre id="studio-glsl-erro" role="alert" className="max-h-40 overflow-auto rounded-lg border border-danger/40 bg-danger/10 p-3 font-mono text-xs whitespace-pre-wrap text-fg">{glslError}</pre>
              ) : (
                <p className="text-xs text-fg-subtle">Compilou sem erros. Disponíveis: u_res, u_time, u_grain e as cores u_c0 a u_c3 (as cores abaixo, em ordem).</p>
              )}
            </Panel>
          )}

          <CodeBlock files={files} maxHeight={420} />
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
            className="pointer-events-auto absolute size-7 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-white shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
            style={{ left: `${x}%`, top: `${y}%`, background: st.color }}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId)
              } catch {
                /* no active pointer (a synthetic event): the drag still works inside the stage */
              }
            }}
            onPointerMove={(e) => e.buttons === 1 && move(i, e)}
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
