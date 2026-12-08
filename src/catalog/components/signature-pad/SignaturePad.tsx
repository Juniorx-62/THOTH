import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SignaturePadProps {
  /** Accessible name, e.g. "Assinatura". */
  label?: string
  /**
   * Called with a PNG data URL when there is a signature, or null when it is cleared.
   * Typed signatures are returned as text prefixed with "texto:".
   */
  onChange?: (value: string | null) => void
  height?: number
  /** Offer typing the name as an alternative to drawing (keyboard and screen reader friendly). */
  allowTyped?: boolean
  disabled?: boolean
  className?: string
}

/**
 * Signature field: draw with mouse, touch or pen, or type the name instead. The canvas is
 * only the picture (role="img"); everything a keyboard user needs is in the buttons and
 * the text field, so a signature never requires a pointer.
 */
export function SignaturePad({ label = 'Assinatura', onChange, height = 160, allowTyped = true, disabled = false, className }: SignaturePadProps) {
  const id = useId()
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [mode, setMode] = useState<'draw' | 'type'>('draw')
  const [inked, setInked] = useState(false)
  const [typed, setTyped] = useState('')

  // Keeps the bitmap sharp on dense screens and follows the width of the box.
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const fit = () => {
      const dpr = window.devicePixelRatio || 1
      const { width } = el.getBoundingClientRect()
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      const ctx = el.getContext('2d')
      if (!ctx) return
      ctx.scale(dpr, dpr)
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      setInked(false)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [height, mode])

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Divided by the scale: inside a scaled container (a reduced preview) the screen pixels are not the element's own.
    const k = r.width / (e.currentTarget.offsetWidth || r.width) || 1
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return
    e.currentTarget.setPointerCapture(e.pointerId)
    last.current = point(e)
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return
    const p = point(e)
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
    if (!inked) setInked(true)
  }
  const up = () => {
    if (!last.current) return
    last.current = null
    if (canvas.current) onChange?.(canvas.current.toDataURL('image/png'))
  }
  const clear = () => {
    const el = canvas.current
    el?.getContext('2d')?.clearRect(0, 0, el.width, el.height)
    setInked(false)
    setTyped('')
    onChange?.(null)
  }

  const btn =
    'rounded-md px-2 py-1 text-xs font-medium text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 pointer-coarse:min-h-11'
  return (
    <div className={cx('flex w-full flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <span id={`${id}-l`} className="text-sm font-medium text-fg">
          {label}
        </span>
        <div className="flex gap-1">
          {allowTyped && (
            <button type="button" className={btn} disabled={disabled} onClick={() => { clear(); setMode(mode === 'draw' ? 'type' : 'draw') }}>
              {mode === 'draw' ? 'Digitar o nome' : 'Desenhar'}
            </button>
          )}
          <button type="button" className={btn} disabled={disabled || (mode === 'draw' ? !inked : !typed)} onClick={clear}>
            Limpar
          </button>
        </div>
      </div>
      {mode === 'draw' ? (
        <div className={cx('relative overflow-hidden rounded-lg border border-dashed border-border-strong bg-surface text-fg', disabled && 'opacity-50')}>
          <canvas
            ref={canvas}
            role="img"
            aria-labelledby={`${id}-l`}
            aria-description={inked ? 'Assinatura desenhada' : 'Área para desenhar a assinatura. Para assinar sem desenhar, use o botão Digitar o nome.'}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className="block w-full touch-none cursor-crosshair"
            style={{ height }}
          />
          {!inked && <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-fg-subtle">Assine aqui</span>}
          <span aria-hidden className="pointer-events-none absolute inset-x-4 bottom-8 h-px bg-border" />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <input
            aria-labelledby={`${id}-l`}
            value={typed}
            disabled={disabled}
            onChange={(e) => {
              setTyped(e.target.value)
              onChange?.(e.target.value ? `texto:${e.target.value}` : null)
            }}
            className="h-11 rounded-lg border border-border bg-surface px-3 text-base text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            placeholder="Digite seu nome completo"
          />
          <p className="grid place-items-center rounded-lg border border-dashed border-border-strong bg-surface text-3xl text-fg italic" style={{ height: height - 56, fontFamily: 'cursive' }} aria-hidden>
            {typed || <span className="text-sm text-fg-subtle not-italic">Prévia da assinatura</span>}
          </p>
        </div>
      )}
    </div>
  )
}
