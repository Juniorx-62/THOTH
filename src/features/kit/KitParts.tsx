import { Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Download01Icon, HtmlFile01Icon } from '@hugeicons/core-free-icons'
import { findKitGroup, loadKitDetail, type KitDetail, type KitItem } from '~/catalog/kit'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { CopyButton } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'
import { buildKitDocument } from './KitFrame'

export const KIT_INSTALL = `<link rel="stylesheet" href="orthos.css">
<!-- …a sua página, com class="ac" no <body>… -->
<script src="orthos.js"></script>`

/** The two library files, ready to download. */
export function KitDownloads({ className }: { className?: string }) {
  const file = 'inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 font-mono text-xs text-fg shadow-highlight transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring'
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      <a href="/kit/orthos.css" download className={file}>
        <HugeiconsIcon icon={Download01Icon} className="size-3.5 text-fg-subtle" aria-hidden /> orthos.css
      </a>
      <a href="/kit/orthos.js" download className={file}>
        <HugeiconsIcon icon={Download01Icon} className="size-3.5 text-fg-subtle" aria-hidden /> orthos.js
      </a>
    </div>
  )
}

/** Install snippet with a copy button. */
export function KitInstallSnippet() {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-background-subtle p-2 pl-3">
      <pre translate="no" className="code-surface m-0 min-w-0 flex-1 py-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
        {KIT_INSTALL}
      </pre>
      <CopyButton size="sm" value={KIT_INSTALL.replace('<!-- …a sua página, com class="ac" no <body>… -->\n', '')} label="Copiar instalação" />
    </div>
  )
}

/** Kit items whose whole point is motion: their cards play live instead of showing a still. */
const ANIMATED = new Set(['orbit', 'logo-loader', 'wait-long', 'sync', 'magnetic', 'morph-icons'])
export const isAnimatedKitItem = (item: KitItem) => item.group === 'Movimento' || ANIMATED.has(item.id)

/**
 * Card in the kit list: real screenshot of the demo (light or dark, following
 * the app). Animated items play live while the card is on screen and restart
 * when the mouse rests on the card, so it is clear what the animation does.
 *
 * Nothing else moves on hover (no zoom): only the border lights up. The
 * thumbnail is marked data-theme-image so a theme switch waits for the other
 * picture to decode and both change in the same frame as the rest of the page.
 */
export function KitCard({ item }: { item: KitItem }) {
  const theme = useResolvedTheme()
  const group = findKitGroup(item.group)
  const [broken, setBroken] = useState(false)
  const Icon = group?.icon ?? HtmlFile01Icon
  const [stage, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const [replay, setReplay] = useState(0)
  const reduced = useReducedMotionPreference()
  const live = isAnimatedKitItem(item) && inView && !reduced
  // Hover intent: sweeping the mouse across the grid doesn't restart every card it crosses.
  const intent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(intent.current), [])
  return (
    <article
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || !live) return
        clearTimeout(intent.current)
        intent.current = setTimeout(() => setReplay((n) => n + 1), 180)
      }}
      onPointerLeave={() => clearTimeout(intent.current)}
      className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      <div ref={stage} aria-hidden className="still-preview relative h-44 overflow-hidden border-b border-border bg-construction">
        {broken ? (
          <div className="grid h-full place-items-center text-fg-subtle">
            <HugeiconsIcon icon={Icon} aria-hidden className="size-8" />
          </div>
        ) : (
          <img
            src={`/kit/thumbs/${item.id}-${theme}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            data-theme-image
            onError={() => setBroken(true)}
            className="size-full object-cover object-center"
          />
        )}
        {live && <LivePoster item={item} theme={theme} replay={replay} />}
      </div>
      <div className="flex items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-sm font-medium text-fg">
            <Link to="/kit/$kitId" params={{ kitId: item.id }} className="outline-none after:absolute after:inset-0">
              {item.name}
            </Link>
          </h3>
          {item.aka && <span className="truncate font-mono text-2xs text-fg-subtle">{item.aka}</span>}
          <p className="line-clamp-2 text-sm text-fg-muted">{item.description}</p>
          <span className="inscription mt-1.5 text-fg-subtle">{group?.name ?? item.group}</span>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="kit" id={item.id} name={item.name} />
        </div>
      </div>
    </article>
  )
}

const POSTER_W = 800
const POSTER_H = 500

/**
 * The real demo, scaled down over the thumbnail.
 *
 * - Replays load a fresh copy behind the one on screen and swap once it is
 *   ready, so the card never shows an empty frame.
 * - Theme switches are applied inside the running demo (no reload), like
 *   KitFrame; data-follow-theme lets setThemePreference repaint it in the
 *   same frame as the page.
 * - The scale is written straight to the DOM on resize, so opening and
 *   closing the sidebar doesn't re-render the card.
 */
function LivePoster({ item, theme, replay }: { item: KitItem; theme: 'dark' | 'light'; replay: number }) {
  const box = useRef<HTMLDivElement>(null)
  const themeRef = useRef(theme)
  themeRef.current = theme
  const [detail, setDetail] = useState<KitDetail | null>(null)
  /** Copies on stage, oldest first; the newest fades in over the previous one when loaded. */
  const [frames, setFrames] = useState<{ key: number; ready: boolean }[]>(() => [{ key: replay, ready: false }])

  useEffect(() => {
    let alive = true
    void loadKitDetail(item.id).then((d) => alive && setDetail(d), () => {})
    return () => {
      alive = false
    }
  }, [item.id])

  useEffect(() => {
    setFrames((list) => (list.some((f) => f.key === replay) ? list : [...list.filter((f) => f.ready).slice(-1), { key: replay, ready: false }]))
  }, [replay])

  // Built once per demo; the theme of the moment is painted on load and on every switch.
  const doc = useMemo(
    () => (detail ? buildKitDocument(item, detail, { theme: themeRef.current, base: '/kit/', minHeight: POSTER_H }) : ''),
    [item, detail],
  )

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = (width: number) => el.style.setProperty('--poster-scale', String(width / POSTER_W))
    fit(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([entry]) => fit(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useLayoutEffect(() => {
    for (const frame of box.current?.querySelectorAll('iframe') ?? []) {
      const html = frame.contentDocument?.documentElement
      if (html) html.dataset.theme = theme
    }
  }, [theme])

  const onLoad = (key: number) => (e: SyntheticEvent<HTMLIFrameElement>) => {
    const html = e.currentTarget.contentDocument?.documentElement
    if (html) {
      html.dataset.theme = themeRef.current
      // A still picture: no scrollbars even when the demo is taller than the poster.
      html.style.overflow = 'hidden'
    }
    setFrames((list) => {
      const at = list.findIndex((f) => f.key === key)
      return at < 0 ? list : list.slice(at).map((f) => (f.key === key ? { ...f, ready: true } : f))
    })
  }

  return (
    <div ref={box} className="pointer-events-none absolute inset-0">
      {doc &&
        frames.map((f) => (
          <iframe
            key={f.key}
            title=""
            tabIndex={-1}
            data-follow-theme
            srcDoc={doc}
            onLoad={onLoad(f.key)}
            className={cn('absolute top-1/2 left-0 border-0 transition-opacity duration-300', f.ready ? 'opacity-100' : 'opacity-0')}
            style={{ width: POSTER_W, height: POSTER_H, transform: 'translateY(-50%) scale(var(--poster-scale, 0))', transformOrigin: 'left center' }}
          />
        ))}
    </div>
  )
}
