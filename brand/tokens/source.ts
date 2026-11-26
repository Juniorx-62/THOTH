/**
 * THOTH design tokens — single source of truth.
 *
 * `bun run brand` turns this file into:
 *   brand/tokens/colors.css, typography.css, design-tokens.css, tokens.json
 * The Design System Studio imports it directly as the default token set.
 *
 * Palette concept — "the scribe's palette":
 *   Carbon   — the black ink of the scribe (backgrounds, text in light mode)
 *   Papyrus  — the writing surface (text in dark mode, light backgrounds)
 *   Egyptian Blue — the first synthetic pigment in history (c. 2600 BCE):
 *                   a colour that was engineered, not found. Brand primary.
 *   Ochre    — the scribe's second ink, used for rubrics. Rare highlights.
 */

export type ThemeName = 'dark' | 'light'

export const colorTokenNames = [
  'background',
  'background-subtle',
  'surface',
  'surface-elevated',
  'surface-overlay',
  'muted',
  'border',
  'border-strong',
  'fg',
  'fg-muted',
  'fg-subtle',
  'fg-disabled',
  'primary',
  'primary-hover',
  'primary-fg',
  'primary-emphasis',
  'secondary',
  'secondary-hover',
  'secondary-fg',
  'accent',
  'accent-fg',
  'success',
  'warning',
  'error',
  'info',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
] as const

export type ColorTokenName = (typeof colorTokenNames)[number]
export type ColorScale = Record<ColorTokenName, string>

export interface ColorTokenMeta {
  label: string
  group: 'Surfaces' | 'Borders' | 'Text' | 'Brand' | 'Feedback' | 'Data'
  description: string
}

export const colorTokenMeta: Record<ColorTokenName, ColorTokenMeta> = {
  background: { label: 'Fundo', group: 'Surfaces', description: 'O fundo do aplicativo: a camada mais baixa.' },
  'background-subtle': { label: 'Fundo discreto', group: 'Surfaces', description: 'Menu lateral e áreas rebaixadas.' },
  surface: { label: 'Superfície', group: 'Surfaces', description: 'Cartões, painéis e campos.' },
  'surface-elevated': { label: 'Superfície elevada', group: 'Surfaces', description: 'Cartões em destaque, linhas com o mouse em cima, barras de ferramentas.' },
  'surface-overlay': { label: 'Superfície flutuante', group: 'Surfaces', description: 'Menus, balões e diálogos.' },
  muted: { label: 'Neutro', group: 'Surfaces', description: 'Preenchimentos neutros: mouse em cima, etiquetas, trilhos.' },
  border: { label: 'Borda', group: 'Borders', description: 'Divisória fina padrão.' },
  'border-strong': { label: 'Borda forte', group: 'Borders', description: 'Contorno de campos e divisórias em destaque.' },
  fg: { label: 'Texto principal', group: 'Text', description: 'Títulos e texto corrido.' },
  'fg-muted': { label: 'Texto secundário', group: 'Text', description: 'Descrições e textos de apoio.' },
  'fg-subtle': { label: 'Texto terciário', group: 'Text', description: 'Detalhes, textos de exemplo nos campos, legendas.' },
  'fg-disabled': { label: 'Texto desativado', group: 'Text', description: 'Rótulos de itens desativados.' },
  primary: { label: 'Principal', group: 'Brand', description: 'Azul egípcio: ações principais e seleção.' },
  'primary-hover': { label: 'Principal com o mouse em cima', group: 'Brand', description: 'Principal ao passar o mouse ou pressionar.' },
  'primary-fg': { label: 'Texto sobre o principal', group: 'Brand', description: 'Texto em cima de preenchimentos principais.' },
  'primary-emphasis': { label: 'Principal em destaque', group: 'Brand', description: 'Principal como texto: links e rótulos ativos.' },
  secondary: { label: 'Secundária', group: 'Brand', description: 'Grafite: ações secundárias.' },
  'secondary-hover': { label: 'Secundária com o mouse em cima', group: 'Brand', description: 'Secundária ao passar o mouse.' },
  'secondary-fg': { label: 'Texto sobre a secundária', group: 'Brand', description: 'Texto em cima de preenchimentos secundários.' },
  accent: { label: 'Destaque', group: 'Brand', description: 'Papel (branco no escuro, preto no claro): seleção, localização e destaques pontuais, como favoritos.' },
  'accent-fg': { label: 'Texto sobre o destaque', group: 'Brand', description: 'Texto em cima de preenchimentos de destaque.' },
  success: { label: 'Sucesso', group: 'Feedback', description: 'Confirmações e estados positivos.' },
  warning: { label: 'Atenção', group: 'Feedback', description: 'Cuidado e estados pendentes.' },
  error: { label: 'Erro', group: 'Feedback', description: 'Ações destrutivas e falhas.' },
  info: { label: 'Informação', group: 'Feedback', description: 'Informações neutras e dicas.' },
  ring: { label: 'Anel de foco', group: 'Brand', description: 'Indicador do foco pelo teclado.' },
  'chart-1': { label: 'Gráfico 1', group: 'Data', description: 'Série principal: laranja vivo.' },
  'chart-2': { label: 'Gráfico 2', group: 'Data', description: 'Segunda série: ocre.' },
  'chart-3': { label: 'Gráfico 3', group: 'Data', description: 'Terceira série: verde-sálvia.' },
  'chart-4': { label: 'Gráfico 4', group: 'Data', description: 'Quarta série: rosa.' },
  'chart-5': { label: 'Gráfico 5', group: 'Data', description: 'Restante ou série neutra.' },
}

