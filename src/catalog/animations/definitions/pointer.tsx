import { defineAnimation, options, toneOptions } from '../../define'
import { lazySource } from './code-defaults'
import { fromFile } from '../source'
import { DotGrid } from '../interactive/DotGrid'
import { MagnifierLens } from '../interactive/MagnifierLens'
import { ReactiveLetters } from '../interactive/ReactiveLetters'
import { StickyCursor } from '../interactive/StickyCursor'
import { magnifierLensPort } from '../vanilla/magnifier-lens'
import { dotGridPort } from '../vanilla/dot-grid'
import { stickyCursorPort } from '../vanilla/sticky-cursor'
import { reactiveLettersPort } from '../vanilla/reactive-letters'

// Source text for the code panel, downloaded only when the effect's page opens.
const dotGridSource = lazySource(() => import('../interactive/DotGrid.tsx?raw'))
const magnifierSource = lazySource(() => import('../interactive/MagnifierLens.tsx?raw'))
const lettersSource = lazySource(() => import('../interactive/ReactiveLetters.tsx?raw'))
const stickySource = lazySource(() => import('../interactive/StickyCursor.tsx?raw'))

/*
 * Pointer interactions: a canvas that bends under the cursor, a cursor that
 * hugs links, letters that react to the pointer and a magnifying lens. Like
 * the 3D batch, each demo renders the self-contained component that the code
 * panel shows, with the current settings as its defaults.
 */

const ADDED = '2026-11-15T23:00:00Z'

/* ------------------------------------------------------------- Dot grid */

