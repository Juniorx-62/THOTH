import { useCallback, useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ScratchRevealProps {
  /** What is hidden under the cover. */
  children: ReactNode
  /** Share of the cover (0 to 1) that has to be scratched for the rest to fall away. */
  threshold?: number
  /** Brush diameter in px. */
  brush?: number
  /** Text printed on the cover while it is untouched. */
  hint?: string
  /** Accessible name of the group. */
  label: string
  /** Label of the button that reveals everything (the keyboard and screen reader way in). */
  revealLabel?: string
  /** Label of the button that covers it again. */
  coverLabel?: string
  /** Called once, when the cover is gone. */
  onReveal?: () => void
  className?: string
}

/**
 * A scratch card: the content sits under a cover that you rub away with the
 * mouse or a finger. Once enough of it is gone, the rest fades out. The cover
 * takes the text colour of the page (so it follows the theme) and a button
 * reveals everything at once, since scratching needs a pointer.
 */
export function ScratchReveal({ children, threshold = 0.55, brush = 36, hint = 'Raspe para revelar', label, revealLabel = 'Revelar agora', coverLabel = 'Cobrir de novo', onReveal, className }: ScratchRevealProps) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const done = useRef(false)
  const [revealed, setRevealed] = useState(false)
  const [started, setStarted] = useState(false)
  const statusId = useId()

  const paintCover = useCallback(() => {
    const el = canvas.current
    const host = box.current
    if (!el || !host) return
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    el.width = Math.round(width * dpr)
    el.height = Math.round(height * dpr)
    const ctx = el.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    // Fully opaque, so the content never shows through; a silver foil that reads the same on both themes.
    ctx.globalCompositeOperation = 'source-over'
    const foil = ctx.createLinearGradient(0, 0, width, height)
    foil.addColorStop(0, '#d6d9de')
    foil.addColorStop(0.5, '#a9aeb6')
    foil.addColorStop(1, '#cfd2d8')
    ctx.fillStyle = foil
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 0.22
    ctx.fillStyle = '#fff'
    for (let x = -height; x < width; x += 14) {
      ctx.beginPath()
      ctx.moveTo(x, height)
      ctx.lineTo(x + height, 0)
      ctx.lineTo(x + height + 6, 0)
      ctx.lineTo(x + 6, height)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }, [])

  useEffect(() => {
    paintCover()
    const host = box.current
    if (!host) return
    let size = host.getBoundingClientRect().width
    const ro = new ResizeObserver(([entry]) => {
      // Repainting wipes the scratches: only when the width really changed and nothing has been scratched yet.
      const w = entry.contentRect.width
      if (w !== size && !done.current && !started) paintCover()
      size = w
    })
    ro.observe(host)
    return () => ro.disconnect()
  }, [paintCover, started])

  /** Covers it again (the preview would otherwise stay revealed for good). */
  const reset = useCallback(() => {
    done.current = false
    last.current = null
    setRevealed(false)
    setStarted(false)
    paintCover()
  }, [paintCover])

  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    setRevealed(true)
    onReveal?.()
  }, [onReveal])

  const measure = () => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    // A coarse grid is enough: every 16th pixel of the alpha channel.
    const data = ctx.getImageData(0, 0, el.width, el.height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 64) {
      total++
      if (data[i] === 0) clear++
    }
    if (total && clear / total >= threshold) finish()
  }

  const scratch = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || done.current) return
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    // Draw in on-screen pixels: the transform maps them onto the canvas buffer on each axis. It replaces
    // the scale paintCover left behind, which was being applied on top of coordinates already multiplied
    // by the pixel ratio (on a 125% screen the stroke landed 25% further from the pointer).
    ctx.setTransform(el.width / rect.width, 0, 0, el.height / rect.height, 0, 0)
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = brush
    ctx.beginPath()
    const from = last.current ?? { x, y }
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    last.current = { x, y }
    if (!started) setStarted(true)
  }

  return (
    <div role="group" aria-label={label} aria-describedby={statusId} className={cx('flex flex-col items-start gap-2', className)}>
      <div ref={box} className="relative w-full overflow-hidden rounded-xl border border-border bg-surface text-fg">
        <div>{children}</div>
        <canvas
          ref={canvas}
          aria-hidden
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            last.current = null
            scratch(e)
          }}
          onPointerMove={(e) => e.buttons && scratch(e)}
          onPointerUp={() => {
            last.current = null
            measure()
          }}
          onPointerCancel={() => {
            last.current = null
          }}
          className={cx(
            'absolute inset-0 size-full cursor-crosshair touch-pan-y transition-opacity duration-500 motion-reduce:transition-none',
            revealed && 'pointer-events-none opacity-0',
          )}
        />
        {!started && !revealed && (
          <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-medium text-[#1f2328]">
            {hint}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={revealed ? reset : finish}
          className="rounded-md border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        >
          {revealed ? coverLabel : revealLabel}
        </button>
        <span id={statusId} role="status" className="text-xs text-fg-subtle">
          {revealed ? 'Conteúdo revelado' : 'O conteúdo está coberto'}
        </span>
      </div>
    </div>
  )
}
