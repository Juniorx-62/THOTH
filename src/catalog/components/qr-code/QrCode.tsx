import { useEffect, useId, useMemo, useRef, type CSSProperties, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Refresh01Icon } from '@hugeicons/core-free-icons'
import { useReducedMotionConfig } from 'motion/react'
import { Button } from '../button/Button'
import { QR_LEVELS, QrTooLongError, encodeQr, qrAlignmentPatterns, qrCapacity, utf8Length, type QrLevel, type QrMatrix } from './qr-encoder'

export type { QrLevel } from './qr-encoder'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Light modules around the code. The standard asks for 4 so phones find the corners. */
const QUIET_ZONE = 4
/** The middle area cleared for the symbol, as a part of the side. It covers about 4% of the code. */
const CENTRE_RADIUS = 0.11
/** With a symbol the code needs at least this version (41 modules per side), so the cleared area stays small. */
const SYMBOL_MIN_VERSION = 6
/** The mouse effect fades out this long after the pointer stops, so the code reads normally again. */
const IDLE_MS = 450
/** Size of the glowing disc, as a part of the side. */
const DISC = 0.16

/**
 * The THOTH symbol (a crescent and a diamond) on a 28-unit grid.
 * Same paths as brand/geometry.ts, copied here so this file works alone.
 */
const MARK_BODY = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'
const MARK_ACCENT = 'M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z'
const MARK_RADIUS = 12.5 // the crescent fits a circle of this radius, centred on (14, 14)

export type QrPlan =
  | { ok: true; matrix: QrMatrix; asked: QrLevel; /** The level was raised because of the symbol. */ raised: boolean; bytes: number }
  | { ok: false; reason: 'empty' | 'too-long'; bytes: number; capacity: number }

/**
 * Decides how the text becomes a code: with a symbol in the middle, the level is at least Q
 * and the code is at least version 6. Never throws for text that is too long: it says so.
 */
export function planQr(value: string, level: QrLevel, symbol: boolean): QrPlan {
  const bytes = utf8Length(value)
  if (bytes === 0) return { ok: false, reason: 'empty', bytes, capacity: qrCapacity(40, level) }
  const used: QrLevel = symbol && QR_LEVELS.indexOf(level) < QR_LEVELS.indexOf('Q') ? 'Q' : level
  try {
    const matrix = encodeQr(value, { level: used, minVersion: symbol ? SYMBOL_MIN_VERSION : 1 })
    return { ok: true, matrix, asked: level, raised: used !== level, bytes }
  } catch (error) {
    if (error instanceof QrTooLongError) return { ok: false, reason: 'too-long', bytes, capacity: error.capacity }
    throw error
  }
}

/** Dots in one path (thousands of elements would make the mouse and the redraws lag), plus the squares drawn apart. */
function buildShapes(matrix: QrMatrix, symbol: boolean) {
  const { size, modules } = matrix
  const middle = (size - 1) / 2
  const cleared = (x: number, y: number) => symbol && Math.hypot(x - middle, y - middle) < size * CENTRE_RADIUS
  // An alignment square that would touch the symbol (its reach is 2.5 modules) is left out and its dark modules become dots.
  const touchesSymbol = (x: number, y: number) => symbol && Math.hypot(x - middle, y - middle) < size * CENTRE_RADIUS + 2.5
  const alignments = qrAlignmentPatterns(size).filter(([x, y]) => !touchesSymbol(x, y))
  const covered = new Uint8Array(size * size) // squares drawn apart: the three corners and the alignments
  const cover = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = Math.max(0, y0); y <= Math.min(size - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(size - 1, x1); x++) covered[y * size + x] = 1
  }
  const corners: [number, number][] = [[0, 0], [size - 7, 0], [0, size - 7]]
  for (const [x, y] of corners) cover(x - 1, y - 1, x + 7, y + 7)
  for (const [x, y] of alignments) cover(x - 2, y - 2, x + 2, y + 2)
  let dots = ''
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y * size + x] && !covered[y * size + x] && !cleared(x, y)) dots += `M${x}.04 ${y}.5a.46.46 0 1 0 .92 0a.46.46 0 1 0-.92 0`
    }
  }
  return { dots, corners, alignments, markScale: (size * CENTRE_RADIUS - 0.8) / MARK_RADIUS }
}

