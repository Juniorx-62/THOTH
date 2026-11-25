import { contrastRatio, normalizeHex, readableOn } from '~/lib/color'

/**
 * Identidade visual do site: escolha de uma das identidades (src/styles/identities.css)
 * e ajustes finos por cima (arredondamento, voz dos títulos, cor de ação).
 * Tudo fica no navegador de quem escolheu (localStorage) e é aplicado no <html>.
 */

export const IDENTITY_KEY = 'thoth.identity'
export const TWEAKS_KEY = 'thoth.tweaks'
export const DEFAULT_IDENTITY = 'g'

export type IdentityId = 'atual' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l'
export type TitleVoice = 'identidade' | 'serifa' | 'sem-serifa'
export interface Tweaks {
  /** Arredondamento médio em px (0 a 24). Ausente = o da identidade. */
  radius?: number
  title?: TitleVoice
  /** Cor de ação (#rrggbb). Ausente = a da identidade. */
  primary?: string
}

/** [fundo, superfície, ação, destaque] em cada tema, só para as amostras do painel. */
type Swatch = [string, string, string, string]
export interface IdentityInfo {
  id: IdentityId
  name: string
  about: string
  dark: Swatch
  light: Swatch
}

export const IDENTITIES: IdentityInfo[] = [
  { id: 'g', name: 'Escriba', about: 'Pergaminho e tinta, títulos serifados, régua graduada. Padrão.', dark: ['#12110e', '#1b1915', '#efe9db', '#ff7a55'], light: ['#f4f0e6', '#fbf9f3', '#17150f', '#c23a1d'] },
  { id: 'atual', name: 'Violeta e ouro', about: 'Visual anterior: neutros quentes, violeta na ação, ouro na seleção.', dark: ['#141316', '#1e1b20', '#8e7cf8', '#e3b25c'], light: ['#f6f1e6', '#fffdf8', '#5b43d6', '#8a5f0f'] },
  { id: 'a', name: 'Editorial', about: 'Grafite, marfim e violeta, com títulos serifados.', dark: ['#141316', '#1e1b20', '#8e7cf8', '#e3b25c'], light: ['#f6f1e6', '#fffdf8', '#5b43d6', '#8a5f0f'] },
  { id: 'b', name: 'Clara', about: 'Areia, carvão e verde ácido. Cantos generosos.', dark: ['#141510', '#1d1f17', '#c5f135', '#2dd4bf'], light: ['#eee8da', '#f8f4ea', '#c5f135', '#0d6f68'] },
  { id: 'c', name: 'Técnica', about: 'Preto azulado, branco e ciano, com âmbar de apoio.', dark: ['#070b12', '#0e1420', '#22d3ee', '#ffb547'], light: ['#f4f7fb', '#ffffff', '#0e7490', '#a15c00'] },
  { id: 'd', name: 'Ouro moderno', about: 'Tinta quente com ouro na ação e violeta de apoio.', dark: ['#141210', '#1e1a16', '#e3b25c', '#a895ff'], light: ['#f7f2e8', '#fffdf8', '#e3b25c', '#5b43d6'] },
  { id: 'e', name: 'Aurora', about: 'Tinta violeta, violeta vivo e menta.', dark: ['#0e0b18', '#181429', '#9b7bff', '#5eead4'], light: ['#f6f3ff', '#ffffff', '#5b3fd9', '#0d6f68'] },
  { id: 'f', name: 'Neutro suave', about: 'Pedra quente, violeta contido e ouro queimado.', dark: ['#1c1a18', '#252320', '#a798f5', '#d9b06a'], light: ['#f3efe8', '#fbf9f5', '#6f5bd8', '#8f5f1a'] },
  { id: 'h', name: 'Lima', about: 'Lima, verde-floresta e menta.', dark: ['#0a1a09', '#112c0f', '#c9fa64', '#2dd4b0'], light: ['#f4f7e9', '#fcfdf7', '#c9fa64', '#0b7a66'] },
  { id: 'i', name: 'Violeta e amarelo', about: 'Violeta profundo com amarelo na ação.', dark: ['#0f0620', '#1b0d38', '#fdeb14', '#a974ff'], light: ['#f3f0fa', '#ffffff', '#6410c9', '#7a6200'] },
  { id: 'j', name: 'Ciano e rosa', about: 'Ciano gelado com rosa vivo na ação.', dark: ['#061418', '#0e252b', '#ec3f97', '#40c3d6'], light: ['#eefafc', '#ffffff', '#ec3f97', '#0a7886'] },
  { id: 'k', name: 'Magenta e preto', about: 'Preto puro, branco e um magenta só.', dark: ['#000000', '#0e0e0e', '#ff169c', '#ffffff'], light: ['#ffffff', '#ffffff', '#d6007f', '#000000'] },
  { id: 'l', name: 'Laranja vivo', about: 'Laranja-vermelho, branco e preto.', dark: ['#0a0a0a', '#171717', '#ff422a', '#ffffff'], light: ['#fffaf7', '#ffffff', '#ff422a', '#0a0a0a'] },
]

