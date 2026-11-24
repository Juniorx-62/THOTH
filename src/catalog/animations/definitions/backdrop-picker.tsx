import { useMemo, useRef, useState } from 'react'
import { defineAnimation } from '../../define'
import type { AnimationDefinition, AnimationDemoProps, AnimationParams, Control } from '../../types'
import type { AnimationSource } from '../source'
import { SceneChromeContext, type SceneChrome } from '../scene-mode'
import { copyText } from '../../../lib/utils'
import {
  auroraShaderBg,
  darkVeilBg,
  ditherBg,
  faultyTerminalBg,
  galaxyBg,
  gradientBlindsBg,
  gridDistortionBg,
  gridScanBg,
  hyperspeedBg,
  laserFlowBg,
  lightRaysBg,
  lightningBg,
  liquidChromeBg,
  orbBg,
  pixelSnowBg,
  plasmaBg,
  prismBg,
  prismaticBurstBg,
  shapeBlurBg,
  silkBg,
  threadsBg,
  wavesBg,
} from './reactbits-bg'

/**
 * One piece to try many animated backgrounds, and judge them for real: a big
 * stage that gives the whole height to the effect (no dark veil over it), a
 * strip of backgrounds inside the stage to switch with one click, the chosen
 * background's own controls under it, a choice of what sits on top (nothing,
 * or the copy of a landing, a store or a portfolio), full screen, and a button
 * that copies the code of what is on screen. The code panel follows every
 * choice, so what you copy is exactly what you are looking at.
 */
const BACKDROPS: AnimationDefinition[] = [
  darkVeilBg,
  auroraShaderBg,
  plasmaBg,
  silkBg,
  wavesBg,
  lightRaysBg,
  liquidChromeBg,
  galaxyBg,
  prismaticBurstBg,
  gridScanBg,
  ditherBg,
  orbBg,
  threadsBg,
  gradientBlindsBg,
  lightningBg,
  pixelSnowBg,
  hyperspeedBg,
  laserFlowBg,
  prismBg,
  faultyTerminalBg,
  gridDistortionBg,
  shapeBlurBg,
]

const SCENES: Record<string, { label: string; chrome: SceneChrome }> = {
  nenhuma: { label: 'Só o fundo', chrome: { dim: false, copy: false, full: true } },
  destaque: { label: 'Destaque', chrome: { dim: false, copy: {}, full: true } },
  loja: {
    label: 'Loja',
    chrome: {
      dim: false,
      full: true,
      copy: { eyebrow: 'Coleção de verão', title: 'Peças leves para dias longos', text: 'Frete grátis acima de R$ 199.', primary: 'Ver coleção', secondary: 'Mais vendidos' },
    },
  },
  portfolio: {
    label: 'Portfólio',
    chrome: {
      dim: false,
      full: true,
      copy: { eyebrow: 'Estúdio de design', title: 'Marcas e produtos com personalidade', text: 'Projetos de identidade e interface.', primary: 'Ver trabalhos', secondary: 'Falar conosco' },
    },
  },
}

const byId = (id: unknown) => BACKDROPS.find((b) => b.id === id) ?? BACKDROPS[0]!
const key = (id: string, control: string) => `${id}.${control}`

/** The chosen background's parameters: its defaults plus what was adjusted for it (stored as `<id>.<control>`). */
function own(params: AnimationParams): AnimationParams {
  const def = byId(params.fundo)
  const out: AnimationParams = { ...def.defaults }
  for (const name of Object.keys(def.controls ?? {})) {
    const v = params[key(def.id, name)]
    if (v !== undefined) out[name] = v
  }
  return out
}