export const colors: Record<ThemeName, ColorScale> = {
  dark: {
    background: '#0A0A0A',
    'background-subtle': '#101010',
    surface: '#171717',
    'surface-elevated': '#1F1F1F',
    'surface-overlay': '#282828',
    muted: '#1C1C1C',
    border: '#2E2E2E',
    'border-strong': '#7F7F7F',
    fg: '#FFFFFF',
    'fg-muted': '#C0BAB6',
    'fg-subtle': '#9D9792',
    'fg-disabled': '#58534F',
    primary: '#FF422A',
    'primary-hover': '#FF5A44',
    'primary-fg': '#000000',
    'primary-emphasis': '#FF6E58',
    secondary: '#1C1C1C',
    'secondary-hover': '#262626',
    'secondary-fg': '#FFFFFF',
    accent: '#FFFFFF',
    'accent-fg': '#0A0A0A',
    success: '#5CC48F',
    warning: '#FFC21F',
    error: '#FF5C7C',
    info: '#6FB3E0',
    ring: '#FF6E58',
    'chart-1': '#FF422A',
    'chart-2': '#FFFFFF',
    'chart-3': '#FFB020',
    'chart-4': '#7F9BE0',
    'chart-5': '#9D9792',
  },
  light: {
    background: '#FFFAF7',
    'background-subtle': '#FFF1EA',
    surface: '#FFFFFF',
    'surface-elevated': '#FFFFFF',
    'surface-overlay': '#FFFFFF',
    muted: '#FFE8DE',
    border: '#F2D3C5',
    'border-strong': '#9A6A58',
    fg: '#0A0A0A',
    'fg-muted': '#4A4440',
    'fg-subtle': '#655C56',
    'fg-disabled': '#C9B9B0',
    primary: '#FF422A',
    'primary-hover': '#EE3118',
    'primary-fg': '#000000',
    'primary-emphasis': '#C42B14',
    secondary: '#FFE8DE',
    'secondary-hover': '#FFDCCC',
    'secondary-fg': '#0A0A0A',
    accent: '#0A0A0A',
    'accent-fg': '#FFFFFF',
    success: '#186C42',
    warning: '#8A5300',
    error: '#C0113F',
    info: '#0B6585',
    ring: '#C42B14',
    'chart-1': '#C42B14',
    'chart-2': '#0A0A0A',
    'chart-3': '#B45309',
    'chart-4': '#6D56E0',
    'chart-5': '#8C7A70',
  },
}

