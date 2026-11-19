import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

export interface ThemeRevealProps {
  /** Theme the panel starts in. */
  initialTheme?: 'light' | 'dark'
  /** Length of the reveal, in ms. */
  duration?: number
  /** Wait before the reveal starts, in ms. */
  delay?: number
  /** CSS easing of the circle. */
  easing?: string
  className?: string
}

const bars = [42, 64, 50, 78, 58, 92, 70]

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface px-3 py-2">
      <span className="text-2xs text-fg-subtle">{label}</span>
      <span className="text-md font-semibold tracking-tight text-fg tabular-nums">{value}</span>
    </div>
  )
}

/**
 * A panel whose theme switches with a circle that spreads from the click.
 * No libraries: the View Transitions API takes a picture of the panel before
 * and after the switch, and a clip-path circle reveals the new picture on top
 * of the old one. Only the panel gets a transition name, so the rest of the
 * page stays still. Without the API, or with reduced motion, the theme
 * switches at once. The panel's theme is its data-theme attribute: your theme
 * tokens ([data-theme='light'] / [data-theme='dark']) do the rest.
 */
export function ThemeReveal({
  initialTheme = 'light',
  duration = 600,
  delay = 0,
  easing = 'cubic-bezier(0.65, 0, 0.35, 1)',
  className = '',
}: ThemeRevealProps) {
  const [theme, setTheme] = useState(initialTheme)
  const [supported, setSupported] = useState(true)
  const panel = useRef<HTMLDivElement>(null)
  /** The transition in flight; a quick second click supersedes it. */
  const active = useRef<ViewTransition | null>(null)
  const reduce = useReducedMotionConfig() ?? false
  // One name per panel. Lowercase: Chrome lowercases the pseudoElement option, and names are case-sensitive.
  const name = `theme-reveal-${useId()
    .replace(/[^a-zA-Z0-9-]/g, '')
    .toLowerCase()}`

  useEffect(() => setSupported(typeof document.startViewTransition === 'function'), [])

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const el = panel.current
    if (!el || reduce || typeof document.startViewTransition !== 'function') {
      setTheme(next) // no API (or reduced motion): switch at once
      return
    }
    // Click point inside the panel, in its own pixels (a scaled parent shrinks the box). Keyboard: the button's centre.
    const r = el.getBoundingClientRect()
    const scale = r.width / el.offsetWidth || 1
    const b = e.currentTarget.getBoundingClientRect()
    const cx = e.detail === 0 ? b.left + b.width / 2 : e.clientX
    const cy = e.detail === 0 ? b.top + b.height / 2 : e.clientY
    const x = (cx - r.left) / scale
    const y = (cy - r.top) / scale
    const radius = Math.hypot(Math.max(x, el.offsetWidth - x), Math.max(y, el.offsetHeight - y))

    // Only the panel gets a transition name, so only the panel animates.
    const root = document.documentElement
    el.style.setProperty('view-transition-name', name)
    root.setAttribute('data-theme-reveal', '')
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
    active.current = transition
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration, delay, easing, fill: 'both', pseudoElement: `::view-transition-new(${name})` },
        )
      })
      .catch(() => {})
    transition.finished.finally(() => {
      if (active.current !== transition) return // a newer transition owns the name now
      active.current = null
      el.style.removeProperty('view-transition-name')
      root.removeAttribute('data-theme-reveal')
    })
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      {/* The old picture stays put and the new one is revealed on top of it; the rest of the page does not cross-fade. */}
      <style>{`
        ::view-transition-old(${name}), ::view-transition-new(${name}) { animation: none; mix-blend-mode: normal; }
        :root[data-theme-reveal]::view-transition-old(root), :root[data-theme-reveal]::view-transition-new(root) { animation: none; }
      `}</style>
      <div ref={panel} data-theme={theme} className="w-[min(300px,90vw)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-background text-fg shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            Painel da loja
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Usar o tema claro' : 'Usar o tema escuro'}
            className="grid size-8 place-items-center rounded-lg border border-border-strong bg-surface-elevated text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} className="size-4" aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3">
          <Stat label="Pedidos hoje" value="128" />
          <Stat label="Faturamento" value="R$ 8.420" />
          <div aria-hidden className="col-span-2 flex h-12 items-end gap-1.5 rounded-lg border border-border bg-surface px-3 py-2">
            {bars.map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
      {!supported && <p className="max-w-[300px] text-center text-xs text-fg-subtle">Seu navegador não tem a View Transitions API, então o tema troca na hora.</p>}
    </div>
  )
}