function MiniControl({ name, control, value, onChange }: { name: string; control: Control; value: number | string | boolean; onChange: (v: number | string | boolean) => void }) {
  const label = 'flex min-w-32 flex-1 flex-col gap-1 text-xs text-white/70'
  if (control.type === 'number') {
    return (
      <label className={label}>
        <span className="flex justify-between">
          {control.label}
          <span className="font-mono text-white">{String(value)}</span>
        </span>
        <input type="range" min={control.min} max={control.max} step={control.step ?? 1} value={Number(value)} onChange={(e) => onChange(Number(e.target.value))} className="accent-white" />
      </label>
    )
  }
  if (control.type === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-xs text-white/70">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {control.label}
      </label>
    )
  }
  if (control.type === 'text') {
    return (
      <label className={label}>
        {control.label}
        <input value={String(value)} onChange={(e) => onChange(e.target.value)} className="rounded border border-white/20 bg-black/40 px-2 py-1 text-white" />
      </label>
    )
  }
  return (
    <label className={label}>
      {control.label}
      <select value={String(value)} onChange={(e) => onChange(e.target.value)} className="rounded border border-white/20 bg-black/60 px-2 py-1 text-white" aria-label={`${control.label} (${name})`}>
        {control.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function PickerDemo(props: AnimationDemoProps) {
  const { params, setParam } = props
  const chosen = byId(params.fundo)
  const Demo = chosen.Demo
  const scene = SCENES[String(params.cena)] ?? SCENES.nenhuma!
  const stage = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const effective = useMemo(() => own(params), [params])
  const controls = Object.entries(chosen.controls ?? {})

  const copy = async () => {
    try {
      await copyText(chosen.code(effective))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the code panel below still has the code */
    }
  }
  const fullscreen = () => {
    const el = stage.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }

  // A gallery card at rest: only the background, no buttons over it.
  if (props.parked) {
    return (
      <div data-theme="dark" className="relative h-full min-h-60 w-full bg-[#08090c]">
        <SceneChromeContext.Provider value={SCENES.nenhuma!.chrome}>
          <Demo key={chosen.id} {...props} params={effective} />
        </SceneChromeContext.Provider>
      </div>
    )
  }

  const pill = 'rounded-full px-3 py-1 text-xs whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-white'
  return (
    <div ref={stage} className="relative isolate flex h-[clamp(420px,52vw,640px)] w-full flex-col bg-[#08090c] fullscreen:h-screen" data-theme="dark">
      <div className="relative min-h-0 flex-1">
        <SceneChromeContext.Provider value={scene.chrome}>
          {/* key: a new background gets a fresh canvas (and GL context); nothing leaks from the previous one. */}
          <Demo key={chosen.id} {...props} params={effective} />
        </SceneChromeContext.Provider>
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="O que aparece sobre o fundo">
            {Object.entries(SCENES).map(([id, s]) => (
              <button key={id} type="button" aria-pressed={params.cena === id || (!params.cena && id === 'nenhuma')} onClick={() => setParam?.('cena', id)} className={`${pill} aria-pressed:bg-white aria-pressed:text-black bg-black/55 text-white hover:bg-black/75`}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={copy} className={`${pill} bg-white/90 font-medium text-black hover:bg-white`}>
              {copied ? 'Copiado' : 'Copiar este fundo'}
            </button>
            <button type="button" onClick={fullscreen} className={`${pill} bg-black/55 text-white hover:bg-black/75`}>
              Tela cheia
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-white/10 bg-black/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Fundo" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1">
            {BACKDROPS.map((b) => (
              <button key={b.id} type="button" aria-pressed={b.id === chosen.id} onClick={() => setParam?.('fundo', b.id)} className={`${pill} shrink-0 border border-white/15 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-black text-white/80 hover:text-white`}>
                {b.name}
              </button>
            ))}
          </div>
          {controls.length > 0 && (
            <button type="button" aria-expanded={showControls} onClick={() => setShowControls((v) => !v)} className={`${pill} shrink-0 border border-white/15 text-white/80 hover:text-white`}>
              Ajustar
            </button>
          )}
        </div>
        {showControls && controls.length > 0 && (
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            {controls.map(([name, control]) => (
              <MiniControl key={`${chosen.id}.${name}`} name={name} control={control} value={effective[name] ?? chosen.defaults[name] ?? ''} onChange={(v) => setParam?.(key(chosen.id, name), v)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export const backdropPicker = defineAnimation({
  id: 'backdrop-picker',
  name: 'Fundos animados',
  description:
    'Um só componente para experimentar fundos em movimento num palco grande, trocar com um clique, ajustar e copiar o código do que escolheu.',
  category: 'ambient',
  tags: ['fundos', 'fundo animado', 'shader', 'destaque', 'comparar', 'seletor', 'hero', 'background'],
  addedAt: '2026-11-24T21:00:00Z',
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  previewMinHeight: 'clamp(420px, 52vw, 640px)',
  defaults: { duration: 0, delay: 0, easing: 'linear', fundo: BACKDROPS[0]!.id, cena: 'nenhuma' },
  settings: [],
  controls: {
    fundo: {
      type: 'select',
      label: 'Fundo',
      description: 'Também dá para trocar na faixa dentro do palco. O código é o do fundo escolhido, com os ajustes feitos',
      options: BACKDROPS.map((b) => ({ label: b.name, value: b.id })),
    },
    cena: {
      type: 'segmented',
      label: 'Sobre o fundo',
      description: 'Só o fundo para avaliar o efeito; ou o destaque de uma página',
      options: Object.entries(SCENES).map(([value, s]) => ({ value, label: s.label })),
    },
  },
  // Same contract as fromFile (animations/source.tsx), delegating to the background that is chosen.
  ...({
    Demo: PickerDemo,
    code: (p: AnimationParams) => byId(p.fundo).code(own(p)),
    example: (p: AnimationParams) => byId(p.fundo).example?.(own(p)) ?? '',
    hasScene: true,
  } as unknown as AnimationSource),
  reference: { label: 'React Bits: Backgrounds', url: 'https://reactbits.dev/backgrounds/dark-veil' },
})
