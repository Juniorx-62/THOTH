import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { BubbleChatIcon, Calendar03Icon, Camera01Icon, Home01Icon, MusicNote03Icon, Settings01Icon } from '@hugeicons/core-free-icons'

export interface DockApp {
  label: string
  icon: IconSvgElement
}

export const defaultApps: DockApp[] = [
  { label: 'Início', icon: Home01Icon },
  { label: 'Mensagens', icon: BubbleChatIcon },
  { label: 'Agenda', icon: Calendar03Icon },
  { label: 'Fotos', icon: Camera01Icon },
  { label: 'Música', icon: MusicNote03Icon },
  { label: 'Ajustes', icon: Settings01Icon },
]

export interface DockProps {
  apps?: DockApp[]
  /** Icon size at rest, in px. */
  base?: number
  /** Size of the icon right under the pointer, in px. */
  max?: number
  /** How far from the pointer icons start to grow, in px. */
  range?: number
  className?: string
}

/** The spring each icon's size follows. */
const SPRING = { mass: 0.1, stiffness: 170, damping: 12 }

/**
 * A row of app icons that grow as the pointer gets close, like the macOS
 * dock; the neighbours follow. Keyboard focus works as the pointer: the
 * focused icon and its neighbours grow, and its name shows above it. With
 * reduced motion the icons still grow (it tells where you are), without the
 * bounce.
 */
export function Dock({
  apps = defaultApps,
  base = 36,
  max = 64,
  range = 130,
  className = '',
}: DockProps) {
  // Horizontal position of the pointer (or of the focused icon); Infinity when it is away.
  const mouseX = useMotionValue(Infinity)
  const reduce = useReducedMotionConfig() ?? false
  return (
    <div className={`flex h-44 items-end justify-center px-2 pb-4 ${className}`}>
      <div
        role="group"
        aria-label="Dock de aplicativos"
        onPointerMove={(e) => mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="flex items-end gap-2 rounded-2xl border border-border-strong bg-surface/80 px-2.5 pb-2.5 shadow-lg backdrop-blur-md [touch-action:pan-y]"
        style={{ height: base + 20 }}
      >
        {apps.map((app) => (
          <DockIcon key={app.label} app={app} mouseX={mouseX} base={base} max={max} range={range} reduce={reduce} />
        ))}
      </div>
    </div>
  )
}

function DockIcon({
  app,
  mouseX,
  base,
  max,
  range,
  reduce,
}: {
  app: DockApp
  mouseX: MotionValue<number>
  base: number
  max: number
  range: number
  reduce: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const [tip, setTip] = useState({ hover: false, focus: false })
  /** Distance from the pointer to this icon's centre. */
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect()
    return r && Number.isFinite(x) ? x - (r.left + r.width / 2) : Infinity
  })
  const target = useTransform(distance, [-range, 0, range], [base, max, base])
  const spring = useSpring(target, SPRING)
  const size = reduce ? target : spring
  const glyph = useTransform(size, (s) => s * 0.46)

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={app.label}
      style={{ width: size, height: size }}
      onPointerEnter={() => setTip((t) => ({ ...t, hover: true }))}
      onPointerLeave={() => setTip((t) => ({ ...t, hover: false }))}
      onFocus={(e) => {
        // Keyboard focus acts as the pointer: this icon and its neighbours grow.
        if (!e.currentTarget.matches(':focus-visible')) return
        const r = e.currentTarget.getBoundingClientRect()
        mouseX.set(r.left + r.width / 2)
        setTip((t) => ({ ...t, focus: true }))
      }}
      onBlur={() => {
        setTip((t) => ({ ...t, focus: false }))
        mouseX.set(Infinity)
      }}
      className="relative grid shrink-0 place-items-center rounded-[28%] border border-border-strong bg-surface-overlay text-fg shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <AnimatePresence>
        {(tip.hover || tip.focus) && (
          <motion.span
            aria-hidden
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 2 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md border border-border-strong bg-surface-overlay px-2 py-0.5 text-xs whitespace-nowrap text-fg shadow-sm"
          >
            {app.label}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span aria-hidden className="grid" style={{ width: glyph, height: glyph }}>
        <HugeiconsIcon icon={app.icon} aria-hidden className="size-full" strokeWidth={1.75} />
      </motion.span>
    </motion.button>
  )
}
