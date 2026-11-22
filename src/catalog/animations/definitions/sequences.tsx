import { defineAnimation } from '../../define'
import { fromCss, fromFile, withRepeat } from '../source'
import { cssEasing, toTransition } from '../runtime'
import { lazySource } from './code-defaults'
import { motionTransition } from './entrance-exit'
import { DirectionalPages } from '../interactive/DirectionalPages'
import { ExpandingCards } from '../interactive/ExpandingCards'
import { WordReveal } from '../interactive/WordReveal'
import { Typewriter } from '../interactive/Typewriter'
import { NumberCounter } from '../interactive/NumberCounter'
import { ScrollReveal } from '../interactive/ScrollReveal'
import { ScrollProgress } from '../interactive/ScrollProgress'
import type { AnimationParams } from '../../types'

const ADDED = '2026-11-14T13:00:00Z'

const directionalPagesSource = lazySource(() => import('../interactive/DirectionalPages.tsx?raw'))
const expandingCardsSource = lazySource(() => import('../interactive/ExpandingCards.tsx?raw'))
const wordRevealSource = lazySource(() => import('../interactive/WordReveal.tsx?raw'))
const typewriterSource = lazySource(() => import('../interactive/Typewriter.tsx?raw'))
const numberCounterSource = lazySource(() => import('../interactive/NumberCounter.tsx?raw'))
const scrollRevealSource = lazySource(() => import('../interactive/ScrollReveal.tsx?raw'))
const scrollProgressSource = lazySource(() => import('../interactive/ScrollProgress.tsx?raw'))

/** The lab's transition for a click-driven effect: the delay goes in only when there is one. */
const pressTransition = (p: AnimationParams) => (p.delay ? toTransition(p) : motionTransition(p))

/** ` 200ms` when there is a delay, for the animation shorthand. */
const cssDelay = (p: AnimationParams) => (p.delay ? ` ${p.delay}ms` : '')

/* ----------------------------------------------------------------- Loading */

export const dotsWave = defineAnimation({
  id: 'dots-wave',
  name: 'Onda de pontos',
  description: 'Cinco pontos sobem em sequência. Só keyframes de CSS: o atraso diferente de cada ponto cria a onda.',
  category: 'loading',
  tags: ['carregamento', 'css', 'keyframes', 'indeterminado'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1000, delay: 0, easing: 'in-out', stagger: 110, height: 10 },
  controls: {
    stagger: { type: 'number', label: 'Atraso entre pontos', min: 0, max: 300, step: 10, unit: 'ms' },
    height: { type: 'number', label: 'Altura', min: 2, max: 24, unit: 'px' },
  },
  ...fromCss({
    html: () => `<div class="dots" role="status" aria-label="Carregando">\n${'  <span class="dot"></span>\n'.repeat(5)}</div>`,
    css: (p) => `@keyframes wave {
  0%, 100% { transform: translateY(0); opacity: 0.4; }
  50% { transform: translateY(-${p.height}px); opacity: 1; }
}
.dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary-emphasis, #8ea6ff);
  animation: wave ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms infinite both;
}
${[1, 2, 3, 4].map((i) => `.dot:nth-child(${i + 1}) { animation-delay: ${p.delay + Number(p.stagger) * i}ms; }`).join('\n')}
@media (prefers-reduced-motion: reduce) {
  .dot { animation: none; opacity: 1; }
}`,
  }),
})

