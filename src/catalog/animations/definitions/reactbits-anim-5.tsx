import type { ReactNode } from 'react'
import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { GlassSurface } from '../interactive/GlassSurface'
import { PixelCard } from '../interactive/PixelCard'
import { AnimatedList } from '../interactive/AnimatedList'
import { Masonry } from '../interactive/Masonry'
import { ScrollStack } from '../interactive/ScrollStack'
import { GlassIcons } from '../interactive/GlassIcons'
import { ElasticSlider } from '../interactive/ElasticSlider'
import { PillNav } from '../interactive/PillNav'

/*
 * Second batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/referencias-reactbits.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-22T22:00:00Z'

/** Colourful shapes behind the glass, so the blur has something to blur. */
function GlassBackdrop({ children }: { params: unknown; children: ReactNode }) {
  return (
    <div className="relative grid min-h-60 w-[min(480px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl bg-surface p-6">
      <span aria-hidden className="absolute -top-8 -left-6 size-40 rounded-full bg-chart-1" />
      <span aria-hidden className="absolute -right-4 bottom-0 size-44 rounded-full bg-chart-3" />
      <span aria-hidden className="absolute top-1/2 left-1/3 size-24 rounded-full bg-chart-4" />
      {children}
    </div>
  )
}

const glassSurfaceSource = lazySource(() => import('../interactive/GlassSurface.tsx?raw'))

