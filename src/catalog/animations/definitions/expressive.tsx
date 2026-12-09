import type { ReactNode } from 'react'
import type { Transition } from 'motion/react'
import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { cssEasing, toTransition } from '../runtime'
import type { AnimationParams } from '../../types'
import { lazySource } from './code-defaults'
import { FlipCard } from '../interactive/FlipCard'
import { flipCardPort } from '../vanilla/flip-card'
import { FlipWords } from '../interactive/FlipWords'
import { flipWordsPort } from '../vanilla/flip-words'
import { MorphMenu } from '../interactive/MorphMenu'
import { Spotlight } from '../interactive/Spotlight'
import { spotlightPort } from '../vanilla/spotlight'
import { TextScramble } from '../interactive/TextScramble'
import { textScramblePort } from '../vanilla/text-scramble'
import { TiltCard } from '../interactive/TiltCard'
import { tilt3dPort } from '../vanilla/tilt-3d'
import { morphMenuPort } from '../vanilla/morph-menu'

/*
 * Expressive motion — text effects, 3D cards, spotlight and morphing icons.
 * Each demo renders the component (or the HTML and CSS) the code panel shows.
 */

// Source text for the code panel, downloaded only when the effect's page opens.
const scrambleSource = lazySource(() => import('../interactive/TextScramble.tsx?raw'))
const flipWordsSource = lazySource(() => import('../interactive/FlipWords.tsx?raw'))
const tiltSource = lazySource(() => import('../interactive/TiltCard.tsx?raw'))
const flipCardSource = lazySource(() => import('../interactive/FlipCard.tsx?raw'))
const spotlightSource = lazySource(() => import('../interactive/Spotlight.tsx?raw'))
const morphSource = lazySource(() => import('../interactive/MorphMenu.tsx?raw'))

const ADDED = '2026-11-15T15:00:00Z'

/** The lab's transition as a component default: a zero delay is left out of the code. */
function transitionProp(p: AnimationParams): Transition {
  const { delay, ...rest } = toTransition(p) as Record<string, unknown>
  return (delay ? { ...rest, delay } : rest) as Transition
}

/* ----------------------------------------------------------- Text scramble */

const charsets: Record<string, string> = {
  glyphs: '!<>-_\\/[]{}=+*^?#ΘΔΣΩ',
  binary: '01',
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
}

const scrambleProps = (p: AnimationParams) => ({
  text: String(p.text),
  characters: charsets[String(p.charset)] ?? charsets.glyphs,
  duration: p.duration,
  revealFrom: (['start', 'end', 'center', 'random'].includes(String(p.revealFrom)) ? p.revealFrom : 'start') as 'start' | 'end' | 'center' | 'random',
})