/** Syntax highlighting palette — derived from the brand inks. */
export const syntaxTokenNames = [
  'fg',
  'comment',
  'keyword',
  'string',
  'number',
  'function',
  'type',
  'tag',
  'property',
  'punctuation',
  'operator',
  'variable',
] as const
export type SyntaxTokenName = (typeof syntaxTokenNames)[number]

export const syntax: Record<ThemeName, Record<SyntaxTokenName, string>> = {
  dark: {
    fg: '#D5D9E6',
    comment: '#8A91A3',
    keyword: '#FF8A6B',
    string: '#D9B46F',
    number: '#6CC7E3',
    function: '#F1F3F8',
    type: '#9ED3B6',
    tag: '#FF8A6B',
    property: '#7F9BE0',
    punctuation: '#8E95A6',
    operator: '#A4AABA',
    variable: '#D5D9E6',
  },
  light: {
    fg: '#2E2D29',
    comment: '#6B6862',
    keyword: '#C42B14',
    string: '#8A5D12',
    number: '#0B7396',
    function: '#1A1916',
    type: '#19744A',
    property: '#3C5BA8',
    tag: '#C42B14',
    punctuation: '#6E6C66',
    operator: '#5C5A54',
    variable: '#2E2D29',
  },
}

/** Brand primitives (used by the logo files and brand guidelines). */
export const brandPalette = {
  carbon: { hex: '#0A0A0A', name: 'Carbon', role: 'Near-black: dark backgrounds, light-mode text' },
  graphite: { hex: '#1C1C1C', name: 'Graphite', role: 'Secondary surfaces and controls' },
  basalt: { hex: '#9D9792', name: 'Basalt', role: 'Tertiary text and quiet details' },
  papyrus: { hex: '#FFFFFF', name: 'White', role: 'Dark-mode text, light-mode surface (canvas #FFFAF7)' },
  violet: { hex: '#FF422A', name: 'Vivid orange', role: 'Brand primary: actions and focus (text on it: #000000; as text #C42B14 on light, #FF6E58 on dark)' },
  ochre: { hex: '#FFFFFF', name: 'Paper', role: 'Accent: selection and location (#0A0A0A on light)' },
} as const

export const logoColors = {
  ink: '#0A0A0A',
  papyrus: '#FFFFFF',
  white: '#FFFFFF',
  blueOnLight: '#FF422A',
  blueOnDark: '#FF422A',
  carbon: '#0A0A0A',
} as const

/* ------------------------------------------------------------------------ */
/* Typography                                                                */
/* ------------------------------------------------------------------------ */

export const fonts = {
  sans: "'Geist Variable', 'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'Geist Mono Variable', 'Geist Mono', ui-monospace, 'SFMono-Regular', 'Cascadia Code', Menlo, monospace",
}

export interface TypeStep {
  size: string
  lineHeight: string
  tracking: string
  usage: string
}

export const typeScale: Record<string, TypeStep> = {
  // Floor of 12 px: the three smallest steps share it, so nothing on screen is
  // smaller (the names stay because components and exports already use them).
  '3xs': { size: '0.75rem', lineHeight: '1rem', tracking: '0.02em', usage: 'Teclas de atalho e contadores mínimos (nunca texto corrido)' },
  '2xs': { size: '0.75rem', lineHeight: '1rem', tracking: '0.01em', usage: 'Rótulos de inscrição, metadados e contadores' },
  xs: { size: '0.75rem', lineHeight: '1rem', tracking: '0em', usage: 'Legendas, selos e dicas de campo' },
  sm: { size: '0.875rem', lineHeight: '1.25rem', tracking: '-0.003em', usage: 'Texto de leitura e interface: descrições, itens do menu, botões, cartões e tabelas' },
  base: { size: '1rem', lineHeight: '1.5rem', tracking: '-0.006em', usage: 'Texto de destaque e introduções (descrição da página)' },
  md: { size: '1.125rem', lineHeight: '1.625rem', tracking: '-0.011em', usage: 'Títulos de seção (H3) e de diálogo' },
  lg: { size: '1.125rem', lineHeight: '1.625rem', tracking: '-0.014em', usage: 'Texto em destaque (mesmo passo de md)' },
  xl: { size: '1.5rem', lineHeight: '1.875rem', tracking: '-0.018em', usage: 'Títulos de seção da página inicial (H2)' },
  '2xl': { size: '2rem', lineHeight: '2.375rem', tracking: '-0.022em', usage: 'Títulos de página (H1) e números grandes' },
  '3xl': { size: '2.25rem', lineHeight: '2.5rem', tracking: '-0.028em', usage: 'Vitrine (título principal da página inicial no celular)' },
  '4xl': { size: '3rem', lineHeight: '3.25rem', tracking: '-0.032em', usage: 'Vitrine grande (título principal da página inicial)' },
}

