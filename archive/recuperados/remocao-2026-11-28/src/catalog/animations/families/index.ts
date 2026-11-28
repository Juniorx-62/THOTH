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
    id: 'hover-effects',
    name: 'Efeitos ao passar o mouse',
    term: 'Hover effects',
    description: 'Como cartões, botões e superfícies respondem quando o ponteiro passa por cima: brilho, vidro, revelar, ampliar, levantar. O palco mostra o efeito sozinho; mova o mouse (ou o dedo) para assumir. Escolha, ajuste e copie o código.',
    category: 'hover',
    tags: ['hover', 'mouse', 'botão', 'cartão', 'brilho', 'vidro', 'ao passar o mouse'],
    addedAt: '2026-11-25T10:40:00Z',
    members: ['magic-bento', 'glare-hover', 'glass-surface', 'chroma-grid', 'mask-reveal', 'spotlight', 'magnetic-button', 'pixel-transition', 'dot-grid', 'magnifier-lens', 'pixel-card', 'underline-grow', 'hover-lift'],
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/magic-bento' },
  },
  {
    id: 'click-effects',
    name: 'Efeitos de clique',
    term: 'Click effects',
    description: 'Respostas ao clicar ou tocar: curtir, confete, ondas, segurar para confirmar, trocar de ícone e interruptores. Escolha o efeito, teste e copie o código.',
    category: 'click',
    tags: ['clique', 'toque', 'microinteração', 'confete', 'onda', 'curtir', 'efeitos de clique'],
    addedAt: '2026-11-24T21:50:00Z',
    members: ['like-burst', 'confetti-burst', 'stateful-button', 'hold-to-confirm', 'press-scale', 'ripple', 'click-spark', 'check-draw', 'icon-swap', 'spring-switch', 'card-stack', 'folder', 'badge-bump', 'theme-reveal', 'dynamic-island', 'elastic-slider'],
    reference: { label: 'Motion: gestures', url: 'https://motion.dev/docs/react-gestures' },
  },
  {
    id: 'menu-effects',
    name: 'Menus animados',
    term: 'Animated menus',
    description: 'Menus e barras de navegação com movimento: dock, faixas, gota, painéis e ícone que vira X. Clique ou passe o mouse no palco para usar o menu. Escolha, ajuste e copie o código.',
    category: 'click',
    tags: ['menu', 'navegação', 'dock', 'barra', 'animado', 'menus'],
    addedAt: '2026-11-25T11:00:00Z',
    members: ['dock-magnify', 'flowing-menu', 'gooey-nav', 'staggered-menu', 'card-nav', 'sticky-cursor', 'morph-menu'],
    reference: { label: 'React Bits: Components', url: 'https://reactbits.dev/components/gooey-nav' },
  },
  {
    id: 'text-effects',
    name: 'Efeitos de texto',
    term: 'Text effects',
    description: 'Letras e palavras em movimento: revelar, destacar, contar, embaralhar e brilhar. Escolha o efeito, mude o texto e copie o código.',
    category: 'text',
    tags: ['texto', 'tipografia', 'letras', 'palavras', 'revelar', 'embaralhar', 'efeitos de texto'],
    addedAt: '2026-11-24T21:40:00Z',
    members: ['word-reveal', 'gradient-text', 'flip-words', 'highlighter-draw', 'number-counter', 'number-roll', 'text-shimmer', 'typewriter', 'text-scramble', 'focus-words', 'circular-text', 'curved-text', 'split-flap', 'sparkles-text', 'glitch-text', 'reactive-letters', 'depth-text', 'fold-text', 'warp-text', 'echo-text', 'letter-shuffle', 'outline-letters', 'fuzzy-text', 'falling-words', 'text-trail', 'particle-text', 'ascii-text', 'stroke-text'],
    reference: { label: 'React Bits: Text Animations', url: 'https://reactbits.dev/text-animations/split-text' },
  },
  {
    id: 'depth-effects',
    name: 'Efeitos 3D',
    term: '3D effects',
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
    term: 'Scroll effects',
    description: 'Efeitos ligados à rolagem: pilhas, revelar, desfoque, progresso e letreiros. Escolha o efeito, role dentro do palco e copie o código.',
    category: 'scroll',
    tags: ['rolagem', 'scroll', 'revelar', 'progresso', 'letreiro', 'efeitos de rolagem'],
    addedAt: '2026-11-25T10:10:00Z',
    members: ['scroll-stack', 'container-scroll', 'scroll-text-reveal', 'progressive-blur', 'animated-list', 'scroll-reveal', 'velocity-marquee', 'scroll-progress', 'infinite-scroll'],
    reference: { label: 'React Bits: Animations', url: 'https://reactbits.dev/animations/scroll-velocity' },
  },
  {
    id: 'entrance-exit',
    name: 'Entrada e saída',
    term: 'Enter and exit',
    description: 'Elementos que aparecem e que saem da tela: listas em sequência, mosaicos, subir, escalar, remover e dispensar. Escolha, ajuste a duração e a curva e copie o código.',
    category: 'entrance',
    tags: ['entrada', 'saída', 'aparecer', 'sumir', 'lista', 'transição'],
    addedAt: '2026-11-25T10:20:00Z',
    members: ['stagger-list', 'masonry', 'fade-up', 'slide-in', 'scale-in', 'collapse-remove', 'swipe-dismiss', 'fade-out'],
    reference: { label: 'Motion: AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence' },
  },
  {
    id: 'loading-transition',
    name: 'Carregamento e transição',
    term: 'Loading and transitions',
    description: 'Esperas sem duração conhecida e a passagem de uma tela para outra: esqueletos, pontos, símbolo da marca, sonar, espera longa e transições de página.',
    category: 'loading',
    tags: ['carregamento', 'esqueleto', 'transição de página', 'espera', 'loading'],
    addedAt: '2026-11-25T10:30:00Z',
    members: ['shared-element', 'directional-page', 'skeleton-shimmer', 'stylus-loader', 'dots-wave', 'symbol-draw', 'sonar', 'long-wait'],
    reference: { label: 'Material Design: Progress indicators', url: 'https://m3.material.io/components/progress-indicators/overview' },
  },
  {
    id: 'ambient-effects',
    name: 'Bordas e brilhos',
    term: 'Ambient effects',
    description: 'Movimento contínuo e decorativo que não é fundo: bordas que brilham, feixes, faixas que correm e logotipos em carrossel.',
    category: 'ambient',
    tags: ['faixa', 'borda', 'brilho', 'letreiro', 'feixe', 'decorativo', 'ambiente'],
    addedAt: '2026-11-25T10:50:00Z',
    members: ['border-beam', 'animated-beam', 'path-marquee', 'logo-loop', 'marquee', 'star-border'],
    reference: { label: 'Magic UI: Border Beam', url: 'https://magicui.design/docs/components/border-beam' },
  },
]
