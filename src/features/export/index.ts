/**
 * Export layer entry point. Pages load it on demand (it carries the builders,
 * the example apps and the theme file), so it stays out of the main bundle.
 *
 *   const bundle = await loadExport({ kind: 'component', id: 'button' }, { props })
 *   bundle.react / bundle.html → ExportImplementation | Unavailable
 */
import { getKitItem } from '~/catalog/kit'
import type { AnimationParams } from '~/catalog/types'
import { animationHtml, animationReact, componentHtml, componentReact, kitHtml, kitReact, layoutHtml, layoutReact } from './build'
import { getAnimation, getComponent, getLayout } from './lookup'
import type { ExportBundle, ResourceRef } from './types'

export interface ExportOptions {
  /** Component props shown in "Como usar" (defaults when absent). */
  props?: Record<string, unknown>
  /** Animation parameters set on the page (defaults when absent). */
  params?: AnimationParams
}

export async function loadExport(ref: ResourceRef, opts: ExportOptions = {}): Promise<ExportBundle> {
  switch (ref.kind) {
    case 'component': {
      const def = await getComponent(ref.id)
      if (!def) throw new Error(`Componente não encontrado: ${ref.id}`)
      const [react, html] = await Promise.all([componentReact(def, opts.props), componentHtml(def, opts.props)])
      return { ref, name: def.name, react, html }
    }
    case 'kit': {
      const item = getKitItem(ref.id)
      if (!item) throw new Error(`Componente do Orthos UI não encontrado: ${ref.id}`)
      const [html, react] = await Promise.all([kitHtml(item), kitReact(item)])
      return { ref, name: item.name, react, html }
    }
    case 'animation': {
      const def = await getAnimation(ref.id)
      if (!def) throw new Error(`Animação não encontrada: ${ref.id}`)
      const [react, html] = await Promise.all([animationReact(def, opts.params), animationHtml(def, opts.params)])
      return { ref, name: def.name, react, html }
    }
    case 'layout': {
      const def = await getLayout(ref.id)
      if (!def) throw new Error(`Modelo de tela não encontrado: ${ref.id}`)
      const [react, html] = await Promise.all([layoutReact(def), layoutHtml(def)])
      return { ref, name: def.name, react, html }
    }
  }
}

export * from './types'
export { exportFingerprint } from './fingerprint'
export { THEME_FILE } from './theme'
export { exportMarkdown, promptSize, type MarkdownOptions } from './markdown'
