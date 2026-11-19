import { useEffect, useRef, useState, type CSSProperties } from 'react'

export interface FeedItem {
  who: string
  what: string
  when: string
  /** Colour token of the initials badge (chart-1…chart-5), used when there is no photo. */
  tone: string
  photo?: string
}

/* People have a photo; system events keep their initials. */
export const defaultFeed: FeedItem[] = [
  { who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', what: 'aprovou o orçamento', when: 'agora', tone: 'chart-1' },
  { who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', what: 'comentou no projeto Vitrine', when: '2 min', tone: 'chart-2' },
  { who: 'Pagamento', what: 'de R$ 1.234,56 recebido', when: '8 min', tone: 'chart-4' },
  { who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', what: 'entrou na equipe', when: '15 min', tone: 'chart-3' },
  { who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', what: 'enviou 3 arquivos', when: '32 min', tone: 'chart-1' },
  { who: 'Pedido 4821', what: 'saiu para entrega', when: '1 h', tone: 'chart-4' },
  { who: 'Juliana Rocha', photo: '/fotos/pessoas/juliana.webp', what: 'marcou você numa tarefa', when: '2 h', tone: 'chart-2' },
  { who: 'Relatório', what: 'de outubro está pronto', when: '3 h', tone: 'chart-3' },
  { who: 'Carlos Mendes', photo: '/fotos/pessoas/carlos.webp', what: 'agendou uma reunião', when: 'ontem', tone: 'chart-1' },
  { who: 'Fatura', what: 'de novembro disponível', when: 'ontem', tone: 'chart-2' },
  { who: 'Patrícia Gomes', photo: '/fotos/pessoas/patricia.webp', what: 'deixou uma avaliação', when: '13/11', tone: 'chart-4' },
  { who: 'Cópia de segurança', what: 'semanal concluída', when: '12/11', tone: 'chart-3' },
]

export interface ProgressiveBlurProps {
  items?: FeedItem[]
  /** Blur at the very edge, in px. */
  strength?: number
  /** Height of the blurred band, in px. */
  height?: number
  /** Which edges blur: only the bottom one, or the top one too. */
  edges?: 'bottom' | 'both'
  /** Fade of an edge appearing or leaving, in ms. */
  duration?: number
  delay?: number
  /** CSS easing of the fade. */
  easing?: string
  className?: string
}

/** Inner corner radius of the list box (rounded-2xl, 20 px, minus its 1 px border). */
const RADIUS = 19

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/**
 * Layers of growing blur, each visible only in its own band (mask), add up to
 * a gradient of blur: weakest on the inner side, strongest at the edge.
 */
function blurLayers(strength: number, steps = 6) {
  const s = 100 / (steps + 1)
  const pct = (v: number) => `${+Math.min(100, v).toFixed(1)}%`
  return Array.from({ length: steps }, (_, k) => ({
    blur: +(strength / 2 ** (steps - 1 - k)).toFixed(3),
    stops:
      k === steps - 1
        ? `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}`
        : `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}, #000 ${pct((k + 2) * s)}, transparent ${pct((k + 3) * s)}`,
  }))
}

function BlurEdge({ side, visible, strength, height, fade }: { side: 'top' | 'bottom'; visible: boolean; strength: number; height: number; fade: CSSProperties }) {
  const dir = side === 'bottom' ? 'to bottom' : 'to top'
  // Opacity goes on each layer: an ancestor below full opacity would cut the blur off from the list behind it.
  // Each layer also carries the box's corner radius: Chrome does not clip backdrop-filter to a rounded ancestor.
  // The fade is opacity only; motion-reduce: (prefers-reduced-motion) switches it off.
  const layer: CSSProperties = {
    opacity: visible ? 1 : 0,
    ...fade,
    borderRadius: side === 'bottom' ? `0 0 ${RADIUS}px ${RADIUS}px` : `${RADIUS}px ${RADIUS}px 0 0`,
  }
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 ${side === 'bottom' ? 'bottom-0' : 'top-0'}`} style={{ height }}>
      {blurLayers(strength).map((l, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity motion-reduce:transition-none"
          style={{ ...layer, backdropFilter: `blur(${l.blur}px)`, WebkitBackdropFilter: `blur(${l.blur}px)`, mask: `linear-gradient(${dir}, ${l.stops})` }}
        />
      ))}
      {/* Last layer: a light fade to the background colour. */}
      <div className="absolute inset-0 transition-opacity motion-reduce:transition-none" style={{ ...layer, background: `linear-gradient(${dir}, transparent 45%, var(--color-surface))` }} />
    </div>
  )
}

/**
 * A scrolling list whose items blur more and more toward its edge, a sign
 * that there is more to scroll. Each edge shows only while items are hidden
 * on that side. The list scrolls with the keyboard too (it takes focus).
 */
export function ProgressiveBlur({
  items = defaultFeed,
  strength = 12,
  height = 72,
  edges = 'both',
  duration = 220,
  delay = 0,
  easing = 'cubic-bezier(0.2, 0, 0, 1)',
  className = '',
}: ProgressiveBlurProps) {
  const list = useRef<HTMLUListElement>(null)
  const [hidden, setHidden] = useState({ top: false, bottom: true })
  const measure = () => {
    const el = list.current
    if (!el) return
    const top = el.scrollTop > 1
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1
    setHidden((h) => (h.top === top && h.bottom === bottom ? h : { top, bottom }))
  }
  useEffect(measure, [])
  const fade: CSSProperties = { transitionDuration: `${duration}ms`, transitionTimingFunction: easing, transitionDelay: `${delay}ms` }

  return (
    <div className={`relative h-56 w-[min(340px,90vw)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-md ${className}`}>
      <ul
        ref={list}
        tabIndex={0}
        aria-label="Notificações, role para ver mais"
        onScroll={measure}
        className="h-full overflow-y-auto py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {items.map((n) => (
          <li key={n.who + n.when} className="flex items-center gap-3 px-4 py-2">
            {n.photo ? (
              <img src={n.photo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 rounded-full bg-muted object-cover" />
            ) : (
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full text-2xs font-semibold"
                style={{ background: `color-mix(in oklab, var(--color-${n.tone}) 22%, transparent)`, color: `var(--color-${n.tone})` }}
              >
                {initials(n.who)}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-fg-muted">
              <span className="font-medium text-fg">{n.who}</span> {n.what}
            </span>
            <span className="shrink-0 font-mono text-2xs text-fg-subtle">{n.when}</span>
          </li>
        ))}
      </ul>
      {edges === 'both' && <BlurEdge side="top" visible={hidden.top} strength={strength} height={height} fade={fade} />}
      <BlurEdge side="bottom" visible={hidden.bottom} strength={strength} height={height} fade={fade} />
    </div>
  )
}
