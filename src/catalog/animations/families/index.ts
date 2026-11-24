import type { FamilyConfig } from './family'

/**
 * The families of effects. Each one replaces its members in the catalogue by a
 * single piece with the effect chosen inside it (see ./family.tsx). The members
 * keep their definitions; only the registry swaps them.
 */
export const FAMILIES: FamilyConfig[] = [
  {
    id: 'backdrop-picker',
    name: 'Fundos animados',
    description: 'Fundos em movimento num palco grande: escolha o fundo, ajuste as cores e a velocidade e copie o código do que escolheu.',
    category: 'ambient',
    tags: ['fundos', 'fundo animado', 'shader', 'destaque', 'hero', 'background', 'aurora', 'fumaça'],
    addedAt: '2026-11-24T21:00:00Z',
    members: [
      'dark-veil', 'aurora-shader', 'plasma', 'silk', 'waves', 'light-rays', 'liquid-chrome', 'galaxy', 'prismatic-burst', 'grid-scan', 'dither', 'orb',
      'threads', 'gradient-blinds', 'lightning', 'pixel-snow', 'hyperspeed', 'laser-flow', 'prism', 'faulty-terminal', 'grid-distortion', 'shape-blur',
      'aurora', 'retro-grid', 'flickering-grid', 'particles',
    ],
    first: 'dark-veil',
    reference: { label: 'React Bits: Backgrounds', url: 'https://reactbits.dev/backgrounds/dark-veil' },
  },
  {
    id: 'cursor-effects',
    name: 'Efeitos de cursor',
    description: 'Tudo o que responde ao cursor: rastros, bolhas, fluidos, mira e fantasmas. Escolha o efeito, ajuste e copie o código.',
    category: 'hover',
    tags: ['cursor', 'mouse', 'rastro', 'fluido', 'bolhas', 'efeitos de cursor', 'hover'],
    addedAt: '2026-11-24T21:30:00Z',
    members: ['splash-cursor', 'blob-cursor', 'ghost-cursor', 'swarm-cursor', 'target-cursor', 'sticky-cursor', 'crosshair', 'pixel-trail', 'image-trail', 'ribbons', 'magnet-lines', 'spotlight'],
    first: 'splash-cursor',
    reference: { label: 'React Bits: Animations', url: 'https://reactbits.dev/animations/splash-cursor' },
  },
  {
    id: 'text-effects',
    name: 'Efeitos de texto',
    description: 'Letras e palavras em movimento: revelar, embaralhar, brilhar, girar, digitar. Escolha o efeito, mude o texto e copie o código.',
    category: 'text',
    tags: ['texto', 'tipografia', 'letras', 'palavras', 'revelar', 'embaralhar', 'efeitos de texto'],
    addedAt: '2026-11-24T21:40:00Z',
    members: (d) => d.category === 'text',
    reference: { label: 'React Bits: Text Animations', url: 'https://reactbits.dev/text-animations/split-text' },
  },
  {
    id: 'click-effects',
    name: 'Efeitos de clique e microinteração',
    description: 'Respostas ao clicar ou tocar: ondas, confete, curtir, segurar, menus que se movem. Escolha o efeito, teste e copie o código.',
    category: 'click',
    tags: ['clique', 'toque', 'microinteração', 'confete', 'onda', 'efeitos de clique'],
    addedAt: '2026-11-24T21:50:00Z',
    members: (d) => d.category === 'click' || d.category === 'micro',
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/gooey-nav' },
  },
]
