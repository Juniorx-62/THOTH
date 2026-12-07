import type { ReactNode } from 'react'
import type { Transition } from 'motion/react'
import { defineAnimation } from '../../define'
import { fromCss, fromFile, fromSpec } from '../source'
import { cssEasing, toTransition } from '../runtime'
import type { AnimationParams } from '../../types'
import { lazySource } from './code-defaults'
import { BadgeBump } from '../interactive/BadgeBump'
import { badgeBumpPort } from '../vanilla/badge-bump'
import { CheckDraw } from '../interactive/CheckDraw'
import { checkDrawPort } from '../vanilla/check-draw'
import { IconSwap } from '../interactive/IconSwap'
import { iconSwapPort } from '../vanilla/icon-swap'
import { LikeBurst } from '../interactive/LikeBurst'
import { likeBurstPort } from '../vanilla/like-burst'
import { MagneticButton } from '../interactive/MagneticButton'
import { magneticButtonPort } from '../vanilla/magnetic-button'
import { Ripple } from '../interactive/Ripple'
import { ripplePort } from '../vanilla/ripple'

// Source text for the code panel, downloaded only when the effect's page opens.
const magneticSource = lazySource(() => import('../interactive/MagneticButton.tsx?raw'))
const rippleSource = lazySource(() => import('../interactive/Ripple.tsx?raw'))
const likeSource = lazySource(() => import('../interactive/LikeBurst.tsx?raw'))
const checkSource = lazySource(() => import('../interactive/CheckDraw.tsx?raw'))
const iconSwapSource = lazySource(() => import('../interactive/IconSwap.tsx?raw'))
const badgeSource = lazySource(() => import('../interactive/BadgeBump.tsx?raw'))

const ADDED = '2026-11-14T12:30:00Z'

/** The lab's transition as a component default: a zero delay is left out of the code. */
function transitionProp(p: AnimationParams): Transition {
  const { delay, ...rest } = toTransition(p) as Record<string, unknown>
  return (delay ? { ...rest, delay } : rest) as Transition
}

/** Room around a demo whose subject moves (the pointer can reach it from every side). */
function Padded({ children }: { children: ReactNode }) {
  return <div className="grid place-items-center p-10">{children}</div>
}

/* ------------------------------------------------------------------- Hover */

