/**
 * Cores do tema escuro do THOTH (brand/tokens/colors.css) que os controles de cor oferecem: os portes escrevem
 * o valor direto no CSS e no JavaScript, porque a página exportada não carrega os tokens.
 */
export const TONES: Record<string, string> = {
  fg: '#F6F6F0',
  primary: '#FFF21A',
  'primary-emphasis': '#FFF21A',
  accent: '#A668FF',
  info: '#6FB3E0',
  success: '#5CC48F',
  warning: '#FF9A3D',
  error: '#FF5C7C',
  'chart-1': '#FFF21A',
  'chart-2': '#A668FF',
  'chart-3': '#5EEAD4',
  'chart-4': '#FF8AB3',
  'chart-5': '#9A9A94',
}

/** A cor de um controle, ou a de reserva quando o valor não é uma das cores conhecidas. */
export const tone = (value: unknown, fallback = 'primary') => TONES[String(value)] ?? TONES[fallback]
