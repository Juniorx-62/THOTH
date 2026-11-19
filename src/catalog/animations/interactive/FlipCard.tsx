import { useState } from 'react'
import { motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface FlipCardProps {
  /** Timing of the turn. */
  transition?: Transition
  className?: string
}

const face = 'absolute inset-0 flex flex-col justify-between rounded-2xl border border-border-strong p-5 [backface-visibility:hidden]'

/**
 * A card that turns over on click to show its back. Both faces are real
 * content; only the face on show is read by screen readers, and the button
 * says which one that is with aria-pressed. With reduced motion the faces
 * swap without turning.
 */
export function FlipCard({
  transition = { type: 'spring', duration: 0.7, bounce: 0.2 },
  className = '',
}: FlipCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [flipped, setFlipped] = useState(false)

  return (
    <div className={`[perspective:1000px] ${className}`}>
      <motion.button
        type="button"
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : transition}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-44 w-64 max-w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <span aria-hidden={flipped} className={`${face} bg-surface-elevated shadow-lg`}>
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Plano</span>
          <span className="text-2xl font-semibold tracking-tight text-fg">Studio</span>
          <span className="text-xs text-fg-muted">Clique para ver o que está incluído</span>
        </span>
        <span aria-hidden={!flipped} className={`${face} bg-primary text-primary-fg shadow-lg [transform:rotateY(180deg)]`}>
          <span className="font-mono text-2xs tracking-inscription uppercase opacity-80">Incluído</span>
          <span className="flex flex-col gap-1 text-sm">
            <span>Projetos ilimitados</span>
            <span>10 usuários · SSO</span>
            <span>Suporte prioritário</span>
          </span>
          <span className="text-xs opacity-80">Clique para voltar à frente</span>
        </span>
      </motion.button>
    </div>
  )
}
