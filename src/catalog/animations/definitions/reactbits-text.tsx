import { defineAnimation, options } from '../../define'
import type { AnimationParams } from '../../types'
import { fromCss, fromFile, withRepeat } from '../source'
import { motionTransition } from './entrance-exit'
import { cssEasing } from '../runtime'
import { lazySource } from './code-defaults'
import { CircularText } from '../interactive/CircularText'
import { asciiTextPort } from '../vanilla/ascii-text'
import { particleTextPort } from '../vanilla/particle-text'
import { circularTextPort } from '../vanilla/circular-text'
import { FallingWords } from '../interactive/FallingWords'
import { fallingWordsPort } from '../vanilla/falling-words'
import { WarpText } from '../interactive/WarpText'
import { AsciiText } from '../interactive/AsciiText'
import { OutlineLetters } from '../interactive/OutlineLetters'
import { outlineLettersPort } from '../vanilla/outline-letters'
import { VelocityMarquee } from '../interactive/VelocityMarquee'
import { velocityMarqueePort } from '../vanilla/velocity-marquee'
import { splitFlapPort } from '../vanilla/split-flap'
import { CurvedText } from '../interactive/CurvedText'
import { curvedTextPort } from '../vanilla/curved-text'
import { TextTrail } from '../interactive/TextTrail'
import { LetterShuffle } from '../interactive/LetterShuffle'
import { letterShufflePort } from '../vanilla/letter-shuffle'
import { ParticleText } from '../interactive/ParticleText'
import { FoldText } from '../interactive/FoldText'
import { foldTextPort } from '../vanilla/fold-text'
import { FuzzyText } from '../interactive/FuzzyText'
import { DepthText } from '../interactive/DepthText'
import { EchoText } from '../interactive/EchoText'
import { echoTextPort } from '../vanilla/echo-text'
import { FocusWords } from '../interactive/FocusWords'
import { focusWordsPort } from '../vanilla/focus-words'
import { SplitFlap } from '../interactive/SplitFlap'
import { depthTextPort } from '../vanilla/depth-text'
import { fuzzyTextPort } from '../vanilla/fuzzy-text'
import { textTrailPort } from '../vanilla/text-trail'
import { warpTextPort } from '../vanilla/warp-text'

/*
 * Text effects inspired by the free React Bits catalogue (reactbits.dev,
 * "Text Animations"; see docs/ORIGEM-DAS-PECAS.md). Its licence (MIT +
 * Commons Clause) forbids redistributing the components, even ported, so none
 * of its code was read or used: each effect was rebuilt from scratch from what
 * its public demo does, with THOTH's tokens, texts and accessibility rules.
 */

const ADDED = '2026-11-21T18:00:00Z'

// Source text for the code panel, downloaded only when the effect's page opens.
const circularTextSource = lazySource(() => import('../interactive/CircularText.tsx?raw'))

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* ------------------------------------------------------------ Glitch text */

