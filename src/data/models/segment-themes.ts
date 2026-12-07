import { createBrandTokenSet, serifFont, type TokenSet } from './token-set'

/**
 * Marcas de exemplo por segmento (café, viagens, esporte, ateliê, bem-estar e produto digital) para
 * trocar na prévia dos modelos de tela. Mudam a paleta (fundos, texto, ação, destaque e foco), e em
 * alguns casos os cantos e a fonte; o conteúdo da tela continua o mesmo. Partem do conjunto da marca
 * THOTH: o que não aparece aqui fica igual (por exemplo as cores de sucesso, aviso e erro).
 * Cada paleta passa no contraste AA nos dois temas: o teste segment-themes.test.ts confere.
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
    description: 'Grão torrado e caramelo sobre creme, com ameixa no destaque, cantos suaves e letras serifadas.',
    dark: { background: '#1A1410', 'background-subtle': '#211A14', surface: '#281F18', 'surface-elevated': '#33281F', 'surface-overlay': '#3B2F25', muted: '#33281F', border: '#3D3126', 'border-strong': '#8A7560', fg: '#F5EDE3', 'fg-muted': '#CDBFAE', 'fg-subtle': '#AE9D89', primary: '#D9A066', 'primary-hover': '#E6B785', 'primary-fg': '#1A1410', 'primary-emphasis': '#E6B785', accent: '#C9A6E0', 'accent-fg': '#1E1424', ring: '#E6B785' },
    light: { background: '#FBF6EE', 'background-subtle': '#F4ECDF', surface: '#FFFBF5', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#EFE4D3', border: '#E4D6BF', 'border-strong': '#94805F', fg: '#21180F', 'fg-muted': '#4F4235', 'fg-subtle': '#6A5A48', primary: '#9C5517', 'primary-hover': '#86480F', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#8A4A12', accent: '#6E4A8C', 'accent-fg': '#FFFFFF', ring: '#8A4A12' },
    radius: [4, 6, 10, 14, 18, 22],
    serif: true,
  },
  {
    id: 'segmento-viagens',
    name: 'Viagens',
    description: 'Verde-mar suave sobre areia clara, com coral no destaque e cantos bem arredondados.',
    dark: { background: '#0F1719', 'background-subtle': '#131C1F', surface: '#172226', 'surface-elevated': '#1E2B30', 'surface-overlay': '#243439', muted: '#1E2B30', border: '#2A3A40', 'border-strong': '#66808A', fg: '#EEF3F2', 'fg-muted': '#B8C7C6', 'fg-subtle': '#93A7A8', primary: '#7CC4C9', 'primary-hover': '#9AD3D7', 'primary-fg': '#0B1A1C', 'primary-emphasis': '#9AD3D7', accent: '#E8B48C', 'accent-fg': '#24160C', ring: '#9AD3D7' },
    light: { background: '#F6F4EF', 'background-subtle': '#EEEBE3', surface: '#FFFFFF', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E8E5DC', border: '#DAD6CB', 'border-strong': '#7F8B88', fg: '#14201F', 'fg-muted': '#3F4D4C', 'fg-subtle': '#56656A', primary: '#1F6A72', 'primary-hover': '#185A61', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#1A5E66', accent: '#9A4E22', 'accent-fg': '#FFFFFF', ring: '#1A5E66' },
    radius: [8, 12, 16, 20, 24, 28],
  },
  {
    id: 'segmento-esporte',
    name: 'Esporte',
    description: 'Grafite com um só acento laranja-sinal, alto contraste e cantos retos e firmes.',
    dark: { background: '#121212', 'background-subtle': '#171717', surface: '#1D1D1C', 'surface-elevated': '#262625', 'surface-overlay': '#2E2E2C', muted: '#262625', border: '#363634', 'border-strong': '#7C7C78', fg: '#F4F4F1', 'fg-muted': '#C2C2BC', 'fg-subtle': '#A0A09A', primary: '#FF6B2C', 'primary-hover': '#FF8650', 'primary-fg': '#140A04', 'primary-emphasis': '#FF8650', accent: '#E9E9E4', 'accent-fg': '#121212', ring: '#FF8650' },
    light: { background: '#F5F5F2', 'background-subtle': '#ECECE8', surface: '#FFFFFF', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E6E6E1', border: '#D6D6D0', 'border-strong': '#80807A', fg: '#121212', 'fg-muted': '#40403C', 'fg-subtle': '#5C5C57', primary: '#C2410C', 'primary-hover': '#A8380A', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#A8380A', accent: '#1D1D1C', 'accent-fg': '#FFFFFF', ring: '#A8380A' },
    radius: [1, 2, 3, 4, 6, 8],
  },
  {
    id: 'segmento-atelie',
    name: 'Ateliê',
    description: 'Papel quase branco e tinta, com terracota na ação e azul-ardósia no destaque: editorial e calmo.',
    dark: { background: '#161514', 'background-subtle': '#1B1A18', surface: '#211F1D', 'surface-elevated': '#2A2825', 'surface-overlay': '#32302C', muted: '#2A2825', border: '#3A3733', 'border-strong': '#827C73', fg: '#F3F0EA', 'fg-muted': '#C7C1B7', 'fg-subtle': '#A69F94', primary: '#E59572', 'primary-hover': '#EEAD90', 'primary-fg': '#1E0F08', 'primary-emphasis': '#EEAD90', accent: '#B9C4D6', 'accent-fg': '#151A22', ring: '#EEAD90' },
    light: { background: '#F4F2ED', 'background-subtle': '#ECE9E2', surface: '#FBFAF7', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E6E2D9', border: '#D9D4C9', 'border-strong': '#857E72', fg: '#1C1A17', 'fg-muted': '#47423B', 'fg-subtle': '#625C52', primary: '#A9471F', 'primary-hover': '#913C19', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#913C19', accent: '#3D4F6E', 'accent-fg': '#FFFFFF', ring: '#913C19' },
    radius: [2, 3, 6, 8, 12, 16],
  },
  {
    id: 'segmento-bem-estar',
    name: 'Bem-estar',
    description: 'Sálvia e oliva dessaturadas, com mel no destaque e cantos macios.',
    dark: { background: '#131612', 'background-subtle': '#171B16', surface: '#1C211B', 'surface-elevated': '#242A22', 'surface-overlay': '#2B3229', muted: '#242A22', border: '#333B31', 'border-strong': '#76826F', fg: '#EEF1EA', 'fg-muted': '#C0C8B8', 'fg-subtle': '#9DA795', primary: '#A9C29B', 'primary-hover': '#BED2B2', 'primary-fg': '#131A10', 'primary-emphasis': '#BED2B2', accent: '#E3C38A', 'accent-fg': '#211808', ring: '#BED2B2' },
    light: { background: '#F4F5EF', 'background-subtle': '#EBEDE4', surface: '#FBFCF8', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E4E7DB', border: '#D5DACB', 'border-strong': '#7D8676', fg: '#161B14', 'fg-muted': '#3F4839', 'fg-subtle': '#58614F', primary: '#4A6640', 'primary-hover': '#3E5735', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#3E5735', accent: '#7A5A1E', 'accent-fg': '#FFFFFF', ring: '#3E5735' },
    radius: [6, 10, 14, 18, 24, 32],
  },
  {
    id: 'segmento-indigo',
    name: 'Produto digital',
    description: 'Índigo profundo sobre neutros quentes, com argila no destaque: para painéis e produtos de software.',
    dark: { background: '#131218', 'background-subtle': '#17161E', surface: '#1C1B24', 'surface-elevated': '#24232F', 'surface-overlay': '#2C2B38', muted: '#24232F', border: '#353444', 'border-strong': '#7A7890', fg: '#F2F1F6', 'fg-muted': '#C4C2D2', 'fg-subtle': '#A3A1B4', primary: '#A9ABF5', 'primary-hover': '#C0C1F8', 'primary-fg': '#14132B', 'primary-emphasis': '#C0C1F8', accent: '#E8C9A8', 'accent-fg': '#24180C', ring: '#C0C1F8' },
    light: { background: '#F7F6F3', 'background-subtle': '#EFEEE9', surface: '#FFFFFF', 'surface-elevated': '#FFFFFF', 'surface-overlay': '#FFFFFF', muted: '#E9E8E2', border: '#DBDAD2', 'border-strong': '#83827B', fg: '#17161D', 'fg-muted': '#434250', 'fg-subtle': '#5D5C6A', primary: '#4440A8', 'primary-hover': '#38358F', 'primary-fg': '#FFFFFF', 'primary-emphasis': '#38358F', accent: '#8A4F2A', 'accent-fg': '#FFFFFF', ring: '#38358F' },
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
