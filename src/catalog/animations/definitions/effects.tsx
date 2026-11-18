import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  BubbleChatIcon,
  Calendar03Icon,
  Camera01Icon,
  Home01Icon,
  Moon02Icon,
  MousePointerClickIcon,
  MusicNote03Icon,
  PartyIcon,
  Settings01Icon,
  Sun03Icon,
} from '@hugeicons/core-free-icons'
import { defineAnimation, toneOptions } from '../../define'
import { cssEasing, toTransition, transitionCode } from '../runtime'
import type { AnimationDemoProps, AnimationParams } from '../../types'

/*
 * Effects: border beam, dock, circular theme reveal, progressive blur,
 * sparkles, confetti and click sparks. The click bursts animate throwaway DOM
 * nodes with the browser's Web Animations API, so React never re-renders per
 * frame. Decorative bursts are skipped when Motion is told to reduce motion
 * (the app's setting, or the OS preference).
 */

const ADDED = '2026-11-15T20:30:00Z'

/** Colour swatches shared by the effects (lab tokens). */
export const effectTones = toneOptions('primary', 'accent', 'info', 'success', 'error')

const rand = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Point of a click inside `el`, in the element's own pixels. Gallery cards
 * shrink demos to 80%, so client coordinates are scaled back; keyboard clicks
 * (detail 0) land in the middle.
 */
function localPoint(el: HTMLElement, e: { clientX: number; clientY: number; detail: number }) {
  if (e.detail === 0) return { x: el.clientWidth / 2, y: el.clientHeight / 2 }
  const r = el.getBoundingClientRect()
  const scale = r.width / el.offsetWidth || 1
  return { x: (e.clientX - r.left) / scale - el.clientLeft, y: (e.clientY - r.top) / scale - el.clientTop }
}

/* ------------------------------------------------------------ Border beam */

