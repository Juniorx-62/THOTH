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
  const dark = tokenSetToVars(set, 'dark')
  const light = tokenSetToVars(set, 'light')
  const themeKeys = (k: string) => k.startsWith('--color-') || k.startsWith('--shadow-')
  const shared = Object.fromEntries(Object.entries(dark).filter(([k]) => !themeKeys(k)))
  const darkOnly = Object.fromEntries(Object.entries(dark).filter(([k]) => themeKeys(k)))
  const lightOnly = Object.fromEntries(Object.entries(light).filter(([k]) => themeKeys(k)))
  return [
    `/* ${set.name}: tokens de design exportados do Sistema de design do THOTH */`,
    block(':root', shared),
    block(":root,\n[data-theme='dark']", { 'color-scheme': 'dark', ...darkOnly }),
    block("[data-theme='light']", { 'color-scheme': 'light', ...lightOnly }),
  ].join('\n\n')
}

export function tokenSetToJson(set: TokenSet): string {
  const { id: _id, builtIn: _b, createdAt: _c, updatedAt: _u, ...rest } = set
  return JSON.stringify({ $name: set.name, ...rest }, null, 2)
}

/** Basic structural validation for imported token sets. */
export function isTokenSet(value: unknown): value is TokenSet {
  const v = value as TokenSet
  return (
    !!v &&
    typeof v.name === 'string' &&
    !!v.colors?.dark &&
    !!v.colors?.light &&
    colorTokenNames.every((n) => typeof v.colors.dark[n] === 'string' && typeof v.colors.light[n] === 'string') &&
    !!v.typography?.scale &&
    typeof v.spacing?.unit === 'number' &&
    !!v.radius &&
    !!v.shadows?.dark
  )
}
