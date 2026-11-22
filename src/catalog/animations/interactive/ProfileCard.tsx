import { useRef, useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ProfileCardProps {
  /** Name shown on the card. */
  name?: string
  /** Role shown under the name. */
  role?: string
  /** Largest tilt, in degrees. */
  tilt?: number
  className?: string
}

/**
 * A profile card with a glare: it tilts toward the pointer while a soft light
 * and a thin edge highlight slide across it, following the pointer position
 * written to CSS variables. The card holds real content (name, role, numbers
 * and a follow button that toggles aria-pressed). Tilt and glare are absent
 * on touch and with reduced motion.
 */
export function ProfileCard({
  name = 'Marina Duarte',
  role = 'Designer de produto',
  tilt = 10,
  className = '',
}: ProfileCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const card = useRef<HTMLDivElement>(null)
  const [following, setFollowing] = useState(false)
  const set = (px: number, py: number, on: boolean) => {
    const el = card.current
    if (!el) return
    el.style.setProperty('--rx', on ? `${(0.5 - py) * tilt * 2}deg` : '0deg')
    el.style.setProperty('--ry', on ? `${(px - 0.5) * tilt * 2}deg` : '0deg')
    el.style.setProperty('--gx', `${px * 100}%`)
    el.style.setProperty('--gy', `${py * 100}%`)
    el.style.setProperty('--glare', on ? '1' : '0')
  }
  return (
    <div style={{ perspective: 800 }} className={`w-[min(300px,100%)] max-w-full ${className}`}>
      <div
        ref={card}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== 'mouse' || !card.current) return
          const r = card.current.getBoundingClientRect()
          set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true)
        }}
        onPointerLeave={() => set(0.5, 0.5, false)}
        className="relative overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-5 shadow-lg transition-transform duration-150 ease-out"
        style={{ transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{ opacity: 'var(--glare, 0)', background: 'radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgb(255 255 255 / 0.22), transparent 55%)' }}
        />
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-14 place-items-center rounded-full text-lg font-semibold text-primary-fg" style={{ background: 'linear-gradient(135deg, var(--color-chart-1), var(--color-chart-3))' }}>
            {name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)}
          </span>
          <div>
            <h3 className="text-md font-semibold text-fg">{name}</h3>
            <p className="text-sm text-fg-muted">{role}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            ['Projetos', '48'],
            ['Seguidores', following ? '1,3 mil' : '1,2 mil'],
            ['Avaliação', '4,9'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-muted/50 py-2">
              <dd className="m-0 text-sm font-semibold text-fg">{v}</dd>
              <dt className="text-xs text-fg-muted">{k}</dt>
            </div>
          ))}
        </dl>
        <button
          type="button"
          aria-pressed={following}
          onClick={() => setFollowing((f) => !f)}
          className={`mt-4 h-control-md w-full rounded-md text-sm font-medium ${following ? 'border border-border-strong text-fg' : 'bg-primary text-primary-fg'}`}
        >
          {following ? 'Seguindo' : 'Seguir'}
        </button>
      </div>
    </div>
  )
}
