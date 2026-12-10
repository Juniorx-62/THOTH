import { Link } from '@tanstack/react-router'
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Download01Icon, HtmlFile01Icon } from '@hugeicons/core-free-icons'
import { findKitGroup, loadKitDetail, type KitDetail, type KitItem } from '~/catalog/kit'
import type { Gesture } from '~/catalog/types'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { gestureInfo, PreviewCue } from '~/components/preview/PreviewCue'
import { CopyButton } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'
import thumbFrames from '~/catalog/kit/thumb-frames.json'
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

/**
 * "Como usar no seu projeto" on the kit list: the two files and one sentence
 * up front, the steps and the install lines one click away. Unfolded, it used
 * to push the whole catalogue below the first screen on a phone.
 */
export function KitHowTo() {
  return (
    <section aria-labelledby="kit-howto" className="mb-2 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-highlight),var(--shadow-xs)] sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex max-w-2xl min-w-0 flex-col gap-1">
          <h2 id="kit-howto" className="text-md font-medium tracking-tight text-fg">
            Como usar no seu projeto
          </h2>
          <p className="text-sm text-pretty text-fg-muted">
            Baixe os dois arquivos da biblioteca (os arquivos se chamam orthos.css e orthos.js), ligue-os na página e copie o HTML de cada componente. Não precisa instalar nada.
          </p>
        </div>
        <KitDownloads />
      </div>
      <details className="group/details mt-3">
        <summary className="inline-flex min-h-6 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium text-primary-emphasis outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform duration-200 group-open/details:rotate-90" />
          <span className="group-open/details:hidden">Ver o passo a passo</span>
          <span className="hidden group-open/details:inline">Esconder o passo a passo</span>
        </summary>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <ol className="flex flex-col gap-2 text-sm text-fg-muted">
            <li>
              <strong className="text-fg">1. Baixe os dois arquivos da biblioteca</strong> e coloque-os na pasta do seu site.
            </li>
            <li>
              <strong className="text-fg">2. Ligue os arquivos na página</strong> com as linhas ao lado e ponha <code className="font-mono text-xs text-fg">class="ac"</code> no{' '}
              <code className="font-mono text-xs text-fg">&lt;body&gt;</code>.
            </li>
            <li>
              <strong className="text-fg">3. Copie o HTML do componente</strong> na página dele e troque os textos pelos seus.
            </li>
            <li className="text-xs text-fg-subtle">Precisa de um só componente? Cada página também traz o CSS e o JS só dele e um arquivo único que funciona sozinho.</li>
          </ol>
          <KitInstallSnippet />
        </div>
      </details>
    </section>
  )
}

/** Kit items whose whole point is motion: their cards play live instead of showing a still. */
const ANIMATED = new Set(['orbit', 'logo-loader', 'wait-long', 'sync', 'magnetic', 'morph-icons'])
export const isAnimatedKitItem = (item: KitItem) => item.group === 'Movimento' || ANIMATED.has(item.id)

/**
 * Animated items whose demo also answers the pointer: the rule of the
 * animation cards (docs/ADDING_CONTENT.md) holds here too. Under the mouse
 * their card hands the live demo the pointer, instead of replaying it, and the
 * first gesture names the card's hint. What counts is the effect answering the
 * pointer; helper buttons of a demo page (send a logo, full screen) don't.
 * Scrolling stays out: a scroll area inside the card's iframe doesn't get the
 * wheel once the card hands it the mouse (Chrome keeps scrolling the page), so
 * `reveal` opens its page like any other card.
 */
const GESTURES: Record<string, Gesture[]> = {
  magnetic: ['hover'],
  'morph-icons': ['press'],
  'text-shimmer': ['hover'],
  marquee: ['hover'],
  tilt: ['hover'],
  'flip-card': ['press'],
  marquee3d: ['hover'],
  sphere: ['drag'],
  ring3d: ['drag'],
  halftone: ['hover', 'press'],
}
/** What the live demo of an item's card answers to: nothing for stills and for animations that only play. */
const kitGestures = (item: KitItem): Gesture[] => (isAnimatedKitItem(item) ? (GESTURES[item.id] ?? []) : [])

