/**
 * What the ThemePicker miniatures are painted with. Kept free of React so the
 * rules can be read, copied and tested on their own.
 */

/** The eight colours a miniature uses. Any CSS colour works, including `var(--…)`. */
export interface SchemeColors {
  /** Page background. */
  background: string
  /** Sidebar and top bar. */
  sidebar: string
  /** Card surface. */
  card: string
  /** Hairlines around the card. */
  line: string
  /** Titles. */
  text: string
  /** Secondary lines and the idle menu items. */
  muted: string
  /** The main action: the button. */
  accent: string
  /** What is selected: the active menu item and the logo. */
  select: string
}

export type BaseTheme = 'light' | 'dark'

/** The THOTH tokens, read through `data-theme`: the miniature follows the theme of the element it sits in. */
export const TOKEN_COLORS: SchemeColors = {
  background: 'var(--color-background)',
  sidebar: 'var(--color-background-subtle)',
  card: 'var(--color-surface)',
  line: 'var(--color-border-strong)',
  text: 'var(--color-fg)',
  muted: 'var(--color-fg-subtle)',
  accent: 'var(--color-primary)',
  select: 'var(--color-accent)',
}

/** One painted copy of the miniature. */
export interface SchemeLayer {
  /** The `data-theme` of the copy, so the tokens above resolve to this theme. */
  theme: BaseTheme
  colors: SchemeColors
}

/**
 * The copies a choice needs. “light” and “dark” are one copy painted with the
 * THOTH tokens of that theme, with `overrides` on top for an example scheme.
 * “system” is two copies, dark and light, cut along a diagonal by the
 * component; it takes no overrides.
 */
export function resolveLayers(theme: BaseTheme | 'system' = 'dark', overrides?: Partial<SchemeColors>): SchemeLayer[] {
  if (theme === 'system') {
    return [
      { theme: 'dark', colors: TOKEN_COLORS },
      { theme: 'light', colors: TOKEN_COLORS },
    ]
  }
  const own = Object.fromEntries(Object.entries(overrides ?? {}).filter(([, v]) => typeof v === 'string' && v.trim() !== ''))
  return [{ theme, colors: { ...TOKEN_COLORS, ...own } }]
}

/** The CSS variables the miniature reads. */
export function schemeVariables(colors: SchemeColors): Record<string, string> {
  return {
    '--tp-bg': colors.background,
    '--tp-side': colors.sidebar,
    '--tp-card': colors.card,
    '--tp-line': colors.line,
    '--tp-text': colors.text,
    '--tp-muted': colors.muted,
    '--tp-accent': colors.accent,
    '--tp-select': colors.select,
  }
}

/** The value that counts as chosen: the given one if it exists among the options, otherwise the first option that is not disabled. */
export function chosenValue<V extends string>(options: ReadonlyArray<{ value: V; disabled?: boolean }>, value: V | undefined): V | undefined {
  if (value !== undefined && options.some((o) => o.value === value)) return value
  return options.find((o) => !o.disabled)?.value
}