export interface QrCodeProps {
  /** The text the code stores: a link, a message, a Wi-Fi line. It is saved as UTF-8, so accents and emoji work. */
  value: string
  /** Error correction: how much of the code can be dirty or covered and still read. L about 7%, M 15%, Q 25%, H 30%. Default Q. */
  level?: QrLevel
  /** Draws the THOTH symbol in the middle. It raises the level to Q at least. Default true. */
  symbol?: boolean
  /** A disc follows the mouse and lights the dots near it. Off with reduced motion. Default true. */
  pointerEffect?: boolean
  /** Dims the code so no camera reads it, and shows the refresh button. */
  expired?: boolean
  /** Called by the button of the expired state. Without it, the button does not appear. */
  onRefresh?: () => void
  refreshLabel?: string
  /** Shows the stored text under the code, for people who cannot scan it. Default false (it stays for screen readers). */
  showText?: boolean
  /** Largest width in px; the code shrinks to fit narrow places. Default 288. */
  size?: number
  /** Change it to play the entrance again. */
  replayKey?: string | number
  /** Accessible name of the image. Default "Código QR". */
  label?: string
  className?: string
}

export function QrCode({
  value,
  level = 'Q',
  symbol = true,
  pointerEffect = true,
  expired = false,
  onRefresh,
  refreshLabel = 'Gerar outro QR',
  showText = false,
  size = 288,
  replayKey = 0,
  label = 'Código QR',
  className,
}: QrCodeProps) {
  const descriptionId = useId()
  const reduce = useReducedMotionConfig() === true
  const plan = useMemo(() => planQr(value, level, symbol), [value, level, symbol])
  const matrix = plan.ok ? plan.matrix : null
  const shapes = useMemo(() => (matrix ? buildShapes(matrix, symbol) : null), [matrix, symbol])

  const disc = useRef<HTMLSpanElement | null>(null)
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(idle.current), [])
  const live = pointerEffect && !reduce && !expired && !!matrix

  const turnOff = () => disc.current?.removeAttribute('data-live')
  const turnOn = (event: PointerEvent<HTMLDivElement>) => {
    const target = disc.current
    if (!target || !live) return
    const box = event.currentTarget.getBoundingClientRect()
    // Divided by the scale: inside a scaled container (a reduced preview) the screen pixels are not the element's own.
    const k = box.width / (event.currentTarget.offsetWidth || box.width) || 1
    const radius = (box.width / k) * (DISC / 2)
    // Only the position changes (transform): the dots are never repainted.
    target.style.transform = `translate3d(${Math.round((event.clientX - box.left) / k - radius)}px, ${Math.round((event.clientY - box.top) / k - radius)}px, 0)`
    target.setAttribute('data-live', '')
    clearTimeout(idle.current)
    idle.current = setTimeout(turnOff, IDLE_MS)
  }

  const stage = (delay: number, from?: number): { className: string; style: CSSProperties } => ({
    className: 'origin-center animate-qr-in [transform-box:fill-box] motion-reduce:animate-none reduced:animate-none',
    style: { animationDelay: `${delay}ms`, ...(from === undefined ? null : ({ '--qr-from': from } as CSSProperties)) },
  })

  const total = matrix ? matrix.size + QUIET_ZONE * 2 : 0
  const dotsStage = stage(110)

  return (
    <figure className={cx('m-0 flex w-full flex-col items-center gap-2', className)} style={{ maxWidth: size }}>
      {/* A code is dark on white in both themes: not every phone reads an inverted one. */}
      <div
        data-theme="light"
        onPointerMove={live ? turnOn : undefined}
        onPointerDown={live ? turnOn : undefined}
        onPointerLeave={live ? turnOff : undefined}
        className={cx(
          'relative isolate aspect-square w-full touch-manipulation overflow-hidden rounded-xl bg-surface text-fg ring-1 ring-border-strong',
          live && 'cursor-crosshair',
        )}
      >
        {matrix && shapes ? (
          <>
            <div
              inert={expired}
              aria-hidden={expired || undefined}
              className={cx('size-full transition-[opacity,filter] duration-300 ease-standard', expired && 'pointer-events-none opacity-15 blur-[1.5px] grayscale')}
            >
              <svg
                viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${total} ${total}`}
                role="img"
                aria-label={expired ? `${label} vencido` : label}
                aria-describedby={descriptionId}
                data-modules={matrix.size}
                className="block size-full"
              >
                <rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={total} height={total} className="fill-surface" />
                <g key={`corners-${replayKey}`} {...stage(0)}>
                  {shapes.corners.map(([x, y]) => (
                    <g key={`${x}-${y}`}>
                      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.1} strokeWidth={1} className="fill-none stroke-fg" />
                      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.8} className="fill-fg" />
                    </g>
                  ))}
                  {shapes.alignments.map(([x, y]) => (
                    <g key={`${x}-${y}`}>
                      <rect x={x - 1.5} y={y - 1.5} width={4} height={4} rx={1} strokeWidth={1} className="fill-none stroke-fg" />
                      <rect x={x} y={y} width={1} height={1} className="fill-fg" />
                    </g>
                  ))}
                </g>
                <path key={`dots-${replayKey}`} d={shapes.dots} className={cx('fill-fg', dotsStage.className)} style={dotsStage.style} />
                {symbol && (
                  <g key={`symbol-${replayKey}`} {...stage(320, 0.5)}>
                    <g transform={`translate(${matrix.size / 2} ${matrix.size / 2}) scale(${shapes.markScale}) translate(-14 -14)`}>
                      <path d={MARK_ACCENT} className="fill-accent" />
                      <path d={MARK_BODY} fillRule="evenodd" className="fill-fg" />
                    </g>
                  </g>
                )}
              </svg>
            </div>
            {live && (
              <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-lighten motion-reduce:hidden reduced:hidden">
                <span
                  ref={disc}
                  style={{ width: `${DISC * 100}%` }}
                  className="absolute top-0 left-0 aspect-square rounded-full bg-accent opacity-0 transition-opacity duration-200 will-change-transform data-live:opacity-100 data-live:duration-75"
                />
              </span>
            )}
            {expired && (
              <div className="absolute inset-0 grid place-items-center p-4">
                {onRefresh ? (
                  <Button leftIcon={<HugeiconsIcon icon={Refresh01Icon} aria-hidden />} onClick={onRefresh} className="shadow-lg">
                    {refreshLabel}
                  </Button>
                ) : (
                  <p className="text-center text-sm font-medium text-fg">Este código venceu.</p>
                )}
              </div>
            )}
          </>
        ) : (
          <div role="status" className="grid size-full place-items-center p-6 text-center text-sm text-fg-muted">
            {plan.ok
              ? null
              : plan.reason === 'empty'
                ? 'Digite um texto ou um link para gerar o código.'
                : `O texto tem ${plan.bytes} bytes e o código aceita até ${plan.capacity} neste nível. Encurte o texto${level === 'L' ? '.' : ' ou escolha uma correção mais baixa.'}`}
          </div>
        )}
      </div>
      <span role="status" className="sr-only">
        {expired && matrix ? 'O código QR venceu. Use o botão para gerar outro.' : ''}
      </span>
      {matrix && (
        <figcaption id={descriptionId} className={showText ? 'max-w-full text-center text-xs break-all text-fg-muted' : 'sr-only'}>
          {showText ? value : `Conteúdo do código: ${value}`}
        </figcaption>
      )}
    </figure>
  )
}
