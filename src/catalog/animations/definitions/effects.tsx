import type { Transition } from 'motion/react'
import { defineAnimation, toneOptions } from '../../define'
import { cssEasing, toTransition } from '../runtime'
import { fromCss, fromFile } from '../source'
import type { AnimationParams } from '../../types'
import { lazySource } from './code-defaults'
import { ClickSpark } from '../interactive/ClickSpark'
import { ConfettiButton } from '../interactive/ConfettiButton'
import { Dock } from '../interactive/Dock'
import { ProgressiveBlur } from '../interactive/ProgressiveBlur'
import { SparklesText } from '../interactive/SparklesText'
import { ThemeReveal } from '../interactive/ThemeReveal'
import { clickSparkPort } from '../vanilla/click-spark'
import { confettiBurstPort } from '../vanilla/confetti-burst'
import { dockMagnifyPort } from '../vanilla/dock-magnify'
import { progressiveBlurPort } from '../vanilla/progressive-blur'
import { sparklesTextPort } from '../vanilla/sparkles-text'
import { themeRevealPort } from '../vanilla/theme-reveal'

/*
 * Effects: border beam, dock, circular theme reveal, progressive blur,
 * sparkles, confetti and click sparks. The border beam is CSS (the demo
 * renders the HTML and CSS it exports); the rest are real components from
 * ../interactive, shown with the lab's settings written in as their defaults.
 * The click bursts animate throwaway DOM nodes with the browser's Web
 * Animations API, so React never re-renders per frame.
 */

const ADDED = '2026-11-15T20:30:00Z'

// Source text for the code panel, downloaded only when the effect's page opens.
const dockSource = lazySource(() => import('../interactive/Dock.tsx?raw'))
const themeRevealSource = lazySource(() => import('../interactive/ThemeReveal.tsx?raw'))
const progressiveBlurSource = lazySource(() => import('../interactive/ProgressiveBlur.tsx?raw'))
const sparklesSource = lazySource(() => import('../interactive/SparklesText.tsx?raw'))
const confettiSource = lazySource(() => import('../interactive/ConfettiButton.tsx?raw'))
const clickSparkSource = lazySource(() => import('../interactive/ClickSpark.tsx?raw'))

/** Colour swatches shared by the effects (lab tokens). */
export const effectTones = toneOptions('primary', 'accent', 'info', 'success', 'error')

/** Dark-theme values of the effect tones: the fallback when the page has no THOTH tokens. */
const toneFallback: Record<string, string> = {
  primary: '#FFF21A',
  accent: '#A668FF',
  info: '#6FB3E0',
  success: '#45B97C',
  error: '#FF5C7C',
}

/** The transition of one twinkle, without the delay (the component waits on its own). */
function twinkle(p: AnimationParams): Transition {
  const { delay: _delay, ...t } = toTransition(p)
  return t
}

/* ------------------------------------------------------------ Border beam */

export const borderBeam = defineAnimation({
  id: 'border-beam',
  name: 'Feixe na borda',
  term: 'Border beam',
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
  ...fromCss({
    html: () => `<div class="beam-card">
  <span class="beam-card__eyebrow">Plano recomendado</span>
  <p class="beam-card__price">R$ 89,90 <small>por mês</small></p>
  <p class="beam-card__text">Projetos ilimitados e suporte prioritário.</p>
  <span class="beam-card__cta">Assinar o Studio</span>
  <span class="beam" aria-hidden="true"></span>
</div>`,
    css: (p) => `/* Luz que corre pela borda do cartão, só com CSS. */
.beam-card {
  --beam-color: var(--color-${p.color}, ${toneFallback[String(p.color)] ?? toneFallback.primary});
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(320px, 100%);
  margin-inline: auto;
  padding: 20px;
  border: 1px solid var(--color-border-strong, #363531);
  border-radius: 20px;
  background: var(--color-surface-elevated, #2a2a2a);
  box-shadow: var(--shadow-lg, 0 16px 40px -8px rgb(0 0 0 / 0.65));
}
.beam-card__eyebrow {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.6875rem;
  line-height: 1rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-fg-subtle, #86847C);
}
.beam-card__price {
  margin: 8px 0 0;
  font-size: 1.75rem;
  line-height: 2.125rem;
  font-weight: 600;
  letter-spacing: -0.022em;
  color: var(--color-fg, #F6F6F0);
}
.beam-card__price small {
  font-size: 0.8125rem;
  line-height: 1.25rem;
  font-weight: 400;
  letter-spacing: normal;
  color: var(--color-fg-muted, #A19F97);
}
.beam-card__text {
  margin: 4px 0 0;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: var(--color-fg-muted, #A19F97);
}
.beam-card__cta {
  margin-top: 16px;
  padding-block: 8px;
  border-radius: 10px;
  text-align: center;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  font-weight: 500;
  background: var(--color-primary, #FFF21A);
  color: var(--color-primary-fg, #FFFFFF);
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
  animation: border-beam-lap ${p.lap}s ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''} infinite;
}

@keyframes border-beam-lap {
  to { offset-distance: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .beam::after { animation: none; }
}`,
  }),
  reference: { label: 'MDN: offset-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/offset-path' },
})

