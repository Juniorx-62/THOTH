import { findAnimationMeta, findComponentMeta, findLayoutMeta } from '~/catalog/catalog-index'
import type { IdeaKind } from '~/catalog/ideas'
import { getKitItem } from '~/catalog/kit'
import ogImages from '~/features/seo/og-images.json'
import { OG_VERSION } from '~/features/seo/og-version'
import stages from './stages.json'

const FOLDER: Record<IdeaKind, keyof typeof ogImages & string> = { component: 'components', kit: 'kit', animation: 'animations', layout: 'layouts' }
export const KIND_LABEL: Record<IdeaKind, string> = { component: 'Componente', kit: 'Orthos UI (HTML)', animation: 'Animação', layout: 'Modelo de tela' }

/** Name, page and picture of one piece cited by "Ideias para…" (the picture is its share image, or its sharp stage crop). */
export function ideaPiece(kind: IdeaKind, id: string) {
  const meta = kind === 'component' ? findComponentMeta(id) : kind === 'animation' ? findAnimationMeta(id) : kind === 'layout' ? findLayoutMeta(id) : getKitItem(id)
  const folder = FOLDER[kind]
  return {
    name: meta?.name ?? id,
    description: meta?.description ?? '',
    href: `/${folder}/${id}`,
    image: (ogImages[folder] as string[]).includes(id) ? `/og/${folder}/${id}.jpg?v=${OG_VERSION}` : undefined,
    /** The piece's preview photo alone, with no frame (npm run og:pieces): sharp at the size the Ideias card shows it. */
    stage: (stages as string[]).includes(`${folder}/${id}`) ? `/og/${folder}/${id}-palco.webp?v=${OG_VERSION}` : undefined,
  }
}
