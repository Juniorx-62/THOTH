import { defineAnimation, toneOptions } from '../../define'
import { cssEasing, getEasing, toTransition } from '../runtime'
import type { AnimationParams } from '../../types'
import { fromFile, withRepeat } from '../source'
import { lazySource } from './code-defaults'
import { effectTones } from './effects'
import { AnimatedBeam } from '../interactive/AnimatedBeam'
import { CardStack } from '../interactive/CardStack'
import { Highlighter, markParts } from '../interactive/Highlighter'
import { HoldToConfirm } from '../interactive/HoldToConfirm'
import { NumberRoll, digitCount, formatNumber } from '../interactive/NumberRoll'
import { ScrollTextReveal } from '../interactive/ScrollTextReveal'
import { StatefulButton } from '../interactive/StatefulButton'
import { animatedBeamPort } from '../vanilla/animated-beam'
import { cardStackPort } from '../vanilla/card-stack'
import { highlighterDrawPort } from '../vanilla/highlighter-draw'
import { holdToConfirmPort } from '../vanilla/hold-to-confirm'
import { numberRollPort } from '../vanilla/number-roll'
import { scrollTextRevealPort } from '../vanilla/scroll-text-reveal'
import { statefulButtonPort } from '../vanilla/stateful-button'

// Source text for the code panel, downloaded only when the effect's page opens.
const beamSource = lazySource(() => import('../interactive/AnimatedBeam.tsx?raw'))
const highlighterSource = lazySource(() => import('../interactive/Highlighter.tsx?raw'))
const scrollTextSource = lazySource(() => import('../interactive/ScrollTextReveal.tsx?raw'))
const cardStackSource = lazySource(() => import('../interactive/CardStack.tsx?raw'))
const statefulSource = lazySource(() => import('../interactive/StatefulButton.tsx?raw'))
const holdSource = lazySource(() => import('../interactive/HoldToConfirm.tsx?raw'))
const numberRollSource = lazySource(() => import('../interactive/NumberRoll.tsx?raw'))

/*
 * Effects, part 2: animated beam, highlighter, scroll-lit text, card stack,
 * stateful and hold-to-confirm buttons, rolling digits. Each demo renders a
 * real, self-contained component from ../interactive; the code panel shows
 * that same file with the current settings written in as its defaults.
 */

const ADDED = '2026-11-15T20:30:00Z'

/** The Motion transition for the settings, without a zero delay (it would only add noise to the code). */
function transition(p: AnimationParams) {
  const { delay, ...rest } = toTransition(p)
  return delay ? { ...rest, delay } : rest
}

/** The settings' curve as a Motion ease: bezier points or 'linear' (these effects offer no spring). */
const ease = (p: AnimationParams) => {
  const e = getEasing(p.easing)
  return e.id === 'linear' || !e.bezier ? ('linear' as const) : e.bezier
}

/* ----------------------------------------------------------- Animated beam */

export const animatedBeam = defineAnimation({
  id: 'animated-beam',
  name: 'Feixe animado',
  term: 'Animated beam',
  description: 'Um pulso de luz corre pelas linhas que ligam o aplicativo à API e ao banco de dados. Explica fluxos e integrações sem precisar de vídeo.',
  category: 'ambient',
  tags: ['fluxo', 'integração', 'diagrama', 'svg', 'degradê', 'animated beam'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 1400, delay: 0, easing: 'in-out', color: 'primary', curve: 36 },
  controls: {
    color: { type: 'color', label: 'Cor do feixe', options: effectTones },
    curve: { type: 'number', label: 'Curvatura', min: 0, max: 60, unit: 'px' },
  },
  ...fromFile({
    source: beamSource,
    Component: AnimatedBeam,
    props: (p) => ({ color: String(p.color), curve: Number(p.curve), duration: p.duration / 1000, delay: p.delay / 1000, ease: ease(p) }),
    paused: 'paused',
    vanilla: animatedBeamPort,
  }),
  reference: { label: 'Motion: animação de SVG', url: 'https://motion.dev/docs/react-svg-animation' },
})

/* ------------------------------------------------------------- Highlighter */

const markCount = (text: string) => markParts(text).filter((m) => m.mark).length

