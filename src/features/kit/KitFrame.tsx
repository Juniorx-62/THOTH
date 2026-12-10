import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { colors } from '@brand/tokens/source'
import { absolutizeAssets, type KitDetail, type KitItem } from '~/catalog/kit'
import { cn } from '~/lib/utils'

/** `</script>` inside inline code would close the tag early. */
const safeScript = (code: string) => code.replace(/<\/script/gi, '<\\/script')

interface DocOptions {
  theme: 'dark' | 'light'
  /** Where orthos.css, orthos.js and the demo photos live. */
  base: string
  minHeight: number
  /** Inside a THOTH frame (the piece page, which grows to the demo, or a card): no scroll of its own. */
  fitted?: boolean
}

/**
 * THOTH's construction grid (same colours and 16 px dots as `bg-construction`)
 * in place of the kit site's own grey canvas, so a kit demo sits on the same
 * background as every other preview in the app. Keyed by the frame's own
 * data-theme, so live theme switches repaint it too.
 */
export function thothCanvasCss(dot = 16) {
  const vars = (t: 'dark' | 'light') => `--thoth-bg: ${colors[t].background}; --thoth-fg: ${colors[t].fg};`
  return `html[data-theme="dark"] { ${vars('dark')} }
html[data-theme="light"] { ${vars('light')} }
html, body { background: var(--thoth-bg); }
.canvas { background-color: var(--thoth-bg); background-image: radial-gradient(circle at ${dot / 16}px ${dot / 16}px, color-mix(in oklab, var(--thoth-fg) 11%, transparent) ${dot / 16}px, transparent 0); background-size: ${dot}px ${dot}px; background-position: -${dot / 16}px -${dot / 16}px; }`
}

/**
 * The demo page exactly as the kit's own site frames it: the full library,
 * the site's canvas rules (on THOTH's background), the demo HTML and its extra script.
 *
 * Library and photo URLs are root-relative (/kit/…): Chrome's look-ahead
 * parser resolves srcdoc URLs against the parent page and ignores <base>,
 * so plain relative paths would request /orthos.css and log 404s.
 */
export function buildKitDocument(item: KitItem, d: KitDetail, { theme, base, minHeight, fitted = false }: DocOptions) {
  return `<!doctype html>
<html lang="pt-BR" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${base}">
<title>${item.name}</title>
<link rel="stylesheet" href="/kit/orthos.css" onload="document.documentElement.dataset.ready=''" onerror="document.documentElement.dataset.ready=''">
<style>
/* A srcdoc frame may paint before orthos.css arrives: the demo would show unstyled, then jump into place. */
html:not([data-ready]) body { visibility: hidden; }
${d.frameCss}
html, body { height: auto; }
${fitted ? `/* The frame grows to the demo's height, so the page never scrolls inside it: while the frame was
   still catching up with the demo (on load, or as it grew), a scroll bar flashed in and pushed the
   demo sideways. Scrolling stays with the THOTH page. */
html { overflow: hidden; }
` : ''}/* The demo sits inside a THOTH page: a scroll area in the flow (the chat log) hands the
   wheel back to that page at its ends instead of trapping it. Dialogs keep their own. */
#demo :not(dialog, dialog *) { overscroll-behavior-y: auto; }
.canvas { border: 0; border-radius: 0; min-height: ${minHeight}px; }
${thothCanvasCss()}
</style>
</head>
<body class="ac">
${d.symbols}
<div class="canvas"${item.wide ? ' data-wide' : ''}><div class="canvas__inner" id="demo">
${absolutizeAssets(d.html, '')}
</div></div>
<script src="/kit/orthos.js"></script>
${d.demoScript ? `<script>\n${safeScript(absolutizeAssets(d.demoScript, ''))}\n</script>` : ''}
</body>
</html>`
}

interface KitFrameProps {
  item: KitItem
  detail: KitDetail
  theme: 'dark' | 'light'
  /** Bump to reload the demo from scratch. */
  reloadKey: number
  /** Smallest height of the frame (px). */
  minHeight?: number
  className?: string
}

/**
 * Ceiling for the auto height, against content that grows with its own frame
 * (heights in vh inside the demo). High enough for the tallest demo on a phone
 * (Galeria e visualizador: about 4500 px at 390 px wide).
 */
const MAX_HEIGHT = 6000

/**
 * Live demo in an iframe of its own, so the kit's global styles and scripts
 * never touch THOTH. The frame follows its content height and the app theme.
 */
export function KitFrame({ item, detail, theme, reloadKey, minHeight: min, className }: KitFrameProps) {
  const ref = useRef<HTMLIFrameElement>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const minHeight = min ?? (item.wide ? 560 : 420)
  const [height, setHeight] = useState(minHeight)
  // O primeiro ajuste de altura não anima: animar deixava a barra de rolagem aparecer no carregamento.
  const [settled, setSettled] = useState(false)

  // Built once per demo: theme changes are applied live, without reloading.
  const srcDoc = useMemo(
    () => buildKitDocument(item, detail, { theme: themeRef.current, base: '/kit/', minHeight, fitted: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item, detail, reloadKey],
  )

  useEffect(() => {
    const frame = ref.current
    if (!frame) return
    let ro: ResizeObserver | undefined
    let raf = 0
    const attach = () => {
      const doc = frame.contentDocument
      if (!doc?.body) return
      doc.documentElement.dataset.theme = themeRef.current
      ro?.disconnect()
      // Resizing the frame inside the observer callback resizes the body it watches again, in
      // the same frame: the browser reports "ResizeObserver loop completed with undelivered
      // notifications". Reading and applying the height in the next frame breaks that loop.
      ro = new ResizeObserver(() => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(() => {
          const h = Math.min(MAX_HEIGHT, Math.max(minHeight, Math.ceil(doc.body.getBoundingClientRect().height)))
          setHeight((old) => (Math.abs(old - h) > 2 ? h : old))
          setTimeout(() => setSettled(true), 50)
        })
      })
      ro.observe(doc.body)
    }
    frame.addEventListener('load', attach)
    if (frame.contentDocument?.readyState === 'complete') attach()
    return () => {
      frame.removeEventListener('load', attach)
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [srcDoc, minHeight])

  // Layout effect: the theme lands in the same commit as the rest of the page
  // (setThemePreference also paints frames marked data-follow-theme directly).
  useLayoutEffect(() => {
    const doc = ref.current?.contentDocument
    if (doc?.documentElement) doc.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <iframe
      ref={ref}
      key={reloadKey}
      data-follow-theme
      title={`Demonstração: ${item.name}`}
      srcDoc={srcDoc}
      style={{ height }}
      className={cn('block w-full border-0 bg-transparent',
        settled && 'transition-[height] duration-200', className)}
    />
  )
}

/** Opens the demo as a page of its own (new tab). */
export function openKitInNewTab(item: KitItem, detail: KitDetail, theme: 'dark' | 'light') {
  const html = buildKitDocument(item, detail, { theme, base: `${location.origin}/kit/`, minHeight: 0 })
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  window.open(url, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
