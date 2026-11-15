import { getEasing } from '~/catalog/animations/runtime'

/** Plots the selected cubic-bézier (or a damped spring approximation). */
export function EasingCurve({ easing, bounce = 0.3, className }: { easing: string; bounce?: number; className?: string }) {
  const e = getEasing(easing)
  const size = 120
  const pad = 14
  const s = size - pad * 2
  // Two decimals: Math.exp/cos differ in the last digits between the server
  // (Node) and browsers, and full-precision paths fail hydration.
  const r = (n: number) => Math.round(n * 100) / 100
  const map = (x: number, y: number) => `${r(pad + x * s)},${r(pad + (1 - y) * s)}`

  let path: string
  if (e.bezier) {
    const [x1, y1, x2, y2] = e.bezier
    path = `M${map(0, 0)} C${map(x1, y1)} ${map(x2, y2)} ${map(1, 1)}`
  } else {
    // Under-damped spring response: 1 - e^(-ζωt)·cos(ωd·t)
    const zeta = Math.max(0.05, 1 - bounce)
    const pts: string[] = []
    for (let i = 0; i <= 60; i++) {
      const t = i / 60
      const w = 10
      const y = 1 - Math.exp(-zeta * w * t) * Math.cos(w * Math.sqrt(Math.max(0, 1 - zeta * zeta)) * t)
      pts.push(map(t, Math.min(1.35, y)))
    }
    path = `M${pts.join(' L')}`
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label={`Curva de aceleração: ${e.label}`}>
      <rect x={pad} y={pad} width={s} height={s} rx={4} className="fill-background stroke-border" />
      <line x1={pad} y1={pad + s} x2={pad + s} y2={pad} className="stroke-border-strong" strokeDasharray="2 3" />
      {e.bezier && (
        <g className="stroke-fg-subtle/60" strokeWidth={1}>
          <line x1={pad} y1={pad + s} x2={pad + e.bezier[0] * s} y2={pad + (1 - e.bezier[1]) * s} />
          <line x1={pad + s} y1={pad} x2={pad + e.bezier[2] * s} y2={pad + (1 - e.bezier[3]) * s} />
          <circle cx={pad + e.bezier[0] * s} cy={pad + (1 - e.bezier[1]) * s} r={2.5} className="fill-fg-subtle" />
          <circle cx={pad + e.bezier[2] * s} cy={pad + (1 - e.bezier[3]) * s} r={2.5} className="fill-fg-subtle" />
        </g>
      )}
      <path d={path} fill="none" className="stroke-primary-emphasis" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}
