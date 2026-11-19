import { useEffect, useRef } from 'react'
import { defineAnimation } from '../../define'
import { cssAnimation } from '../runtime'
import type { AnimationDemoProps } from '../../types'

/*
 * Ambient motion — continuous, decorative backgrounds and strips (marquee,
 * aurora, retro grid, flickering grid). Every demo pauses with the lab, and
 * real pages must stop them under prefers-reduced-motion.
 */

const ADDED = '2026-11-15T15:30:00Z'

/* ---------------------------------------------------------------- Marquee */

const brands = ['Northwind', 'Cobol & Co', 'Bletchley', 'Apollo', 'Kernel', 'Orbit', 'Substitution', 'Lovelace']

function Marquee({ params, playing }: AnimationDemoProps) {
  const reverse = params.direction === 'right'
  const items = (
    <>
      {brands.map((b) => (
        <span key={b} className="flex shrink-0 items-center gap-2 font-semibold tracking-tight whitespace-nowrap text-fg-muted">
          <span aria-hidden className="size-2 rounded-sm bg-fg-subtle" />
          {b}
        </span>
      ))}
    </>
  )
  return (
    <div
      className="group w-[min(520px,90vw)] overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
      aria-label="Empresas que confiam: Northwind, Cobol & Co, Bletchley e mais cinco"
      role="img"
    >
      <style>{`@keyframes thoth-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      {/* `!` lets the hover pause win over the inline play state that Pausar/Reproduzir writes. */}
      <div
        aria-hidden
        className="flex w-max group-hover:[animation-play-state:paused]!"
        style={{
          gap: `${params.gap}px`,
          ...cssAnimation('thoth-marquee', { ...params, easing: 'linear' }, true, playing),
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
      >
        {/* Two identical runs: translating by -50% loops seamlessly. */}
        <div className="flex shrink-0" style={{ gap: `${params.gap}px` }}>
          {items}
        </div>
        <div className="flex shrink-0" style={{ gap: `${params.gap}px` }}>
          {items}
        </div>
      </div>
    </div>
  )
}

export const marquee = defineAnimation({
  id: 'marquee',
  name: 'Letreiro rolante',
  description: 'Uma faixa sem fim de logos ou depoimentos: duas cópias iguais andam metade da própria largura, as bordas se apagam e passar o mouse pausa o movimento.',
  category: 'ambient',
  tags: ['logos', 'letreiro', 'infinito', 'prova social'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  // Hovering pauses it: the gallery card hands it the mouse.
  gestures: ['hover'],
  defaults: { duration: 18000, delay: 0, easing: 'linear', gap: 40, direction: 'left' },
  settings: ['duration'],
  durationRange: { min: 4000, max: 40000, step: 500 },
  controls: {
    gap: { type: 'number', label: 'Espaçamento', min: 16, max: 96, step: 4, unit: 'px' },
    direction: {
      type: 'segmented',
      label: 'Direção',
      options: [
        { value: 'left', label: 'Para a esquerda' },
        { value: 'right', label: 'Para a direita' },
      ],
    },
  },
  Demo: Marquee,
  html: () => {
    const items = ['Ateliê Norte', 'Café Serra', 'Lumen', 'Orla Studio', 'Pixel e Cia', 'Rota Sul']
      .map((n) => `<span style="padding: 6px 14px; border: 1px solid #363531; border-radius: 999px; white-space: nowrap">${n}</span>`)
      .join('')
    return `<div class="marquee" style="width: min(560px, 100%)">
  <div class="marquee__track">
    <div style="display: flex; gap: 40px">${items}</div>
    <div style="display: flex; gap: 40px" aria-hidden="true">${items}</div>
  </div>
</div>`
  },
  code: (p) => `@keyframes marquee { to { transform: translateX(-50%); } }

.marquee { overflow: hidden; mask-image: linear-gradient(90deg, transparent, black 12%, black 88%, transparent); }
.marquee__track {
  display: flex; width: max-content; gap: ${p.gap}px;
  animation: marquee ${Number(p.duration) / 1000}s linear infinite${p.direction === 'right' ? ' reverse' : ''};
}
.marquee:hover .marquee__track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .marquee__track { animation: none; } }

<!-- Renderize a lista de itens duas vezes dentro da faixa; a segunda cópia fica com aria-hidden. -->`,
})

/* ----------------------------------------------------------------- Aurora */

function Aurora({ params, playing }: AnimationDemoProps) {
  const blob = (color: string, name: string, extra: string) => (
    <span
      aria-hidden
      className={`absolute size-56 rounded-full mix-blend-screen ${extra}`}
      style={{ background: color, filter: `blur(${params.blur}px)`, ...cssAnimation(name, params, true, playing) }}
    />
  )
  return (
    <div className="relative grid h-56 w-[min(460px,90vw)] place-items-center overflow-hidden rounded-2xl border border-border-strong bg-[#06070d]">
      <style>{`
        @keyframes thoth-aurora-a { 0%,100% { transform: translate(-30%, -20%) scale(1); } 50% { transform: translate(25%, 10%) scale(1.25); } }
        @keyframes thoth-aurora-b { 0%,100% { transform: translate(30%, 25%) scale(1.1); } 50% { transform: translate(-20%, -15%) scale(0.85); } }
        @keyframes thoth-aurora-c { 0%,100% { transform: translate(0%, 30%) scale(0.9); } 50% { transform: translate(10%, -30%) scale(1.2); } }
      `}</style>
      {blob('var(--color-primary)', 'thoth-aurora-a', '-left-10 -top-10')}
      {blob('var(--color-chart-3)', 'thoth-aurora-b', '-right-10 -bottom-10')}
      {blob('var(--color-chart-2)', 'thoth-aurora-c', 'left-1/3 top-1/4')}
      <span className="relative text-xl font-semibold tracking-tight text-white">Lance com calma</span>
    </div>
  )
}

export const aurora = defineAnimation({
  id: 'aurora',
  name: 'Fundo aurora',
  description: 'Três manchas de cor bem desfocadas flutuam em ciclos longos e defasados atrás de uma área de destaque. Dá profundidade sem imagens. Mantenha o movimento lento e sempre atrás do conteúdo real.',
  category: 'ambient',
  tags: ['destaque', 'degradê', 'desfoque', 'fundo'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 14000, delay: 0, easing: 'in-out', blur: 60 },
  settings: ['duration'],
  durationRange: { min: 4000, max: 30000, step: 500 },
  controls: {
    blur: { type: 'number', label: 'Desfoque', min: 20, max: 120, step: 5, unit: 'px' },
  },
  Demo: Aurora,
  html: () =>
    `<div class="aurora" style="display: grid; place-items: center; width: min(560px, 100%); height: 280px; border-radius: 20px; background: #0B0B0A; color: #EDEBE5">
  <span class="aurora__blob" style="background: #3F63E6; left: 15%; top: 10%"></span>
  <span class="aurora__blob" style="background: #D4AA5E; right: 15%; bottom: 10%"></span>
  <h2 style="margin: 0; font-size: 28px">Seu próximo projeto</h2>
</div>`,
  code: (p) => `@keyframes aurora-a { 0%,100% { transform: translate(-30%,-20%) scale(1); } 50% { transform: translate(25%,10%) scale(1.25); } }
@keyframes aurora-b { 0%,100% { transform: translate(30%,25%) scale(1.1); } 50% { transform: translate(-20%,-15%) scale(.85); } }

.aurora { position: relative; overflow: hidden; isolation: isolate; }
.aurora__blob {
  position: absolute; width: 14rem; aspect-ratio: 1; border-radius: 50%;
  filter: blur(${p.blur}px); mix-blend-mode: screen; z-index: -1;
  animation: aurora-a ${Number(p.duration) / 1000}s cubic-bezier(.65,0,.35,1) infinite;
}
.aurora__blob:nth-child(2) { animation-name: aurora-b; }
@media (prefers-reduced-motion: reduce) { .aurora__blob { animation: none; } }`,
})

/* ------------------------------------------------------------- Retro grid */

function RetroGrid({ params, playing }: AnimationDemoProps) {
  const cell = Number(params.cell)
  return (
    <div className="relative h-56 w-[min(460px,90vw)] overflow-hidden rounded-2xl border border-border-strong bg-background [perspective:220px]">
      <style>{`@keyframes thoth-retro-grid { from { background-position: 0 0; } to { background-position: 0 ${cell}px; } }`}</style>
      <div
        aria-hidden
        className="absolute inset-x-[-50%] bottom-[-10%] h-[160%] origin-bottom [transform:rotateX(65deg)] [mask-image:linear-gradient(to_top,black_30%,transparent)]"
        style={{
          backgroundImage: `linear-gradient(to right, color-mix(in oklab, var(--color-primary) 55%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-primary) 55%, transparent) 1px, transparent 1px)`,
          backgroundSize: `${cell}px ${cell}px`,
          ...cssAnimation('thoth-retro-grid', { ...params, easing: 'linear' }, true, playing),
        }}
      />
      <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-background to-transparent" />
      <span className="absolute inset-x-0 top-10 text-center text-xl font-semibold tracking-tight text-fg">Para dentro da grade</span>
    </div>
  )
}

export const retroGrid = defineAnimation({
  id: 'retro-grid',
  name: 'Grade retrô em perspectiva',
  description: 'Um piso quadriculado, inclinado em perspectiva, vem na direção de quem olha e some no horizonte. Só CSS, com um único background-position em movimento.',
  category: 'ambient',
  tags: ['perspectiva', 'synthwave', 'fundo', 'css 3d'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'linear', cell: 40 },
  settings: ['duration'],
  controls: {
    cell: { type: 'number', label: 'Tamanho da célula', min: 16, max: 80, step: 4, unit: 'px' },
  },
  Demo: RetroGrid,
  html: () =>
    `<div class="retro" style="--grid-line: rgb(91 127 245 / 0.45); width: min(560px, 100%); height: 260px; border-radius: 20px; background: #0B0B0A">
  <div class="retro__plane"></div>
</div>`,
  code: (p) => `@keyframes retro-grid { to { background-position: 0 ${p.cell}px; } }

.retro { position: relative; overflow: hidden; perspective: 220px; }
.retro__plane {
  position: absolute; inset: auto -50% -10%; height: 160%;
  transform-origin: bottom; transform: rotateX(65deg);
  background-image:
    linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
  background-size: ${p.cell}px ${p.cell}px;
  mask-image: linear-gradient(to top, black 30%, transparent);
  animation: retro-grid ${p.duration}ms linear infinite;
}
@media (prefers-reduced-motion: reduce) { .retro__plane { animation: none; } }`,
})

/* -------------------------------------------------------- Flickering grid */

function FlickeringGrid({ params, playing, iteration }: AnimationDemoProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const square = Number(params.square)
  const gap = Number(params.gap)
  const chance = Number(params.chance)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    const w = el.clientWidth
    const h = el.clientHeight
    el.width = w * dpr
    el.height = h * dpr
    ctx.scale(dpr, dpr)
    const cols = Math.ceil(w / (square + gap))
    const rows = Math.ceil(h / (square + gap))
    const alpha = Array.from({ length: cols * rows }, () => Math.random() * 0.3)
    const color = getComputedStyle(el).color

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      for (let i = 0; i < alpha.length; i++) {
        ctx.globalAlpha = alpha[i]
        ctx.fillRect((i % cols) * (square + gap), Math.floor(i / cols) * (square + gap), square, square)
      }
      ctx.globalAlpha = 1
    }
    draw()
    if (!playing) return // poster: one static frame

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      for (let i = 0; i < alpha.length; i++) if (Math.random() < chance * dt * 10) alpha[i] = Math.random() * 0.3
      draw()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, iteration, square, gap, chance])

  return (
    <div className="relative h-56 w-[min(460px,90vw)] overflow-hidden rounded-2xl border border-border-strong bg-background">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full text-primary [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
      <span className="absolute inset-0 grid place-items-center text-xl font-semibold tracking-tight text-fg">Entre na Northwind</span>
    </div>
  )
}

export const flickeringGrid = defineAnimation({
  id: 'flickering-grid',
  name: 'Grade cintilante',
  description: 'Um canvas de quadradinhos que mudam de opacidade ao acaso. Uma textura viva para o fundo de telas de entrada, desenhada na cor atual do texto.',
  category: 'ambient',
  tags: ['canvas', 'textura', 'login', 'fundo', 'ruído'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 0, delay: 0, easing: 'linear', square: 4, gap: 6, chance: 0.3 },
  settings: [],
  controls: {
    square: { type: 'number', label: 'Quadrado', min: 2, max: 12, unit: 'px' },
    gap: { type: 'number', label: 'Espaçamento', min: 2, max: 16, unit: 'px' },
    chance: { type: 'number', label: 'Frequência da cintilação', min: 0.05, max: 1, step: 0.05 },
  },
  Demo: FlickeringGrid,
  code: (p) => `// Textura em canvas; pause quando a aba estiver oculta ou o movimento reduzido estiver ativo.
const square = ${p.square}, gap = ${p.gap}, chance = ${p.chance}

useEffect(() => {
  const el = canvasRef.current!, ctx = el.getContext('2d')!
  const dpr = devicePixelRatio || 1, w = el.clientWidth, h = el.clientHeight
  el.width = w * dpr; el.height = h * dpr; ctx.scale(dpr, dpr)
  const cols = Math.ceil(w / (square + gap)), rows = Math.ceil(h / (square + gap))
  const alpha = Array.from({ length: cols * rows }, () => Math.random() * 0.3)
  ctx.fillStyle = getComputedStyle(el).color

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw()
  let frame = 0, last = performance.now()
  const tick = (now: number) => {
    const dt = (now - last) / 1000; last = now
    for (let i = 0; i < alpha.length; i++) if (Math.random() < chance * dt * 10) alpha[i] = Math.random() * 0.3
    draw(); frame = requestAnimationFrame(tick)
  }
  function draw() {
    ctx.clearRect(0, 0, w, h)
    alpha.forEach((a, i) => { ctx.globalAlpha = a; ctx.fillRect((i % cols) * (square + gap), Math.floor(i / cols) * (square + gap), square, square) })
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}, [])`,
})
