/** Kinds of things the user can favourite, view and search. */
export type ItemKind = 'component' | 'kit' | 'animation' | 'layout' | 'reference' | 'example'

export interface FavoriteEntry {
  kind: ItemKind
  id: string
  createdAt: string
}

export interface HistoryEntry {
  kind: ItemKind
  id: string
  viewedAt: string
  count: number
}

export type ReferenceImage = { kind: 'asset'; assetId: string } | { kind: 'url'; src: string }

/**
 * The site's mark. Absent = the starter logo for seeded references, a monogram
 * otherwise. `url` is an icon the person chose to fetch from the site itself.
 */
export type ReferenceLogo = { kind: 'monogram' } | { kind: 'url'; src: string }

export interface Reference {
  id: string
  title: string
  url: string
  image?: ReferenceImage
  logo?: ReferenceLogo
  category: string
  tags: string[]
  description: string
  notes: string
  createdAt: string
  updatedAt: string
  /** Starter content shipped with THOTH (can be cleared in Settings). */
  seeded?: boolean
}

export type ThemePreference = 'dark' | 'light' | 'system'
export type MotionPreference = 'system' | 'reduce' | 'full'
export type PreviewBackground = 'grid' | 'plain' | 'checker'

export interface Settings {
  theme: ThemePreference
  motion: MotionPreference
  previewBackground: PreviewBackground
  /** Animações: mostrar o efeito dentro de um cenário de página ou só o efeito no fundo do tema. */
  previewScene: 'scene' | 'effect'
  codeWrap: boolean
  /** Dashed outline around every element in previews (spacing check). */
  previewOutline: boolean
  sidebarCollapsed: boolean
  autoRunCode: boolean
  /** Technology picked in the export panels (React or HTML); null until the person picks one. */
  exportTech: 'react' | 'html' | null
  /** How Inspirações lists the references: cards with covers, or compact rows. */
  inspirationView: 'grid' | 'list'
  /** Short explanations under badges and first-time hints on piece pages; whoever already knows them turns them off. */
  explanations: boolean
}

export type SnippetMode = 'html' | 'react'

export interface SnippetFile {
  name: string
  content: string
}

export interface Snippet {
  id: string
  title: string
  mode: SnippetMode
  files: SnippetFile[]
  createdAt: string
  updatedAt: string
}