export const highlighterDraw = defineAnimation({
  id: 'highlighter-draw',
  name: 'Marca-texto',
  term: 'Highlighter',
  description: 'Um traço de marca-texto é desenhado atrás das palavras importantes, uma depois da outra. Use em poucas palavras por tela para guiar a leitura.',
  category: 'text',
  tags: ['destaque', 'marca-texto', 'ênfase', 'tipografia', 'highlight'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 700, delay: 200, easing: 'in-out', stagger: 450, color: 'accent', text: 'Animações boas *guiam a atenção* e *nunca atrasam* quem tem pressa.' },
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, markCount(String(p.text)) - 1),
  controls: {
    text: { type: 'text', label: 'Texto', description: 'Coloque entre *asteriscos* cada trecho que deve ser destacado.' },
    stagger: { type: 'number', label: 'Intervalo entre destaques', min: 0, max: 1200, step: 50, unit: 'ms' },
    color: { type: 'color', label: 'Cor do marca-texto', options: toneOptions('accent', 'warning', 'success', 'info', 'primary') },
  },
  // Repetir draws the strokes again after a short rest (the copied code draws them once).
  ...withRepeat(fromFile({
    source: highlighterSource,
    Component: Highlighter,
    props: (p) => ({ text: String(p.text), color: String(p.color), transition: transition(p), stagger: Number(p.stagger) / 1000 }),
    paused: 'paused',
    vanilla: highlighterDrawPort,
  }), (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, markCount(String(p.text)) - 1), 900),
  reference: { label: 'MDN: box-decoration-break', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-decoration-break' },
})

/* ------------------------------------------------------ Scroll-lit text */