function BorderBeam({ params, playing }: AnimationDemoProps) {
  return (
    <div
      className="relative flex w-[min(320px,90vw)] max-w-full flex-col rounded-2xl border border-border-strong bg-surface-elevated p-5 shadow-lg"
      style={{ '--beam-color': `var(--color-${params.color})` } as CSSProperties}
    >
      <style>{`@keyframes thoth-border-beam { to { offset-distance: 100%; } }`}</style>
      <span className="inscription text-fg-subtle">Plano recomendado</span>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-fg">
        R$ 89,90 <span className="text-sm font-normal tracking-normal text-fg-muted">por mês</span>
      </p>
      <p className="mt-1 text-sm text-fg-muted">Projetos ilimitados e suporte prioritário.</p>
      <span className="mt-4 rounded-lg bg-primary py-2 text-center text-sm font-medium text-primary-fg">Assinar o Studio</span>
      {/* A ring as thick as the border: the mask hides everything inside the padding band,
          and overflow clips the light so it never adds scroll area around the card. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit]"
        style={{ padding: Number(params.width), mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)' }}
      >
        <span
          className="absolute aspect-square"
          style={{
            width: Number(params.size),
            background: 'linear-gradient(to left, color-mix(in oklab, var(--beam-color), white 45%), var(--beam-color) 20%, transparent 80%)',
            offsetPath: 'rect(0 auto auto 0 round 20px)',
            offsetAnchor: '90% 50%',
            animation: `thoth-border-beam ${Number(params.lap)}s ${cssEasing(params.easing)} ${params.delay}ms infinite`,
            animationPlayState: playing ? 'running' : 'paused',
          }}
        />
      </span>
    </div>
  )
}

export const borderBeam = defineAnimation({
  id: 'border-beam',
  name: 'Luz que corre pela borda',
  description: 'Um brilho percorre o contorno do cartão sem parar. Use em um único destaque por tela, como o plano recomendado.',
  category: 'ambient',
  tags: ['borda', 'brilho', 'destaque', 'cartão', 'border beam', 'offset-path'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', lap: 6, color: 'primary', size: 90, width: 1.5 },
  controls: {
    lap: { type: 'number', label: 'Tempo de uma volta', min: 2, max: 20, step: 0.5, unit: 's', description: 'Quanto menor o tempo, mais rápida a luz.' },
    color: { type: 'color', label: 'Cor da luz', options: effectTones },
    size: { type: 'number', label: 'Comprimento da luz', min: 30, max: 200, step: 5, unit: 'px' },
    width: { type: 'number', label: 'Espessura', min: 1, max: 4, step: 0.5, unit: 'px' },
  },
  Demo: BorderBeam,
  code: (p) => `/* Luz que corre pela borda do cartão, só com CSS. */
.beam-card {
  position: relative;
  border-radius: 20px;
  --beam-color: var(--color-${p.color});
}

/* Anel da espessura da borda: a máscara esconde o miolo e o overflow
   recorta a luz, que assim não cria barra de rolagem. */
.beam {
  position: absolute;
  inset: -1px; /* cobre a borda de 1 px do cartão */
  padding: ${p.width}px;
  border-radius: inherit;
  overflow: hidden;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
}

/* O brilho percorre o contorno com offset-path. */
.beam::after {
  content: '';
  position: absolute;
  width: ${p.size}px;
  aspect-ratio: 1;
  background: linear-gradient(to left, color-mix(in oklab, var(--beam-color), white 45%), var(--beam-color) 20%, transparent 80%);
  offset-path: rect(0 auto auto 0 round 20px); /* mesmo raio do cartão */
  offset-anchor: 90% 50%;
  animation: border-beam ${p.lap}s ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''} infinite;
}

@keyframes border-beam {
  to { offset-distance: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .beam::after { animation: none; }
}

<!-- <div class="beam-card">… conteúdo …<span class="beam" aria-hidden="true"></span></div> -->`,
  reference: { label: 'MDN: offset-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/offset-path' },
})

/* ------------------------------------------------------------------- Dock */

const dockApps: Array<{ label: string; icon: IconSvgElement }> = [
  { label: 'Início', icon: Home01Icon },
  { label: 'Mensagens', icon: BubbleChatIcon },
  { label: 'Agenda', icon: Calendar03Icon },
  { label: 'Fotos', icon: Camera01Icon },
  { label: 'Música', icon: MusicNote03Icon },
  { label: 'Ajustes', icon: Settings01Icon },
]

function DockIcon({
  label,
  icon: Icon,
  mouseX,
  params,
  reduced,
}: {
  label: string
  icon: IconSvgElement
  mouseX: MotionValue<number>
  params: AnimationParams
  reduced: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const base = Number(params.base)
  const range = Number(params.range)
  const [tip, setTip] = useState({ hover: false, focus: false })
  /** Distance from the pointer (or the focused icon) to this icon's centre. */
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect()
    return r && Number.isFinite(x) ? x - (r.left + r.width / 2) : Infinity
  })
  const target = useTransform(distance, [-range, 0, range], [base, Number(params.max), base])
  const spring = useSpring(target, { mass: 0.1, stiffness: 170, damping: 12 })
  // Reduced motion: the icons still grow (it tells where you are), without the bounce.
  const size = reduced ? target : spring
  const glyph = useTransform(size, (s) => s * 0.46)

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      style={{ width: size, height: size }}
      onPointerEnter={() => setTip((t) => ({ ...t, hover: true }))}
      onPointerLeave={() => setTip((t) => ({ ...t, hover: false }))}
      onFocus={(e) => {
        // Keyboard focus acts as the pointer: this icon and its neighbours grow.
        if (!e.currentTarget.matches(':focus-visible')) return
        const r = e.currentTarget.getBoundingClientRect()
        mouseX.set(r.left + r.width / 2)
        setTip((t) => ({ ...t, focus: true }))
      }}
      onBlur={() => {
        setTip((t) => ({ ...t, focus: false }))
        mouseX.set(Infinity)
      }}
      className="relative grid shrink-0 place-items-center rounded-[28%] border border-border-strong bg-surface-overlay text-fg shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <AnimatePresence>
        {(tip.hover || tip.focus) && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md border border-border-strong bg-surface-overlay px-2 py-0.5 text-xs whitespace-nowrap text-fg shadow-sm"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span aria-hidden className="grid" style={{ width: glyph, height: glyph }}>
        <HugeiconsIcon icon={Icon} aria-hidden className="size-full" strokeWidth={1.75} />
      </motion.span>
    </motion.button>
  )
}

function Dock({ params }: AnimationDemoProps) {
  const mouseX = useMotionValue(Infinity)
  const reduced = useReducedMotionConfig() ?? false
  return (
    <div className="flex h-44 items-end justify-center px-2 pb-4">
      <div
        role="group"
        aria-label="Dock de aplicativos"
        onPointerMove={(e) => mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="flex items-end gap-2 rounded-2xl border border-border-strong bg-surface/80 px-2.5 pb-2.5 shadow-lg backdrop-blur-md [touch-action:pan-y]"
        style={{ height: Number(params.base) + 20 }}
      >
        {dockApps.map((app) => (
          <DockIcon key={app.label} label={app.label} icon={app.icon} mouseX={mouseX} params={params} reduced={reduced} />
        ))}
      </div>
    </div>
  )
}

export const dockMagnify = defineAnimation({
  id: 'dock-magnify',
  name: 'Dock com ampliação',
  description: 'Os ícones crescem conforme o cursor se aproxima, como no dock do macOS, e os vizinhos acompanham. Pelo teclado também funciona: o ícone em foco cresce.',
  category: 'hover',
  tags: ['dock', 'ícones', 'barra de aplicativos', 'mola', 'magnification', 'useTransform'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', base: 36, max: 64, range: 130 },
  controls: {
    base: { type: 'number', label: 'Tamanho normal', min: 28, max: 48, unit: 'px' },
    max: { type: 'number', label: 'Tamanho ampliado', min: 40, max: 96, unit: 'px' },
    range: { type: 'number', label: 'Alcance do efeito', min: 60, max: 260, step: 10, unit: 'px', description: 'A que distância do cursor os ícones começam a crescer.' },
  },
  Demo: Dock,
  code: (p) => `import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'

const apps = ['Início', 'Mensagens', 'Agenda', 'Fotos', 'Música', 'Ajustes']

export function Dock() {
  // Posição horizontal do cursor; Infinity quando ele está fora do dock.
  const mouseX = useMotionValue(Infinity)
  return (
    <div
      onPointerMove={(e) => mouseX.set(e.clientX)}
      onPointerLeave={() => mouseX.set(Infinity)}
      className="flex items-end gap-2 rounded-2xl border px-2.5 pb-2.5"
      style={{ height: ${Number(p.base) + 20} }}
    >
      {apps.map((label) => <DockIcon key={label} label={label} mouseX={mouseX} />)}
    </div>
  )
}

function DockIcon({ label, mouseX }: { label: string; mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLButtonElement>(null)
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect()
    return r && Number.isFinite(x) ? x - (r.left + r.width / 2) : Infinity
  })
  const size = useSpring(
    useTransform(distance, [-${p.range}, 0, ${p.range}], [${p.base}, ${p.max}, ${p.base}]),
    { mass: 0.1, stiffness: 170, damping: 12 },
  )

  return (
    <motion.button
      ref={ref}
      aria-label={label}
      style={{ width: size, height: size }}
      // O foco do teclado faz o papel do cursor: o ícone em foco também cresce.
      onFocus={(e) => {
        if (!e.currentTarget.matches(':focus-visible')) return
        const r = e.currentTarget.getBoundingClientRect()
        mouseX.set(r.left + r.width / 2)
      }}
      onBlur={() => mouseX.set(Infinity)}
      className="grid shrink-0 place-items-center rounded-[28%] border bg-surface-overlay"
    />
  )
}`,
  reference: { label: 'Motion: useTransform', url: 'https://motion.dev/docs/react-use-transform' },
})

/* ---------------------------------------------------- Circular theme reveal */

function PanelStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface px-3 py-2">
      <span className="text-2xs text-fg-subtle">{label}</span>
      <span className="text-md font-semibold tracking-tight text-fg tabular-nums">{value}</span>
    </div>
  )
}

const panelBars = [42, 64, 50, 78, 58, 92, 70]

function ThemeReveal({ params }: AnimationDemoProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [supported, setSupported] = useState(true)
  const panel = useRef<HTMLDivElement>(null)
  /** The transition in flight; a quick second click supersedes it. */
  const active = useRef<ViewTransition | null>(null)
  // Lowercase: Chrome lowercases the `pseudoElement` option, and transition names are case-sensitive.
  const name = `thoth-reveal-${useId()
    .replace(/[^a-zA-Z0-9-]/g, '')
    .toLowerCase()}`
  const reduced = useReducedMotionConfig() ?? false

  useEffect(() => setSupported(typeof document.startViewTransition === 'function'), [])

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const el = panel.current
    if (!el || reduced || typeof document.startViewTransition !== 'function') {
      setTheme(next) // no API (or reduced motion): switch at once
      return
    }
    // Click point inside the panel, in its own pixels (cards scale demos down).
    const r = el.getBoundingClientRect()
    const scale = r.width / el.offsetWidth || 1
    const b = e.currentTarget.getBoundingClientRect()
    const cx = e.detail === 0 ? b.left + b.width / 2 : e.clientX
    const cy = e.detail === 0 ? b.top + b.height / 2 : e.clientY
    const x = (cx - r.left) / scale
    const y = (cy - r.top) / scale
    const radius = Math.hypot(Math.max(x, el.offsetWidth - x), Math.max(y, el.offsetHeight - y))

    // Only the panel gets a transition name, so only the panel animates.
    const root = document.documentElement
    el.style.setProperty('view-transition-name', name)
    root.setAttribute('data-thoth-reveal', '')
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
    active.current = transition
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: params.duration, delay: params.delay, easing: cssEasing(params.easing), fill: 'both', pseudoElement: `::view-transition-new(${name})` },
        )
      })
      .catch(() => {})
    transition.finished.finally(() => {
      if (active.current !== transition) return // a newer transition owns the name now
      active.current = null
      el.style.removeProperty('view-transition-name')
      root.removeAttribute('data-thoth-reveal')
    })
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {/* The old snapshot stays put and the new one is revealed on top of it; the rest of the page does not cross-fade. */}
      <style>{`
        ::view-transition-old(${name}), ::view-transition-new(${name}) { animation: none; mix-blend-mode: normal; }
        :root[data-thoth-reveal]::view-transition-old(root), :root[data-thoth-reveal]::view-transition-new(root) { animation: none; }
      `}</style>
      <div ref={panel} data-theme={theme} className="w-[min(300px,90vw)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-background text-fg shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            Painel da loja
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Usar o tema claro' : 'Usar o tema escuro'}
            className="grid size-8 place-items-center rounded-lg border border-border-strong bg-surface-elevated text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            {theme === 'dark' ? <HugeiconsIcon icon={Sun03Icon} className="size-4" aria-hidden /> : <HugeiconsIcon icon={Moon02Icon} className="size-4" aria-hidden />}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3">
          <PanelStat label="Pedidos hoje" value="128" />
          <PanelStat label="Faturamento" value="R$ 8.420" />
          <div aria-hidden className="col-span-2 flex h-12 items-end gap-1.5 rounded-lg border border-border bg-surface px-3 py-2">
            {panelBars.map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
      {!supported && <p className="max-w-[300px] text-center text-xs text-fg-subtle">Seu navegador não tem a View Transitions API, então o tema troca na hora.</p>}
    </div>
  )
}

export const themeReveal = defineAnimation({
  id: 'theme-reveal',
  name: 'Troca de tema com revelação circular',
  description: 'O novo tema se espalha em círculo a partir do ponto clicado, com a View Transitions API do navegador. Sem suporte a ela, ou com movimento reduzido, o tema troca na hora.',
  category: 'click',
  tags: ['tema escuro', 'tema claro', 'círculo', 'clip-path', 'view transitions', 'dark mode'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 600, delay: 0, easing: 'in-out' },
  Demo: ThemeReveal,
  code: (p) => `import { useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

// Sem bibliotecas: a View Transitions API fotografa o painel antes e depois
// da troca, e um clip-path em círculo revela a foto nova a partir do clique.
export function ThemePanel() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const panel = useRef<HTMLDivElement>(null)

  function toggle(e: MouseEvent<HTMLButtonElement>) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const el = panel.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Sem suporte ou com movimento reduzido: troca na hora.
    if (!el || reduce || typeof document.startViewTransition !== 'function') return setTheme(next)

    // Ponto do clique dentro do painel (pelo teclado, o centro do botão).
    const box = el.getBoundingClientRect()
    const btn = e.currentTarget.getBoundingClientRect()
    const x = (e.detail ? e.clientX : btn.left + btn.width / 2) - box.left
    const y = (e.detail ? e.clientY : btn.top + btn.height / 2) - box.top
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))

    // Só o painel tem nome de transição: o resto da página não se mexe.
    el.style.viewTransitionName = 'theme-panel'
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${radius}px at \${x}px \${y}px)\`] },
        {
          duration: ${p.duration},${p.delay ? `\n          delay: ${p.delay},` : ''}
          easing: '${cssEasing(p.easing)}',
          pseudoElement: '::view-transition-new(theme-panel)',
        },
      )
    })
    transition.finished.finally(() => (el.style.viewTransitionName = ''))
  }

  return (
    <div ref={panel} data-theme={theme} className="rounded-2xl border bg-background text-fg">
      <button type="button" onClick={toggle} aria-label={theme === 'dark' ? 'Usar o tema claro' : 'Usar o tema escuro'}>
        <HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} aria-hidden />
      </button>
      {/* … conteúdo do painel … */}
    </div>
  )
}

/* No CSS global: a foto antiga fica parada e a nova entra por cima, sem esmaecer.
::view-transition-old(theme-panel),
::view-transition-new(theme-panel) {
  animation: none;
  mix-blend-mode: normal;
}
*/`,
  reference: { label: 'MDN: View Transitions API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API' },
})

