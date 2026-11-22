import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ElasticSliderProps {
  /** Starting value, 0 to 100. */
  defaultValue?: number
  /** How far the track stretches when dragged past its ends, 0 to 1. */
  stretch?: number
  /** Accessible name of the slider. */
  label?: string
  className?: string
}

/**
 * A slider whose track stretches like rubber when you drag past either end,
 * and snaps back when you let go. It is a real slider for assistive tech
 * (role=slider with a value, Left/Right/Home/End on the keyboard); the pointer
 * is captured so a drag keeps working outside the track. With reduced motion
 * the track does not stretch.
 */
export function ElasticSlider({
  defaultValue = 50,
  stretch = 0.5,
  label = 'Volume',
  className = '',
}: ElasticSliderProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [value, setValue] = useState(defaultValue)
  const [pull, setPull] = useState(0)
  const [dragging, setDragging] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const [trackWidth, setTrackWidth] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => setTrackWidth(el.offsetWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const at = (clientX: number) => {
    const r = track.current!.getBoundingClientRect()
    const raw = ((clientX - r.left) / r.width) * 100
    setValue(Math.round(Math.max(0, Math.min(100, raw))))
    // Past an end the track stretches by a fraction of the overshoot, with diminishing return.
    const over = raw < 0 ? raw : raw > 100 ? raw - 100 : 0
    setPull(reduce ? 0 : Math.sign(over) * Math.min(1, Math.abs(over) / 80) * stretch)
  }

  return (
    <div className={`w-[min(360px,100%)] max-w-full select-none ${className}`}>
      <div className="mb-3 flex items-center justify-between text-sm font-medium text-fg">
        <span>{label}</span>
        <span className="tabular-nums text-fg-muted">{value}</span>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0
          if (step) {
            e.preventDefault()
            setValue((v) => Math.max(0, Math.min(100, v + step)))
          } else if (e.key === 'Home') setValue(0)
          else if (e.key === 'End') setValue(100)
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
          at(e.clientX)
        }}
        onPointerMove={(e) => dragging && at(e.clientX)}
        onPointerUp={() => {
          setDragging(false)
          setPull(0)
        }}
        onPointerCancel={() => {
          setDragging(false)
          setPull(0)
        }}
        className="relative flex h-10 cursor-grab touch-none items-center outline-offset-2 active:cursor-grabbing"
      >
        <div
          ref={track}
          className={`relative h-2 w-full rounded-full bg-muted ${dragging || reduce ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]'}`}
          style={{ transform: `scaleX(${1 + Math.abs(pull)}) scaleY(${1 - Math.abs(pull) * 0.5})`, transformOrigin: pull < 0 ? 'right' : 'left' }}
        >
          <div className="absolute inset-0 origin-left rounded-full bg-primary" style={{ transform: `scaleX(${value / 100})` }} />
          <span
            aria-hidden
            className="absolute top-1/2 left-0 -mt-2.5 -ml-2.5 size-5 rounded-full border-2 border-primary bg-surface-elevated shadow-md"
            style={{ transform: `translateX(${(value / 100) * trackWidth}px)` }}
          />
        </div>
      </div>
    </div>
  )
}
