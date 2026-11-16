import { catalog } from '~/catalog'
import type { SourcePath } from '~/catalog/sources'
import type { ComponentDefinition } from '~/catalog/types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

const stripExt = (path: string) => path.replace(/\.(tsx?|jsx?)$/, '')

/**
 * Catalogue file (without extension) → the component it belongs to. A file is
 * first credited to the component it is the entry of; helper files (hooks,
 * shared parts) go to the first component that lists them.
 */
let fileIndex: Map<string, AnyDef> | undefined
function index() {
  if (fileIndex) return fileIndex
  fileIndex = new Map()
  for (const c of catalog.components) if (c.files[0]) fileIndex.set(stripExt(c.files[0].path), c)
  for (const c of catalog.components) for (const f of c.files.slice(1)) if (!fileIndex.has(stripExt(f.path))) fileIndex.set(stripExt(f.path), c)
  return fileIndex
}

/** Resolves "../../components/button/Button" against "layouts/screens/Dashboard.tsx". */
function resolve(from: string, specifier: string) {
  const parts = from.split('/').slice(0, -1)
  for (const seg of specifier.split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.') parts.push(seg)
  }
  return parts.join('/')
}

/**
 * Library components a screen is built from, read from the import lines of its
 * source files — so the list can never drift from the code. Catalogue order.
 */
export function componentsUsedBy(files: SourcePath[], sources: Array<{ source: string }>): AnyDef[] {
  const used = new Set<AnyDef>()
  sources.forEach((file, i) => {
    const path = files[i]?.path
    if (!path) return
    for (const m of file.source.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const def = index().get(stripExt(resolve(path, m[1])))
      if (def) used.add(def)
    }
  })
  return catalog.components.filter((c) => used.has(c))
}
