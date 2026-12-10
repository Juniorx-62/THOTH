import { useRef, type ReactNode } from 'react'
import { useIsoLayoutEffect } from '~/lib/use-iso-layout-effect'
import { cn } from '~/lib/utils'


/** Breathing room around centred pieces (px of the card, not of the piece). */
const PAD = 20
/** Margin around full-width pieces. */
const FILL_PAD = 12

const VISUAL_TAGS = new Set(['IMG', 'SVG', 'VIDEO', 'CANVAS', 'INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'HR', 'IFRAME'])

/**
 * Bounding box of what is actually painted inside `root`, in its own
 * (unscaled) pixels: text, images, controls and anything with a background,
 * border or shadow. Plain layout boxes — and the padding a demo keeps free
 * for a dropdown — don't count. Scroll areas count as their visible box.
 */
function visibleBox(root: HTMLElement) {
  const origin = root.getBoundingClientRect()
  const scale = root.offsetWidth ? origin.width / root.offsetWidth : 1
  let l = Infinity
  let t = Infinity
  let r = -Infinity
  let b = -Infinity
  const add = (rect: DOMRect) => {
    if (rect.width < 1 || rect.height < 1) return
    l = Math.min(l, rect.left)
    t = Math.min(t, rect.top)
    r = Math.max(r, rect.right)
    b = Math.max(b, rect.bottom)
  }
  const range = document.createRange()
  const walk = (el: Element) => {
    for (const node of el.childNodes) {
      if (node.nodeType === 3) {
        if (!node.textContent?.trim()) continue
        range.selectNodeContents(node)
        add(range.getBoundingClientRect())
        continue
      }
      if (!(node instanceof Element)) continue
      const cs = getComputedStyle(node)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      // A `display: contents` wrapper has no box (0 × 0): what it holds is what counts.
      if (cs.display === 'contents') {
        walk(node)
        continue
      }
      const rect = node.getBoundingClientRect()
      // Screen-reader-only text: 1 px boxes that clip their content.
      if (rect.width <= 2 && rect.height <= 2) continue
      const painted =
        VISUAL_TAGS.has(node.tagName.toUpperCase()) ||
        cs.backgroundImage !== 'none' ||
        !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor) ||
        parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) > 0 ||
        cs.boxShadow !== 'none'
      if (painted) add(rect)
      const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible'
      if (clips) {
        // Content inside a scroll area shows only through its box.
        if (!painted && (node.scrollHeight > 0 || node.childElementCount)) add(rect)
        continue
      }
      if (node.tagName.toUpperCase() !== 'SVG') walk(node)
    }
  }
  walk(root)
  if (!Number.isFinite(l)) return null
  return { x: (l - origin.left) / scale, y: (t - origin.top) / scale, w: (r - l) / scale, h: (b - t) / scale }
}

/** Union of the children's layout boxes (transforms ignored), in the piece's own pixels. */
function layoutBox(root: HTMLElement) {
  let l = Infinity
  let t = Infinity
  let r = -Infinity
  let b = -Infinity
  // `display: contents` wrappers have no box of their own: measure what they hold, or a demo
  // wrapped in one is never measured and its card stays invisible.
  const walk = (parent: Element) => {
    for (const child of parent.children) {
      if (!(child instanceof HTMLElement)) continue
      if (getComputedStyle(child).display === 'contents') {
        walk(child)
        continue
      }
      if (!child.offsetWidth || !child.offsetHeight) continue
      l = Math.min(l, child.offsetLeft)
      t = Math.min(t, child.offsetTop)
      r = Math.max(r, child.offsetLeft + child.offsetWidth)
      b = Math.max(b, child.offsetTop + child.offsetHeight)
    }
  }
  walk(root)
  return Number.isFinite(l) ? { x: l, y: t, w: r - l, h: b - t } : null
}

/** Box of `target` in the piece's own (unscaled) pixels. */
function focusBox(root: HTMLElement, target: Element) {
  const origin = root.getBoundingClientRect()
  const scale = root.offsetWidth ? origin.width / root.offsetWidth : 1
  const r = target.getBoundingClientRect()
  if (!r.width || !r.height) return null
  return { x: (r.left - origin.left) / scale, y: (r.top - origin.top) / scale, w: r.width / scale, h: r.height / scale }
}

interface FitStageProps {
  children: ReactNode
  /**
   * `center`: a piece with its own natural size (button, field, menu) — it is
   * measured, scaled to fit with room around it and centred.
   * `fill`: a piece that takes the whole width (table, sidebar, chart) — it is
   * laid out on a wider virtual canvas and scaled down to the card's width.
   */
  mode?: 'center' | 'fill'
  /** Largest scale: small pieces are enlarged up to this, so they never look like crumbs. */
  maxScale?: number
  /**
   * Smallest scale: below this, tall pieces are cropped at the bottom (and very
   * wide `fill` pieces at the right) instead of shrunk. Default 0.55 for
   * centred pieces, 0.45 for `fill`.
   */
  minScale?: number
  /**
   * How a centred piece is measured. `visible` (default): what is painted, so
   * room a demo keeps for a dropdown doesn't count. `box`: its layout box —
   * for animations, whose painted area changes from frame to frame.
   */
  measure?: 'visible' | 'box'
  /**
   * CSS selector of the element to frame, inside the piece, instead of measuring the whole piece:
   * for demos that keep a big empty room around their subject (the confetti button and its flight).
   */
  focus?: string
  /** Classes for the stage (height, background, border). */
  className?: string
  /** Classes for the scaled piece (e.g. pointer-events). */
  innerClassName?: string
}

