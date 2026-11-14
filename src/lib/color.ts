/** Colour helpers for the Design System Studio (contrast, parsing). */

export function normalizeHex(input: string): string | null {
  let v = input.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(v)) return null
  return `#${v.toUpperCase()}`
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const n = normalizeHex(hex)
  if (!n) return null
  const int = parseInt(n.slice(1), 16)
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255]
}

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string): number {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

export type ContrastGrade = 'AAA' | 'AA' | 'AA Large' | 'Fail'

export function contrastGrade(ratio: number): ContrastGrade {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Fail'
}

/** Pick black or white text for a background. */
export function readableOn(hex: string): '#FFFFFF' | '#0B0B0A' {
  return contrastRatio(hex, '#FFFFFF') >= contrastRatio(hex, '#0B0B0A') ? '#FFFFFF' : '#0B0B0A'
}

export function hexToHsl(hex: string): [number, number, number] {
  const rgb = hexToRgb(hex) ?? [0, 0, 0]
  const [r, g, b] = rgb.map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, Math.round(l * 100)]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)]
}
