import { useRef, type KeyboardEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ToggleItem {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

type ToggleGroupProps = {
  items: ToggleItem[]
  /** Accessible name of the group. */
  label: string
  /** Hide text and keep icons; the label stays the accessible name. */
  iconOnly?: boolean
  size?: 'sm' | 'md'
  className?: string
} & (
  | { type: 'single'; value: string | null; onValueChange: (value: string | null) => void }
  | { type: 'multiple'; value: string[]; onValueChange: (value: string[]) => void }
)

const sizes = { sm: 'h-7 min-w-7 px-1.5 text-xs [&_svg]:size-3.5', md: 'h-8 min-w-8 px-2 text-sm [&_svg]:size-4' }

/**
 * Pressable buttons that share a group: "single" works like a radio that
 * can be cleared (alignment), "multiple" like independent checkboxes
 * (bold/italic). Each button reports aria-pressed.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const { items, label, iconOnly, size = 'md', className } = props
  const isOn = (v: string) => (props.type === 'single' ? props.value === v : props.value.includes(v))
  const toggle = (v: string) => {
    if (props.type === 'single') props.onValueChange(props.value === v ? null : v)
    else props.onValueChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v])
  }
  return (
    <div role="group" aria-label={label} className={cx('inline-flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5', className)}>
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          aria-pressed={isOn(it.value)}
          aria-label={iconOnly ? it.label : undefined}
          title={iconOnly ? it.label : undefined}
          disabled={it.disabled}
          onClick={() => toggle(it.value)}
          className={cx(
            'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring disabled:opacity-40',
            sizes[size],
            isOn(it.value) ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-muted hover:bg-muted hover:text-fg',
          )}
        >
          {it.icon && <span aria-hidden className="inline-flex">{it.icon}</span>}
          {!iconOnly && it.label}
        </button>
      ))}
    </div>
  )
}

/**
 * role="toolbar" with roving focus: Tab enters the toolbar once, ←/→ move
 * between its controls, Home/End jump to the ends.
 */
export function Toolbar({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const controls = () =>
    Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input, select') ?? [])

  // Only one control is tabbable at a time; make the focused one the tab stop.
  const syncTabStops = (current: HTMLElement) => controls().forEach((el) => (el.tabIndex = el === current ? 0 : -1))

  const onKeyDown = (e: KeyboardEvent) => {
    const list = controls()
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    const next =
      e.key === 'ArrowRight' ? list[(i + 1) % list.length] : e.key === 'ArrowLeft' ? list[(i - 1 + list.length) % list.length] : e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : null
    if (!next) return
    e.preventDefault()
    syncTabStops(next)
    next.focus()
  }

  return (
    <div
      ref={(el) => {
        ref.current = el
        // First control is the initial tab stop.
        if (el && !el.dataset.ready) {
          el.dataset.ready = '1'
          const list = Array.from(el.querySelectorAll<HTMLElement>('button:not(:disabled), [href], input, select'))
          list.forEach((c, n) => (c.tabIndex = n === 0 ? 0 : -1))
        }
      }}
      role="toolbar"
      aria-label={label}
      onKeyDown={onKeyDown}
      onFocus={(e) => controls().includes(e.target as HTMLElement) && syncTabStops(e.target as HTMLElement)}
      className={cx('flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-surface p-1.5', className)}
    >
      {children}
    </div>
  )
}

export function ToolbarSeparator() {
  return <span role="separator" aria-orientation="vertical" className="mx-0.5 h-5 w-px bg-border" />
}
