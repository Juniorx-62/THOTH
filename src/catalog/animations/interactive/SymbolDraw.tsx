import { useId, useRef, type CSSProperties } from 'react'
import { useInView, useReducedMotionConfig } from 'motion/react'

export interface SymbolDrawProps {
  /** Side of the symbol, in px. */
  size?: number
  /** Length of one cycle (draw, fill, fade out), in ms. */
  duration?: number
  /** Whether a band of light crosses the filled symbol. */
  shine?: boolean
  /** Text that screen readers announce. */
  label?: string
  /** Freezes the loop where it is (the lab's Pausar). */
  paused?: boolean
  className?: string
}

/* The THOTH mark on a 28-unit grid: the crescent (moon) and the diamond (sample). */
const MOON = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'
const SAMPLE = 'M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z'

/*
 * One cycle, in percent of the duration. The curve of each step is fixed
 * (the setting would only blur the steps together):
 *   0 to 40    the outline draws itself, crescent first, then the diamond
 *   34 to 52   the filled mark fades in; the band of light crosses it (44 to 80)
 *   52 to 68   the outline is gone and the mark rests, whole
 *   68 to 86   the mark fades out and the cycle starts again
 * The mark underneath breathes the whole time, so the space never looks empty.
 */
const CSS = `
.thoth-symbol-base,
.thoth-symbol-fill,
.thoth-symbol-trace,
.thoth-symbol-glint {
  animation-duration: var(--thoth-cycle);
  animation-iteration-count: infinite;
  animation-play-state: var(--thoth-state);
}
.thoth-symbol-base { opacity: 0.1; animation-name: thoth-symbol-breathe; animation-timing-function: ease-in-out; }
.thoth-symbol-fill { opacity: 0; animation-name: thoth-symbol-fill; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.thoth-symbol-trace {
  fill: none;
  stroke: var(--color-primary-emphasis, #fff21a);
  stroke-width: 1;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1 2;
  stroke-dashoffset: 1.05;
  animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
}
.thoth-symbol-trace--moon { animation-name: thoth-symbol-draw-moon; }
.thoth-symbol-trace--sample { animation-name: thoth-symbol-draw-sample; }
.thoth-symbol-glint { transform: translate(-28px, -28px); animation-name: thoth-symbol-glint; animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
.thoth-symbol-glint-color { stop-color: var(--color-primary, #fff21a); }
@keyframes thoth-symbol-breathe { 0%, 100% { opacity: 0.08; } 50% { opacity: 0.18; } }
@keyframes thoth-symbol-draw-moon { 0% { stroke-dashoffset: 1.05; opacity: 1; } 38% { stroke-dashoffset: 0; opacity: 1; } 54%, 100% { stroke-dashoffset: 0; opacity: 0; } }
@keyframes thoth-symbol-draw-sample { 0%, 8% { stroke-dashoffset: 1.05; opacity: 1; } 42% { stroke-dashoffset: 0; opacity: 1; } 58%, 100% { stroke-dashoffset: 0; opacity: 0; } }
@keyframes thoth-symbol-fill { 0%, 34% { opacity: 0; } 52%, 68% { opacity: 1; } 86%, 100% { opacity: 0; } }
@keyframes thoth-symbol-glint { 0%, 44% { transform: translate(-28px, -28px); } 80%, 100% { transform: translate(28px, 28px); } }
/* No motion: the finished mark, still. */
.thoth-symbol[data-still] .thoth-symbol-base,
.thoth-symbol[data-still] .thoth-symbol-fill,
.thoth-symbol[data-still] .thoth-symbol-trace,
.thoth-symbol[data-still] .thoth-symbol-glint { animation: none; }
.thoth-symbol[data-still] .thoth-symbol-base { opacity: 0; }
.thoth-symbol[data-still] .thoth-symbol-fill { opacity: 1; }
.thoth-symbol[data-still] .thoth-symbol-trace,
.thoth-symbol[data-still] .thoth-symbol-glint { display: none; }
@media (prefers-reduced-motion: reduce) {
  .thoth-symbol-base, .thoth-symbol-fill, .thoth-symbol-trace, .thoth-symbol-glint { animation: none; }
  .thoth-symbol-base { opacity: 0; }
  .thoth-symbol-fill { opacity: 1; }
  .thoth-symbol-trace, .thoth-symbol-glint { display: none; }
}
`

/**
 * The THOTH mark as a loader: the outline draws itself in lime, the mark fills
 * with its own colours while a band of light crosses it, then it fades and the
 * cycle starts again. For a wait that holds the whole screen (opening the app,
 * switching accounts). It stops when paused or off screen and, with reduced
 * motion, shows the finished mark still.
 */
export function SymbolDraw({
  size = 96,
  duration = 3200,
  shine = true,
  label = 'Carregando',
  paused = false,
  className = '',
}: SymbolDrawProps) {
  const still = useReducedMotionConfig() ?? false
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useInView(ref)
  // Ids must be unique per instance: the mask below is referenced by id.
  const uid = 'sd' + useId().replace(/[^\w-]/g, '')
  const vars = { '--thoth-cycle': `${duration}ms`, '--thoth-state': paused || !visible ? 'paused' : 'running' } as CSSProperties

  return (
    <span
      ref={ref}
      role="status"
      data-still={still ? '' : undefined}
      className={`thoth-symbol inline-grid max-w-full place-items-center ${className}`}
      style={{ ...vars, width: size, height: size }}
    >
      <style>{CSS}</style>
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 28 28" className="size-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.3" className="thoth-symbol-glint-color" stopOpacity="0" />
            <stop offset="0.5" className="thoth-symbol-glint-color" stopOpacity="0.9" />
            <stop offset="0.7" className="thoth-symbol-glint-color" stopOpacity="0" />
          </linearGradient>
          <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="28" height="28">
            <path d={MOON} fill="#fff" />
            <path d={SAMPLE} fill="#fff" />
          </mask>
        </defs>
        <g className="thoth-symbol-base">
          <path d={MOON} className="fill-fg" />
          <path d={SAMPLE} className="fill-fg" />
        </g>
        <g className="thoth-symbol-fill">
          <path d={MOON} className="fill-fg" />
          <path d={SAMPLE} className="fill-accent" />
          {shine && (
            <g mask={`url(#${uid}-m)`}>
              <rect className="thoth-symbol-glint" x="0" y="0" width="28" height="28" fill={`url(#${uid}-g)`} />
            </g>
          )}
        </g>
        <path d={MOON} pathLength={1} className="thoth-symbol-trace thoth-symbol-trace--moon" />
        <path d={SAMPLE} pathLength={1} className="thoth-symbol-trace thoth-symbol-trace--sample" />
      </svg>
    </span>
  )
}
