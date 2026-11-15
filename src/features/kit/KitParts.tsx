import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FileCode2 } from 'lucide-react'
import { findKitGroup, loadKitDetail, type KitDetail, type KitItem } from '~/catalog/kit'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { CopyButton } from '~/components/ui'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useElementWidth } from '~/lib/use-element-width'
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
        <Download className="size-3.5 text-fg-subtle" aria-hidden /> orthos.css
      </a>
      <a href="/kit/orthos.js" download className={file}>
        <Download className="size-3.5 text-fg-subtle" aria-hidden /> orthos.js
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
 * when the mouse enters, so it is clear what the animation does.
 */
export function KitCard({ item }: { item: KitItem }) {
  const theme = useResolvedTheme()
  const group = findKitGroup(item.group)
  const [broken, setBroken] = useState(false)
  const Icon = group?.icon ?? FileCode2
  const [stage, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const [replay, setReplay] = useState(0)
  const reduced = useReducedMotionPreference()
  const live = isAnimatedKitItem(item) && inView && !reduced
  return (
    <article
      onPointerEnter={(e) => e.pointerType === 'mouse' && live && setReplay((n) => n + 1)}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
    >
      <div ref={stage} aria-hidden className="relative h-44 overflow-hidden border-b border-border bg-construction">
        {broken ? (
          <div className="grid h-full place-items-center text-fg-subtle">
            <Icon className="size-8" />
          </div>
        ) : (
          <img
            src={`/kit/thumbs/${item.id}-${theme}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setBroken(true)}
            className="size-full object-cover object-center transition-transform duration-500 ease-emphasized group-hover:scale-[1.03]"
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

/** The real demo, scaled down over the thumbnail; it fades in once loaded. */
function LivePoster({ item, theme, replay }: { item: KitItem; theme: 'dark' | 'light'; replay: number }) {
  const box = useRef<HTMLDivElement>(null)
  const width = useElementWidth(box)
  const [detail, setDetail] = useState<KitDetail | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    void loadKitDetail(item.id).then((d) => alive && setDetail(d), () => {})
    return () => {
      alive = false
    }
  }, [item.id])
  const doc = useMemo(
    () => (detail ? buildKitDocument(item, detail, { theme, base: '/kit/', minHeight: POSTER_H }) : ''),
    [item, detail, theme],
  )
  const scale = width ? width / POSTER_W : 0
  return (
    <div ref={box} className="pointer-events-none absolute inset-0">
      {doc && scale > 0 && (
        <iframe
          key={replay}
          title=""
          tabIndex={-1}
          srcDoc={doc}
          onLoad={() => setReady(true)}
          className={cn('absolute left-0 border-0 transition-opacity duration-300', ready ? 'opacity-100' : 'opacity-0')}
          style={{ width: POSTER_W, height: POSTER_H, top: (176 - POSTER_H * scale) / 2, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        />
      )}
    </div>
  )
}
