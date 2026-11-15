import { useCallback } from 'react'
import { catalog } from '~/catalog'
import { findAnimationCategory, findComponentCategory, findReferenceCategory } from '~/catalog/categories'
import { findKitGroup, getKitItem } from '~/catalog/kit'
import { useReferences } from '~/data/stores/references'
import type { ItemKind } from '~/data/types'

export interface ItemSummary {
  kind: ItemKind
  id: string
  title: string
  subtitle: string
  to: string
}

/** Resolves (kind, id) pairs from favourites/history into display data. */
export function useItemLookup() {
  const { data: refs } = useReferences()
  return useCallback(
    (kind: ItemKind, id: string): ItemSummary | null => {
      switch (kind) {
        case 'component': {
          const c = catalog.components.find((x) => x.id === id)
          return c ? { kind, id, title: c.name, subtitle: findComponentCategory(c.category)?.name ?? 'Componente', to: `/components/${id}` } : null
        }
        case 'kit': {
          const k = getKitItem(id)
          return k ? { kind, id, title: k.name, subtitle: `Kit HTML · ${findKitGroup(k.group)?.name ?? k.group}`, to: `/kit/${id}` } : null
        }
        case 'animation': {
          const a = catalog.animations.find((x) => x.id === id)
          return a ? { kind, id, title: a.name, subtitle: findAnimationCategory(a.category)?.name ?? 'Animação', to: `/animations/${id}` } : null
        }
        case 'layout': {
          const l = catalog.layouts.find((x) => x.id === id)
          return l ? { kind, id, title: l.name, subtitle: l.category, to: `/layouts/${id}` } : null
        }
        case 'reference': {
          const r = refs.items.find((x) => x.id === id)
          return r ? { kind, id, title: r.title, subtitle: findReferenceCategory(r.category)?.name ?? 'Referência', to: `/inspiration?ref=${id}` } : null
        }
        case 'example': {
          const e = catalog.examples.find((x) => x.id === id)
          return e ? { kind, id, title: e.title, subtitle: 'Exemplo de código', to: `/code?example=${id}` } : null
        }
      }
    },
    [refs.items],
  )
}
