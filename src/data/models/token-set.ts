import {
  borders,
  colorTokenNames,
  colors,
  fonts,
  opacity,
  radius,
  shadows,
  spaceUnit,
  typeScale,
  type ColorScale,
  type ThemeName,
} from '@brand/tokens/source'

export type RadiusKey = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
export type ShadowKey = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export const radiusKeys: RadiusKey[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
export const shadowKeys: ShadowKey[] = ['xs', 'sm', 'md', 'lg', 'xl']
export const typeStepKeys = Object.keys(typeScale)

export interface TypeStepValue {
  /** px */
  size: number
  /** px */
  lineHeight: number
  /** em */
  tracking: number
}

export interface TokenSet {
  id: string
  name: string
  description: string
  builtIn?: boolean
  colors: Record<ThemeName, ColorScale>
  typography: { sans: string; mono: string; scale: Record<string, TypeStepValue> }
  spacing: { unit: number }
  radius: Record<RadiusKey, number>
  shadows: Record<ThemeName, Record<ShadowKey, string>>
  borders: { hairline: number }
  opacity: { disabled: number }
  createdAt: string
  updatedAt: string
}

export const BRAND_TOKEN_SET_ID = 'thoth'

export interface FontOption {
  id: string
  label: string
  stack: string
}

/** Only fonts that are bundled or guaranteed by the OS — previews stay truthful offline. */
export const sansFonts: FontOption[] = [
  { id: 'geist', label: 'Geist', stack: fonts.sans },
  { id: 'system', label: 'Fonte do sistema', stack: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  { id: 'humanist', label: 'Humanista', stack: "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', source-sans-pro, sans-serif" },
  { id: 'serif', label: 'Serifada transicional', stack: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif" },
]

/** A fonte serifada das marcas de exemplo por segmento. */
export const serifFont = sansFonts.find((f) => f.id === 'serif')!

export const monoFonts: FontOption[] = [
  { id: 'geist-mono', label: 'Geist Mono', stack: fonts.mono },
  { id: 'system-mono', label: 'Monoespaçada do sistema', stack: "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace" },
]

const remToPx = (v: string) => (v.endsWith('rem') ? parseFloat(v) * 16 : parseFloat(v))
const emToNum = (v: string) => parseFloat(v)

export function createBrandTokenSet(): TokenSet {
  const stamp = '2026-11-14T00:00:00.000Z'
  return {
    id: BRAND_TOKEN_SET_ID,
    name: 'THOTH',
    description: 'O sistema da marca: Carbon, Papyrus, Egyptian Blue e Ochre.',
    builtIn: true,
    colors: { dark: { ...colors.dark }, light: { ...colors.light } },
    typography: {
      sans: fonts.sans,
      mono: fonts.mono,
      scale: Object.fromEntries(
        Object.entries(typeScale).map(([k, v]) => [
          k,
          { size: remToPx(v.size), lineHeight: remToPx(v.lineHeight), tracking: emToNum(v.tracking) },
        ]),
      ),
    },
    spacing: { unit: remToPx(spaceUnit) },
    radius: Object.fromEntries(radiusKeys.map((k) => [k, parseFloat(radius[k])])) as Record<RadiusKey, number>,
    shadows: {
      dark: Object.fromEntries(shadowKeys.map((k) => [k, shadows.dark[k]])) as Record<ShadowKey, string>,
      light: Object.fromEntries(shadowKeys.map((k) => [k, shadows.light[k]])) as Record<ShadowKey, string>,
    },
    borders: { hairline: parseFloat(borders.hairline) },
    opacity: { disabled: parseFloat(opacity.disabled) },
    createdAt: stamp,
    updatedAt: stamp,
  }
}

const px = (n: number) => `${+n.toFixed(3)}px`

/** CSS custom properties for one theme — applied inline to preview scopes. */
export function tokenSetToVars(set: TokenSet, theme: ThemeName): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const name of colorTokenNames) vars[`--color-${name}`] = set.colors[theme][name]
  vars['--font-sans'] = set.typography.sans
  vars['--font-mono'] = set.typography.mono
  for (const [k, v] of Object.entries(set.typography.scale)) {
    vars[`--text-${k}`] = px(v.size)
    vars[`--text-${k}--line-height`] = px(v.lineHeight)
    vars[`--text-${k}--letter-spacing`] = `${v.tracking}em`
  }
  vars['--spacing'] = px(set.spacing.unit)
  for (const k of radiusKeys) vars[`--radius-${k}`] = px(set.radius[k])
  for (const k of shadowKeys) vars[`--shadow-${k}`] = set.shadows[theme][k]
  vars['--border-hairline'] = px(set.borders.hairline)
  vars['--opacity-disabled'] = String(set.opacity.disabled)
  return vars
}

const block = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`

export function tokenSetToCss(set: TokenSet): string {
  // The name goes in a comment: it must not be able to close it.
  const title = set.name.replace(/\s+/g, ' ').replace(/\*\//g, '* /')
  const dark = tokenSetToVars(set, 'dark')
  const light = tokenSetToVars(set, 'light')
  const themeKeys = (k: string) => k.startsWith('--color-') || k.startsWith('--shadow-')
  const shared = Object.fromEntries(Object.entries(dark).filter(([k]) => !themeKeys(k)))
  const darkOnly = Object.fromEntries(Object.entries(dark).filter(([k]) => themeKeys(k)))
  const lightOnly = Object.fromEntries(Object.entries(light).filter(([k]) => themeKeys(k)))
  return [
    `/* ${title}: tokens de design exportados do Sistema de design do THOTH */`,
    block(':root', shared),
    block(":root,\n[data-theme='dark']", { 'color-scheme': 'dark', ...darkOnly }),
    block("[data-theme='light']", { 'color-scheme': 'light', ...lightOnly }),
  ].join('\n\n')
}

export function tokenSetToJson(set: TokenSet): string {
  const { id: _id, builtIn: _b, createdAt: _c, updatedAt: _u, ...rest } = set
  return JSON.stringify({ $name: set.name, ...rest }, null, 2)
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** A finite number from `min` up (a size, never negative). */
const isAtLeast = (v: unknown, min: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min
/** Text that goes into a CSS declaration as is: it can't end the declaration or the block. */
export const isCssValue = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '' && !/[;{}\\<>]/.test(v)

/**
 * Whether a value read from outside (an imported file, saved data) is a whole
 * token set that can be drawn and exported: every token present, numbers
 * finite and not negative, colours in #RRGGBB, text safe to put in CSS.
 */
export function isTokenSet(value: unknown): value is TokenSet {
  const v = value as Record<string, unknown>
  if (!isObject(v) || typeof v.name !== 'string' || !v.name.trim()) return false
  const { colors: c, typography: t, spacing, radius: r, shadows: s, borders, opacity } = v
  if (!isObject(c) || !isObject(t) || !isObject(spacing) || !isObject(r) || !isObject(s) || !isObject(borders) || !isObject(opacity)) return false
  for (const theme of ['dark', 'light'] as const) {
    const scale = c[theme]
    const shadow = s[theme]
    if (!isObject(scale) || !isObject(shadow)) return false
    if (!colorTokenNames.every((n) => typeof scale[n] === 'string' && /^#[0-9a-f]{6}$/i.test(scale[n] as string))) return false
    if (!shadowKeys.every((k) => isCssValue(shadow[k]))) return false
  }
  if (!isCssValue(t.sans) || !isCssValue(t.mono) || !isObject(t.scale)) return false
  const scale = t.scale
  const steps = Object.keys(scale)
  if (!typeStepKeys.every((k) => steps.includes(k)) || !steps.every((k) => /^[\w-]+$/.test(k))) return false
  for (const k of steps) {
    const step = scale[k]
    if (!isObject(step) || !isAtLeast(step.size, 0) || !isAtLeast(step.lineHeight, 0) || typeof step.tracking !== 'number' || !Number.isFinite(step.tracking)) return false
  }
  if (!isAtLeast(spacing.unit, 0)) return false
  if (!radiusKeys.every((k) => isAtLeast(r[k], 0))) return false
  if (!isAtLeast(borders.hairline, 0)) return false
  return isAtLeast(opacity.disabled, 0) && (opacity.disabled as number) <= 1
}

/**
 * Keeps only the fields of a token set (an imported file may carry others,
 * like the `$name` the JSON export adds) and gives it a fresh identity.
 */
export function pickTokenSet(set: TokenSet): Omit<TokenSet, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name: set.name.trim(),
    description: typeof set.description === 'string' ? set.description : '',
    colors: structuredClone(set.colors),
    typography: structuredClone(set.typography),
    spacing: { unit: set.spacing.unit },
    radius: structuredClone(set.radius),
    shadows: structuredClone(set.shadows),
    borders: { hairline: set.borders.hairline },
    opacity: { disabled: set.opacity.disabled },
  }
}

/** File name for an export: the set's name without accents or symbols. */
export function tokenSetSlug(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'tokens'
}