const safe = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string | null) {
    try {
      if (value === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, value)
    } catch {
      /* sem armazenamento: vale só nesta visita */
    }
  },
}

export function getIdentity(): IdentityId {
  const v = safe.get(IDENTITY_KEY)
  return v && IDENTITIES.some((i) => i.id === v) ? (v as IdentityId) : DEFAULT_IDENTITY
}

export function setIdentity(id: IdentityId) {
  safe.set(IDENTITY_KEY, id)
  const root = document.documentElement
  if (id === 'atual') delete root.dataset.identity
  else root.dataset.identity = id
  applyTweaks(getTweaks())
}

export function getTweaks(): Tweaks {
  try {
    const raw = safe.get(TWEAKS_KEY)
    const t = raw ? (JSON.parse(raw) as Tweaks) : {}
    return {
      radius: typeof t.radius === 'number' ? Math.max(0, Math.min(24, t.radius)) : undefined,
      title: t.title === 'serifa' || t.title === 'sem-serifa' ? t.title : undefined,
      primary: typeof t.primary === 'string' ? (normalizeHex(t.primary) ?? undefined) : undefined,
    }
  } catch {
    return {}
  }
}

export function saveTweaks(next: Tweaks) {
  const clean: Tweaks = {}
  if (next.radius !== undefined) clean.radius = next.radius
  if (next.title && next.title !== 'identidade') clean.title = next.title
  if (next.primary) clean.primary = next.primary
  safe.set(TWEAKS_KEY, Object.keys(clean).length ? JSON.stringify(clean) : null)
  applyTweaks(clean)
}

const RADIUS_STEPS: [string, number][] = [
  ['xs', 0.25],
  ['sm', 0.4],
  ['md', 0.5],
  ['lg', 0.65],
  ['xl', 0.85],
  ['2xl', 1.2],
]
const ACTION_VARS = ['--color-primary', '--color-primary-hover', '--color-primary-fg', '--color-primary-emphasis', '--color-ring']

const mixHex = (a: string, b: string, t: number) => {
  const pa = a.slice(1).match(/../g)!.map((h) => parseInt(h, 16))
  const pb = b.slice(1).match(/../g)!.map((h) => parseInt(h, 16))
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

/** Aplica os ajustes no <html>. Idempotente: pode rodar de novo quando o tema muda. */
export function applyTweaks(t: Tweaks) {
  const root = document.documentElement
  const s = root.style
  if (t.radius === undefined) for (const [k] of RADIUS_STEPS) s.removeProperty(`--radius-${k}`)
  else for (const [k, f] of RADIUS_STEPS) s.setProperty(`--radius-${k}`, `${Math.round(t.radius * 2 * f * 10) / 10}px`)

  if (t.title) root.dataset.title = t.title
  else delete root.dataset.title

  for (const v of ACTION_VARS) s.removeProperty(v)
  if (t.primary) {
    const bg = normalizeHex(getComputedStyle(root).getPropertyValue('--color-background').trim()) ?? '#000000'
    const dark = root.dataset.theme !== 'light'
    // texto de destaque (links, seleção): empurra a cor até 4,5:1 sobre o fundo atual
    let emphasis = t.primary
    for (let i = 0; i < 20 && contrastRatio(emphasis, bg) < 4.5; i++) emphasis = mixHex(emphasis, dark ? '#ffffff' : '#000000', 0.08)
    s.setProperty('--color-primary', t.primary)
    s.setProperty('--color-primary-hover', mixHex(t.primary, dark ? '#ffffff' : '#000000', 0.12))
    s.setProperty('--color-primary-fg', readableOn(t.primary))
    s.setProperty('--color-primary-emphasis', emphasis)
    s.setProperty('--color-ring', emphasis)
  }
}

let watching = false
/** Reaplica os ajustes quando o tema ou a identidade mudam (a cor de destaque depende do fundo). */
export function startIdentityWatch() {
  if (watching || typeof MutationObserver === 'undefined') return
  watching = true
  new MutationObserver(() => applyTweaks(getTweaks())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-identity'] })
  applyTweaks(getTweaks())
}