export const hoverLift = defineAnimation({
  id: 'hover-lift',
  name: 'Elevação',
  term: 'Hover lift',
  description: 'Levanta o cartão alguns pixels e aprofunda a sombra. Mostra que a superfície inteira é clicável.',
  category: 'hover',
  tags: ['cartão', 'elevação', 'whileHover'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  supportsSpring: true,
  defaults: { duration: 300, delay: 0, easing: 'spring', lift: 4, scale: 1.01, bounce: 0.3 },
  controls: {
    lift: { type: 'number', label: 'Elevação', min: 0, max: 16, unit: 'px' },
    scale: { type: 'number', label: 'Escala', min: 1, max: 1.1, step: 0.005 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromSpec((p) => ({
    whileHover: { y: -Number(p.lift), scale: Number(p.scale) },
    transition: toTransition({ ...p, delay: 0 }),
    className: 'rounded-xl transition-shadow duration-300 hover:shadow-xl',
  })),
})

export const magnetic = defineAnimation({
  id: 'magnetic-button',
  name: 'Botão magnético',
  term: 'Magnetic button',
  description: 'O botão se inclina na direção do cursor, como se fosse puxado por uma mola. Use com moderação: em uma ação de destaque, não em todos os controles.',
  category: 'hover',
  tags: ['ponteiro', 'mola', 'cursor', 'useSpring'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', strength: 0.3 },
  controls: { strength: { type: 'number', label: 'Força de atração', min: 0, max: 0.8, step: 0.05 } },
  ...fromFile({
    source: magneticSource,
    Component: MagneticButton,
    props: (p) => ({ strength: Number(p.strength) }),
    Frame: Padded,
    vanilla: magneticButtonPort,
  }),
})

export const underline = defineAnimation({
  id: 'underline-grow',
  name: 'Sublinhado animado',
  term: 'Underline grow',
  description: 'Sublinhado de link feito só com CSS, desenhado com scaleX a partir do ponto escolhido. Também aparece com o foco do teclado.',
  category: 'hover',
  tags: ['link', 'css', 'navegação', 'foco'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 280, delay: 0, easing: 'emphasized', origin: 'left' },
  controls: { origin: { type: 'segmented', label: 'Ponto de partida', options: [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }] } },
  ...fromCss({
    // A centred row of links that wraps evenly on a phone (it used to sit at the left of the stage).
    html: () =>
      `<nav class="links" aria-label="Seções">\n${['Componentes', 'Animações', 'Tokens'].map((l) => `  <a class="link" href="#">${l}</a>`).join('\n')}\n</nav>`,
    css: (p) => `.links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px 32px;
}
.link {
  position: relative;
  display: inline-block;
  padding-bottom: 4px;
  color: inherit;
  font-weight: 500;
  text-decoration: none;
}
.link::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 2px;
  border-radius: 999px;
  background: var(--color-primary-emphasis, #fff21a);
  transform: scaleX(0);
  transform-origin: ${p.origin};
  transition: transform ${p.duration}ms ${cssEasing(p.easing)}${p.delay ? ` ${p.delay}ms` : ''};
}
.link:hover::after,
.link:focus-visible::after,
.link:active::after { transform: scaleX(1); }
/* On a touch screen there is no hover: a tap focuses the link, and the line stays drawn. */
@media (hover: none) {
  .link:focus::after { transform: scaleX(1); }
}
@media (prefers-reduced-motion: reduce) { .link::after { transition: none; } }`,
  }),
})

/* ------------------------------------------------------------------- Click */

export const pressScale = defineAnimation({
  id: 'press-scale',
  name: 'Pressionar',
  term: 'Press scale',
  description: 'Resposta tátil imediata ao pressionar. Entre 0,96 e 0,98 parece um botão físico; abaixo disso, parece de brinquedo.',
  category: 'click',
  tags: ['toque', 'botão', 'whileTap', 'resposta'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 150, delay: 0, easing: 'spring', scale: 0.96, bounce: 0.4 },
  settings: ['duration', 'easing'],
  controls: {
    scale: { type: 'number', label: 'Escala ao pressionar', min: 0.8, max: 1, step: 0.01 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromSpec(
    (p) => ({ tag: 'button', whileTap: { scale: Number(p.scale) }, transition: toTransition({ ...p, delay: 0 }) }),
    () => ({ className: 'rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg shadow-md', children: 'Pressione e segure' }),
  ),
})

export const ripple = defineAnimation({
  id: 'ripple',
  name: 'Ondulação',
  term: 'Ripple',
  description: 'Um anel se expande a partir do ponto exato do clique e mostra à pessoa onde ela tocou.',
  category: 'click',
  tags: ['onda', 'material', 'ponteiro', 'resposta'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 600, delay: 0, easing: 'standard', size: 24 },
  controls: { size: { type: 'number', label: 'Alcance', min: 4, max: 40, unit: '×' } },
  ...fromFile({
    source: rippleSource,
    Component: Ripple,
    props: (p) => ({ size: Number(p.size), transition: transitionProp(p) }),
    vanilla: ripplePort,
  }),
})

export const likeBurst = defineAnimation({
  id: 'like-burst',
  name: 'Explosão de curtida',
  term: 'Like burst',
  description: 'O ícone salta, passa um pouco do tamanho final e solta partículas ao redor. Uma confirmação festiva para ações simples.',
  category: 'click',
  tags: ['favorito', 'partículas', 'comemoração', 'alternar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 520, delay: 0, easing: 'spring', particles: 8, bounce: 0.55 },
  settings: ['duration', 'easing'],
  controls: {
    particles: { type: 'number', label: 'Partículas', min: 0, max: 16 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromFile({
    source: likeSource,
    Component: LikeBurst,
    props: (p) => ({
      particles: Number(p.particles),
      transition: transitionProp({ ...p, delay: 0 }),
      // The particles always brake at the end (emphasized curve), whatever curve the heart uses.
      particleTransition: transitionProp({ ...p, easing: 'emphasized', delay: 0 }),
    }),
    vanilla: likeBurstPort,
  }),
})

/* -------------------------------------------------------- Microinteractions */

export const checkDraw = defineAnimation({
  id: 'check-draw',
  name: 'Check animado',
  term: 'Animated checkmark',
  description: 'A marca é desenhada com pathLength em vez de simplesmente aparecer: dá para ver a tarefa sendo concluída.',
  category: 'micro',
  tags: ['caixa de seleção', 'svg', 'pathLength', 'tarefa'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 260, delay: 60, easing: 'emphasized' },
  ...fromFile({
    source: checkSource,
    Component: CheckDraw,
    props: (p) => ({ transition: transitionProp(p) }),
    vanilla: checkDrawPort,
  }),
})

export const iconSwap = defineAnimation({
  id: 'icon-swap',
  name: 'Troca de ícone',
  term: 'Icon swap',
  description: 'Troca um ícone pelo outro com desfoque e mudança de escala. É a confirmação que o THOTH usa em todo botão de copiar.',
  category: 'micro',
  tags: ['copiar', 'AnimatePresence', 'mudança de estado', 'ícone'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 180, delay: 0, easing: 'standard' },
  ...fromFile({
    source: iconSwapSource,
    Component: IconSwap,
    props: (p) => ({ transition: transitionProp(p) }),
    vanilla: iconSwapPort,
  }),
})

export const badgeBump = defineAnimation({
  id: 'badge-bump',
  name: 'Salto do selo',
  term: 'Badge bump',
  description: 'A cada mudança, o número ganha uma nova key e volta ao tamanho normal com efeito de mola. Chama a atenção sem empurrar o resto da tela.',
  category: 'micro',
  tags: ['notificação', 'contador', 'selo', 'key'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 400, delay: 0, easing: 'spring', scale: 1.5, bounce: 0.5 },
  settings: ['duration', 'easing'],
  controls: {
    scale: { type: 'number', label: 'Escala inicial', min: 1, max: 2.5, step: 0.05 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromFile({
    source: badgeSource,
    Component: BadgeBump,
    props: (p) => ({ scale: Number(p.scale), transition: transitionProp({ ...p, delay: 0 }) }),
    vanilla: badgeBumpPort,
  }),
})
