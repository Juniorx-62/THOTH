/**
 * The light catalogue index: names, descriptions, categories and tags of every
 * component, animation, screen and example, without their previews and code.
 *
 * Pages that do not show previews read this instead of `~/catalog` (menu
 * counts, global search, page titles and descriptions, favourites and history),
 * so they do not download the whole catalogue. The JSON is generated from the
 * registries by `npm run catalog:index`; `npm run check:catalog` (part of
 * `npm run verify`) fails when it is out of date. Never edit it by hand.
 */
import index from './catalog-index.json'

export interface ComponentMeta {
  id: string
  name: string
  term?: string
  description: string
  category: string
  tags: string[]
  addedAt: string
  /** Name in code, from the entry file (Button.tsx → Button). */
  techName: string
}

export interface AnimationMeta {
  id: string
  name: string
  term?: string
  description: string
  category: string
  tags: string[]
  addedAt: string
  engine: 'motion' | 'css'
}

export interface LayoutMeta {
  id: string
  name: string
  description: string
  category: string
  tags: string[]
  addedAt: string
}

export interface ExampleMeta {
  id: string
  title: string
  description: string
  mode: 'html' | 'react'
  tags: string[]
}

export interface CatalogIndex {
  /** In catalogue order (grouped by category), like `catalog` in ./index.ts. */
  components: ComponentMeta[]
  animations: AnimationMeta[]
  layouts: LayoutMeta[]
  examples: ExampleMeta[]
}

export const catalogIndex = index as CatalogIndex

export const findComponentMeta = (id: string) => catalogIndex.components.find((c) => c.id === id)
export const findAnimationMeta = (id: string) => catalogIndex.animations.find((a) => a.id === id)
export const findLayoutMeta = (id: string) => catalogIndex.layouts.find((l) => l.id === id)
export const findExampleMeta = (id: string) => catalogIndex.examples.find((e) => e.id === id)
