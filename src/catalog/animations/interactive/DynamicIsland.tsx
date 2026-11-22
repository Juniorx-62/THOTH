import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PauseIcon, PlayIcon, Timer02Icon } from '@hugeicons/core-free-icons'

export interface DynamicIslandProps {
  /** Stiffness of the spring that reshapes the pill. */
  stiffness?: number
  /** Damping of the spring: lower wobbles more. */
  damping?: number
  className?: string
}

const STATES = [
  { id: 'idle', label: 'Em espera', width: 128, height: 36 },
  { id: 'timer', label: 'Cronômetro', width: 220, height: 36 },
  { id: 'music', label: 'Tocando agora', width: 300, height: 76 },
] as const

/**
 * A pill that reshapes itself to show what is happening, in the style of a
 * phone's status island: idle, a running timer, now playing with a cover. The
 * pill is one element animated with a layout transition (Motion turns the
 * size change into transforms, with the corners kept round) and its contents
 * crossfade with opacity. A button below steps through the states, and the
 * current one is announced politely. The album cover is a real photo. With
 * reduced motion the pill changes shape with no travel.
 */
export function DynamicIsland({
  stiffness = 420,
  damping = 30,
  className = '',
}: DynamicIslandProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const state = STATES[step]
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness, damping }
  return (
    <div className={`flex w-[min(380px,100%)] max-w-full flex-col items-center gap-5 rounded-2xl border border-border bg-surface p-6 ${className}`}>
      <motion.div
        layout
        transition={spring}
        className="flex items-center justify-between gap-3 overflow-hidden bg-black px-3 text-white shadow-lg ring-1 ring-white/15"
        style={{ width: state.width, height: state.height, borderRadius: 9999 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={state.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.12, duration: 0.18 } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            className="flex w-full min-w-0 items-center justify-between gap-3"
          >
            {state.id === 'idle' && (
              <>
                <span aria-hidden className="size-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium">THOTH</span>
              </>
            )}
            {state.id === 'timer' && (
              <>
                <HugeiconsIcon icon={Timer02Icon} className="size-4 text-amber-400" aria-hidden />
                <span className="text-sm font-semibold tabular-nums">04:32</span>
                <span className="text-xs text-white/60">Foco</span>
              </>
            )}
            {state.id === 'music' && (
              <>
                <img src="/fotos/colecoes/verao-2027.webp" alt="" draggable={false} className="size-14 shrink-0 rounded-xl object-cover" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">Verão 2027</span>
                  <span className="truncate text-xs text-white/60">Coleção em movimento</span>
                </span>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={playing ? 'Pausar' : 'Tocar'}
                  onClick={() => setPlaying((p) => !p)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setPlaying((p) => !p)
                    }
                  }}
                  className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15"
                >
                  <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} className="size-4" aria-hidden />
                </span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <p aria-live="polite" className="m-0 text-xs text-fg-muted">
        {state.label}
      </p>
      <button
        type="button"
        onClick={() => setStep((s) => (s + 1) % STATES.length)}
        className="h-control-md rounded-md border border-border-strong px-4 text-sm font-medium text-fg"
      >
        Mudar o estado
      </button>
    </div>
  )
}