/**
 * Scaled-down live preview that always fits its card.
 *
 * The piece is rendered at its real size, measured, then scaled and centred
 * with a transform written straight to the DOM (no re-render on resize):
 *
 * - small pieces grow up to `maxScale`, so a badge or a spinner is still legible;
 * - big pieces shrink until they fit, but never below a legible scale — past
 *   that they are cropped at the bottom (or the right, for very wide `fill`
 *   pieces) behind a soft fade, so the cut reads as intentional;
 * - the stage is hidden until the first measurement, instead of flashing at
 *   scale 1 and overflowing.
 */
export function FitStage({ children, mode = 'center', measure = 'visible', focus, maxScale = 1.2, minScale: min, className, innerClassName }: FitStageProps) {
  const minScale = min ?? (mode === 'fill' ? 0.45 : 0.55)
  const stage = useRef<HTMLDivElement>(null)
  const clip = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  /**
   * Last painted box of the piece, keyed by the piece's layout size. Walking a
   * preview to find what is painted reads the style of every node, which is
   * the expensive part of a card. A card that is hidden and shown again (a
   * filter that comes and goes) has the same layout size, so it reuses the box
   * instead of walking the piece again. Kept in a ref: it outlives the effect.
   */
  const painted = useRef<{ w: number; h: number; box: ReturnType<typeof visibleBox> } | null>(null)

  useIsoLayoutEffect(() => {
    const box = stage.current
    const mask = clip.current
    const piece = inner.current
    if (!box || !mask || !piece) return
    const fill = mode === 'fill'

    const fit = () => {
      const W = box.clientWidth
      const H = box.clientHeight
      if (!W || !H) return
      // Virtual canvas: wide enough that the piece lays out like on a real page,
      // narrow enough that, scaled to the card, text stays readable.
      const virtual = `${Math.round((fill ? W - 2 * FILL_PAD : W) / (fill ? 0.62 : 0.8))}px`
      if (piece.style.width !== virtual) piece.style.width = virtual

      let s: number
      let x: number
      let y: number
      let cutX = false
      let cutY: boolean
      if (fill) {
        const w = Math.max(piece.offsetWidth, piece.scrollWidth)
        const h = Math.max(piece.offsetHeight, piece.scrollHeight)
        if (!w || !h) return
        // Fit the width (with a thin margin, so legends and borders don't touch the card);
        // very wide pieces (boards, carousels) keep a legible scale and run off to the right.
        const room = W - 2 * FILL_PAD
        s = Math.min(1, Math.max(minScale, room / w))
        cutX = w * s > room + 1
        cutY = h * s > H - 2 * FILL_PAD + 1
        x = cutX ? FILL_PAD : (W - w * s) / 2
        y = cutY ? FILL_PAD : (H - h * s) / 2
      } else {
        // What you actually see, not the box: demos reserve room under them for menus
        // that open on click, and that empty room must not make the piece tiny.
        let c: ReturnType<typeof layoutBox>
        const target = focus ? piece.querySelector(focus) : null
        if (target) c = focusBox(piece, target)
        else if (measure === 'box') c = layoutBox(piece)
        else {
          const w = piece.offsetWidth
          const h = piece.offsetHeight
          const last = painted.current
          c = last && last.w === w && last.h === h ? last.box : visibleBox(piece)
          painted.current = { w, h, box: c }
        }
        if (!c) return
        s = Math.min(maxScale, (W - 2 * PAD) / c.w, Math.max((H - 2 * PAD) / c.h, minScale))
        cutY = c.h * s > H - 2 * PAD + 1
        x = (W - c.w * s) / 2 - c.x * s
        y = (cutY ? PAD : (H - c.h * s) / 2) - c.y * s
      }

      piece.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${s.toFixed(4)})`
      piece.style.opacity = '1'
      const fades = [cutY && 'linear-gradient(to bottom, #000 72%, transparent)', cutX && 'linear-gradient(to right, #000 80%, transparent)'].filter(Boolean)
      mask.style.maskImage = fades.join(', ')
      mask.style.maskComposite = fades.length > 1 ? 'intersect' : ''
    }

    fit()
    const ro = new ResizeObserver(() => fit())
    ro.observe(box)
    ro.observe(piece)
    return () => ro.disconnect()
  }, [mode, measure, focus, maxScale, minScale])

  return (
    <div ref={stage} className={cn(!className?.includes('absolute') && 'relative', 'overflow-hidden', className)}>
      <div ref={clip} className="absolute inset-0">
        <div
          ref={inner}
          className={cn('absolute top-0 left-0 flex origin-top-left flex-col', mode === 'center' && 'items-center', innerClassName)}
          style={{ opacity: 0 }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
