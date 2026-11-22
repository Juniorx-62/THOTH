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
 * with a small wobble. Only the thumb's x and scaleX are animated (transform),
 * and the track colour crossfades with opacity. It is a real switch
 * (role=switch, aria-checked) that works with Space and Enter; with reduced
 * motion it simply changes side.
 */
export function SpringSwitch({
  label = 'Avisos por e-mail',
  stiffness = 520,
  damping = 20,
  className = '',
}: SpringSwitchProps) {
  const reduce = useReducedMotionConfig() ?? false
  const id = useId()
  const [on, setOn] = useState(true)
  const [pressed, setPressed] = useState(false)
  return (
    <div className={`flex w-[min(360px,100%)] max-w-full items-center justify-between gap-4 rounded-2xl border border-border-strong bg-surface-elevated p-4 shadow-md ${className}`}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <label id={id} className="text-sm font-semibold text-fg">
          {label}
        </label>
        <p className="m-0 text-xs text-fg-muted" aria-live="polite">
          {on ? 'Você recebe um resumo toda manhã.' : 'Nenhum e-mail será enviado.'}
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
        className="relative h-8 w-14 shrink-0 rounded-full outline-offset-2"
      >
        <span aria-hidden className="absolute inset-0 rounded-full bg-muted" />
        <motion.span aria-hidden className="absolute inset-0 rounded-full bg-primary" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.2 }} />
        <motion.span
          aria-hidden
          className="absolute top-1 left-1 h-6 w-6 origin-left rounded-full bg-white shadow-md"
          initial={false}
          animate={{ x: on ? 24 : 0, scaleX: pressed ? 1.35 : 1 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness, damping }}
        />
      </button>
    </div>
  )
}
