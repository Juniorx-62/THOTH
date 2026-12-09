import { useId, useState } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface SpringSwitchProps {
  /** Title of the setting. */
  label?: string
  /** Stiffness of the spring: higher snaps harder. */
  stiffness?: number
  /** Damping of the spring: lower wobbles more. */
  damping?: number
  className?: string
}

/**
 * A switch with a spring: pressing it makes the thumb squash (it widens under
 * your finger), and letting go throws it to the other side where it settles
 * with a small wobble, a tick appearing on it when it is on. Only the thumb's x
 * and scaleX are animated (transform), and the track colour crossfades with
 * opacity. It is a real switch (role=switch, aria-checked) that works with
 * Space and Enter; with reduced motion it simply changes side.
 */
export function SpringSwitch({
  label = 'Avisar a cada pedido novo',
  stiffness = 520,
  damping = 20,
  className = '',
}: SpringSwitchProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = useId()
  const [on, setOn] = useState(true)
  const [pressed, setPressed] = useState(false)
  return (
    <div className={`flex w-[min(400px,100%)] max-w-full items-center justify-between gap-4 rounded-2xl border border-border-strong bg-surface-elevated p-4 shadow-md ${className}`}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <label id={id} className="text-sm font-semibold text-fg">
          {label}
        </label>
        <p className="m-0 text-xs text-fg-muted" aria-live="polite">
          {on ? 'Uma notificação no celular e no painel.' : 'Você não será avisado dos pedidos.'}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        onClick={() => setOn((v) => !v)}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        className="relative h-7 w-12 shrink-0 rounded-full outline-offset-2"
      >
        <span aria-hidden className="absolute inset-0 rounded-full bg-muted shadow-inner" />
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-linear-to-r from-primary/80 to-primary shadow-[0_0_16px_-4px_var(--color-primary)]"
          initial={false}
          animate={{ opacity: on ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        />
        <motion.span
          aria-hidden
          className="absolute top-[3px] left-[3px] grid size-[22px] origin-left place-items-center rounded-full bg-white text-primary shadow-lg ring-1 ring-black/10"
          initial={false}
          animate={{ x: on ? 20 : 0, scaleX: pressed ? 1.3 : 1 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness, damping }}
        >
          <svg viewBox="0 0 16 16" className={`size-3 transition-opacity duration-200 ${on ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        </motion.span>
      </button>
    </div>
  )
}
