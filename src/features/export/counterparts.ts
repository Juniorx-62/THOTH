/**
 * React components (and screens) whose UI pattern also exists in the Orthos UI.
 *
 * This is the only hand-kept table of the export layer: which Orthos UI piece
 * gives an HTML, CSS and JS implementation of the same pattern. It is not a
 * line-by-line translation — the Orthos UI has its own look (--ac-* tokens) and
 * option names — and the panel says so. A pair belongs here only when the Kit
 * piece covers the component's main behaviour; partial matches stay out.
 */
export interface KitCounterpart {
  /** Orthos UI item id. */
  kit: string
  /** What differs, beyond the look and the option names (shown with the code). */
  note?: string
}

export const componentToKit: Record<string, KitCounterpart> = {
  button: { kit: 'button' },
  'toggle-group': { kit: 'toggle' },
  'text-field': { kit: 'input' },
  'otp-input': { kit: 'otp' },
  'number-field': { kit: 'number' },
  'password-field': { kit: 'password' },
  'money-input': { kit: 'money' },
  'phone-field': {
    kit: 'phone',
    note: 'No Orthos UI, o número, o DDI e o país vão em três campos ocultos separados; aqui o formulário recebe um só, no formato internacional (+55…).',
  },
  slider: { kit: 'slider' },
  dropzone: { kit: 'dropzone', note: 'O envio no Orthos UI é simulado: ligue-o ao seu servidor.' },
  'date-picker': { kit: 'datepicker', note: 'Para escolher um período, o Orthos UI tem um componente à parte: Intervalo de datas.' },
  'save-bar': { kit: 'dirty' },
  select: { kit: 'select', note: 'No Orthos UI, a lista é desenhada sobre um <select> nativo.' },
  combobox: { kit: 'combobox' },
  'tag-input': { kit: 'people' },
  checkbox: { kit: 'choice', note: 'O Orthos UI junta caixa de seleção, rádio e interruptor num só componente.' },
  'radio-group': { kit: 'choice', note: 'O Orthos UI junta caixa de seleção, rádio e interruptor num só componente.' },
  switch: { kit: 'choice', note: 'O Orthos UI junta caixa de seleção, rádio e interruptor num só componente.' },
  'segmented-control': { kit: 'segmented' },
  'choice-cards': { kit: 'choice-cards' },
  'status-badge': { kit: 'badge' },
  kbd: { kit: 'badge', note: 'No Orthos UI, as teclas ficam no componente Selo e tecla.' },
  avatar: { kit: 'avatar' },
  alert: { kit: 'alert' },
  'banner-queue': { kit: 'banners' },
  card: { kit: 'collapsible' },
  'stat-card': { kit: 'stats' },
  dialog: { kit: 'dialog' },
  confirm: { kit: 'confirm', note: 'No Orthos UI, Orthos.confirm() monta o diálogo e devolve uma promessa.' },
  drawer: { kit: 'sheet' },
  tooltip: { kit: 'tooltip' },
  popover: { kit: 'popover' },
  'hover-card': { kit: 'popover', note: 'No Orthos UI, o cartão de prévia fica no componente Balão e cartão de prévia.' },
  'guided-tour': { kit: 'tour' },
  toast: { kit: 'toast', note: 'No Orthos UI, os avisos são criados por Orthos.toast({ … }).' },
  'data-table': { kit: 'table' },
  tabs: { kit: 'tabs' },
  accordion: { kit: 'accordion' },
  'dropdown-menu': { kit: 'menu' },
  'context-menu': { kit: 'contextmenu' },
  'breadcrumbs-pagination': { kit: 'breadcrumb' },
  'command-palette': {
    kit: 'command',
    note: 'No Orthos UI, a paleta é uma lista com grupos por título, sem as bolhas que filtram nem o efeito de gota; o atalho Ctrl K é registrado pela página.',
  },
  stepper: { kit: 'stepper' },
  timeline: { kit: 'timeline' },
  sidebar: { kit: 'sidebar' },
  spinner: { kit: 'progress', note: 'No Orthos UI, os indicadores de espera ficam no componente Progresso e carregamento.' },
  progress: { kit: 'progress' },
  'progress-ring': { kit: 'progress', note: 'No Orthos UI, o anel fica no componente Progresso e carregamento.' },
  skeleton: { kit: 'skeleton', note: 'O esqueleto do Orthos UI é gerado medindo a interface real.' },
  'empty-state': { kit: 'empty' },
  'bar-chart': { kit: 'charts', note: 'No Orthos UI, barras, área e meta ficam juntas em Gráficos.' },
  'line-chart': { kit: 'charts', note: 'No Orthos UI, barras, área e meta ficam juntas em Gráficos.' },
  carousel: { kit: 'carousel' },
}

/*
 * Components with no Orthos UI counterpart, and why (ADR 0027):
 * - filter-bar: the Orthos UI "Tabela de dados" has a single status filter on a
 *   native-style select, with no facets, counts, chips or "clear all"; that is a
 *   partial match, so it stays out. Its HTML side is queued as native HTML to be
 *   written in THOTH (the behaviour is the piece; a static capture would not filter).
 */

export const layoutToKit: Record<string, KitCounterpart> = {
  'dashboard-overview': { kit: 'tpl-dashboard' },
  'auth-split': { kit: 'tpl-login' },
  checkout: { kit: 'tpl-checkout' },
  pricing: { kit: 'tpl-pricing' },
  'error-pages': { kit: 'result' },
}

/** Kit item → the React components that implement the same pattern. */
export function reactForKit(kitId: string): string[] {
  return Object.entries(componentToKit)
    .filter(([, c]) => c.kit === kitId)
    .map(([id]) => id)
}

/** Kit item → React screens with the same purpose. */
export function layoutsForKit(kitId: string): string[] {
  return Object.entries(layoutToKit)
    .filter(([, c]) => c.kit === kitId)
    .map(([id]) => id)
}