export const glitchText = defineAnimation({
  id: 'glitch-text',
  name: 'Texto com falha',
  term: 'Glitch text',
  description:
    'De tempos em tempos, faixas do texto saltam para os lados em duas cores, como um sinal de TV com interferência, e voltam ao lugar. Com o mouse em cima, as falhas ficam mais frequentes. Use num título só, nunca em texto corrido; com movimento reduzido, o texto fica parado.',
  category: 'text-style',
  tags: ['glitch', 'falha', 'interferência', 'título', 'clip-path', 'css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  // Runs by itself and glitches more often under the mouse: the gallery card hands it the mouse.
  gestures: ['hover'],
  defaults: { duration: 2600, delay: 0, easing: 'linear', text: 'Sinal instável', offset: 6, colors: true },
  // The jolts are steps by nature: no curve.
  settings: ['duration', 'delay'],
  durationRange: { min: 800, max: 6000, step: 100 },
  controls: {
    text: { type: 'text', label: 'Texto' },
    offset: { type: 'number', label: 'Deslocamento das faixas', min: 2, max: 24, unit: 'px' },
    colors: { type: 'boolean', label: 'Faixas em duas cores', description: 'Desligado, as faixas ficam na cor do texto.' },
  },
  ...fromCss({
    html: (p) => {
      const text = escapeHtml(String(p.text))
      return `<p class="glitch">
  <span>${text}</span>
  <span class="glitch__slice glitch__slice--a" aria-hidden="true">${text}</span>
  <span class="glitch__slice glitch__slice--b" aria-hidden="true">${text}</span>
</p>`
    },
    css: (p) => {
      const slow = Number(p.duration)
      // Under the mouse the same jolts come three times as often.
      const fast = Math.max(300, Math.round(slow / 3))
      const a = p.colors ? 'var(--color-error, #FF5C7C)' : 'var(--color-fg, #F6F6F0)'
      const b = p.colors ? 'var(--color-info, #6FB3E0)' : 'var(--color-fg, #F6F6F0)'
      return `/* Texto com falha: duas cópias recortadas em faixas saltam para os lados por
   um instante. Os saltos são em degraus (steps), por isso não há curva. */
.glitch {
  --glitch-offset: ${p.offset}px;
  position: relative;
  display: inline-block;
  max-width: 100%;
  margin: 0;
  font-size: 2.25rem;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--color-fg, #F6F6F0);
}
.glitch__slice {
  position: absolute;
  inset: 0;
  pointer-events: none;
  clip-path: inset(0 0 100% 0);
  animation: glitch-a ${slow}ms steps(1, end) ${p.delay}ms infinite both;
}
.glitch__slice--a { color: ${a}; }
.glitch__slice--b { color: ${b}; animation-name: glitch-b; }
.glitch:hover .glitch__slice { animation-duration: ${fast}ms; }

@keyframes glitch-a {
  0%, 58% { clip-path: inset(0 0 100% 0); transform: none; }
  60% { clip-path: inset(10% 0 66% 0); transform: translateX(calc(var(--glitch-offset) * -1)); }
  62% { clip-path: inset(46% 0 32% 0); transform: translateX(var(--glitch-offset)); }
  64% { clip-path: inset(76% 0 8% 0); transform: translateX(calc(var(--glitch-offset) * -0.5)); }
  66%, 86% { clip-path: inset(0 0 100% 0); transform: none; }
  88% { clip-path: inset(28% 0 54% 0); transform: translateX(calc(var(--glitch-offset) * 0.8)); }
  90%, 100% { clip-path: inset(0 0 100% 0); transform: none; }
}
@keyframes glitch-b {
  0%, 59% { clip-path: inset(0 0 100% 0); transform: none; }
  61% { clip-path: inset(58% 0 20% 0); transform: translateX(var(--glitch-offset)); }
  63% { clip-path: inset(18% 0 62% 0); transform: translateX(calc(var(--glitch-offset) * -0.7)); }
  65%, 87% { clip-path: inset(0 0 100% 0); transform: none; }
  89% { clip-path: inset(64% 0 14% 0); transform: translateX(calc(var(--glitch-offset) * -1)); }
  91%, 100% { clip-path: inset(0 0 100% 0); transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .glitch__slice { animation: none; display: none; }
}`
    },
  }),
  reference: { label: 'React Bits: Glitch Text', url: 'https://reactbits.dev/text-animations/glitch-text' },
})

/* ----------------------------------------------------------- Circular text */

const circularProps = (p: AnimationParams) => ({
  text: String(p.text),
  lap: Number(p.lap),
  direction: p.direction === 'counterclockwise' ? ('counterclockwise' as const) : ('clockwise' as const),
  onHover: (['speed-up', 'slow-down', 'pause', 'none'].includes(String(p.onHover)) ? p.onHover : 'speed-up') as 'speed-up' | 'slow-down' | 'pause' | 'none',
  draggable: Boolean(p.draggable),
})

export const circularText = defineAnimation({
  id: 'circular-text',
  name: 'Texto circular',
  term: 'Circular text',
  description:
    'Um texto em volta de um círculo que gira devagar, como um selo. Com o mouse em cima ele acelera, desacelera ou para; dá também para girar com a mão, e ele embala antes de voltar ao ritmo. Bom para selos de “role para baixo”, ofertas e assinaturas em páginas de apresentação.',
  category: 'text-style',
  tags: ['círculo', 'selo', 'girar', 'arrastar', 'badge', 'circular text'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  // Turns by itself, changes pace under the mouse and can be spun by hand.
  gestures: ['hover', 'drag'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'role para descobrir • role para descobrir • ', lap: 16, direction: 'clockwise', onHover: 'speed-up', draggable: true },
  // The pace is its own control (seconds per turn) and the turn is linear.
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto', description: 'Termine com um separador (•) para a volta emendar.' },
    lap: { type: 'number', label: 'Tempo de uma volta', min: 4, max: 40, unit: 's' },
    direction: {
      type: 'segmented',
      label: 'Sentido',
      options: [
        { value: 'clockwise', label: 'Horário' },
        { value: 'counterclockwise', label: 'Anti-horário' },
      ],
    },
    onHover: {
      type: 'segmented',
      label: 'Com o mouse em cima',
      options: [
        { value: 'speed-up', label: 'Acelera' },
        { value: 'slow-down', label: 'Desacelera' },
        { value: 'pause', label: 'Para' },
        { value: 'none', label: 'Nada' },
      ],
    },
    draggable: { type: 'boolean', label: 'Girar com a mão' },
  },
  ...fromFile({ source: circularTextSource, Component: CircularText, props: circularProps, paused: 'paused', vanilla: circularTextPort }),
  reference: { label: 'React Bits: Circular Text', url: 'https://reactbits.dev/text-animations/circular-text' },
})

/* ---------------------------------------------------------- Gradient text */

export const gradientText = defineAnimation({
  id: 'gradient-text',
  name: 'Texto em degradê',
  term: 'Gradient text',
  description:
    'As cores do tema correm devagar por dentro das letras, num degradê que vai e volta. Use num título ou numa palavra de destaque por tela; com movimento reduzido, o degradê fica parado.',
  category: 'text-style',
  tags: ['degradê', 'gradiente', 'título', 'destaque', 'background-clip', 'css', 'gradient text'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 3000, delay: 0, easing: 'in-out', text: 'Interfaces que encantam', angle: 90 },
  durationRange: { min: 1000, max: 12000, step: 100 },
  controls: {
    text: { type: 'text', label: 'Texto' },
    angle: { type: 'number', label: 'Ângulo do degradê', min: 0, max: 180, step: 5, unit: '°' },
  },
  ...fromCss({
    html: (p) => `<p class="gradient-text">${escapeHtml(String(p.text))}</p>`,
    css: (p) => `/* Texto com degradê em movimento: o fundo largo desliza por dentro das letras. */
.gradient-text {
  margin: 0;
  font-size: 2.25rem;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.03em;
  background-image: linear-gradient(${p.angle}deg,
    var(--color-primary-emphasis, #6F8CF0),
    var(--color-accent, #A668FF),
    var(--color-info, #6FB3E0),
    var(--color-primary-emphasis, #6F8CF0));
  background-size: 300% 300%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: gradient-flow ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms infinite alternate both;
}
@keyframes gradient-flow {
  from { background-position: 0% 50%; }
  to { background-position: 100% 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .gradient-text { animation: none; }
}`,
  }),
  reference: { label: 'React Bits: Gradient Text', url: 'https://reactbits.dev/text-animations/gradient-text' },
})

/* ------------------------------------------------------------ Stroke text */

export const strokeText = defineAnimation({
  id: 'stroke-text',
  name: 'Texto em traço',
  term: 'Stroke text',
  description:
    'O contorno das letras é desenhado como se fosse à caneta e, em seguida, a cor preenche o título. Bom para a abertura de uma página; com movimento reduzido, o título aparece pronto.',
  category: 'text-style',
  tags: ['contorno', 'traço', 'desenhar', 'svg', 'stroke-dashoffset', 'título', 'css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 2200, delay: 0, easing: 'in-out', text: 'Desenhe', width: 1.5 },
  durationRange: { min: 600, max: 6000, step: 100 },
  controls: {
    text: { type: 'text', label: 'Texto' },
    width: { type: 'number', label: 'Espessura do traço', min: 0.5, max: 4, step: 0.5, unit: 'px' },
  },
  ...fromCss({
    html: (p) => `<svg class="stroke-text" viewBox="0 0 520 120" role="img" aria-label="${escapeHtml(String(p.text))}">
  <text x="50%" y="62%" text-anchor="middle" dominant-baseline="middle">${escapeHtml(String(p.text))}</text>
</svg>`,
    css: (p) => `/* Letras desenhadas a traço: o contorno corre (stroke-dashoffset) e depois a cor entra. */
.stroke-text {
  display: block;
  width: min(520px, 100%);
  margin-inline: auto;
  height: auto;
  overflow: visible;
}
.stroke-text text {
  font-size: 96px;
  font-weight: 700;
  letter-spacing: -0.03em;
  fill: var(--color-fg, #F6F6F0);
  /* Estado de repouso = título pronto; o começo do desenho vem do @keyframes (assim a miniatura parada não fica vazia). */
  fill-opacity: 1;
  stroke: var(--color-primary-emphasis, #6F8CF0);
  stroke-width: ${p.width}px;
  stroke-dasharray: 1200;
  stroke-dashoffset: 0;
  animation: stroke-draw ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms both;
}
@keyframes stroke-draw {
  from { stroke-dashoffset: 1200; fill-opacity: 0; }
  70% { stroke-dashoffset: 0; fill-opacity: 0; }
  100% { stroke-dashoffset: 0; fill-opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .stroke-text text { animation: none; stroke-dashoffset: 0; fill-opacity: 1; }
}`,
  }),
  reference: { label: 'React Bits: Stroke Text', url: 'https://reactbits.dev/text-animations/stroke-text' },
})

/* ------------------------------------------------------------- Focus words */

const focusWordsSource = lazySource(() => import('../interactive/FocusWords.tsx?raw'))

export const focusWords = defineAnimation({
  id: 'focus-words',
  name: 'Foco nas palavras',
  term: 'Focus words',
  description:
    'As palavras ficam desfocadas e uma moldura de quatro cantos passa de uma para a outra, trazendo cada uma para o foco. Ela passa sozinha e, com o mouse em cima, o foco segue o mouse. Bom para um título que diz várias ideias em sequência.',
  category: 'text',
  tags: ['foco', 'desfoque', 'moldura', 'palavras', 'título', 'true focus'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'spring', text: 'Foco no que importa', interval: 1200, blur: 4, manual: false },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    interval: { type: 'number', label: 'Tempo em cada palavra', min: 500, max: 4000, step: 100, unit: 'ms' },
    blur: { type: 'number', label: 'Desfoque das outras palavras', min: 0, max: 10, step: 0.5, unit: 'px' },
    manual: { type: 'boolean', label: 'Só com o mouse (não passa sozinho)' },
  },
  ...fromFile({
    source: focusWordsSource,
    Component: FocusWords,
    props: (p) => ({ text: String(p.text), interval: Number(p.interval), blur: Number(p.blur), manual: Boolean(p.manual) }),
    paused: 'paused',
    vanilla: focusWordsPort,
  }),
  reference: { label: 'React Bits: True Focus', url: 'https://reactbits.dev/text-animations/true-focus' },
})

/* --------------------------------------------------------------- Split flap */

const splitFlapSource = lazySource(() => import('../interactive/SplitFlap.tsx?raw'))

export const splitFlap = defineAnimation({
  id: 'split-flap',
  name: 'Painel de letras',
  term: 'Split-flap display',
  description:
    'Um painel de estação com placas de duas metades: a de cima dobra para baixo e a de baixo cai com o caractere seguinte. Mostra a hora de Brasília ao vivo, com segundos, e só viram os dígitos que mudam. Desligando a hora, ele roda frases como um painel de embarque. O leitor de tela recebe a hora a cada minuto, não a cada segundo.',
  category: 'text',
  tags: ['painel', 'relógio', 'hora', 'placas', 'letras', 'split-flap', 'horários'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', clock: true, words: 'RECIFE 14:20, GRAMADO 15:05, BONITO 16:40', hold: 2600, speed: 50 },
  settings: [],
  controls: {
    clock: { type: 'boolean', label: 'Hora de Brasília ao vivo' },
    words: { type: 'text', label: 'Frases, se a hora estiver desligada (separadas por vírgula)' },
    hold: { type: 'number', label: 'Tempo de cada frase', min: 1200, max: 6000, step: 100, unit: 'ms' },
    speed: { type: 'number', label: 'Tempo por letra', min: 20, max: 150, step: 5, unit: 'ms' },
  },
  ...fromFile({
    source: splitFlapSource,
    Component: SplitFlap,
    props: (p) => ({
      clock: Boolean(p.clock),
      words: String(p.words).split(',').map((w) => w.trim()).filter(Boolean),
      hold: Number(p.hold),
      speed: Number(p.speed),
    }),
    paused: 'paused',
    vanilla: splitFlapPort,
  }),
  reference: { label: 'React Bits: Split Flap Text', url: 'https://reactbits.dev/text-animations/split-flap-text' },
})

/* -------------------------------------------------------------- Depth text */

const depthTextSource = lazySource(() => import('../interactive/DepthText.tsx?raw'))

export const depthText = defineAnimation({
  id: 'depth-text',
  name: 'Texto em profundidade',
  term: 'Depth text',
  description:
    'A palavra ganha volume com cópias empilhadas em 3D atrás dela, e o bloco inteiro se inclina na direção do mouse, com efeito de mola. Bom para uma palavra de destaque numa abertura.',
  category: 'text-style',
  tags: ['3d', 'relevo', 'extrusão', 'perspectiva', 'título', 'mola'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', text: 'Relevo', layers: 14, depth: 2, tilt: 18 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    layers: { type: 'number', label: 'Camadas', min: 4, max: 30 },
    depth: { type: 'number', label: 'Espaço entre camadas', min: 1, max: 5, step: 0.5, unit: 'px' },
    tilt: { type: 'number', label: 'Inclinação máxima', min: 0, max: 35, unit: '°' },
  },
  ...fromFile({
    source: depthTextSource,
    Component: DepthText,
    vanilla: depthTextPort,
    props: (p) => ({ text: String(p.text), layers: Number(p.layers), depth: Number(p.depth), tilt: Number(p.tilt) }),
  }),
  reference: { label: 'React Bits: Depth Text', url: 'https://reactbits.dev/text-animations/depth-text' },
})

/* --------------------------------------------------------------- Echo text */

const echoTextSource = lazySource(() => import('../interactive/EchoText.tsx?raw'))

export const echoText = defineAnimation({
  id: 'echo-text',
  name: 'Texto com eco',
  term: 'Echo text',
  description:
    'Cópias fantasmas seguem a palavra com atraso, cada uma um pouco mais apagada. Sem o mouse, os ecos desenham um oito devagar; com o mouse em cima, a palavra se inclina para ele e os ecos vão atrás.',
  category: 'text-style',
  tags: ['eco', 'rastro', 'cópias', 'cursor', 'título'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Eco', echoes: 8, offset: 28 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    echoes: { type: 'number', label: 'Ecos', min: 2, max: 16 },
    offset: { type: 'number', label: 'Distância dos ecos', min: 8, max: 60, unit: 'px' },
  },
  ...fromFile({
    source: echoTextSource,
    Component: EchoText,
    props: (p) => ({ text: String(p.text), echoes: Number(p.echoes), offset: Number(p.offset) }),
    paused: 'paused',
    vanilla: echoTextPort,
  }),
  reference: { label: 'React Bits: Echo Text', url: 'https://reactbits.dev/text-animations/echo-text' },
})

/* --------------------------------------------------------------- Fold text */

const foldTextSource = lazySource(() => import('../interactive/FoldText.tsx?raw'))
const foldRun = (p: AnimationParams) => p.delay + p.duration + Number(p.stagger) * Math.max(0, String(p.text).length - 1)

export const foldText = defineAnimation({
  id: 'fold-text',
  name: 'Texto dobrável',
  term: 'Fold text',
  description:
    'Cada letra se abre a partir da base, como papel dobrado que se desdobra, uma depois da outra, com uma sombra que some ao abrir. Bom para a entrada de um título.',
  category: 'text',
  tags: ['desdobrar', 'papel', '3d', 'letras', 'cascata', 'entrada', 'título'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 700, delay: 0, easing: 'emphasized', text: 'Desdobrar', angle: 92, stagger: 50, bounce: 0.2 },
  cycle: foldRun,
  controls: {
    text: { type: 'text', label: 'Texto' },
    angle: { type: 'number', label: 'Dobra inicial', min: 30, max: 170, step: 2, unit: '°' },
    stagger: { type: 'number', label: 'Intervalo por letra', min: 0, max: 200, step: 5, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05, description: 'Só vale com a curva Mola.' },
  },
  ...withRepeat(
    fromFile({
      source: foldTextSource,
      Component: FoldText,
      props: (p) => ({ text: String(p.text), angle: Number(p.angle), stagger: Number(p.stagger) / 1000, delay: p.delay / 1000, transition: motionTransition(p) }),
      vanilla: foldTextPort,
    }),
    foldRun,
    1000,
  ),
  reference: { label: 'React Bits: Fold Text', url: 'https://reactbits.dev/text-animations/fold-text' },
})

/* -------------------------------------------------------------- Fuzzy text */

const fuzzyTextSource = lazySource(() => import('../interactive/FuzzyText.tsx?raw'))

export const fuzzyText = defineAnimation({
  id: 'fuzzy-text',
  name: 'Texto trêmulo',
  term: 'Fuzzy text',
  description:
    'O texto treme em faixas finas que escorregam para os lados, como um sinal fraco de TV, e treme mais com o mouse em cima. Desenhado num canvas, na cor do tema. Use num título só; com movimento reduzido, fica parado.',
  category: 'text-style',
  tags: ['canvas', 'tremer', 'sinal', 'ruído', 'glitch', 'título'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Sem sinal', base: 0.2, hover: 0.6, range: 24 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    base: { type: 'number', label: 'Tremor parado', min: 0, max: 1, step: 0.05 },
    hover: { type: 'number', label: 'Tremor com o mouse em cima', min: 0, max: 1, step: 0.05 },
    range: { type: 'number', label: 'Deslocamento máximo', min: 4, max: 60, unit: 'px' },
  },
  ...fromFile({
    source: fuzzyTextSource,
    Component: FuzzyText,
    vanilla: fuzzyTextPort,
    props: (p) => ({ text: String(p.text), base: Number(p.base), hover: Number(p.hover), range: Number(p.range) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Fuzzy Text', url: 'https://reactbits.dev/text-animations/fuzzy-text' },
})

/* ---------------------------------------------------------- Letter shuffle */

const letterShuffleSource = lazySource(() => import('../interactive/LetterShuffle.tsx?raw'))
const shuffleRun = (p: AnimationParams) => p.duration + Number(p.stagger) * Math.max(0, String(p.text).length - 1)

export const letterShuffle = defineAnimation({
  id: 'letter-shuffle',
  name: 'Roleta de letras',
  term: 'Letter shuffle',
  description:
    'Cada letra vira um pequeno rolo que passa por letras ao acaso e para na certa, como uma máquina de sorteio, uma depois da outra. Toca de novo com o mouse em cima. Bom para títulos curtos, sorteios e promoções.',
  category: 'text',
  tags: ['roleta', 'sorteio', 'embaralhar', 'letras', 'rolo', 'shuffle'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  defaults: { duration: 600, delay: 0, easing: 'emphasized', text: 'SORTE GRANDE', spins: 5, stagger: 40 },
  settings: ['duration'],
  cycle: shuffleRun,
  controls: {
    text: { type: 'text', label: 'Texto' },
    spins: { type: 'number', label: 'Letras no rolo', min: 2, max: 12 },
    stagger: { type: 'number', label: 'Intervalo por letra', min: 0, max: 150, step: 5, unit: 'ms' },
  },
  ...withRepeat(
    fromFile({
      source: letterShuffleSource,
      Component: LetterShuffle,
      props: (p) => ({ text: String(p.text), spins: Number(p.spins), duration: p.duration / 1000, stagger: Number(p.stagger) / 1000 }),
      vanilla: letterShufflePort,
    }),
    shuffleRun,
    1200,
  ),
  reference: { label: 'React Bits: Shuffle', url: 'https://reactbits.dev/text-animations/shuffle' },
})

/* ----------------------------------------------------------- Particle text */

const particleTextSource = lazySource(() => import('../interactive/ParticleText.tsx?raw'))

export const particleText = defineAnimation({
  id: 'particle-text',
  name: 'Texto de partículas',
  term: 'Particle text',
  description:
    'O texto se forma com pontos que chegam de todos os lados e se encaixam com efeito de mola. O mouse afasta os pontos e um clique os espalha; eles sempre voltam ao lugar. Desenhado num canvas, nas cores do tema.',
  category: 'text-style',
  tags: ['partículas', 'canvas', 'pontos', 'cursor', 'mola', 'título'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover', 'press'],
  defaults: { duration: 0, delay: 0, easing: 'spring', text: 'THOTH', density: 4, repel: 70 },
  settings: [],
  cycle: () => 2500,
  controls: {
    text: { type: 'text', label: 'Texto' },
    density: { type: 'number', label: 'Espaço entre pontos', min: 3, max: 8, unit: 'px', description: 'Valores menores fazem mais pontos.' },
    repel: { type: 'number', label: 'Alcance do mouse', min: 0, max: 160, step: 5, unit: 'px' },
  },
  ...fromFile({
    source: particleTextSource,
    Component: ParticleText,
    props: (p) => ({ text: String(p.text), density: Number(p.density), repel: Number(p.repel) }),
    paused: 'paused',
    vanilla: particleTextPort,
  }),
  reference: { label: 'React Bits: Particle Text', url: 'https://reactbits.dev/text-animations/particle-text' },
})

/* ------------------------------------------------------------- Curved text */

const curvedTextSource = lazySource(() => import('../interactive/CurvedText.tsx?raw'))

export const curvedText = defineAnimation({
  id: 'curved-text',
  name: 'Texto em curva',
  term: 'Curved text',
  description:
    'Uma frase corre sem parar ao longo de uma curva, com as letras dobrando junto com ela, e desacelera com o mouse em cima. Bom para faixas de anúncio e chamadas em páginas de apresentação. Para fotos ou cartões numa curva, use o Letreiro que corre por uma curva.',
  category: 'text-style',
  tags: ['letreiro', 'curva', 'textPath', 'svg', 'faixa', 'marquee', 'curved loop'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Feito no Brasil ✦ ', shape: 'wave', speed: 60, direction: 'left', hoverSpeed: 0.3 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Frase', description: 'Termine com um separador (✦) para a repetição emendar.' },
    shape: {
      type: 'segmented',
      label: 'Curva',
      options: [
        { value: 'wave', label: 'Onda' },
        { value: 'arc', label: 'Arco' },
        { value: 'line', label: 'Reta' },
      ],
    },
    speed: { type: 'number', label: 'Velocidade', min: 10, max: 200, step: 5, unit: 'px/s' },
    direction: { type: 'segmented', label: 'Sentido', options: options('left', 'right') },
    hoverSpeed: { type: 'number', label: 'Ritmo com o mouse em cima', min: 0, max: 1, step: 0.05, description: '0 para, 1 não muda.' },
  },
  ...fromFile({
    source: curvedTextSource,
    Component: CurvedText,
    props: (p) => ({
      text: String(p.text),
      shape: (['wave', 'arc', 'line'].includes(String(p.shape)) ? p.shape : 'wave') as 'wave' | 'arc' | 'line',
      speed: Number(p.speed),
      direction: p.direction === 'right' ? ('right' as const) : ('left' as const),
      hoverSpeed: Number(p.hoverSpeed),
    }),
    paused: 'paused',
    vanilla: curvedTextPort,
  }),
  reference: { label: 'React Bits: Curved Loop e Text Loop', url: 'https://reactbits.dev/text-animations/curved-loop' },
})

/* -------------------------------------------------------------- Text trail */

const textTrailSource = lazySource(() => import('../interactive/TextTrail.tsx?raw'))

export const textTrail = defineAnimation({
  id: 'text-trail',
  name: 'Rastro de letras',
  term: 'Text trail',
  description:
    'Enquanto o mouse passa pela área, as letras de uma palavra seguem o cursor como uma corrente, ou cópias da palavra ficam carimbadas no caminho e somem. É decoração: some no toque e com movimento reduzido.',
  category: 'text-style',
  tags: ['cursor', 'rastro', 'trilha', 'letras', 'corrente', 'text cursor'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'olá', mode: 'chain', spacing: 26 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto ou emoji' },
    mode: {
      type: 'segmented',
      label: 'Modo',
      options: [
        { value: 'chain', label: 'Corrente' },
        { value: 'stamp', label: 'Carimbo' },
      ],
    },
    spacing: { type: 'number', label: 'Espaço entre cópias', min: 12, max: 80, unit: 'px' },
  },
  ...fromFile({
    source: textTrailSource,
    Component: TextTrail,
    vanilla: textTrailPort,
    props: (p) => ({ text: String(p.text), mode: p.mode === 'stamp' ? ('stamp' as const) : ('chain' as const), spacing: Number(p.spacing) }),
  }),
  reference: { label: 'React Bits: Text Cursor', url: 'https://reactbits.dev/text-animations/text-cursor' },
})

/* -------------------------------------------------------- Velocity marquee */

const velocityMarqueeSource = lazySource(() => import('../interactive/VelocityMarquee.tsx?raw'))

export const velocityMarquee = defineAnimation({
  id: 'velocity-marquee',
  name: 'Letreiro com velocidade',
  term: 'Velocity marquee',
  description:
    'Faixas de texto correm para os lados, cada uma num sentido, e aceleram enquanto você rola; rolando para cima, elas viram de sentido. O efeito acompanha a rolagem da própria caixa do exemplo. Com movimento reduzido, as faixas ficam paradas.',
  category: 'scroll',
  tags: ['rolagem', 'letreiro', 'velocidade', 'faixas', 'useVelocity', 'scroll velocity', 'marquee'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'linear', rows: 'Rolagem com ritmo ✦, Mais rápido quando você rola ✦', speed: 6, boost: 4 },
  settings: [],
  controls: {
    rows: { type: 'text', label: 'Faixas (separadas por vírgula)' },
    speed: { type: 'number', label: 'Ritmo parado', min: 0, max: 20, step: 0.5, unit: '%/s' },
    boost: { type: 'number', label: 'Aceleração com a rolagem', min: 0, max: 10, step: 0.5 },
  },
  ...fromFile({
    source: velocityMarqueeSource,
    Component: VelocityMarquee,
    props: (p) => ({ rows: String(p.rows).split(',').map((r) => r.trim()).filter(Boolean), speed: Number(p.speed), boost: Number(p.boost) }),
    vanilla: velocityMarqueePort,
  }),
  reference: { label: 'React Bits: Scroll Velocity', url: 'https://reactbits.dev/text-animations/scroll-velocity' },
})

/* -------------------------------------------------------------- ASCII text */

const asciiTextSource = lazySource(() => import('../interactive/AsciiText.tsx?raw'))

export const asciiText = defineAnimation({
  id: 'ascii-text',
  name: 'Texto ASCII',
  term: 'ASCII text',
  description:
    'Uma palavra desenhada com caracteres, como arte ASCII, que ondula devagar; sob o mouse, os caracteres se embaralham e acendem na cor de destaque. Desenhado num canvas, nas cores do tema. Bom para páginas com ar técnico.',
  category: 'text-style',
  tags: ['ascii', 'canvas', 'caracteres', 'onda', 'terminal', 'título'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'THOTH', cell: 10, wave: 1 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    cell: { type: 'number', label: 'Tamanho dos caracteres', min: 6, max: 18, unit: 'px' },
    wave: { type: 'number', label: 'Ondulação', min: 0, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: asciiTextSource,
    Component: AsciiText,
    props: (p) => ({ text: String(p.text), cell: Number(p.cell), wave: Number(p.wave) }),
    paused: 'paused',
    vanilla: asciiTextPort,
  }),
  reference: { label: 'React Bits: ASCII Text', url: 'https://reactbits.dev/text-animations/ascii-text' },
})

/* ---------------------------------------------------------- Outline letters */

const outlineLettersSource = lazySource(() => import('../interactive/OutlineLetters.tsx?raw'))

export const outlineLetters = defineAnimation({
  id: 'outline-letters',
  name: 'Letras vazadas',
  term: 'Outline letters',
  description:
    'Perto do mouse, as letras perdem o preenchimento e mostram o contorno tracejado, como numa ferramenta de design que revela os vetores por trás do texto. Bom para marcas e páginas de produto para designers.',
  category: 'text-style',
  tags: ['contorno', 'vetor', 'svg', 'máscara', 'cursor', 'tech text'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Vetor', reach: 90, dash: 4 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    reach: { type: 'number', label: 'Alcance do mouse', min: 30, max: 200, step: 5, unit: 'px' },
    dash: { type: 'number', label: 'Tracejado', min: 0, max: 12, unit: 'px', description: '0 desenha uma linha contínua.' },
  },
  ...fromFile({
    source: outlineLettersSource,
    Component: OutlineLetters,
    props: (p) => ({ text: String(p.text), reach: Number(p.reach), dash: Number(p.dash) }),
    vanilla: outlineLettersPort,
  }),
  reference: { label: 'React Bits: Tech Text', url: 'https://reactbits.dev/text-animations/tech-text' },
})

/* --------------------------------------------------------------- Warp text */

const warpTextSource = lazySource(() => import('../interactive/WarpText.tsx?raw'))

export const warpText = defineAnimation({
  id: 'warp-text',
  name: 'Texto deformável',
  term: 'Warp text',
  description:
    'O texto se curva como vidro sob o mouse: uma lente que segue o cursor amplia as letras, que também ondulam de leve quando paradas. Feito com WebGL puro, sem bibliotecas; sem WebGL ou com movimento reduzido, aparece o texto comum.',
  category: 'text-style',
  tags: ['webgl', 'shader', 'lente', 'vidro', 'distorção', 'cursor', 'warp'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Vidro líquido', strength: 0.5, lens: 0.22, wave: 0.6 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    strength: { type: 'number', label: 'Força da lente', min: 0, max: 1, step: 0.05 },
    lens: { type: 'number', label: 'Tamanho da lente', min: 0.08, max: 0.5, step: 0.01 },
    wave: { type: 'number', label: 'Ondulação parada', min: 0, max: 2, step: 0.1 },
  },
  ...fromFile({
    source: warpTextSource,
    Component: WarpText,
    vanilla: warpTextPort,
    props: (p) => ({ text: String(p.text), strength: Number(p.strength), lens: Number(p.lens), wave: Number(p.wave) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Warp Text', url: 'https://reactbits.dev/text-animations/warp-text' },
})

/* ------------------------------------------------------------ Falling words */

const fallingWordsSource = lazySource(() => import('../interactive/FallingWords.tsx?raw'))

export const fallingWords = defineAnimation({
  id: 'falling-words',
  name: 'Palavras caindo',
  term: 'Falling text',
  description:
    'Um clique derruba as palavras da frase, que caem, quicam e se empilham no fundo da caixa. Depois você pega uma palavra, arrasta e solta para jogá-la de um lado para o outro: ela guarda a velocidade da sua mão, gira, bate nas paredes e volta a cair na pilha. Outro clique as devolve ao lugar. Física feita à mão, sem bibliotecas. Bom para um momento divertido numa página, nunca para texto que a pessoa precisa ler.',
  category: 'text',
  tags: ['gravidade', 'física', 'cair', 'palavras', 'pilha', 'arrastar', 'arremessar', 'falling text'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  gestures: ['drag'],
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Às vezes as palavras simplesmente caem da frase', gravity: 1, bounce: 0.4 },
  settings: [],
  controls: {
    text: { type: 'text', label: 'Texto' },
    gravity: { type: 'number', label: 'Gravidade', min: 0.2, max: 3, step: 0.1 },
    bounce: { type: 'number', label: 'Quique', min: 0, max: 0.9, step: 0.05 },
  },
  ...fromFile({
    source: fallingWordsSource,
    Component: FallingWords,
    props: (p) => ({ text: String(p.text), gravity: Number(p.gravity), bounce: Number(p.bounce) }),
    vanilla: fallingWordsPort,
  }),
  reference: { label: 'React Bits: Falling Text', url: 'https://reactbits.dev/text-animations/falling-text' },
})