export const shimmer = defineAnimation({
  id: 'skeleton-shimmer',
  name: 'Brilho no esqueleto',
  description: 'Uma faixa de luz passa sobre as formas provisórias. A curva linear mantém a passada uniforme; entre 1,4 e 1,8 s a sensação é tranquila.',
  category: 'loading',
  tags: ['esqueleto', 'espaço reservado', 'degradê', 'css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1600, delay: 0, easing: 'linear' },
  ...fromCss({
    html: () => `<div class="skeleton-card" role="status" aria-label="Carregando">
  <div class="skeleton-row">
    <span class="skeleton avatar"></span>
    <span class="skeleton"></span>
  </div>
  <span class="skeleton"></span>
  <span class="skeleton short"></span>
</div>`,
    css: (p) => `@keyframes shimmer {
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
}
.skeleton-card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 16rem;
  max-width: 100%;
  margin-inline: auto;
  padding: 16px;
  border: 1px solid var(--color-border, #262623);
  border-radius: var(--radius-xl, 14px);
  background: var(--color-surface, #131312);
}
.skeleton-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.skeleton {
  display: block;
  height: 12px;
  border-radius: var(--radius-xs, 4px);
  /* The light: the shape's colour lifted a little toward the raised surface. */
  background: linear-gradient(
    90deg,
    var(--color-muted, #232320) 0%,
    color-mix(in oklab, var(--color-muted, #232320) 40%, var(--color-surface-overlay, #1d1d1b)) 50%,
    var(--color-muted, #232320) 100%
  );
  background-size: 200% 100%;
  animation: shimmer ${p.duration}ms ${cssEasing(p.easing)}${cssDelay(p)} infinite both;
}
.skeleton-row .skeleton { flex: 1; }
.skeleton-row .skeleton.avatar { flex: none; width: 36px; height: 36px; border-radius: 50%; }
.skeleton.short { width: 66%; }
@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; }
}`,
  }),
})

export const stylusLoader = defineAnimation({
  id: 'stylus-loader',
  name: 'Indicador do estilete',
  description: 'O indicador de carregamento da marca THOTH: o estilete é traçado sobre o disco lunar a partir da raiz e faz uma pausa antes de repetir.',
  category: 'loading',
  tags: ['marca', 'logo', 'svg', 'carregamento'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 1400, delay: 0, easing: 'emphasized' },
  ...fromCss({
    html: () => `<div class="stylus-loader" role="status" aria-label="Carregando">
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <path class="stylus" d="M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z"/>
    <path class="disc" fill-rule="evenodd" d="M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z"/>
  </svg>
</div>`,
    css: (p) => `@keyframes write {
  0% { transform: scaleX(0); opacity: 0; }
  35% { opacity: 1; }
  60%, 100% { transform: scaleX(1); opacity: 1; }
}
.stylus-loader {
  display: grid;
  place-items: center;
}
.stylus-loader svg {
  width: 64px;
  height: 64px;
}
.stylus {
  fill: var(--color-primary-emphasis, #8ea6ff);
  transform-origin: 23.5px 14px; /* raiz do estilete, em unidades do símbolo */
  animation: write ${p.duration}ms ${cssEasing(p.easing)}${cssDelay(p)} infinite both;
}
.disc { fill: var(--color-fg, #edebe5); }
@media (prefers-reduced-motion: reduce) {
  .stylus { animation: none; }
}`,
  }),
})

/* ---------------------------------------------------------- Page transitions */

export const slideFade = defineAnimation({
  id: 'directional-page',
  name: 'Troca de página com direção',
  description: 'A nova tela entra pelo lado de onde foi escolhida, e a antiga sai pelo lado oposto. Dá noção de espaço em abas e etapas.',
  category: 'page',
  tags: ['rota', 'abas', 'assistente', 'AnimatePresence', 'custom'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 380, delay: 0, easing: 'spring', distance: 40, bounce: 0 },
  controls: {
    distance: { type: 'number', label: 'Deslocamento', min: 0, max: 120, unit: 'px' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  ...fromFile({
    source: directionalPagesSource,
    Component: DirectionalPages,
    props: (p) => ({ distance: Number(p.distance), transition: pressTransition(p) }),
  }),
})

export const sharedLayout = defineAnimation({
  id: 'shared-element',
  name: 'Cartão que se expande',
  description: 'Um cartão se transforma na própria tela de detalhe com layoutId. O mesmo elemento leva a pessoa de um estado ao outro.',
  category: 'page',
  tags: ['layoutId', 'transformação', 'expandir', 'detalhe'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 450, delay: 0, easing: 'spring', bounce: 0.15 },
  controls: { bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 } },
  ...fromFile({
    source: expandingCardsSource,
    Component: ExpandingCards,
    props: (p) => ({ transition: pressTransition(p) }),
  }),
})

/* -------------------------------------------------------------------- Text */

const wordRun = (p: AnimationParams) =>
  p.delay + p.duration + Number(p.stagger) * ((p.split === 'letters' ? String(p.text).replace(/\s+/g, '').length : String(p.text).split(' ').length) - 1)

export const wordReveal = defineAnimation({
  id: 'word-reveal',
  name: 'Palavras que surgem',
  description: 'As palavras sobem e saem do desfoque, uma de cada vez. O leitor de tela recebe a frase inteira de uma vez, numa cópia escondida.',
  category: 'text',
  tags: ['título', 'cascata', 'desfoque', 'tipografia'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 500, delay: 0, easing: 'emphasized', stagger: 70, text: 'Conhecimento, criatividade e engenharia.', split: 'words' },
  cycle: wordRun,
  controls: {
    text: { type: 'text', label: 'Texto' },
    split: {
      type: 'segmented',
      label: 'Dividir por',
      options: [
        { value: 'words', label: 'Palavras' },
        { value: 'letters', label: 'Letras' },
      ],
    },
    stagger: { type: 'number', label: 'Intervalo por palavra ou letra', min: 0, max: 250, step: 5, unit: 'ms' },
  },
  ...withRepeat(
    fromFile({
      source: wordRevealSource,
      Component: WordReveal,
      props: (p) => ({ text: String(p.text), split: p.split === 'letters' ? ('letters' as const) : ('words' as const), interval: Number(p.stagger) / 1000, delay: p.delay / 1000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    wordRun,
    1200,
  ),
})

const typeRun = (p: AnimationParams) => p.delay + Number(p.speed) * String(p.text).length

export const typewriter = defineAnimation({
  id: 'typewriter',
  name: 'Máquina de escrever',
  description: 'Os caracteres aparecem num ritmo fixo, com um cursor piscando. Funciona com temporizadores: o tempo é definido por caractere.',
  category: 'text',
  tags: ['terminal', 'digitação', 'cursor', 'monoespaçada'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 0, delay: 200, easing: 'linear', speed: 45, text: 'bun create thoth-lab', more: '', hold: 1600 },
  settings: ['delay'],
  cycle: typeRun,
  controls: {
    text: { type: 'text', label: 'Texto' },
    speed: { type: 'number', label: 'Tempo por caractere', min: 10, max: 200, step: 5, unit: 'ms' },
    more: { type: 'text', label: 'Outras frases (separadas por vírgula)', description: 'Com outras frases, cada uma é digitada, fica um tempo e é apagada.' },
    hold: { type: 'number', label: 'Tempo da frase pronta', min: 400, max: 5000, step: 100, unit: 'ms' },
  },
  ...withRepeat(
    fromFile({
      source: typewriterSource,
      Component: Typewriter,
      props: (p) => ({ text: String(p.text), more: String(p.more).split(',').map((s) => s.trim()).filter(Boolean), speed: Number(p.speed), delay: p.delay, hold: Number(p.hold) }),
      paused: 'paused',
    }),
    typeRun,
    1400,
  ),
})

export const counter = defineAnimation({
  id: 'number-counter',
  name: 'Contagem crescente',
  description: 'Anima um número escrevendo direto no DOM, sem renderizar o componente de novo. Algarismos tabulares evitam que a largura fique tremendo.',
  category: 'text',
  tags: ['indicador', 'kpi', 'contador', 'tabular-nums'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'emphasized', to: 2048, from: 0, prefix: '', suffix: '' },
  controls: {
    from: { type: 'number', label: 'Valor inicial', min: 0, max: 100000, step: 10, description: 'Maior que o final, a contagem é regressiva.' },
    to: { type: 'number', label: 'Valor final', min: 10, max: 100000, step: 10 },
    prefix: { type: 'text', label: 'Antes do número', placeholder: 'R$ ' },
    suffix: { type: 'text', label: 'Depois do número', placeholder: ' %' },
  },
  ...withRepeat(
    fromFile({
      source: numberCounterSource,
      Component: NumberCounter,
      props: (p) => ({ from: Number(p.from), to: Number(p.to), prefix: String(p.prefix), suffix: String(p.suffix), delay: p.delay / 1000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    (p) => p.delay + p.duration,
    1200,
  ),
})

/* ------------------------------------------------------------------ Scroll */

export const scrollReveal = defineAnimation({
  id: 'scroll-reveal',
  name: 'Revelar ao rolar',
  description: 'Os itens se animam quando uma parte definida deles entra na área visível (useInView). Role a caixa para testar.',
  category: 'scroll',
  tags: ['in-view', 'intersection observer', 'revelar', 'página de apresentação'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'emphasized', distance: 24, amount: 0.4, bounce: 0.2 },
  controls: {
    distance: { type: 'number', label: 'Distância', min: 0, max: 64, unit: 'px' },
    amount: { type: 'number', label: 'Parte visível', min: 0.05, max: 1, step: 0.05, description: 'Quanto do item precisa aparecer para a animação começar.' },
  },
  ...fromFile({
    source: scrollRevealSource,
    Component: ScrollReveal,
    props: (p) => ({ distance: Number(p.distance), amount: Number(p.amount), delay: p.delay / 1000, transition: motionTransition(p) }),
  }),
})

export const scrollProgress = defineAnimation({
  id: 'scroll-progress',
  name: 'Progresso da rolagem',
  description: 'Uma barra acompanha a posição da rolagem com useScroll. A suavização por mola, opcional, tira os trancos da roda do mouse.',
  category: 'scroll',
  tags: ['useScroll', 'leitura', 'progresso', 'ligado à rolagem'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'linear', smooth: true },
  settings: [],
  controls: { smooth: { type: 'boolean', label: 'Suavizar com mola' } },
  ...fromFile({
    source: scrollProgressSource,
    Component: ScrollProgress,
    props: (p) => ({ smooth: Boolean(p.smooth) }),
  }),
})
