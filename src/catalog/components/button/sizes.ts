import type { ButtonSize } from './Button'

/** Name of each size in the Playground panel. Typed on `ButtonSize`, so a new size will not compile until it gets one. */
const BUTTON_SIZE_LABELS: Record<ButtonSize, string> = {
  sm: 'Pequeno',
  md: 'Médio',
  lg: 'Grande',
  icon: 'Só ícone',
  'icon-sm': 'Só ícone pequeno',
}

/** Options of the "Tamanho" control, one per size the button accepts. */
export const BUTTON_SIZE_OPTIONS = (Object.keys(BUTTON_SIZE_LABELS) as ButtonSize[]).map((value) => ({ value, label: BUTTON_SIZE_LABELS[value] }))

/** Sizes that draw only the icon (no label). */
export const isIconSize = (size: ButtonSize) => size === 'icon' || size === 'icon-sm'