export const textScramble = defineAnimation({
  id: 'text-scramble',
  name: 'Texto embaralhado',
  term: 'Text scramble',
  description: 'Os caracteres passam por símbolos aleatórios e se fixam da esquerda para a direita. Um efeito de decifrar para títulos e revelações.',
  category: 'text',
  tags: ['decifrar', 'glitch', 'título', 'revelar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 1100, delay: 0, easing: 'linear', text: 'Decifrando o THOTH', charset: 'glyphs', revealFrom: 'start' },
  settings: ['duration'],
  controls: {
    text: { type: 'text', label: 'Texto' },
    charset: {
      type: 'segmented',
      label: 'Caracteres',
      options: [
        { value: 'glyphs', label: 'Símbolos' },
        { value: 'binary', label: 'Binário' },
        { value: 'letters', label: 'Letras' },
      ],
    },
    revealFrom: {
      type: 'segmented',
      label: 'Revelar a partir',
      options: [
        { value: 'start', label: 'Do início' },
        { value: 'end', label: 'Do fim' },
        { value: 'center', label: 'Do centro' },
        { value: 'random', label: 'Fora de ordem' },
      ],
    },
  },
  // The lab's Repetir drives `loop`; the copied code keeps its default and plays once.
  ...fromFile({ source: scrambleSource, Component: TextScramble, props: scrambleProps, paused: 'paused', loop: 'loop', vanilla: textScramblePort }),
})

/* ----------------------------------------------------------- Text shimmer */

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

export const textShimmer = defineAnimation({
  id: 'text-shimmer',
  name: 'Texto com brilho',
  term: 'Text shimmer',
  description: 'Uma faixa de luz passa sobre um texto apagado. Um aviso discreto de “trabalhando nisso” para respostas de IA, sincronização e tarefas longas.',
  category: 'text-style',
  tags: ['carregamento', 'ia', 'degradê', 'background-clip'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 2000, delay: 0, easing: 'linear', text: 'Pensando no seu layout…', spread: 24, angle: 90, direction: 'left' },
  settings: ['duration', 'delay'],
  continuous: true,
  controls: {
    text: { type: 'text', label: 'Texto' },
    spread: { type: 'number', label: 'Largura do brilho', min: 6, max: 60, unit: '%' },
    angle: { type: 'number', label: 'Inclinação do brilho', min: 45, max: 135, step: 5, unit: '°' },
    direction: { type: 'segmented', label: 'Sentido', options: [{ value: 'left', label: 'Para a direita' }, { value: 'right', label: 'Para a esquerda' }] },
  },
  ...fromCss({
    html: (p) => `<p class="text-shimmer">${escapeHtml(String(p.text))}</p>`,
    css: (p) => {
      const half = Number(p.spread) / 2
      return `@keyframes shimmer-sweep {
  from { background-position: ${p.direction === 'right' ? '0%' : '100%'} 0; }
  to { background-position: ${p.direction === 'right' ? '100%' : '0%'} 0; }
}

.text-shimmer {
  margin: 0;
  font-size: 1.75rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.018em;
  background-image: linear-gradient(${p.angle}deg,
    var(--color-fg-subtle, #86847c) 0%,
    var(--color-fg-subtle, #86847c) ${50 - half}%,
    var(--color-fg, #f6f6f0) 50%,
    var(--color-fg-subtle, #86847c) ${50 + half}%,
    var(--color-fg-subtle, #86847c) 100%);
  background-size: 250% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shimmer-sweep ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms infinite both;
}

@media (prefers-reduced-motion: reduce) {
  .text-shimmer { animation: none; background: none; color: var(--color-fg-muted, #a19f97); }
}`
    },
  }),
})

/* ------------------------------------------------------------- Flip words */

export const flipWords = defineAnimation({
  id: 'flip-words',
  name: 'Palavras giratórias',
  term: 'Flip words',
  description: 'Uma palavra da frase gira em 3D e passa por uma lista. Títulos de destaque que dizem várias coisas sem precisar de carrossel.',
  category: 'text',
  tags: ['destaque', 'título', 'girar', '3d', 'perspectiva'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'emphasized', interval: 1800, words: 'mais rápidas, acessíveis, mais calmas, bonitas', bounce: 0.25, effect: 'flip' },
  settings: ['duration', 'easing'],
  continuous: true,
  controls: {
    words: { type: 'text', label: 'Palavras (separadas por vírgula)' },
    interval: { type: 'number', label: 'Tempo de cada palavra', min: 800, max: 4000, step: 100, unit: 'ms' },
    effect: {
      type: 'segmented',
      label: 'Troca',
      options: [
        { value: 'flip', label: 'Girar' },
        { value: 'slide', label: 'Deslizar' },
        { value: 'blur', label: 'Desfocar' },
      ],
    },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromFile({
    source: flipWordsSource,
    Component: FlipWords,
    props: (p) => ({
      words: String(p.words)
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean),
      interval: Number(p.interval),
      effect: (['flip', 'slide', 'blur'].includes(String(p.effect)) ? p.effect : 'flip') as 'flip' | 'slide' | 'blur',
      transition: transitionProp({ ...p, delay: 0 }),
    }),
    paused: 'paused',
    vanilla: flipWordsPort,
  }),
})

/* ---------------------------------------------------------------- Tilt 3D */

export const tilt = defineAnimation({
  id: 'tilt-3d',
  name: 'Inclinação 3D',
  term: 'Tilt card',
  description: 'O cartão se inclina na direção do cursor, com efeito de mola e um reflexo que acompanha o movimento; as camadas internas flutuam com translateZ. Só funciona com mouse: em telas de toque, o cartão fica reto.',
  category: 'depth',
  tags: ['3d', 'perspectiva', 'cartão', 'reflexo', 'paralaxe'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', max: 12, glare: 0.18 },
  controls: {
    max: { type: 'number', label: 'Inclinação máxima', min: 2, max: 25, unit: '°' },
    glare: { type: 'number', label: 'Reflexo', min: 0, max: 0.5, step: 0.02 },
  },
  ...fromFile({
    source: tiltSource,
    Component: TiltCard,
    props: (p) => ({ maxTilt: Number(p.max), glare: Number(p.glare) }),
    vanilla: tilt3dPort,
    stage: () => ({ className: 'p-8' }),
  }),
})

/* -------------------------------------------------------------- Flip card */

export const flipCard = defineAnimation({
  id: 'flip-card',
  name: 'Cartão giratório',
  term: 'Flip card',
  description: 'O cartão vira ao clicar e mostra o verso. As duas faces são conteúdo real, e o botão informa o estado com aria-pressed.',
  category: 'depth',
  tags: ['3d', 'girar', 'cartão', 'revelar', 'alternar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 700, delay: 0, easing: 'spring', bounce: 0.2 },
  controls: {
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromFile({
    source: flipCardSource,
    Component: FlipCard,
    props: (p) => ({ transition: transitionProp(p) }),
    vanilla: flipCardPort,
    stage: () => ({ className: 'p-6' }),
  }),
})

/* -------------------------------------------------------------- Spotlight */

export const spotlight = defineAnimation({
  id: 'spotlight',
  name: 'Holofote',
  term: 'Spotlight',
  description: 'Uma luz segue o cursor, suave, sobre a grade inteira: cada cartão brilha conforme a proximidade e a borda acende primeiro. Só variáveis CSS mudam no pointermove, sem renderizar o componente a cada quadro.',
  category: 'hover',
  tags: ['brilho', 'cursor', 'grade de cartões', 'variáveis css'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 300, delay: 0, easing: 'standard', size: 220, intensity: 28 },
  settings: ['duration'],
  controls: {
    size: { type: 'number', label: 'Tamanho do brilho', min: 80, max: 400, step: 10, unit: 'px' },
    intensity: { type: 'number', label: 'Intensidade', min: 5, max: 60, unit: '%' },
  },
  ...fromFile({
    source: spotlightSource,
    Component: Spotlight,
    props: (p) => ({ size: Number(p.size), intensity: Number(p.intensity), duration: p.duration }),
    vanilla: spotlightPort,
    stage: () => ({ className: 'p-4' }),
  }),
})

/* ------------------------------------------------------------- Morph icon */

/** The button with its state (open or closed) written under it (read from the button itself, with :has). */
function MenuState({ children }: { children: ReactNode }) {
  return (
    <div className="group/menu flex flex-col items-center gap-4 p-8">
      {children}
      <span aria-hidden className="font-mono text-xs text-fg-subtle">
        <span className="group-has-[[aria-expanded=true]]/menu:hidden">Menu fechado</span>
        <span className="hidden group-has-[[aria-expanded=true]]/menu:inline">Menu aberto</span>
      </span>
    </div>
  )
}

export const morphMenu = defineAnimation({
  id: 'morph-menu',
  name: 'Ícone de menu',
  term: 'Hamburger menu icon',
  description: 'As três linhas do menu se dobram e formam um X, em vez de trocar de ícone. A mudança de estado fica visível e o rótulo acompanha.',
  category: 'menus',
  tags: ['hambúrguer', 'ícone', 'transformação', 'alternar', 'aria-expanded'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 380, delay: 0, easing: 'spring', bounce: 0.3 },
  controls: {
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromFile({
    source: morphSource,
    Component: MorphMenu,
    vanilla: morphMenuPort,
    props: (p) => ({ transition: transitionProp(p) }),
    Frame: MenuState,
  }),
})