export const scrollTextReveal = defineAnimation({
  id: 'scroll-text-reveal',
  name: 'Revelação de texto',
  term: 'Scroll text reveal',
  description: 'As palavras se acendem uma a uma conforme você rola, no ritmo da leitura. O efeito acompanha a rolagem da própria caixa do exemplo.',
  category: 'scroll',
  tags: ['rolagem', 'leitura', 'palavras', 'opacidade', 'scroll reveal', 'useScroll'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: {
    duration: 260,
    delay: 0,
    easing: 'standard',
    dim: 0.18,
    blur: 0,
    text: 'Cada palavra acende quando chega a vez dela. Role devagar e veja o texto ganhar vida, uma ideia de cada vez.',
  },
  controls: {
    text: { type: 'text', label: 'Texto' },
    dim: { type: 'number', label: 'Opacidade antes de acender', min: 0.05, max: 0.6, step: 0.01 },
    blur: { type: 'number', label: 'Desfoque antes de acender', min: 0, max: 10, step: 0.5, unit: 'px' },
  },
  ...fromFile({
    source: scrollTextSource,
    Component: ScrollTextReveal,
    props: (p) => ({ text: String(p.text), dim: Number(p.dim), blur: Number(p.blur), duration: p.duration, delay: p.delay, easing: cssEasing(p.easing) }),
    // The preview starts a third of the way in, so its resting frame already shows the effect.
    stage: () => ({ start: 0.3 }),
    vanilla: scrollTextRevealPort,
  }),
  reference: { label: 'Motion: useScroll', url: 'https://motion.dev/docs/react-use-scroll' },
})

/* -------------------------------------------------------------- Card stack */

export const cardStack = defineAnimation({
  id: 'card-stack',
  name: 'Pilha de cartões',
  term: 'Card stack',
  description: 'Ao clicar, o cartão da frente desce e vai para o fim da pilha, e os outros avançam. Bom para dicas, depoimentos e tarefas vistas uma de cada vez.',
  category: 'click',
  tags: ['cartões', 'pilha', 'baralho', 'carrossel', 'card stack'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 560, delay: 0, easing: 'spring', gap: 10, shrink: 0.05, bounce: 0.2 },
  controls: {
    gap: { type: 'number', label: 'Espaço entre cartões', min: 4, max: 20, unit: 'px' },
    shrink: { type: 'number', label: 'Redução por cartão', min: 0.02, max: 0.12, step: 0.01 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  ...fromFile({
    source: cardStackSource,
    Component: CardStack,
    props: (p) => ({ gap: Number(p.gap), shrink: Number(p.shrink), transition: transition(p) }),
    vanilla: cardStackPort,
  }),
  reference: { label: 'Motion: transições', url: 'https://motion.dev/docs/react-transitions' },
})

/* --------------------------------------------------------- Stateful button */

export const statefulButton = defineAnimation({
  id: 'stateful-button',
  name: 'Botão com estados',
  term: 'Stateful button',
  description: 'O botão mostra carregando e depois sucesso, e a largura se ajusta ao texto de cada etapa. A pessoa acompanha o resultado sem tirar os olhos do botão.',
  category: 'click',
  tags: ['botão', 'carregando', 'sucesso', 'resposta', 'loading button'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 420, delay: 0, easing: 'spring', wait: 1600, bounce: 0.15 },
  controls: {
    wait: { type: 'number', label: 'Tempo carregando', min: 400, max: 4000, step: 100, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  ...fromFile({
    source: statefulSource,
    Component: StatefulButton,
    props: (p) => ({ wait: Number(p.wait), transition: transition(p) }),
    vanilla: statefulButtonPort,
  }),
  reference: { label: 'Motion: AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence' },
})

/* --------------------------------------------------------- Hold to confirm */

export const holdToConfirm = defineAnimation({
  id: 'hold-to-confirm',
  name: 'Segurar para confirmar',
  term: 'Hold to confirm',
  description: 'Para ações destrutivas: o botão se enche enquanto está pressionado, e soltar antes cancela. Funciona com mouse, toque e teclado (segure Espaço ou Enter).',
  category: 'click',
  tags: ['confirmar', 'excluir', 'pressionar', 'ação destrutiva', 'hold to confirm'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'linear', hold: 1500, tone: 'error' },
  controls: {
    hold: { type: 'number', label: 'Tempo segurando', min: 500, max: 4000, step: 100, unit: 'ms' },
    tone: { type: 'color', label: 'Cor', options: toneOptions('error', 'warning', 'primary') },
  },
  ...fromFile({
    source: holdSource,
    Component: HoldToConfirm,
    props: (p) => ({ hold: Number(p.hold), delay: p.delay, tone: String(p.tone) }),
    vanilla: holdToConfirmPort,
  }),
  reference: { label: 'Motion: valores animáveis', url: 'https://motion.dev/docs/react-motion-value' },
})

/* ------------------------------------------------------------ Rolling digits */

const formatRoll = (p: AnimationParams) => formatNumber(Number(p.value), p.format === 'number' ? 'number' : 'currency')

export const numberRoll = defineAnimation({
  id: 'number-roll',
  name: 'Número rolante',
  term: 'Number roll',
  description: 'Cada algarismo gira como num contador mecânico até parar no valor, já no formato brasileiro. Os algarismos de largura fixa evitam que o número trema.',
  category: 'text',
  tags: ['contador', 'odômetro', 'indicador', 'dinheiro', 'odometer', 'tabular-nums'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1200, delay: 0, easing: 'emphasized', value: 12847.9, format: 'currency', stagger: 70 },
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, digitCount(formatRoll(p)) - 1),
  controls: {
    value: { type: 'number', label: 'Valor final', min: 0, max: 99999, step: 0.1 },
    format: {
      type: 'segmented',
      label: 'Formato',
      options: [
        { value: 'currency', label: 'Em reais (R$)' },
        { value: 'number', label: 'Só o número' },
      ],
    },
    stagger: { type: 'number', label: 'Intervalo entre algarismos', min: 0, max: 200, step: 5, unit: 'ms' },
  },
  // Repetir rolls the digits again after a short rest (the copied code rolls them once).
  ...withRepeat(fromFile({
    source: numberRollSource,
    Component: NumberRoll,
    props: (p) => ({
      value: Number(p.value),
      format: p.format === 'number' ? ('number' as const) : ('currency' as const),
      duration: p.duration / 1000,
      delay: p.delay / 1000,
      stagger: Number(p.stagger) / 1000,
      ease: ease(p),
    }),
    paused: 'paused',
    vanilla: numberRollPort,
  }), (p) => p.delay + p.duration + Number(p.stagger) * Math.max(0, digitCount(formatRoll(p)) - 1), 900),
  reference: { label: 'MDN: Intl.NumberFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
})
