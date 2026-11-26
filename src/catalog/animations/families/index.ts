import type { FamilyConfig } from './family'

/**
 * The families of effects. Each one replaces its members in the catalogue by a
 * single piece with the effect chosen inside it (see ./family.tsx).
 *
 * A piece belongs to the family of what it IS, not of the old category it was
 * filed under: a pill that follows the hovered tab is a hover effect, not a
 * cursor; a menu is a menu, not a click effect. Members are listed explicitly,
 * from the best to the worst: the first one opens by default and is the card's
 * preview, and the picker shows them in this order.
 */
export const FAMILIES: FamilyConfig[] = [
  {
    id: 'backdrop-picker',
    name: 'Fundos animados',
    description: 'Fundos em movimento num palco grande: escolha o fundo, ajuste a velocidade e copie o código do que escolheu. Do mais sutil ao mais chamativo.',
    category: 'ambient',
    tags: ['fundos', 'fundo animado', 'shader', 'destaque', 'hero', 'background', 'aurora', 'fumaça'],
    addedAt: '2026-11-24T21:00:00Z',
    members: ['aurora-shader', 'light-rays', 'galaxy', 'waves', 'threads', 'prismatic-burst', 'laser-flow', 'dark-veil', 'plasma', 'particles', 'grid-scan', 'gradient-blinds', 'aurora', 'liquid-chrome', 'prism', 'faulty-terminal', 'silk', 'dither', 'pixel-snow', 'orb', 'shape-blur', 'grid-distortion', 'retro-grid', 'flickering-grid'],
    reference: { label: 'React Bits: Backgrounds', url: 'https://reactbits.dev/backgrounds/aurora' },
  },
  {
    id: 'cursor-effects',
    name: 'Efeitos de cursor',
    description: 'Efeitos que desenham algo no lugar do cursor ou o acompanham: rastros, fluidos, bolhas, fitas, fotos e mira. O palco mostra o efeito sozinho; mova o mouse (ou o dedo) para assumir. Escolha, ajuste e copie o código.',
    category: 'hover',
    tags: ['cursor', 'mouse', 'rastro', 'fluido', 'bolhas', 'partículas', 'efeitos de cursor'],
    addedAt: '2026-11-24T21:30:00Z',
    members: ['ghost-cursor', 'splash-cursor', 'blob-cursor', 'ribbons', 'swarm-cursor', 'image-trail', 'pixel-trail', 'target-cursor', 'meta-balls', 'crosshair'],
    reference: { label: 'React Bits: Animations', url: 'https://reactbits.dev/animations/splash-cursor' },
  },
  {
    id: 'hover-effects',
    name: 'Efeitos ao passar o mouse',
    description: 'Como cartões, botões e superfícies respondem quando o ponteiro passa por cima: brilho, vidro, revelar, ampliar, levantar. O palco mostra o efeito sozinho; mova o mouse (ou o dedo) para assumir. Escolha, ajuste e copie o código.',
    category: 'hover',
    tags: ['hover', 'mouse', 'botão', 'cartão', 'brilho', 'vidro', 'ao passar o mouse'],
    addedAt: '2026-11-25T10:40:00Z',
    members: ['magic-bento', 'glare-hover', 'fluid-glass', 'glass-surface', 'chroma-grid', 'mask-reveal', 'spotlight', 'magnetic-button', 'decay-card', 'pixel-transition', 'dot-grid', 'magnifier-lens', 'glass-icons', 'sticker-peel', 'pixel-card', 'antigravity', 'magnet-lines', 'grid-motion', 'underline-grow', 'hover-lift'],
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/magic-bento' },
  },
  {
    id: 'click-effects',
    name: 'Cliques e microinterações',
    description: 'Respostas ao clicar ou tocar: curtir, confete, ondas, segurar para confirmar, trocar de ícone e interruptores. Escolha o efeito, teste e copie o código.',
    category: 'click',
    tags: ['clique', 'toque', 'microinteração', 'confete', 'onda', 'curtir', 'efeitos de clique'],
    addedAt: '2026-11-24T21:50:00Z',
    members: ['like-burst', 'confetti-burst', 'stateful-button', 'hold-to-confirm', 'press-scale', 'ripple', 'click-spark', 'check-draw', 'icon-swap', 'spring-switch', 'card-stack', 'folder', 'badge-bump', 'theme-reveal', 'dynamic-island', 'elastic-slider'],
    reference: { label: 'Motion: gestures', url: 'https://motion.dev/docs/react-gestures' },
  },
  {
    id: 'menu-effects',
    name: 'Menus e navegação animados',
    description: 'Menus e barras de navegação com movimento: dock, faixas, gota, painéis, bolhas e ícone que vira X. Clique ou passe o mouse no palco para usar o menu. Escolha, ajuste e copie o código.',
    category: 'click',
    tags: ['menu', 'navegação', 'dock', 'barra', 'animado', 'menus'],
    addedAt: '2026-11-25T11:00:00Z',
    members: ['dock-magnify', 'flowing-menu', 'gooey-nav', 'staggered-menu', 'card-nav', 'bubble-menu', 'sticky-cursor', 'morph-menu'],
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/gooey-nav' },
  },
  {
    id: 'text-effects',
    name: 'Efeitos de texto',
    description: 'Letras e palavras em movimento: revelar, destacar, contar, embaralhar e brilhar. Escolha o efeito, mude o texto e copie o código.',
    category: 'text',
    tags: ['texto', 'tipografia', 'letras', 'palavras', 'revelar', 'embaralhar', 'efeitos de texto'],
    addedAt: '2026-11-24T21:40:00Z',
    members: [
      'word-reveal', 'gradient-text', 'flip-words', 'highlighter-draw', 'number-counter', 'number-roll', 'text-shimmer', 'photo-heading', 'typewriter', 'text-scramble',
      'focus-words', 'circular-text', 'curved-text', 'split-flap', 'sparkles-text', 'glitch-text', 'reactive-letters', 'depth-text', 'fold-text', 'warp-text',
      'echo-text', 'letter-shuffle', 'outline-letters', 'fuzzy-text', 'falling-words', 'text-trail', 'particle-text', 'ascii-text', 'stroke-text',
    ],
    reference: { label: 'React Bits: Text Animations', url: 'https://reactbits.dev/text-animations/split-text' },
  },
  {
    id: 'depth-effects',
    name: 'Efeitos 3D e de profundidade',
    description: 'Perspectiva, camadas e objetos que giram no espaço: cartões holográficos, carrosséis, cubos e galerias. Escolha o efeito, ajuste e copie o código.',
    category: 'depth',
    tags: ['3d', 'profundidade', 'perspectiva', 'inclinação', 'cubo', 'carrossel', 'efeitos 3d'],
    addedAt: '2026-11-25T10:00:00Z',
    members: ['holo-card', 'ring-carousel', 'depth-parallax', 'dome-gallery', 'flying-posters', 'cube-3d', 'tilt-3d', 'flip-card', 'orbit-images', 'page-turn', 'fan-cards', 'button-3d', 'tag-sphere', 'cube-grid'],
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/tilted-card' },
  },
  {
    id: 'scroll-effects',
    name: 'Efeitos de rolagem',
    description: 'Efeitos ligados à rolagem: pilhas, revelar, desfoque, progresso e letreiros. Escolha o efeito, role dentro do palco e copie o código.',
    category: 'scroll',
    tags: ['rolagem', 'scroll', 'revelar', 'progresso', 'letreiro', 'efeitos de rolagem'],
    addedAt: '2026-11-25T10:10:00Z',
    members: ['scroll-stack', 'container-scroll', 'scroll-text-reveal', 'progressive-blur', 'animated-list', 'scroll-reveal', 'velocity-marquee', 'scroll-progress', 'infinite-scroll'],
    reference: { label: 'React Bits: Animations', url: 'https://reactbits.dev/animations/scroll-velocity' },
  },
  {
    id: 'entrance-exit',
    name: 'Efeitos de entrada e saída',
    description: 'Elementos que aparecem e que saem da tela: listas em sequência, mosaicos, subir, escalar, remover e dispensar. Escolha, ajuste a duração e a curva e copie o código.',
    category: 'entrance',
    tags: ['entrada', 'saída', 'aparecer', 'sumir', 'lista', 'transição'],
    addedAt: '2026-11-25T10:20:00Z',
    members: ['stagger-list', 'masonry', 'fade-up', 'slide-in', 'scale-in', 'collapse-remove', 'swipe-dismiss', 'fade-out'],
    reference: { label: 'Motion: AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence' },
  },
  {
    id: 'loading-transition',
    name: 'Carregamento e troca de página',
    description: 'Esperas sem duração conhecida e a passagem de uma tela para outra: esqueletos, pontos, traço de caneta e transições de página.',
    category: 'loading',
    tags: ['carregamento', 'esqueleto', 'transição de página', 'espera', 'loading'],
    addedAt: '2026-11-25T10:30:00Z',
    members: ['shared-element', 'directional-page', 'skeleton-shimmer', 'stylus-loader', 'dots-wave'],
    reference: { label: 'Material Design: Progress indicators', url: 'https://m3.material.io/components/progress-indicators/overview' },
  },
  {
    id: 'ambient-effects',
    name: 'Bordas, faixas e brilhos',
    description: 'Movimento contínuo e decorativo que não é fundo: bordas que brilham, feixes, faixas que correm, relâmpagos e logotipos em carrossel.',
    category: 'ambient',
    tags: ['faixa', 'borda', 'brilho', 'letreiro', 'feixe', 'decorativo', 'ambiente'],
    addedAt: '2026-11-25T10:50:00Z',
    members: ['border-beam', 'animated-beam', 'electric-border', 'path-marquee', 'film-grain', 'logo-loop', 'marquee', 'star-border', 'hyperspeed', 'lightning', 'ballpit'],
    reference: { label: 'Magic UI: Border Beam', url: 'https://magicui.design/docs/components/border-beam' },
  },
]
