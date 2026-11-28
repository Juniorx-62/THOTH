import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { Briefcase01Icon, Home01Icon, Mail01Icon, User02Icon } from '@hugeicons/core-free-icons'

export interface BubbleMenuProps {
  /** Links shown as bubbles (up to four get their own icon). */
  items?: string[]
  /** Seconds between one bubble and the next popping in. */
  stagger?: number
  className?: string
}

const ICONS: IconSvgElement[] = [Home01Icon, Briefcase01Icon, User02Icon, Mail01Icon]
const TONES = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)']
const RADIUS = 116

/**
 * A round menu button in the corner that pops a fan of round links, each
 * bubble springing out of the button along an arc a moment after the last,
 * with an icon and a label that appears on hover or focus. The button is a
 * disclosure (aria-expanded) whose bars turn into a cross, Escape closes the
 * fan and returns focus to it, and the bubbles are real links. Only transforms
 * and opacity move. With reduced motion the bubbles appear in place.
 */
export function BubbleMenu({
  items = ['Início', 'Obras', 'Sobre', 'Contato'],
  stagger = 0.07,
  className = '',
}: BubbleMenuProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const n = Math.min(items.length, 6)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={`relative h-80 w-[min(440px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}>
      <AnimatePresence>
        {open && (
          <motion.ul id={id} aria-label="Menu" className="absolute right-6 bottom-6 m-0 size-14 list-none p-0" initial="hidden" animate="shown" exit="hidden">
            {items.slice(0, n).map((label, i) => {
              // From straight left of the button (180°) to straight above it (270°).
              const a = ((180 + (n === 1 ? 45 : (i * 90) / (n - 1))) * Math.PI) / 180
              const x = Math.round(Math.cos(a) * RADIUS)
              const y = Math.round(Math.sin(a) * RADIUS)
              const tone = TONES[i % TONES.length]
              return (
                <motion.li
                  key={label}
                  className="absolute inset-0"
                  variants={{
                    hidden: { x: 0, y: 0, scale: 0.2, opacity: 0, transition: { duration: reduce ? 0 : 0.18, delay: reduce ? 0 : (n - i) * 0.025 } },
                    shown: { x, y, scale: 1, opacity: 1, transition: reduce ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 19, delay: i * stagger } },
                  }}
                >
                  <motion.a
                    href="#"
                    aria-label={label}
                    onClick={(e) => e.preventDefault()}
                    whileHover={reduce ? undefined : { scale: 1.1 }}
                    className="group relative grid size-14 place-items-center rounded-full text-white shadow-lg ring-1 ring-white/30"
                    style={{
                      background: `linear-gradient(150deg, color-mix(in oklab, ${tone} 78%, white), ${tone} 60%, color-mix(in oklab, ${tone} 80%, black))`,
                      boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.45), 0 10px 18px -6px rgb(0 0 0 / 0.5)',
                    }}
                  >
                    <HugeiconsIcon icon={ICONS[i % ICONS.length]} className="size-6" aria-hidden />
                    <span className="pointer-events-none absolute top-full mt-1.5 rounded-full bg-fg px-2 py-0.5 text-2xs font-semibold whitespace-nowrap text-background opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {label}
                    </span>
                  </motion.a>
                </motion.li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Menu"
        onClick={() => setOpen((o) => !o)}
        className="absolute right-6 bottom-6 z-10 grid size-14 place-items-center rounded-full bg-primary text-primary-fg shadow-xl ring-1 ring-white/25"
        style={{ boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.35), 0 12px 22px -6px color-mix(in oklab, var(--color-primary) 60%, black)' }}
      >
        <span aria-hidden className="grid gap-1.5">
          <span className={`block h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ${open ? 'translate-y-1 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ${open ? '-translate-y-1 -rotate-45' : ''}`} />
        </span>
      </button>
    </div>
  )
}