export const dotGrid = defineAnimation({
  id: 'dot-grid',
  name: 'Grade de pontos',
  term: 'Dot grid',
  description:
    'Um canvas de pontos que se afastam do cursor e voltam com efeito de mola, acendendo na cor de destaque. Um clique ou toque espalha uma onda pela grade. O desenho só roda enquanto há movimento e pausa fora da tela ou com a aba escondida.',
  category: 'hover',
  tags: ['canvas', 'pontos', 'grade', 'cursor', 'onda', 'fundo', 'mola'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', radius: 90, strength: 18, gap: 18, color: 'primary' },
  controls: {
    radius: { type: 'number', label: 'Alcance do cursor', min: 40, max: 180, step: 5, unit: 'px' },
    strength: { type: 'number', label: 'Força', min: 0, max: 40, unit: 'px', description: 'Quanto os pontos mais próximos se afastam.' },
    gap: { type: 'number', label: 'Espaçamento', min: 12, max: 32, unit: 'px' },
    color: { type: 'color', label: 'Cor do brilho', options: toneOptions('primary', 'accent', 'info', 'success') },
  },
  ...fromFile({
    source: dotGridSource,
    Component: DotGrid,
    props: (p) => ({ gap: Number(p.gap), radius: Number(p.radius), strength: Number(p.strength), color: String(p.color) }),
    stage: () => ({ className: '@3xl:h-72 @3xl:w-[560px]' }),
    vanilla: dotGridPort,
  }),
  reference: { label: 'MDN: Canvas API', url: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API' },
})

/* --------------------------------------------------------- Sticky cursor */

export const stickyCursor = defineAnimation({
  id: 'sticky-cursor',
  name: 'Realce móvel',
  term: 'Sticky cursor',
  description:
    'Numa barra de navegação, um destaque desliza com mola até o item sob o mouse e se estica para abraçá-lo. Quando o mouse sai, ele volta para a seção atual. O foco do teclado e o toque também movem o destaque.',
  category: 'hover',
  tags: ['menu', 'abas', 'destaque', 'indicador', 'navegação', 'mola', 'clip-path', 'cursor que gruda'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', size: 12, padding: 6, magnet: 0.15, stiffness: 420 },
  controls: {
    size: { type: 'number', label: 'Tamanho do cursor', min: 6, max: 24, unit: 'px' },
    padding: { type: 'number', label: 'Folga ao redor do item', min: 0, max: 12, unit: 'px' },
    magnet: { type: 'number', label: 'Atração', min: 0, max: 0.4, step: 0.05, description: 'Quanto o destaque e o texto se inclinam na direção do cursor.' },
    stiffness: { type: 'number', label: 'Rapidez', min: 150, max: 800, step: 10, description: 'Valores altos seguem o mouse mais de perto.' },
  },
  ...fromFile({
    source: stickySource,
    Component: StickyCursor,
    props: (p) => ({ size: Number(p.size), padding: Number(p.padding), magnet: Number(p.magnet), stiffness: Number(p.stiffness) }),
    vanilla: stickyCursorPort,
  }),
  reference: { label: 'MDN: clip-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path' },
})

/* ------------------------------------------------------ Reactive letters */

export const reactiveLetters = defineAnimation({
  id: 'reactive-letters',
  name: 'Letras reativas',
  term: 'Reactive letters',
  description:
    'As letras perto do cursor ficam mais grossas e sobem um pouco, depois voltam ao lugar. Usa uma fonte variável (a Geist), que muda de peso sem trocar de arquivo. Leitores de tela recebem o texto normal.',
  category: 'text-style',
  tags: ['tipografia', 'fonte variável', 'letras', 'cursor', 'título', 'variable font'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', text: 'Tipografia viva', radius: 120, lift: 10, weight: true, effect: 'lift' },
  controls: {
    text: { type: 'text', label: 'Texto' },
    radius: { type: 'number', label: 'Alcance', min: 40, max: 220, step: 5, unit: 'px' },
    lift: { type: 'number', label: 'Elevação', min: 0, max: 24, unit: 'px', description: 'Quanto as letras mais próximas do cursor sobem.' },
    weight: { type: 'boolean', label: 'Engrossar perto do cursor' },
    effect: {
      type: 'segmented',
      label: 'Efeito',
      options: [
        { value: 'lift', label: 'Subir' },
        { value: 'grow', label: 'Ampliar' },
      ],
    },
  },
  ...fromFile({
    source: lettersSource,
    Component: ReactiveLetters,
    props: (p) => ({ text: String(p.text), radius: Number(p.radius), lift: Number(p.lift), weight: Boolean(p.weight), effect: p.effect === 'grow' ? ('grow' as const) : ('lift' as const) }),
    vanilla: reactiveLettersPort,
  }),
  reference: { label: 'MDN: fontes variáveis', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/Variable_fonts' },
})

/* ------------------------------------------------------------ Magnifier */

export const magnifierLens = defineAnimation({
  id: 'magnifier-lens',
  name: 'Lupa',
  term: 'Magnifier',
  description:
    'Uma lente segue o cursor e mostra a foto ampliada no ponto exato. No celular, toque para abrir a lupa e arraste; outro toque fecha. Pelo teclado, foque a foto e mova a lupa com as setas.',
  category: 'hover',
  tags: ['lupa', 'zoom', 'foto', 'produto', 'detalhe', 'ampliar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', zoom: 2.5, size: 120, shape: 'circle' },
  controls: {
    zoom: { type: 'number', label: 'Ampliação', min: 1.5, max: 4, step: 0.25, unit: '×' },
    size: { type: 'number', label: 'Tamanho da lente', min: 60, max: 180, step: 5, unit: 'px' },
    shape: { type: 'segmented', label: 'Formato', options: options('circle', 'square') },
  },
  ...fromFile({
    source: magnifierSource,
    Component: MagnifierLens,
    vanilla: magnifierLensPort,
    props: (p) => ({ zoom: Number(p.zoom), size: Number(p.size), shape: p.shape === 'square' ? ('square' as const) : ('circle' as const) }),
    stage: () => ({ className: '@3xl:w-[420px]' }),
  }),
  reference: { label: 'MDN: background-position', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position' },
})
