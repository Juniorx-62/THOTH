import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnimationParams } from '~/catalog/types'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { loadReport, reportKey, type FormatValidation, type ValidationReport } from './report'
import { isAvailable, type ExportBundle, type ExportFormat, type ResourceRef } from './types'

export type ExportView = 'code' | 'markdown'

export interface ExportState {
  item: ResourceRef
  bundle?: ExportBundle
  error?: Error
  /** React or HTML: the code shown, and the target of the Markdown. */
  tech: ExportFormat
  setTech: (tech: ExportFormat) => void
  view: ExportView
  setView: (view: ExportView) => void
  report?: ValidationReport
  /** Last automated validation of the export in `tech`. */
  validation?: FormatValidation
  /** The Markdown for an AI assistant, for `target` (defaults to `tech`). */
  markdown: (target?: ExportFormat) => Promise<string>
  props?: Record<string, unknown>
  params?: AnimationParams
  retry: () => void
}

const load = () => import('./index')

/**
 * Export data for one catalogue item, shared by the page's export panel, its
 * "Usar em outro projeto" section and the Copy-for-AI button. The export layer
 * loads on demand; props and parameters are debounced (sliders, typing).
 */
export function useExportState(
  item: ResourceRef,
  {
    props,
    params,
    defaultTech,
    fallbackFormats,
  }: {
    props?: Record<string, unknown>
    params?: AnimationParams
    defaultTech: ExportFormat
    /** Formats the page shows code for even without an export (the animation snippet in React). */
    fallbackFormats?: ExportFormat[]
  },
): ExportState {
  const saved = useSetting('exportTech')
  const [view, setView] = useState<ExportView>('code')
  const [bundle, setBundle] = useState<ExportBundle>()
  // The format chosen on another page may not exist for this piece (a CSS
  // animation with no HTML page): open the one that does, without changing
  // the choice the next pieces will open with.
  const preferred = saved ?? defaultTech
  const other: ExportFormat = preferred === 'react' ? 'html' : 'react'
  const shows = (f: ExportFormat) => !!bundle && (isAvailable(bundle[f]) || !!fallbackFormats?.includes(f))
  // A tab clicked on this page always wins, even one with nothing to show (it
  // explains why and links to the Markdown for that format).
  const itemKey = `${item.kind}:${item.id}`
  const [picked, setPicked] = useState<{ item: string; tech: ExportFormat } | null>(null)
  const tech = picked?.item === itemKey ? picked.tech : bundle && !shows(preferred) && shows(other) ? other : preferred
  const [error, setError] = useState<Error>()
  const [report, setReport] = useState<ValidationReport>()
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([item.kind, item.id, props ?? null, params ?? null, attempt])
  const first = useRef(true)

  useEffect(() => {
    let alive = true
    const run = () =>
      load()
        .then((m) => m.loadExport(item, { props, params }))
        .then(
          (b) => {
            if (!alive) return
            setBundle(b)
            setError(undefined)
          },
          (e: unknown) => alive && setError(e instanceof Error ? e : new Error(String(e))),
        )
    // The first load is immediate; later ones (props, sliders) wait for a pause.
    const t = setTimeout(run, first.current ? 0 : 180)
    first.current = false
    return () => {
      alive = false
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // A new item starts clean (no flash of the previous item's code).
  useEffect(() => {
    setBundle(undefined)
    setError(undefined)
    first.current = true
  }, [item.kind, item.id])

  useEffect(() => {
    let alive = true
    void loadReport().then((r) => alive && setReport(r))
    return () => {
      alive = false
    }
  }, [])

  const bundleRef = useRef(bundle)
  bundleRef.current = bundle
  const markdown = useCallback(
    async (target?: ExportFormat) => {
      const m = await load()
      const b = bundleRef.current ?? (await m.loadExport(item, { props, params }))
      return m.exportMarkdown(b, { target: target ?? tech, props, params })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, tech],
  )

  return {
    item,
    bundle: bundle && bundle.ref.id === item.id && bundle.ref.kind === item.kind ? bundle : undefined,
    error,
    tech,
    setTech: (t) => {
      setPicked({ item: itemKey, tech: t })
      updateSettings({ exportTech: t })
    },
    view,
    setView,
    report,
    validation: report?.results[reportKey(item)]?.[tech],
    markdown,
    props,
    params,
    retry: () => setAttempt((n) => n + 1),
  }
}
