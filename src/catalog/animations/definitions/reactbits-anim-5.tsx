import type { ReactNode } from 'react'
import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL, ProPlan, activityScene, playerScene, pricingScene, storyScene } from './pages'
import { GlassSurface } from '../interactive/GlassSurface'
import { PixelCard } from '../interactive/PixelCard'
import { AnimatedList } from '../interactive/AnimatedList'
import { Masonry } from '../interactive/Masonry'
import { ScrollStack } from '../interactive/ScrollStack'
import { ElasticSlider } from '../interactive/ElasticSlider'
import { animatedListPort } from '../vanilla/animated-list'
import { elasticSliderPort } from '../vanilla/elastic-slider'
import { glassSurfacePort } from '../vanilla/glass-surface'
import { masonryPort } from '../vanilla/masonry'
import { pixelCardPort } from '../vanilla/pixel-card'
import { scrollStackPort } from '../vanilla/scroll-stack'

/*
 * Second batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/ORIGEM-DAS-PECAS.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-22T22:00:00Z'

/** A real photo behind the glass, so the blur has something to blur. */
function GlassBackdrop({ children }: { params: unknown; children: ReactNode }) {
  return (
    <div className="relative grid min-h-60 w-[min(480px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl bg-surface p-6">
      <img src="/fotos/viagens/fernando-de-noronha.webp" alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      {children}
    </div>
  )
}

const glassSurfaceSource = lazySource(() => import('../interactive/GlassSurface.tsx?raw'))

export const glassSurface = defineAnimation({
  id: 'glass-surface',
  name: 'Superfície de vidro',
  term: 'Glass surface',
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
    vanilla: glassSurfacePort,
    Frame: GlassBackdrop,
    example: () => `<div className="relative grid min-h-60 w-full max-w-md place-items-center overflow-hidden rounded-2xl bg-surface p-6">
  <img src="/fotos/viagens/fernando-de-noronha.webp" alt="" className="absolute inset-0 size-full object-cover" />
  <GlassSurface />
</div>`,
  }),
  reference: { label: 'React Bits: Glass Surface', url: 'https://reactbits.dev/components/glass-surface' },
})

const pixelCardSource = lazySource(() => import('../interactive/PixelCard.tsx?raw'))

export const pixelCard = defineAnimation({
  id: 'pixel-card',
  name: 'Cartão de pixels',
  term: 'Pixel card',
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
  ...fromFile({ source: pixelCardSource, Component: PixelCard,
    Frame: pricingScene,
    stage: () => ({ className: `${FILL} aspect-auto! p-0!`, children: <ProPlan /> }),
    props: (p) => ({ gap: Number(p.gap), speed: Number(p.speed) }),
    vanilla: pixelCardPort }),
  reference: { label: 'React Bits: Pixel Card', url: 'https://reactbits.dev/components/pixel-card' },
})

const animatedListSource = lazySource(() => import('../interactive/AnimatedList.tsx?raw'))

export const animatedList = defineAnimation({
  id: 'animated-list',
  name: 'Lista animada',
  term: 'Animated list',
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
  ...fromFile({ source: animatedListSource, Component: AnimatedList,
    Frame: activityScene,
    stage: () => ({ className: 'w-full! h-full!', height: 262 }),
    props: (p) => ({ count: Number(p.count), stagger: Number(p.stagger), height: Number(p.height) }),
    vanilla: animatedListPort }),
  reference: { label: 'React Bits: Animated List', url: 'https://reactbits.dev/components/animated-list' },
})

const masonrySource = lazySource(() => import('../interactive/Masonry.tsx?raw'))

export const masonry = defineAnimation({
  id: 'masonry',
  name: 'Mosaico',
  term: 'Masonry',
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
  ...fromFile({ source: masonrySource, Component: Masonry, props: (p) => ({ columns: Number(p.columns), gap: Number(p.gap), stagger: Number(p.stagger) }), vanilla: masonryPort }),
  reference: { label: 'React Bits: Masonry', url: 'https://reactbits.dev/components/masonry' },
})

const scrollStackSource = lazySource(() => import('../interactive/ScrollStack.tsx?raw'))

export const scrollStack = defineAnimation({
  id: 'scroll-stack',
  name: 'Pilha na rolagem',
  term: 'Scroll stack',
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
  ...fromFile({ source: scrollStackSource, Component: ScrollStack,
    Frame: storyScene,
    stage: () => ({ className: 'w-full!', height: 300 }),
    props: (p) => ({ count: Number(p.count), shrink: Number(p.shrink), height: Number(p.height) }),
    vanilla: scrollStackPort }),
  reference: { label: 'React Bits: Scroll Stack', url: 'https://reactbits.dev/components/scroll-stack' },
})

const elasticSliderSource = lazySource(() => import('../interactive/ElasticSlider.tsx?raw'))

export const elasticSlider = defineAnimation({
  id: 'elastic-slider',
  name: 'Controle elástico',
  term: 'Elastic slider',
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
  ...fromFile({ source: elasticSliderSource, Component: ElasticSlider,
    Frame: playerScene,
    stage: () => ({ className: 'w-full! shadow-none! bg-white/6! border-white/10!' }),
    props: (p) => ({ stretch: Number(p.stretch) }),
    vanilla: elasticSliderPort }),
  reference: { label: 'React Bits: Elastic Slider', url: 'https://reactbits.dev/components/elastic-slider' },
})

export const interfaceEffects2 = [glassSurface, pixelCard, animatedList, masonry, scrollStack, elasticSlider]