/**
 * Card in the kit list: real screenshot of the demo (light or dark, following
 * the app). Animated items play live while the card is on screen and restart
 * when the mouse rests on the card, so it is clear what the animation does.
 * The ones whose demo answers the pointer (GESTURES) take the mouse instead:
 * the live demo sits above the card's link while the mouse is over it, so
 * hovering, clicking and dragging reach it; keyboard and touch users go
 * through the link. With reduced motion every card shows the still.
 *
 * Nothing else moves on hover (no zoom): only the border lights up. The
 * thumbnail is marked data-theme-image so a theme switch waits for the other
 * picture to decode and both change in the same frame as the rest of the page.
 * Memoized: filtering the list never re-renders a card that stays.
 */
export const KitCard = memo(function KitCard({ item, hidden, tech }: { item: KitItem; hidden?: boolean; /** Rótulo de tecnologia ("HTML") para listas que misturam React e HTML. */ tech?: string }) {
  const theme = useResolvedTheme()
  const group = findKitGroup(item.group)
  const [broken, setBroken] = useState(false)
  const Icon = group?.icon ?? HtmlFile01Icon
  const [stage, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const [replay, setReplay] = useState(0)
  const reduced = useReducedMotionPreference()
  const live = isAnimatedKitItem(item) && inView && !reduced
  const gestures = kitGestures(item)
  const [hover, setHover] = useState(false)
  const handsOver = live && gestures.length > 0 && hover
  // Hover intent: sweeping the mouse across the grid doesn't restart every card it crosses.
  const intent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(intent.current), [])
  // A filter can hide the card under a resting mouse, which then never leaves it.
  useEffect(() => {
    if (hidden) setHover(false)
  }, [hidden])
  return (
    <article
      hidden={hidden}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        // A demo that answers the pointer takes it; replaying would swap it out under the mouse.
        if (gestures.length) return setHover(true)
        if (!live) return
        clearTimeout(intent.current)
        intent.current = setTimeout(() => setReplay((n) => n + 1), 180)
      }}
      onPointerLeave={(e) => {
        clearTimeout(intent.current)
        if (e.pointerType === 'mouse') setHover(false)
      }}
      className="group/card cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      {/* 16:9 like the thumbnails (scripts/kit-thumbs.mjs frames them at that ratio): a fixed
          height cropped the sides of wide demos once the card got narrower than 340 px
          (three columns with the sidebar open), cutting buttons in half. */}
      <div ref={stage} aria-hidden className={cn('still-preview relative aspect-video overflow-hidden border-b border-border bg-construction', handsOver && 'z-10')}>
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
        {live && <LivePoster item={item} theme={theme} replay={replay} interactive={handsOver} />}
        {live && gestures.length > 0 && <PreviewCue icon={gestureInfo[gestures[0]].icon} hint={gestureInfo[gestures[0]].hint} hidden={hover} />}
      </div>
      <div className="flex flex-1 items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1 self-stretch">
          <h3 className="line-clamp-2 text-sm font-medium text-fg">
            <Link to="/kit/$kitId" params={{ kitId: item.id }} className="outline-none after:absolute after:inset-0">
              {item.name}
            </Link>
          </h3>
          {/* The line is kept even without an alias, so every card has the same height. */}
          <span className="min-h-4 truncate font-mono text-2xs text-fg-subtle">{item.aka}</span>
          <p className="line-clamp-2 min-h-10 text-sm text-fg-muted">{item.description}</p>
          <span className="inscription mt-auto pt-1.5 text-fg-subtle">{[tech, group?.name ?? item.group].filter(Boolean).join(' · ')}</span>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="kit" id={item.id} name={item.name} />
        </div>
      </div>
    </article>
  )
})

