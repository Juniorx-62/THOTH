import { useMemo, type ComponentType } from 'react'
import { getLayout } from '~/catalog'

/** Monta um site inteiro empilhando as seções do catálogo, na ordem do modelo. */
export function SiteComposition({ site }: { site: { sections: string[]; Component?: ComponentType } }) {
  const Own = site.Component
  return useMemo(
    () => Own ? <Own /> : (
      <>
        {site.sections.map((id) => {
          const Section = getLayout(id)?.Component
          return Section ? <Section key={id} /> : null
        })}
      </>
    ),
    [site.sections, Own],
  )
}