export const fontWeights = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const

export const tracking = {
  tighter: '-0.03em',
  tight: '-0.018em',
  normal: '0em',
  wide: '0.04em',
  inscription: '0.12em',
} as const

export const leading = { none: '1', tight: '1.15', snug: '1.3', normal: '1.5', relaxed: '1.65' } as const

/* ------------------------------------------------------------------------ */
/* Space, shape, depth, motion                                               */
/* ------------------------------------------------------------------------ */

/** Base spacing unit. Tailwind's `p-4` = 4 × unit. */
export const spaceUnit = '0.25rem'

/**
 * Control heights — buttons, inputs, selects, tabs share these so a
 * button never looks taller than the field beside it.
 * Tailwind: h-control-md, size-control-sm …
 */
export const controlSizes = { sm: '1.75rem', md: '2rem', lg: '2.5rem' } as const
export const spaceScale = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24] as const

export const radius = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '10px',
  xl: '14px',
  '2xl': '18px',
  full: '9999px',
} as const

export const shadows: Record<ThemeName, Record<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'highlight', string>> = {
  dark: {
    xs: '0 1px 0 0 rgb(0 0 0 / 0.4)',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.5)',
    md: '0 6px 16px -4px rgb(0 0 0 / 0.55), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
    lg: '0 16px 40px -8px rgb(0 0 0 / 0.65), 0 4px 10px -4px rgb(0 0 0 / 0.4)',
    xl: '0 28px 64px -12px rgb(0 0 0 / 0.75), 0 8px 16px -8px rgb(0 0 0 / 0.5)',
    highlight: 'inset 0 1px 0 0 rgb(255 255 255 / 0.04)',
  },
  light: {
    xs: '0 1px 0 0 rgb(26 25 22 / 0.04)',
    sm: '0 1px 2px 0 rgb(26 25 22 / 0.06)',
    md: '0 6px 16px -4px rgb(26 25 22 / 0.10), 0 2px 4px -2px rgb(26 25 22 / 0.06)',
    lg: '0 16px 40px -8px rgb(26 25 22 / 0.14), 0 4px 10px -4px rgb(26 25 22 / 0.06)',
    xl: '0 28px 64px -12px rgb(26 25 22 / 0.20), 0 8px 16px -8px rgb(26 25 22 / 0.08)',
    highlight: 'inset 0 1px 0 0 rgb(255 255 255 / 0.7)',
  },
}

export const borders = { hairline: '1px', strong: '1.5px', focus: '2px' } as const

export const opacity = { disabled: '0.5', subtle: '0.72', overlay: '0.6' } as const

export const motion = {
  duration: { instant: '80ms', fast: '140ms', base: '200ms', slow: '320ms', slower: '480ms' },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.16, 1, 0.3, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    linear: 'linear',
  },
} as const

export const elevation = [
  { level: 0, surface: 'background', shadow: 'none', usage: 'App canvas' },
  { level: 1, surface: 'surface', shadow: 'xs', usage: 'Cards, panels' },
  { level: 2, surface: 'surface-elevated', shadow: 'sm', usage: 'Raised cards, sticky toolbars' },
  { level: 3, surface: 'surface-overlay', shadow: 'lg', usage: 'Menus, popovers, toasts' },
  { level: 4, surface: 'surface-overlay', shadow: 'xl', usage: 'Dialogs, command palette' },
] as const

export const zIndex = { sticky: 20, header: 30, drawer: 40, modal: 50, popover: 60, toast: 70, tooltip: 80 } as const