/* ------------------------------------------------------------------- Dock */

export const dockMagnify = defineAnimation({
  id: 'dock-magnify',
  name: 'Dock',
  term: 'Dock',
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
  ...fromFile({
    source: dockSource,
    Component: Dock,
    vanilla: dockMagnifyPort,
    props: (p) => ({ base: Number(p.base), max: Number(p.max), range: Number(p.range) }),
  }),
  reference: { label: 'Motion: useTransform', url: 'https://motion.dev/docs/react-use-transform' },
})

/* ---------------------------------------------------- Circular theme reveal */

export const themeReveal = defineAnimation({
  id: 'theme-reveal',
  name: 'Revelação de tema',
  term: 'Theme reveal',
  description: 'O novo tema se espalha em círculo a partir do ponto clicado, com a View Transitions API do navegador. Sem suporte a ela, ou com movimento reduzido, o tema troca na hora.',
  category: 'click',
  tags: ['tema escuro', 'tema claro', 'círculo', 'clip-path', 'view transitions', 'dark mode'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 600, delay: 0, easing: 'in-out' },
  ...fromFile({
    source: themeRevealSource,
    Component: ThemeReveal,
    vanilla: themeRevealPort,
    props: (p) => ({ duration: p.duration, delay: p.delay, easing: cssEasing(p.easing) }),
  }),
  reference: { label: 'MDN: View Transitions API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API' },
})

/* ------------------------------------------------------- Progressive blur */

export const progressiveBlur = defineAnimation({
  id: 'progressive-blur',
  name: 'Desfoque progressivo',
  term: 'Progressive blur',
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
  ...fromFile({
    source: progressiveBlurSource,
    Component: ProgressiveBlur,
    vanilla: progressiveBlurPort,
    props: (p) => ({
      strength: Number(p.strength),
      height: Number(p.height),
      edges: p.edges === 'bottom' ? ('bottom' as const) : ('both' as const),
      duration: p.duration,
      delay: p.delay,
      easing: cssEasing(p.easing),
    }),
  }),
  reference: { label: 'MDN: backdrop-filter', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter' },
})

/* --------------------------------------------------------------- Sparkles */

export const sparklesText = defineAnimation({
  id: 'sparkles-text',
  name: 'Brilhos',
  term: 'Sparkles',
  description: 'Pequenas estrelas surgem e somem em volta de um título, cada vez num lugar diferente. Reserve para comemorações e lançamentos; com movimento reduzido, elas ficam paradas.',
  category: 'text-style',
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
  ...fromFile({
    source: sparklesSource,
    Component: SparklesText,
    vanilla: sparklesTextPort,
    props: (p) => ({ count: Number(p.count), size: Number(p.size), color: String(p.color), transition: twinkle(p), delay: p.delay }),
    paused: 'paused',
    Frame: ({ children }) => <div className="grid place-items-center px-6 py-10">{children}</div>,
  }),
  reference: { label: 'Motion: animações e keyframes', url: 'https://motion.dev/docs/react-animation' },
})

/* --------------------------------------------------------------- Confetti */

export const confettiBurst = defineAnimation({
  id: 'confetti-burst',
  name: 'Confete',
  term: 'Confetti',
  description: 'Uma chuva de confete sai do botão, sobe e cai com gravidade. É feita só com elementos da página e a animação nativa do navegador, sem bibliotecas.',
  category: 'click',
  tags: ['confete', 'comemoração', 'sucesso', 'partículas', 'confetti', 'web animations'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 1600, delay: 0, easing: 'linear', count: 56, spread: 90, height: 110 },
  // In the card, the button at its real size: the demo keeps 224 px of room for the flight, which shrank it to half.
  cardFit: { focus: 'button', maxScale: 1 },
  controls: {
    count: { type: 'number', label: 'Quantidade de peças', min: 10, max: 150, step: 2 },
    spread: { type: 'number', label: 'Abertura do leque', min: 10, max: 180, step: 5, unit: '°' },
    height: { type: 'number', label: 'Altura do salto', min: 40, max: 200, step: 5, unit: 'px' },
  },
  ...fromFile({
    source: confettiSource,
    Component: ConfettiButton,
    vanilla: confettiBurstPort,
    props: (p) => ({
      count: Number(p.count),
      spread: Number(p.spread),
      height: Number(p.height),
      duration: p.duration,
      delay: p.delay,
      easing: cssEasing(p.easing),
    }),
  }),
  reference: { label: 'MDN: Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate' },
})

/* ------------------------------------------------------------- Click spark */

export const clickSpark = defineAnimation({
  id: 'click-spark',
  name: 'Faísca',
  term: 'Click spark',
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
  ...fromFile({
    source: clickSparkSource,
    Component: ClickSpark,
    vanilla: clickSparkPort,
    props: (p) => ({
      count: Number(p.count),
      radius: Number(p.radius),
      size: Number(p.size),
      color: String(p.color),
      duration: p.duration,
      delay: p.delay,
      easing: cssEasing(p.easing),
    }),
  }),
  reference: { label: 'MDN: Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate' },
})