/** Size of the demo page the thumbnails are shot on (scripts/kit-thumbs.mjs). */
const pageSize = (item: KitItem) => (item.wide ? { w: 960, h: 600 } : { w: 640, h: 400 })
type Frame = { x: number; y: number; width: number; height: number; pageW?: number; pageH?: number }
const framed = thumbFrames as Record<string, Frame>
/**
 * Page the live poster lays the demo out on: the size the thumbnail was shot at
 * (some demos need a taller page). Another width would move the demo out of the framed area.
 */
const posterPage = (item: KitItem) => {
  const f = framed[item.id]
  return f?.pageW && f.pageH ? { w: f.pageW, h: f.pageH } : pageSize(item)
}
/** Card width the thumbnails' dot grid is drawn for (CARD_W in the script). */
const THUMB_CARD_W = 340

/**
 * The real demo, scaled down over the thumbnail.
 *
 * - Replays load a fresh copy behind the one on screen and swap once it is
 *   ready, so the card never shows an empty frame.
 * - Theme switches are applied inside the running demo (no reload), like
 *   KitFrame; data-follow-theme lets setThemePreference repaint it in the
 *   same frame as the page.
 * - It shows the same area of the demo page as the thumbnail under it
 *   (thumb-frames.json, written by the thumbnail script) with the same
 *   object-fit: cover crop and the same dot grid, so nothing jumps when the
 *   live copy fades in.
 * - The scale is written straight to the DOM on resize, so opening and
 *   closing the sidebar doesn't re-render the card.
 * - It ignores the pointer unless `interactive` (the card hands it the mouse).
 */
export function LivePoster({ item, theme, replay, interactive }: { item: KitItem; theme: 'dark' | 'light'; replay: number; interactive: boolean }) {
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
    () => (detail ? buildKitDocument(item, detail, { theme: themeRef.current, base: '/kit/', minHeight: posterPage(item).h, fitted: true }) : ''),
    [item, detail],
  )

  const frame = framed[item.id]
  const page = posterPage(item)
  const area = useMemo(() => frame ?? { x: 0, y: 0, width: page.w, height: page.h }, [frame, page.w, page.h])

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    // object-fit: cover of the framed area, like the <img> underneath.
    const fit = (W: number, H: number) => {
      const s = Math.max(W / area.width, H / area.height)
      const x = (W - area.width * s) / 2 - area.x * s
      const y = (H - area.height * s) / 2 - area.y * s
      el.style.setProperty('--poster', `translate(${x}px, ${y}px) scale(${s})`)
    }
    const r = el.getBoundingClientRect()
    fit(r.width, r.height)
    const ro = new ResizeObserver(([entry]) => fit(entry.contentRect.width, entry.contentRect.height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [area])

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
      // The thumbnail's dot grid, drawn for its zoom.
      const dot = (16 * area.width) / THUMB_CARD_W
      const r = dot / 16
      const style = html.ownerDocument.createElement('style')
      style.textContent = `.canvas { background-size: ${dot}px ${dot}px; background-image: radial-gradient(circle at ${r}px ${r}px, color-mix(in oklab, var(--thoth-fg) 11%, transparent) ${r}px, transparent 0); background-position: ${-area.x - r}px ${-area.y - r}px; }`
      html.ownerDocument.head.appendChild(style)
    }
    setFrames((list) => {
      const at = list.findIndex((f) => f.key === key)
      return at < 0 ? list : list.slice(at).map((f) => (f.key === key ? { ...f, ready: true } : f))
    })
  }

  return (
    <div ref={box} className={cn('absolute inset-0', !interactive && 'pointer-events-none')}>
      {doc &&
        frames.map((f) => (
          <iframe
            key={f.key}
            title=""
            tabIndex={-1}
            data-follow-theme
            srcDoc={doc}
            onLoad={onLoad(f.key)}
            className={cn('absolute top-0 left-0 border-0 transition-opacity duration-300', f.ready ? 'opacity-100' : 'opacity-0')}
            style={{ width: page.w, height: page.h, transform: 'var(--poster, scale(0))', transformOrigin: '0 0' }}
          />
        ))}
    </div>
  )
}
