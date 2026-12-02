import { createBrandTokenSet, serifFont, type TokenSet } from './token-set'

/**
 * Marcas de exemplo por segmento (café, viagens, esporte) para trocar na prévia dos modelos de tela.
 * Mudam a paleta, e em alguns casos os cantos e a fonte; o conteúdo da tela continua o mesmo.
 * Partem do conjunto da marca THOTH: o que não aparece aqui fica igual.
 */
type Palette = Partial<Record<string, string>>

interface Segment {
  id: string
  name: string
  description: string
  dark: Palette
  light: Palette
  radius?: number[]
  serif?: boolean
}

const segments: Segment[] = [
  {
    id: 'segmento-cafe',
    name: 'Café',
    description: 'Tons de grão torrado e caramelo, cantos suaves e letras serifadas.',
    dark: { background: '#1A1410', 'background-subtle': '#211A14', surface: '#281F18', 'surface-elevated': '#33281F', 'surface-overlay': '#3B2F25', muted: '#33281F', border: '#3D3126', 'border-strong': '#54442F', primary: '#D9A066', 'primary-hover': '#E6B785', 'primary-fg': '#1A1410', 'primary-emphasis': '#E6B785' },
    light: { background: '#FBF6EE', 'background-subtle': '#F4ECDF', surface: '#FFFBF5', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#EFE4D3', border: '#E4D6BF', 'border-strong': '#CDB997', primary: '#B5651D', 'primary-hover': '#9C5517', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#8A4A12' },
    radius: [4, 6, 10, 14, 18, 22],
    serif: true,
  },
  {
    id: 'segmento-viagens',
    name: 'Viagens',
    description: 'Azul de mar e céu, com cantos bem arredondados.',
    dark: { background: '#0C1A24', 'background-subtle': '#10212D', surface: '#142A38', 'surface-elevated': '#1B3647', 'surface-overlay': '#21425A', muted: '#1B3647', border: '#26475C', 'border-strong': '#34627E', primary: '#3FC1D9', 'primary-hover': '#6AD3E6', 'primary-fg': '#06222B', 'primary-emphasis': '#6AD3E6' },
    light: { background: '#F2F8FB', 'background-subtle': '#E8F1F6', surface: '#FFFFFF', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E1EDF3', border: '#CFE0EA', 'border-strong': '#A9C6D6', primary: '#0E7C97', 'primary-hover': '#0B6A82', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#0A6178' },
    radius: [8, 12, 16, 20, 24, 28],
  },
  {
    id: 'segmento-esporte',
    name: 'Esporte',
    description: 'Verde elétrico sobre fundo escuro, cantos retos e firmes.',
    dark: { background: '#0E140F', 'background-subtle': '#121A13', surface: '#172118', 'surface-elevated': '#1F2C20', 'surface-overlay': '#263527', muted: '#1F2C20', border: '#2B3D2D', 'border-strong': '#3D573F', primary: '#A3E635', 'primary-hover': '#BDF15F', 'primary-fg': '#10200A', 'primary-emphasis': '#BDF15F' },
    light: { background: '#F6F9F1', 'background-subtle': '#EDF3E4', surface: '#FFFFFF', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E6EEDA', border: '#D5E1C3', 'border-strong': '#B2C79A', primary: '#3F7D0B', 'primary-hover': '#356A09', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#2F5E08' },
    radius: [1, 2, 3, 4, 6, 8],
  },
]

const RADIUS_KEYS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const

/** Os conjuntos por segmento, prontos para a prévia (nunca são salvos nem aparecem no Sistema de design). */
export function segmentTokenSets(): TokenSet[] {
  return segments.map((seg) => {
    const base = createBrandTokenSet()
    const colors = { dark: { ...base.colors.dark, ...seg.dark }, light: { ...base.colors.light, ...seg.light } } as TokenSet['colors']
    const radius = { ...base.radius }
    if (seg.radius) RADIUS_KEYS.forEach((k, i) => (radius[k] = seg.radius![i]))
    return {
      ...base,
      id: seg.id,
      name: seg.name,
      description: seg.description,
      colors,
      radius,
      typography: seg.serif ? { ...base.typography, sans: serifFont.stack } : base.typography,
    }
  })
}

export const isSegmentSet = (id: string) => segments.some((s) => s.id === id)
