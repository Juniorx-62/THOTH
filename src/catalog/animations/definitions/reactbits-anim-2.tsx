import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { FILL_SCENE, HeroScene, heroScene } from './scenes'
import { lazySource } from './code-defaults'
import { FILL, FILL_BARE, ProductInfo, proofScene, shopScene } from './pages'
import { MagnetLines } from '../interactive/MagnetLines'
import { TargetCursor } from '../interactive/TargetCursor'
import { Antigravity } from '../interactive/Antigravity'
import { LogoLoop } from '../interactive/LogoLoop'

/*
 * Second batch of effects inspired by the free React Bits catalogue
 * (see docs/referencias-reactbits.md). As before, none of its code was read
 * or used: each effect was rebuilt from what its demo does.
 */

const ADDED = '2026-11-22T14:00:00Z'

/* -------------------------------------------------------------- Star border */

export const starBorder = defineAnimation({
  id: 'star-border',
  name: 'Borda estrelada',
  description:
    'Dois pontos de luz correm pela borda de cima e de baixo de um botão ou cartão, como estrelas cadentes. Chama a atenção para a ação principal sem mexer no conteúdo.',
  category: 'ambient',
  tags: ['borda', 'brilho', 'estrela', 'botão', 'css', 'star border'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 6000, delay: 0, easing: 'linear', size: 12 },
  settings: ['duration'],
  durationRange: { min: 2000, max: 14000, step: 500 },
  controls: {
    size: { type: 'number', label: 'Tamanho da estrela', min: 6, max: 24, step: 1, unit: '%' },
  },
  ...fromCss({
    html: () => `<a class="star-border" href="#">
  <span class="star-border__glow star-border__glow--bottom" aria-hidden="true"></span>
  <span class="star-border__glow star-border__glow--top" aria-hidden="true"></span>
  <span class="star-border__body">Começar de graça</span>
</a>`,
    css: (p) => `/* Borda estrelada: duas luzes correm pelas bordas de cima e de baixo. */
.star-border {
  position: relative;
  display: block;
  width: fit-content;
  margin-inline: auto;
  overflow: hidden;
  padding: 2px 0;
  border-radius: 20px;
  color: var(--color-fg, #EDEBE5);
  text-decoration: none;
  isolation: isolate;
}
.star-border__glow {
  position: absolute;
  z-index: 0;
  width: 300%;
  height: 50%;
  border-radius: 50%;
  opacity: 1;
  background: radial-gradient(circle, var(--color-primary, #6D8CFF), transparent ${p.size}%);
}
.star-border__glow--bottom {
  bottom: -11px;
  left: -250%;
  animation: star-border-bottom ${p.duration}ms linear infinite alternate;
}
.star-border__glow--top {
  top: -11px;
  right: -250%;
  animation: star-border-top ${p.duration}ms linear infinite alternate;
}
.star-border__body {
  position: relative;
  z-index: 1;
  display: block;
  padding: 14px 28px;
  border: 1px solid var(--color-border-strong, #363531);
  border-radius: 20px;
  background: var(--color-surface-elevated, #191917);
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
}
@keyframes star-border-bottom { from { transform: translateX(0); } to { transform: translateX(100%); } }
@keyframes star-border-top { from { transform: translateX(0); } to { transform: translateX(-100%); } }
@media (prefers-reduced-motion: reduce) {
  .star-border__glow { animation: none; }
}`,
  }),
  reference: { label: 'React Bits: Star Border', url: 'https://reactbits.dev/animations/star-border' },
})

/* ------------------------------------------------------------ Magnet lines */

const magnetLinesSource = lazySource(() => import('../interactive/MagnetLines.tsx?raw'))