export const glassSurface = defineAnimation({
  id: 'glass-surface',
  name: 'Superfície de vidro',
  description:
    'Um painel de vidro fosco: o fundo atrás fica desfocado e mais vivo, a borda pega luz em cima e à esquerda e um brilho segue o mouse. Texto continua texto comum; dê um fundo sólido ao que precisa ser lido com certeza.',
  category: 'hover',
  tags: ['vidro', 'fosco', 'blur', 'glass', 'painel', 'brilho'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', blur: 14, shine: 0.5 },
  settings: [],
  controls: {
    blur: { type: 'number', label: 'Desfoque', min: 0, max: 32, step: 1, unit: 'px' },
    shine: { type: 'number', label: 'Brilho do mouse', min: 0, max: 1, step: 0.05 },
  },
  ...fromFile({
    source: glassSurfaceSource,
    Component: GlassSurface,
    props: (p) => ({ blur: Number(p.blur), shine: Number(p.shine) }),
    Frame: GlassBackdrop,
    example: () => `<div className="relative grid min-h-60 w-full max-w-md place-items-center overflow-hidden rounded-2xl bg-surface p-6">
  <span aria-hidden className="absolute -top-8 -left-6 size-40 rounded-full bg-chart-1" />
  <span aria-hidden className="absolute -right-4 bottom-0 size-44 rounded-full bg-chart-3" />
  <GlassSurface />
</div>`,
  }),
  reference: { label: 'React Bits: Glass Surface', url: 'https://reactbits.dev/components/glass-surface' },
})

const pixelCardSource = lazySource(() => import('../interactive/PixelCard.tsx?raw'))

export const pixelCard = defineAnimation({
  id: 'pixel-card',
  name: 'Cartão de pixels',
  description:
    'Um cartão que se enche de pixels cintilantes, a partir do centro, quando o mouse ou o foco do teclado chega, e se esvazia ao sair. O cartão continua um bloco de conteúdo comum, focável.',
  category: 'hover',
  tags: ['pixels', 'cartão', 'cintilar', 'canvas', 'pixel card', 'foco'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', gap: 8, speed: 1 },
  settings: [],
  controls: {
    gap: { type: 'number', label: 'Tamanho do pixel', min: 4, max: 16, step: 1, unit: 'px' },
    speed: { type: 'number', label: 'Velocidade', min: 0.3, max: 3, step: 0.1 },
  },
  ...fromFile({ source: pixelCardSource, Component: PixelCard, props: (p) => ({ gap: Number(p.gap), speed: Number(p.speed) }) }),
  reference: { label: 'React Bits: Pixel Card', url: 'https://reactbits.dev/components/pixel-card' },
})

const animatedListSource = lazySource(() => import('../interactive/AnimatedList.tsx?raw'))

export const animatedList = defineAnimation({
  id: 'animated-list',
  name: 'Lista animada',
  description:
    'Uma lista com rolagem cujas linhas deslizam para dentro ao chegar na tela, uma logo depois da outra, com as pontas esmaecidas. É uma lista de seleção de verdade: setas, Home e End movem a escolha.',
  category: 'scroll',
  tags: ['lista', 'rolagem', 'entrada', 'seleção', 'teclado', 'animated list'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'standard', count: 12, stagger: 0.05, height: 280 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Itens', min: 3, max: 12, step: 1 },
    stagger: { type: 'number', label: 'Intervalo entre itens', min: 0, max: 0.3, step: 0.01, unit: 's' },
    height: { type: 'number', label: 'Altura da área', min: 160, max: 400, step: 10, unit: 'px' },
  },
  ...fromFile({ source: animatedListSource, Component: AnimatedList, props: (p) => ({ count: Number(p.count), stagger: Number(p.stagger), height: Number(p.height) }) }),
  reference: { label: 'React Bits: Animated List', url: 'https://reactbits.dev/components/animated-list' },
})

const masonrySource = lazySource(() => import('../interactive/Masonry.tsx?raw'))

export const masonry = defineAnimation({
  id: 'masonry',
  name: 'Mosaico em colunas',
  description:
    'Blocos de alturas diferentes encaixados em colunas, sem buracos, entrando um depois do outro e subindo ao passar o mouse. A divisão em colunas é CSS puro, sem medir nada.',
  category: 'entrance',
  tags: ['mosaico', 'masonry', 'colunas', 'galeria', 'grade', 'entrada'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  defaults: { duration: 400, delay: 0, easing: 'standard', columns: 3, gap: 12, stagger: 0.06 },
  settings: ['duration'],
  controls: {
    columns: { type: 'number', label: 'Colunas', min: 2, max: 4, step: 1 },
    gap: { type: 'number', label: 'Espaço entre blocos', min: 4, max: 24, step: 2, unit: 'px' },
    stagger: { type: 'number', label: 'Intervalo entre blocos', min: 0, max: 0.3, step: 0.01, unit: 's' },
  },
  ...fromFile({ source: masonrySource, Component: Masonry, props: (p) => ({ columns: Number(p.columns), gap: Number(p.gap), stagger: Number(p.stagger) }) }),
  reference: { label: 'React Bits: Masonry', url: 'https://reactbits.dev/components/masonry' },
})

const scrollStackSource = lazySource(() => import('../interactive/ScrollStack.tsx?raw'))

export const scrollStack = defineAnimation({
  id: 'scroll-stack',
  name: 'Pilha na rolagem',
  description:
    'Cartões que se empilham conforme você rola: cada um gruda perto do topo e os que ficam por baixo encolhem um pouco, como um baralho. O grude é CSS puro; só o encolher é escrito a cada quadro.',
  category: 'scroll',
  tags: ['pilha', 'sticky', 'rolagem', 'cartões', 'baralho', 'scroll stack'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'standard', count: 5, shrink: 0.04, height: 320 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Cartões', min: 2, max: 5, step: 1 },
    shrink: { type: 'number', label: 'Quanto encolhe', min: 0, max: 0.1, step: 0.005 },
    height: { type: 'number', label: 'Altura da área', min: 220, max: 440, step: 10, unit: 'px' },
  },
  ...fromFile({ source: scrollStackSource, Component: ScrollStack, props: (p) => ({ count: Number(p.count), shrink: Number(p.shrink), height: Number(p.height) }) }),
  reference: { label: 'React Bits: Scroll Stack', url: 'https://reactbits.dev/components/scroll-stack' },
})

const glassIconsSource = lazySource(() => import('../interactive/GlassIcons.tsx?raw'))

export const glassIcons = defineAnimation({
  id: 'glass-icons',
  name: 'Ícones de vidro',
  description:
    'Botões de ícone feitos de duas camadas: um bloco colorido inclinado atrás e um vidro fosco na frente. Ao passar o mouse ou focar, o bloco endireita e o nome sobe de baixo. Cada um é um botão com nome.',
  category: 'hover',
  tags: ['ícones', 'vidro', 'botões', 'inclinar', 'glass icons', 'rótulo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', tilt: 15 },
  settings: [],
  controls: {
    tilt: { type: 'number', label: 'Inclinação do bloco', min: 0, max: 40, step: 1, unit: '°' },
  },
  ...fromFile({ source: glassIconsSource, Component: GlassIcons, props: (p) => ({ tilt: Number(p.tilt) }) }),
  reference: { label: 'React Bits: Glass Icons', url: 'https://reactbits.dev/components/glass-icons' },
})

const elasticSliderSource = lazySource(() => import('../interactive/ElasticSlider.tsx?raw'))

export const elasticSlider = defineAnimation({
  id: 'elastic-slider',
  name: 'Controle elástico',
  description:
    'Um controle deslizante cuja trilha estica como borracha quando você arrasta além das pontas e volta ao soltar. Para leitores de tela é um controle de verdade, com valor e teclado (setas, Home e End).',
  category: 'micro',
  tags: ['slider', 'controle', 'elástico', 'arrastar', 'borracha', 'elastic slider'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  defaults: { duration: 0, delay: 0, easing: 'spring', stretch: 0.5 },
  settings: [],
  controls: {
    stretch: { type: 'number', label: 'Quanto estica', min: 0, max: 1, step: 0.05 },
  },
  ...fromFile({ source: elasticSliderSource, Component: ElasticSlider, props: (p) => ({ stretch: Number(p.stretch) }) }),
  reference: { label: 'React Bits: Elastic Slider', url: 'https://reactbits.dev/components/elastic-slider' },
})

const pillNavSource = lazySource(() => import('../interactive/PillNav.tsx?raw'))

export const pillNav = defineAnimation({
  id: 'pill-nav',
  name: 'Navegação em pílulas',
  description:
    'Links em forma de pílula: ao passar o mouse ou focar, um disco da cor de destaque sobe de baixo e preenche a pílula, e o texto inverte a cor. A página atual mantém o preenchimento e usa aria-current.',
  category: 'hover',
  tags: ['navegação', 'pílulas', 'menu', 'preencher', 'pill nav', 'links'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', speed: 350 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Tempo do preenchimento', min: 100, max: 800, step: 25, unit: 'ms' },
  },
  ...fromFile({ source: pillNavSource, Component: PillNav, props: (p) => ({ speed: Number(p.speed) }) }),
  reference: { label: 'React Bits: Pill Nav', url: 'https://reactbits.dev/components/pill-nav' },
})

export const interfaceEffects2 = [glassSurface, pixelCard, animatedList, masonry, scrollStack, glassIcons, elasticSlider, pillNav]
