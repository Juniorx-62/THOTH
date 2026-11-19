import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FloppyDiskIcon, LoaderCircleIcon, Tick02Icon } from '@hugeicons/core-free-icons'

type SaveState = 'idle' | 'loading' | 'success'

export interface StatefulButtonProps {
  /** The work behind the button. Without it, the button just waits `wait` ms (a stand-in). */
  save?: () => Promise<unknown>
  /** Stand-in wait, in ms, when there is no `save`. */
  wait?: number
  /** How long "Salvo" stays before the button is ready again, in ms. */
  successFor?: number
  /** How the width and the label change. */
  transition?: Transition
  className?: string
}

const steps = {
  idle: { label: 'Salvar alterações', icon: FloppyDiskIcon },
  loading: { label: 'Salvando…', icon: LoaderCircleIcon },
  success: { label: 'Salvo', icon: Tick02Icon },
}

/**
 * A save button that shows loading and then success, its width easing to the
 * label of each step. The person follows the result without looking away from
 * the button, and screen readers hear each step. If `save` fails, the button
 * goes back to ready. With reduced motion the steps change without moving.
 */
export function StatefulButton({
  save,
  wait = 1600,
  successFor = 1800,
  transition = { type: 'spring', duration: 0.42, bounce: 0.15 },
  className = '',
}: StatefulButtonProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [state, setState] = useState<SaveState>('idle')
  const t: Transition = reduce ? { duration: 0 } : transition

  // Measures the content, to ease the button's width to the label of each step.
  const inner = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Each step leads to the next: loading → success (or back to idle on failure) → idle.
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    if (state === 'idle') return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    if (state === 'loading') {
      const work = saveRef.current?.() ?? new Promise<void>((resolve) => (timer = setTimeout(resolve, wait)))
      work.then(
        () => alive && setState('success'),
        () => alive && setState('idle'),
      )
    } else timer = setTimeout(() => setState('idle'), successFor)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [state, wait, successFor])

  const { label, icon } = steps[state]
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <motion.button
        type="button"
        aria-disabled={state !== 'idle'}
        onClick={() => state === 'idle' && setState('loading')}
        initial={false}
        animate={{ width: width === null ? 'auto' : width + 40 }} // + 20 px of padding on each side
        transition={t}
        className={`relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full text-sm font-medium shadow-md transition-[background-color,color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          state === 'success' ? 'bg-success/15 text-success ring-1 ring-success/40 ring-inset' : 'bg-primary text-primary-fg'
        } ${state === 'idle' ? 'hover:bg-primary-hover' : ''} ${state === 'loading' ? 'cursor-progress' : ''}`}
      >
        <span ref={inner} className="inline-flex items-center whitespace-nowrap">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={t}
            >
              <HugeiconsIcon icon={icon} className={state === 'loading' ? 'size-4 animate-spin motion-reduce:animate-none' : 'size-4'} aria-hidden />
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
      <span role="status" className="sr-only">
        {state === 'loading' ? 'Salvando as alterações' : state === 'success' ? 'Alterações salvas' : ''}
      </span>
    </div>
  )
}