export const magnetLines = defineAnimation({
  id: 'magnet-lines',
  name: 'Linhas magnéticas',
  description:
    'Uma grade de traços que giram na direção do mouse, como limalha perto de um ímã, e voltam ao ângulo de repouso quando ele sai. Decoração para fundos e páginas de apresentação.',
  category: 'hover',
  tags: ['ímã', 'linhas', 'grade', 'ângulo', 'mouse', 'magnet lines'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', columns: 9, rows: 7, lineLength: 28, baseAngle: -10 },
  settings: [],
  controls: {
    columns: { type: 'number', label: 'Colunas', min: 4, max: 14, step: 1 },
    rows: { type: 'number', label: 'Linhas', min: 3, max: 10, step: 1 },
    lineLength: { type: 'number', label: 'Comprimento do traço', min: 12, max: 40, step: 2, unit: 'px' },
    baseAngle: { type: 'number', label: 'Ângulo de repouso', min: -90, max: 90, step: 5, unit: '°' },
  },
  ...fromFile({
    source: magnetLinesSource,
    Component: MagnetLines,
    Frame: heroScene({ eyebrow: 'Atração', title: 'Tudo gira em torno do que importa', text: 'Cada linha aponta para o seu cursor.', primary: 'Começar agora', secondary: 'Ver exemplos' }),
    stage: () => ({ className: FILL_SCENE }),
    props: (p) => ({ columns: Number(p.columns), rows: Number(p.rows), lineLength: Number(p.lineLength), baseAngle: Number(p.baseAngle) }),
  }),
  reference: { label: 'React Bits: Magnet Lines', url: 'https://reactbits.dev/animations/magnet-lines' },
})

/* ------------------------------------------------------------ Target cursor */

const targetCursorSource = lazySource(() => import('../interactive/TargetCursor.tsx?raw'))

export const targetCursor = defineAnimation({
  id: 'target-cursor',
  name: 'Cursor-alvo',
  description:
    'Uma mira de quatro cantos segue o mouse e, sobre um botão, se encaixa em volta dele como uma trava de alvo. O cursor de verdade continua visível e os botões seguem acessíveis. Some no toque.',
  category: 'hover',
  tags: ['cursor', 'mira', 'alvo', 'botão', 'trava', 'target cursor'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', size: 36 },
  settings: [],
  controls: {
    size: { type: 'number', label: 'Tamanho da mira livre', min: 20, max: 64, step: 2, unit: 'px' },
  },
  ...fromFile({ source: targetCursorSource, Component: TargetCursor,
    Frame: shopScene,
    stage: () => ({ className: `${FILL_BARE} items-start! justify-start! min-h-0! [&>div:last-child]:justify-start!`, children: <ProductInfo /> }),
    props: (p) => ({ size: Number(p.size) }) }),
  reference: { label: 'React Bits: Target Cursor', url: 'https://reactbits.dev/animations/target-cursor' },
})

/* -------------------------------------------------------------- Antigravity */

const antigravitySource = lazySource(() => import('../interactive/Antigravity.tsx?raw'))

export const antigravity = defineAnimation({
  id: 'antigravity',
  name: 'Antigravidade',
  description:
    'Partículas flutuam sem peso e, quando o mouse chega perto, se juntam num anel em volta dele e depois se soltam. Desenhado num canvas com a cor de destaque. Decoração: parado com movimento reduzido.',
  category: 'ambient',
  tags: ['partículas', 'anel', 'flutuar', 'canvas', 'antigravity', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 140, ring: 70 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Partículas', min: 30, max: 300, step: 10 },
    ring: { type: 'number', label: 'Raio do anel', min: 30, max: 140, step: 5, unit: 'px' },
  },
  ...fromFile({
    source: antigravitySource,
    Component: Antigravity,
    props: (p) => ({ count: Number(p.count), ring: Number(p.ring) }),
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Antigravity', url: 'https://reactbits.dev/animations/antigravity' },
})

/* ---------------------------------------------------------------- Logo loop */

const logoLoopSource = lazySource(() => import('../interactive/LogoLoop.tsx?raw'))

export const logoLoop = defineAnimation({
  id: 'logo-loop',
  name: 'Carrossel de logos',
  description:
    'Uma faixa de logos que desliza sem parar, com as pontas esmaecidas, e desacelera quando o mouse passa por cima. É a prova social clássica de páginas de apresentação.',
  category: 'ambient',
  tags: ['logos', 'marcas', 'faixa', 'loop', 'prova social', 'logo loop'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 24000, delay: 0, easing: 'linear', direction: 'left', slowOnHover: true },
  settings: ['duration'],
  durationRange: { min: 6000, max: 60000, step: 1000 },
  controls: {
    direction: {
      type: 'segmented',
      label: 'Sentido',
      options: [
        { value: 'left', label: 'Para a esquerda' },
        { value: 'right', label: 'Para a direita' },
      ],
    },
    slowOnHover: { type: 'boolean', label: 'Desacelerar com o mouse' },
  },
  ...fromFile({
    source: logoLoopSource,
    Component: LogoLoop,
    Frame: proofScene,
    stage: () => ({ className: FILL }),
    props: (p) => ({ duration: Number(p.duration) / 1000, direction: p.direction === 'right' ? ('right' as const) : ('left' as const), slowOnHover: Boolean(p.slowOnHover) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Logo Loop', url: 'https://reactbits.dev/animations/logo-loop' },
})
