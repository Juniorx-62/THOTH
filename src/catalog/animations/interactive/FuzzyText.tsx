import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FuzzyTextProps {
  text?: string
  /** How strong the fuzz is at rest, 0 to 1. */
  base?: number
  /** How strong it gets with the mouse over it, 0 to 1. */
  hover?: number
  /** Furthest a strip shifts, in px. */
  range?: number
  /** Holds the fuzz. */
  paused?: boolean
  className?: string
}

/**
 * Text drawn on a canvas and torn into one-pixel strips that shift sideways
 * at random, like a weak signal; the fuzz grows under the mouse. The colour
 * and font come from the element's own CSS (so it follows the theme). The
 * loop rests off screen; with reduced motion the text is drawn still. Screen
 * readers get the text from a hidden copy.
 */
export function FuzzyText({
  text = 'Sem sinal',
  base = 0.2,
  hover = 0.6,
  range = 24,
  paused = false,
  className = '',
}: FuzzyTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const state = useRef({ hovered: false, base, hover, range, paused, reduce })
  state.current = { ...state.current, base, hover, range, paused, reduce }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const off = document.createElement('canvas')
    const octx = off.getContext('2d')!
    let frame = 0
    let visible = true
    let w = 0
    let h = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)

    const layout = () => {
      const cs = getComputedStyle(el)
      const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      octx.font = font
      const m = octx.measureText(text)
      const pad = state.current.range + 4
      w = Math.ceil(m.width + pad * 2)
      h = Math.ceil(parseFloat(cs.fontSize) * 1.3)
      off.width = w * dpr
      off.height = h * dpr
      octx.scale(dpr, dpr)
      octx.font = font
      octx.fillStyle = cs.color
      octx.textBaseline = 'middle'
      octx.fillText(text, pad, h / 2)
      el.width = w * dpr
      el.height = h * dpr
      el.style.width = `${w}px`
      el.style.height = `${h}px`
    }
    const draw = () => {
      const s = state.current
      ctx.clearRect(0, 0, el.width, el.height)
      const level = s.reduce ? 0 : s.hovered ? s.hover : s.base
      for (let y = 0; y < off.height; y += dpr) {
        const dx = (Math.random() - 0.5) * 2 * s.range * level * dpr
        ctx.drawImage(off, 0, y, off.width, dpr, dx, y, off.width, dpr)
      }
    }
    const tick = () => {
      draw()
      const s = state.current
      frame = !s.paused && !s.reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    layout()
    draw()
    wake()
    document.fonts?.ready.then(() => (layout(), draw())).catch(() => {})
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    // Theme changes repaint the text in the new colour.
    const mo = new MutationObserver(() => (layout(), draw()))
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] })
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [text, range, paused, reduce])

  return (
    <div className={`grid place-items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <canvas
        ref={canvas}
        aria-hidden
        className="max-w-full text-4xl font-semibold tracking-tight text-fg"
        onPointerEnter={() => (state.current.hovered = true)}
        onPointerLeave={() => (state.current.hovered = false)}
      />
    </div>
  )
}