/* ------------------------------------------------------- Progressive blur */

/* People have a photo (public/fotos/pessoas); system events keep their initials. */
const feed: Array<{ who: string; what: string; when: string; tone: string; photo?: string }> = [
  { who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', what: 'aprovou o orçamento', when: 'agora', tone: 'chart-1' },
  { who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', what: 'comentou no projeto Vitrine', when: '2 min', tone: 'chart-2' },
  { who: 'Pagamento', what: 'de R$ 1.234,56 recebido', when: '8 min', tone: 'chart-4' },
  { who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', what: 'entrou na equipe', when: '15 min', tone: 'chart-3' },
  { who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', what: 'enviou 3 arquivos', when: '32 min', tone: 'chart-1' },
  { who: 'Pedido 4821', what: 'saiu para entrega', when: '1 h', tone: 'chart-4' },
  { who: 'Juliana Rocha', photo: '/fotos/pessoas/juliana.webp', what: 'marcou você numa tarefa', when: '2 h', tone: 'chart-2' },
  { who: 'Relatório', what: 'de outubro está pronto', when: '3 h', tone: 'chart-3' },
  { who: 'Carlos Mendes', photo: '/fotos/pessoas/carlos.webp', what: 'agendou uma reunião', when: 'ontem', tone: 'chart-1' },
  { who: 'Fatura', what: 'de novembro disponível', when: 'ontem', tone: 'chart-2' },
  { who: 'Patrícia Gomes', photo: '/fotos/pessoas/patricia.webp', what: 'deixou uma avaliação', when: '13/11', tone: 'chart-4' },
  { who: 'Cópia de segurança', what: 'semanal concluída', when: '12/11', tone: 'chart-3' },
]

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/**
 * Layers of growing blur, each visible only in its own band (mask), add up to
 * a gradient of blur: weakest on the inner side, strongest at the edge.
 */
function blurLayers(strength: number, steps = 6) {
  const s = 100 / (steps + 1)
  const pct = (v: number) => `${+Math.min(100, v).toFixed(1)}%`
  return Array.from({ length: steps }, (_, k) => ({
    blur: +(strength / 2 ** (steps - 1 - k)).toFixed(3),
    stops:
      k === steps - 1
        ? `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}`
        : `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}, #000 ${pct((k + 2) * s)}, transparent ${pct((k + 3) * s)}`,
  }))
}

/** Inner corner radius of the list box (rounded-2xl minus its 1px border). */
const LIST_RADIUS = 19

function BlurEdge({ side, params, visible }: { side: 'top' | 'bottom'; params: AnimationParams; visible: boolean }) {
  const dir = side === 'bottom' ? 'to bottom' : 'to top'
  // Opacity goes on each layer: an ancestor below full opacity would cut the blur off from the list behind it.
  // Each layer also carries the box's corner radius: Chrome does not clip backdrop-filter to a rounded ancestor.
  const fade: CSSProperties = {
    opacity: visible ? 1 : 0,
    transition: `opacity ${params.duration}ms ${cssEasing(params.easing)} ${params.delay}ms`,
    borderRadius: side === 'bottom' ? `0 0 ${LIST_RADIUS}px ${LIST_RADIUS}px` : `${LIST_RADIUS}px ${LIST_RADIUS}px 0 0`,
  }
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 ${side === 'bottom' ? 'bottom-0' : 'top-0'}`} style={{ height: Number(params.height) }}>
      {blurLayers(Number(params.strength)).map((l, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{ ...fade, backdropFilter: `blur(${l.blur}px)`, WebkitBackdropFilter: `blur(${l.blur}px)`, mask: `linear-gradient(${dir}, ${l.stops})` }}
        />
      ))}
      <div className="absolute inset-0" style={{ ...fade, background: `linear-gradient(${dir}, transparent 45%, var(--color-surface))` }} />
    </div>
  )
}

function ProgressiveBlur({ params }: AnimationDemoProps) {
  const list = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ top: false, bottom: true })
  const measure = () => {
    const el = list.current
    if (!el) return
    const top = el.scrollTop > 1
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1
    setEdges((e) => (e.top === top && e.bottom === bottom ? e : { top, bottom }))
  }
  useEffect(measure, [])
  return (
    <div className="relative h-56 w-[min(340px,90vw)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-md">
      <ul
        ref={list}
        tabIndex={0}
        aria-label="Notificações, role para ver mais"
        onScroll={measure}
        className="h-full overflow-y-auto overscroll-contain py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {feed.map((n) => (
          <li key={n.who + n.when} className="flex items-center gap-3 px-4 py-2">
            {n.photo ? (
              <img src={n.photo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 rounded-full bg-muted object-cover" />
            ) : (
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full text-2xs font-semibold"
                style={{ background: `color-mix(in oklab, var(--color-${n.tone}) 22%, transparent)`, color: `var(--color-${n.tone})` }}
              >
                {initials(n.who)}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-fg-muted">
              <span className="font-medium text-fg">{n.who}</span> {n.what}
            </span>
            <span className="shrink-0 font-mono text-2xs text-fg-subtle">{n.when}</span>
          </li>
        ))}
      </ul>
      {params.edges === 'both' && <BlurEdge side="top" params={params} visible={edges.top} />}
      <BlurEdge side="bottom" params={params} visible={edges.bottom} />
    </div>
  )
}

export const progressiveBlur = defineAnimation({
  id: 'progressive-blur',
  name: 'Desfoque progressivo na borda',
  description: 'Os itens ficam cada vez mais desfocados perto da borda da lista, sinal de que há mais para rolar. Cada borda só aparece quando ainda há itens escondidos daquele lado.',
  category: 'scroll',
  tags: ['desfoque', 'rolagem', 'lista', 'máscara', 'backdrop-filter', 'progressive blur'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'scroll',
  defaults: { duration: 220, delay: 0, easing: 'standard', strength: 12, height: 72, edges: 'both' },
  controls: {
    strength: { type: 'number', label: 'Desfoque máximo', min: 2, max: 32, unit: 'px' },
    height: { type: 'number', label: 'Altura da faixa', min: 32, max: 120, step: 4, unit: 'px' },
    edges: {
      type: 'segmented',
      label: 'Bordas',
      options: [
        { value: 'bottom', label: 'Só embaixo' },
        { value: 'both', label: 'Em cima e embaixo' },
      ],
    },
  },
  Demo: ProgressiveBlur,
  code: (p) => {
    const layers = blurLayers(Number(p.strength))
    const both = p.edges === 'both'
    return `/* Desfoque progressivo: camadas com cada vez mais desfoque, cada uma
   visível só numa faixa (máscara). Juntas, formam um degradê de desfoque. */
.list-wrap { position: relative; overflow: hidden; border-radius: 20px; }
.list { height: 224px; overflow-y: auto; overscroll-behavior: contain; }

/* As camadas repetem o arredondamento da lista: o Chrome não recorta
   o backdrop-filter pelos cantos arredondados de um ancestral. */
.blur-edge {
  position: absolute;
  inset-inline: 0;
  height: ${p.height}px;
  pointer-events: none;
}
.blur-edge--bottom { bottom: 0; --dir: to bottom; border-radius: 0 0 20px 20px; }${both ? `\n.blur-edge--top { top: 0; --dir: to top; border-radius: 20px 20px 0 0; }` : ''}

/* A opacidade fica em cada camada: um ancestral semitransparente cortaria o desfoque. */
.blur-edge > * {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  transition: opacity ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''};
}
${layers
  .map(
    (l, i) =>
      `.blur-edge > :nth-child(${i + 1}) { backdrop-filter: blur(${l.blur}px); mask: linear-gradient(var(--dir), ${l.stops}); }`,
  )
  .join('\n')}
/* Última camada: um degradê leve até a cor do fundo. */
.blur-edge > :nth-child(${layers.length + 1}) { background: linear-gradient(var(--dir), transparent 45%, var(--color-surface)); }

/* Cada borda some quando não há nada escondido daquele lado. */
.list-wrap:not([data-bottom]) .blur-edge--bottom > *${both ? `,\n.list-wrap:not([data-top]) .blur-edge--top > *` : ''} { opacity: 0; }

/* JavaScript: liga cada borda só quando há itens escondidos.
list.addEventListener('scroll', () => {
  wrap.toggleAttribute('data-top', list.scrollTop > 1)
  wrap.toggleAttribute('data-bottom', list.scrollTop + list.clientHeight < list.scrollHeight - 1)
})
*/

<!-- <div class="list-wrap" data-bottom>
  <ul class="list">…</ul>${both ? `\n  <div class="blur-edge blur-edge--top" aria-hidden="true">${'<i></i>'.repeat(layers.length + 1)}</div>` : ''}
  <div class="blur-edge blur-edge--bottom" aria-hidden="true">${'<i></i>'.repeat(layers.length + 1)}</div>
</div> -->`
  },
  reference: { label: 'MDN: backdrop-filter', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter' },
})

/* --------------------------------------------------------------- Sparkles */

const STAR = 'M12 0C12.7 6.4 17.6 11.3 24 12C17.6 12.7 12.7 17.6 12 24C11.3 17.6 6.4 12.7 0 12C6.4 11.3 11.3 6.4 12 0Z'

/** Resting frame: where the stars sit while the demo is paused. */
const sparkleSpots = [
  { x: 2, y: -18, s: 0.85 },
  { x: 24, y: 126, s: 0.55 },
  { x: 41, y: -34, s: 0.7 },
  { x: 61, y: 130, s: 0.8 },
  { x: 80, y: -24, s: 1 },
  { x: 99, y: 98, s: 0.6 },
  { x: 106, y: 12, s: 0.75 },
  { x: -6, y: 72, s: 0.5 },
  { x: 47, y: 46, s: 0.4 },
  { x: 88, y: 140, s: 0.5 },
  { x: 11, y: 116, s: 0.6 },
  { x: 69, y: 40, s: 0.35 },
]

/** Somewhere around the title (percent of its box), a little outside it. */
const sparkleSpot = () => ({ x: rand(-6, 106), y: rand(-40, 140) })

interface Sparkle {
  id: number
  x: number
  y: number
  size: number
  light: boolean
  /** Seeded from the resting frame: twinkles out after this many seconds. */
  outAt?: number
  /** performance.now() after which the star is gone and can be dropped. */
  dies?: number
}

function SparkleStar({ s, still, params }: { s: Sparkle; still?: boolean; params: AnimationParams }) {
  const tone = `var(--color-${params.color})`
  const style: CSSProperties = {
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: s.size,
    height: s.size,
    color: s.light ? `color-mix(in oklab, ${tone}, white 55%)` : tone,
    filter: `drop-shadow(0 0 ${Math.round(s.size / 4)}px color-mix(in oklab, ${tone} 70%, transparent))`,
  }
  const path = <path d={STAR} fill="currentColor" />
  const className = 'pointer-events-none absolute -translate-1/2'
  if (still)
    return (
      <svg aria-hidden viewBox="0 0 24 24" className={className} style={style}>
        {path}
      </svg>
    )
  const t = toTransition({ ...params, delay: 0 })
  return s.outAt !== undefined ? (
    <motion.svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      style={style}
      initial={{ scale: 1, rotate: 0 }}
      animate={{ scale: 0, rotate: 90 }}
      transition={{ ...t, duration: params.duration / 2000, delay: s.outAt }}
    >
      {path}
    </motion.svg>
  ) : (
    <motion.svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      style={style}
      // Scale alone hides the star at both ends (an opacity fade here would lag behind it).
      initial={{ scale: 0, rotate: 0 }}
      animate={{ scale: [0, 1, 0], rotate: [0, 90, 180] }}
      transition={t}
    >
      {path}
    </motion.svg>
  )
}

function Sparkles({ params, playing, iteration }: AnimationDemoProps) {
  const count = Number(params.count)
  const max = Number(params.size)
  const life = Math.max(300, params.duration)
  const [live, setLive] = useState<Sparkle[]>([])
  const seq = useRef(0)
  const resting = sparkleSpots.slice(0, count).map((p, i) => ({ id: i, x: p.x, y: p.y, size: p.s * max, light: i % 3 === 1 }))

  useEffect(() => {
    if (!playing) return
    const every = life / count
    const now = performance.now()
    // The resting stars twinkle out one by one while new ones take their place.
    setLive(resting.map((s, i) => ({ ...s, id: seq.current++, outAt: (i * every) / 1000, dies: now + i * every + life / 2 + 100 })))
    const spawn = () =>
      // One new star per interval; each lives for one twinkle, so about `count` stay on screen.
      setLive((list) => {
        const t = performance.now()
        return [
          ...list.filter((s) => (s.dies ?? 0) > t),
          { id: seq.current++, ...sparkleSpot(), size: rand(0.5, 1) * max, light: Math.random() < 0.35, dies: t + life + 100 },
        ]
      })
    let timer: ReturnType<typeof setInterval> | undefined
    const wait = setTimeout(() => {
      spawn()
      timer = setInterval(spawn, every)
    }, params.delay)
    return () => {
      clearTimeout(wait)
      clearInterval(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, iteration, count, max, life, params.delay])

  return (
    <div className="grid place-items-center px-6 py-10">
      <span className="relative inline-block">
        <span className="relative block text-center text-2xl font-semibold tracking-tight text-balance text-fg">Plano Pro ativado</span>
        {playing ? live.map((s) => <SparkleStar key={s.id} s={s} params={params} />) : resting.map((s) => <SparkleStar key={s.id} s={s} still params={params} />)}
      </span>
    </div>
  )
}

export const sparklesText = defineAnimation({
  id: 'sparkles-text',
  name: 'Partículas brilhantes',
  description: 'Pequenas estrelas surgem e somem em volta de um título, cada vez num lugar diferente. Reserve para comemorações e lançamentos; com movimento reduzido, elas ficam paradas.',
  category: 'ambient',
  tags: ['brilho', 'estrelas', 'comemoração', 'título', 'sparkles'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 1400, delay: 0, easing: 'in-out', count: 12, size: 24, color: 'accent' },
  settings: ['duration', 'easing'],
  controls: {
    count: { type: 'number', label: 'Quantidade de estrelas', min: 3, max: 24 },
    size: { type: 'number', label: 'Tamanho máximo', min: 8, max: 32, unit: 'px' },
    color: { type: 'color', label: 'Cor', options: effectTones },
  },
  Demo: Sparkles,
  example: () => `<SparklesText>Novidade</SparklesText>`,
  code: (p) => `import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const STAR = '${STAR}'
const COUNT = ${p.count}
const LIFE = ${p.duration} // ms: cada estrela vive um brilho
const rand = (min: number, max: number) => min + Math.random() * (max - min)

let nextId = 0
// Em volta do texto: posição em % da caixa do título, um pouco para fora dela.
const makeStar = () => ({ id: nextId++, x: rand(-6, 106), y: rand(-40, 140), size: rand(0.5, 1) * ${p.size} })

export function SparklesText({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const [stars, setStars] = useState(() => Array.from({ length: COUNT }, makeStar))

  useEffect(() => {
    if (reduce) return // movimento reduzido: as estrelas ficam paradas
    // Uma estrela nova a cada intervalo; a mais antiga sai.
    const timer = setInterval(() => setStars((list) => [...list.slice(-(COUNT - 1)), makeStar()]), LIFE / COUNT)
    return () => clearInterval(timer)
  }, [reduce])

  return (
    <span className="relative inline-block">
      <span className="relative">{children}</span>
      {stars.map((s) => (
        <motion.svg
          key={s.id}
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute -translate-1/2"
          style={{
            left: \`\${s.x}%\`, top: \`\${s.y}%\`, width: s.size, height: s.size,
            color: 'var(--color-${p.color})',
            filter: 'drop-shadow(0 0 5px color-mix(in oklab, var(--color-${p.color}) 70%, transparent))',
          }}
          initial={reduce ? false : { scale: 0, rotate: 0 }}
          animate={reduce ? undefined : { scale: [0, 1, 0], rotate: [0, 90, 180] }}
          transition={${transitionCode({ ...p, delay: 0 })}}
        >
          <path d={STAR} fill="currentColor" />
        </motion.svg>
      ))}
    </span>
  )
}

<SparklesText>Plano Pro ativado</SparklesText>`,
  reference: { label: 'Motion: animações e keyframes', url: 'https://motion.dev/docs/react-animation' },
})

/* --------------------------------------------------------------- Confetti */

const confettiColors = ['primary', 'accent', 'success', 'info', 'error', 'primary-emphasis']

/** Launch speed that reaches `height` px against gravity `g` with linear air drag `k` (1/s). */
function launchSpeed(height: number, g: number, k: number) {
  let lo = 0
  let hi = 8000
  for (let i = 0; i < 24; i++) {
    const v = (lo + hi) / 2
    const peak = v / k - (g / (k * k)) * Math.log(1 + (k * v) / g)
    if (peak < height) lo = v
    else hi = v
  }
  return lo
}

/** One paper piece: a ballistic arc with drag, spin, flutter and a late fade, sampled into keyframes. */
function confettiFrames(p: AnimationParams): Keyframe[] {
  const g = 1000
  const k = rand(2.2, 3.2)
  const T = p.duration / 1000
  const angle = (Math.random() - 0.5) * ((Number(p.spread) * Math.PI) / 180)
  const speed = launchSpeed(Number(p.height) * rand(0.6, 1.05), g, k) / Math.max(0.35, Math.cos(angle))
  let vx = Math.sin(angle) * speed
  let vy = -Math.cos(angle) * speed
  const spin = rand(-450, 450)
  const flip = rand(6, 16)
  const wobble = rand(4, 12)
  const phase = rand(0, Math.PI * 2)
  const steps = 16
  const sub = 4
  const h = T / (steps * sub)
  let x = 0
  let y = 0
  const frames: Keyframe[] = [{ transform: 'translate(0px, 0px) rotate(0deg) scaleY(1)', opacity: 1 }]
  for (let s = 1; s <= steps; s++) {
    for (let i = 0; i < sub; i++) {
      vx -= vx * k * h
      vy += (g - vy * k) * h
      x += vx * h
      y += vy * h
    }
    const t = (s / steps) * T
    const sway = Math.sin(phase + t * 5) * wobble * (s / steps)
    frames.push({
      transform: `translate(${(x + sway).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scaleY(${Math.cos(flip * t).toFixed(2)})`,
      opacity: s / steps < 0.7 ? 1 : +(1 - (s / steps - 0.7) / 0.3).toFixed(2),
    })
  }
  return frames
}

function Confetti({ params }: AnimationDemoProps) {
  const layer = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionConfig() ?? false
  const [done, setDone] = useState(0)

  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(0), 2600)
    return () => clearTimeout(t)
  }, [done])
  useEffect(() => () => layer.current?.replaceChildren(), [])

  const burst = (e: MouseEvent<HTMLButtonElement>) => {
    setDone((n) => n + 1)
    const box = layer.current
    if (!box || reduced) return
    const btn = e.currentTarget
    const x = btn.offsetLeft + btn.offsetWidth / 2
    const y = btn.offsetTop + 6
    for (let i = 0; i < Number(params.count); i++) {
      const piece = document.createElement('span')
      const shape = i % 3
      const w = shape === 2 ? 6 : 8
      const h = shape === 0 ? 4 : 6
      piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;border-radius:${shape === 2 ? '50%' : '1.5px'};background:var(--color-${confettiColors[i % confettiColors.length]});pointer-events:none;will-change:transform,opacity`
      box.append(piece)
      piece
        .animate(confettiFrames(params), { duration: params.duration, delay: params.delay + rand(0, 60), easing: cssEasing(params.easing), fill: 'both' })
        .finished.then(
          () => piece.remove(),
          () => piece.remove(),
        )
    }
  }

  return (
    <div className="relative flex h-56 w-[min(360px,90vw)] max-w-full flex-col items-center justify-end gap-3 overflow-hidden pb-10">
      <button
        type="button"
        onClick={burst}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg shadow-md transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <HugeiconsIcon icon={PartyIcon} className="size-4" aria-hidden />
        Finalizar cadastro
      </button>
      <p role="status" className="h-5 text-sm text-fg-muted">
        {done ? 'Tudo certo! Seu cadastro foi concluído.' : ''}
      </p>
      <div ref={layer} aria-hidden className="pointer-events-none absolute inset-0 z-10" />
    </div>
  )
}

export const confettiBurst = defineAnimation({
  id: 'confetti-burst',
  name: 'Confete ao clicar',
  description: 'Uma chuva de confete sai do botão, sobe e cai com gravidade. É feita só com elementos da página e a animação nativa do navegador, sem bibliotecas.',
  category: 'click',
  tags: ['confete', 'comemoração', 'sucesso', 'partículas', 'confetti', 'web animations'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 1600, delay: 0, easing: 'linear', count: 56, spread: 90, height: 110 },
  controls: {
    count: { type: 'number', label: 'Quantidade de peças', min: 10, max: 150, step: 2 },
    spread: { type: 'number', label: 'Abertura do leque', min: 10, max: 180, step: 5, unit: '°' },
    height: { type: 'number', label: 'Altura do salto', min: 40, max: 200, step: 5, unit: 'px' },
  },
  Demo: Confetti,
  code: (p) => `// Confete sem bibliotecas: peças de DOM animadas com a Web Animations API.
const COLORS = ['primary', 'accent', 'success', 'info', 'error'].map((c) => \`var(--color-\${c})\`)
const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** Velocidade inicial que alcança \`height\` px contra a gravidade \`g\`, com resistência do ar \`k\`. */
function launchSpeed(height: number, g: number, k: number) {
  let lo = 0, hi = 8000
  for (let i = 0; i < 24; i++) {
    const v = (lo + hi) / 2
    if (v / k - (g / (k * k)) * Math.log(1 + (k * v) / g) < height) lo = v
    else hi = v
  }
  return lo
}

export function confetti(button: HTMLElement, { count = ${p.count}, spread = ${p.spread}, height = ${p.height}, duration = ${p.duration} } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = button.getBoundingClientRect()
  const g = 1000 // gravidade, em px/s²
  const T = duration / 1000

  for (let i = 0; i < count; i++) {
    const k = rand(2.2, 3.2)
    const angle = (Math.random() - 0.5) * spread * (Math.PI / 180)
    const speed = launchSpeed(height * rand(0.6, 1.05), g, k) / Math.max(0.35, Math.cos(angle))
    let vx = Math.sin(angle) * speed, vy = -Math.cos(angle) * speed
    let x = 0, y = 0
    const spin = rand(-450, 450), flip = rand(6, 16), steps = 16, dt = T / (steps * 4)

    // A trajetória é calculada antes e vira 17 quadros-chave.
    const frames: Keyframe[] = [{ transform: 'translate(0px, 0px)', opacity: 1 }]
    for (let s = 1; s <= steps; s++) {
      for (let j = 0; j < 4; j++) {
        vx -= vx * k * dt
        vy += (g - vy * k) * dt
        x += vx * dt
        y += vy * dt
      }
      const t = (s / steps) * T
      frames.push({
        transform: \`translate(\${x}px, \${y}px) rotate(\${spin * t}deg) scaleY(\${Math.cos(flip * t)})\`,
        opacity: s / steps < 0.7 ? 1 : 1 - (s / steps - 0.7) / 0.3,
      })
    }

    const piece = document.createElement('span')
    Object.assign(piece.style, {
      position: 'fixed', left: \`\${r.left + r.width / 2}px\`, top: \`\${r.top}px\`,
      width: '8px', height: '5px', borderRadius: '1.5px', background: COLORS[i % COLORS.length],
      pointerEvents: 'none', zIndex: '9999',
    })
    document.body.append(piece)
    piece
      .animate(frames, { duration, ${p.delay ? `delay: ${p.delay}, ` : ''}easing: '${cssEasing(p.easing)}', fill: 'forwards' })
      .finished.then(() => piece.remove())
  }
}

<button type="button" onClick={(e) => confetti(e.currentTarget)}>Finalizar cadastro</button>`,
  reference: { label: 'MDN: Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate' },
})

/* ------------------------------------------------------------- Click spark */

function ClickSpark({ params }: AnimationDemoProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotionConfig() ?? false
  useEffect(() => () => layer.current?.replaceChildren(), [])

  const spark = (e: MouseEvent<HTMLButtonElement>) => {
    const box = layer.current
    if (!box || reduced) return
    const { x, y } = localPoint(e.currentTarget, e)
    const n = Number(params.count)
    const size = Number(params.size)
    const turn = Math.random() * (360 / n)
    for (let i = 0; i < n; i++) {
      const angle = turn + (360 / n) * i
      const line = document.createElement('span')
      line.style.cssText = `position:absolute;left:${x - 1}px;top:${y - size}px;width:2px;height:${size}px;border-radius:2px;background:var(--color-${params.color});transform-origin:50% 100%;pointer-events:none`
      box.append(line)
      line
        .animate(
          [
            { transform: `rotate(${angle}deg) translateY(0) scaleY(1)` },
            { transform: `rotate(${angle}deg) translateY(${-Number(params.radius)}px) scaleY(0)` },
          ],
          { duration: params.duration, delay: params.delay, easing: cssEasing(params.easing), fill: 'both' },
        )
        .finished.then(
          () => line.remove(),
          () => line.remove(),
        )
    }
  }

  return (
    <button
      type="button"
      onClick={spark}
      className="relative grid h-44 w-[min(320px,90vw)] max-w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-border-strong bg-surface text-sm text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex flex-col items-center gap-2">
        <HugeiconsIcon icon={MousePointerClickIcon} className="size-5 text-fg-subtle" aria-hidden />
        Clique em qualquer lugar
      </span>
      <span ref={layer} aria-hidden className="pointer-events-none absolute inset-0" />
    </button>
  )
}

export const clickSpark = defineAnimation({
  id: 'click-spark',
  name: 'Faísca ao clicar',
  description: 'Linhas finas saem do ponto exato do clique e se apagam rápido. Uma resposta leve que mostra onde a pessoa tocou, sem cobrir o conteúdo.',
  category: 'click',
  tags: ['faísca', 'clique', 'ponteiro', 'linhas', 'click spark'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 420, delay: 0, easing: 'emphasized', count: 8, radius: 26, size: 12, color: 'fg' },
  controls: {
    count: { type: 'number', label: 'Faíscas', min: 4, max: 16 },
    radius: { type: 'number', label: 'Alcance', min: 10, max: 60, unit: 'px' },
    size: { type: 'number', label: 'Comprimento', min: 4, max: 24, unit: 'px' },
    color: { type: 'color', label: 'Cor', options: [{ value: 'fg', label: 'Cor do texto' }, ...toneOptions('primary', 'accent', 'success', 'error')] },
  },
  Demo: ClickSpark,
  code: (p) => `import type { MouseEvent } from 'react'

// Faíscas no ponto do clique: linhas de DOM animadas com a Web Animations API.
function spark(e: MouseEvent<HTMLElement>) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const host = e.currentTarget // precisa de position: relative e overflow: hidden
  const r = host.getBoundingClientRect()
  // Pelo teclado (detail 0), as faíscas saem do centro.
  const x = e.detail ? e.clientX - r.left : r.width / 2
  const y = e.detail ? e.clientY - r.top : r.height / 2

  for (let i = 0; i < ${p.count}; i++) {
    const angle = (360 / ${p.count}) * i
    const line = document.createElement('span')
    Object.assign(line.style, {
      position: 'absolute', left: \`\${x - 1}px\`, top: \`\${y - ${p.size}}px\`,
      width: '2px', height: '${p.size}px', borderRadius: '2px',
      background: 'var(--color-${p.color})', transformOrigin: '50% 100%', pointerEvents: 'none',
    })
    host.append(line)
    line
      .animate(
        [
          { transform: \`rotate(\${angle}deg) translateY(0) scaleY(1)\` },
          // A linha anda para fora e encolhe até sumir na ponta.
          { transform: \`rotate(\${angle}deg) translateY(-${p.radius}px) scaleY(0)\` },
        ],
        { duration: ${p.duration}, ${p.delay ? `delay: ${p.delay}, ` : ''}easing: '${cssEasing(p.easing)}', fill: 'forwards' },
      )
      .finished.then(() => line.remove())
  }
}

<button type="button" onClick={spark} className="relative overflow-hidden">
  Clique em qualquer lugar
</button>`,
  reference: { label: 'MDN: Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate' },
})
