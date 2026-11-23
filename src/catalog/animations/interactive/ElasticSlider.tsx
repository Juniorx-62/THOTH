import { useEffect, useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { VolumeHighIcon, VolumeLowIcon, VolumeMute01Icon } from '@hugeicons/core-free-icons'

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
 * A volume control whose track stretches like rubber when you drag past either
 * end, and snaps back when you let go. The big number follows the value, a
 * bubble over the knob appears while you drag, and the speaker icons change
 * with the level. It is a real slider for assistive tech (role=slider with a
 * value, Left/Right/Home/End on the keyboard); the pointer is captured so a
 * drag keeps working outside the track. With reduced motion the track does
 * not stretch.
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
    const el = track.current!
    const r = el.getBoundingClientRect()
    // Undo the stretch and the scale of a reduced card: the track is measured in its own pixels.
    const raw = ((clientX - r.left) / r.width) * 100
    setValue(Math.round(Math.max(0, Math.min(100, raw))))
    // Past an end the track stretches by a fraction of the overshoot, with diminishing return.
    const over = raw < 0 ? raw : raw > 100 ? raw - 100 : 0
    setPull(reduce ? 0 : Math.sign(over) * Math.min(1, Math.abs(over) / 80) * stretch)
  }
  const stop = () => {
    setDragging(false)
    setPull(0)
  }

  return (
    <div className={`w-[min(400px,100%)] max-w-full rounded-2xl border border-border bg-surface-elevated p-5 shadow-lg select-none ${className}`}>
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-fg-muted">{label}</span>
        <span className="text-3xl leading-none font-semibold tracking-tight text-fg tabular-nums">
          {value}
          <span className="ml-0.5 text-sm font-medium text-fg-subtle">%</span>
        </span>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <HugeiconsIcon icon={value === 0 ? VolumeMute01Icon : VolumeLowIcon} className="size-5 shrink-0 text-fg-subtle" aria-hidden />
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
          onPointerUp={stop}
          onPointerCancel={stop}
          className="relative flex h-10 min-w-0 flex-1 cursor-grab touch-none items-center outline-offset-4 active:cursor-grabbing"
        >
          <div
            ref={track}
            className={`relative h-3 w-full rounded-full bg-muted shadow-inner ${dragging || reduce ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]'}`}
            style={{ transform: `scaleX(${1 + Math.abs(pull)}) scaleY(${1 - Math.abs(pull) * 0.5})`, transformOrigin: pull < 0 ? 'right' : 'left' }}
          >
            <div
              className="absolute inset-0 origin-left rounded-full bg-linear-to-r from-primary/70 to-primary shadow-[0_0_14px_-2px_var(--color-primary)]"
              style={{ transform: `scaleX(${value / 100})` }}
            />
            <span aria-hidden className="absolute top-1/2 left-0 -mt-3 -ml-3 size-6" style={{ transform: `translateX(${(value / 100) * trackWidth}px)` }}>
              <span className={`absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-fg px-2 py-0.5 text-xs font-semibold text-background tabular-nums transition-opacity duration-150 ${dragging ? 'opacity-100' : 'opacity-0'}`}>
                {value}
              </span>
              <span className={`block size-6 rounded-full bg-white shadow-lg ring-1 ring-black/10 transition-transform duration-150 ${dragging ? 'scale-110' : ''}`} />
            </span>
          </div>
        </div>
        <HugeiconsIcon icon={VolumeHighIcon} className="size-5 shrink-0 text-fg-subtle" aria-hidden />
      </div>
    </div>
  )
}
