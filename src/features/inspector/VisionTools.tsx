import { useEffect, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ViewIcon } from '@hugeicons/core-free-icons'
import { DropdownMenu, type MenuEntry } from '~/components/ui'
import { cn } from '~/lib/utils'

/**
 * Two accessibility checks on the live preview: how it looks to people with colour blindness or blurred
 * vision (a CSS filter on the stage; the matrices are Machado, Oliveira and Fernandes, 2009, at full
 * severity), and the keyboard focus order (a numbered badge on each element Tab reaches, in that order).
 */
type Vision = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia' | 'blur'

const VISIONS: Array<{ id: Vision; label: string; hint: string }> = [
  { id: 'normal', label: 'Visão normal', hint: '' },
  { id: 'protanopia', label: 'Protanopia (sem vermelho)', hint: '1% dos homens' },
  { id: 'deuteranopia', label: 'Deuteranopia (sem verde)', hint: 'a mais comum' },
  { id: 'tritanopia', label: 'Tritanopia (sem azul)', hint: 'rara' },
  { id: 'achromatopsia', label: 'Sem cores (acromatopsia)', hint: 'a cor é a única pista?' },
  { id: 'blur', label: 'Visão borrada', hint: 'tamanho e contraste' },
]

const MATRIX: Partial<Record<Vision, string>> = {
  protanopia: '0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0',
  deuteranopia: '0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0',
  tritanopia: '1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0',
  achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
}

const filterOf = (v: Vision) => (v === 'normal' ? '' : v === 'blur' ? 'blur(2px)' : `url(#thoth-vision-${v})`)

/** Elements Tab reaches, in Tab order: positive tabindex first (ascending), then document order. */
function tabbables(root: HTMLElement): HTMLElement[] {
  const all = [...root.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]')].filter((el) => {
    if (el.matches(':disabled') || el.tabIndex < 0 || el.closest('[inert], [hidden]')) return false
    if (el instanceof HTMLInputElement && el.type === 'hidden') return false
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) return false
    const s = getComputedStyle(el)
    return s.visibility !== 'hidden' && s.display !== 'none'
  })
  // A radio group is one Tab stop: the checked radio (or the first) stands for it.
  const seen = new Set<string>()
  const stops = all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || !el.name) return true
    if (seen.has(el.name)) return false
    const group = all.filter((x) => x instanceof HTMLInputElement && x.type === 'radio' && x.name === el.name) as HTMLInputElement[]
    const stop = group.find((x) => x.checked) ?? group[0]
    if (stop !== el) return false
    seen.add(el.name)
    return true
  })
  const positive = stops.filter((el) => el.tabIndex > 0).sort((a, b) => a.tabIndex - b.tabIndex)
  return [...positive, ...stops.filter((el) => el.tabIndex === 0)]
}

function FocusOrder({ root }: { root: RefObject<HTMLElement | null> }) {
  const [marks, setMarks] = useState<Array<{ x: number; y: number }>>([])
  // Recomputed only when something can move the badges: a scroll anywhere (capture phase, so scrolling
  // containers count), a resize of the window or of the preview, or a change in the preview's DOM. Bursts of
  // events collapse into one measurement on the next animation frame.
  useEffect(() => {
    let frame = 0
    let last = ''
    const measure = () => {
      frame = 0
      const el = root.current
      const next = el ? tabbables(el).map((t) => t.getBoundingClientRect()).map((r) => ({ x: Math.round(r.left), y: Math.round(r.top) })) : []
      const key = JSON.stringify(next)
      if (key !== last) {
        last = key
        setMarks(next)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    schedule()
    window.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('resize', schedule)
    const el = root.current
    // The preview root is display: contents (no box of its own): its parent, the stage, is what resizes.
    const target = el?.parentElement ?? el
    const ro = typeof ResizeObserver === 'undefined' || !target ? null : new ResizeObserver(schedule)
    if (ro && target) {
      ro.observe(target)
      if (el && el !== target) for (const child of el.children) ro.observe(child)
    }
    const mo = typeof MutationObserver === 'undefined' || !el ? null : new MutationObserver(schedule)
    mo?.observe(el!, { subtree: true, childList: true, attributes: true, characterData: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
      ro?.disconnect()
      mo?.disconnect()
    }
  }, [root])
  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-(--z-popover)">
      {marks.map((m, i) => (
        <span key={i} className="absolute grid h-5 min-w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary px-1 font-mono text-2xs font-semibold text-primary-fg shadow-md ring-2 ring-background" style={{ left: m.x, top: m.y }}>
          {i + 1}
        </span>
      ))}
    </div>,
    document.body,
  )
}

export function VisionTools({ root }: { root: RefObject<HTMLElement | null> }) {
  const [vision, setVision] = useState<Vision>('normal')
  const [focusOrder, setFocusOrder] = useState(false)

  // The filter goes on the stage that holds the preview (the preview root itself is display: contents).
  useEffect(() => {
    const stage = root.current?.parentElement
    if (!stage) return
    const before = stage.style.filter
    stage.style.filter = filterOf(vision)
    return () => {
      stage.style.filter = before
    }
  }, [root, vision])

  const active = vision !== 'normal' || focusOrder
  const items: MenuEntry[] = [
    {
      // Exclusive: one way of seeing at a time (menuitemradio).
      type: 'radio-group',
      label: 'Como a prévia aparece',
      value: vision,
      onValueChange: (v) => setVision(v as Vision),
      options: VISIONS.map((v) => ({ value: v.id, label: v.hint ? `${v.label}: ${v.hint}` : v.label })),
    },
    { type: 'separator' },
    { type: 'checkbox', label: 'Numerar a ordem do Tab', checked: focusOrder, onCheckedChange: setFocusOrder },
  ]

  return (
    <>
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          {Object.entries(MATRIX).map(([id, values]) => (
            <filter key={id} id={`thoth-vision-${id}`} colorInterpolationFilters="linearRGB">
              <feColorMatrix type="matrix" values={values} />
            </filter>
          ))}
        </defs>
      </svg>
      {/* Never wider than the screen: on a phone the menu stays inside it. */}
      <DropdownMenu items={items} className="max-w-[calc(100vw-1.5rem)]">
          <button
            type="button"
            title="Simular daltonismo e visão borrada, e numerar a ordem do Tab"
            className={cn(
              'inline-flex h-8 pointer-coarse:h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
              active ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border bg-background-subtle text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            <HugeiconsIcon icon={ViewIcon} aria-hidden />
            {/* The accessible name starts with the visible text (WCAG 2.5.3) and adds what only the look tells. */}
            {vision === 'normal' ? 'Visão' : VISIONS.find((v) => v.id === vision)!.label.split(' (')[0]}
            <span className="sr-only">{vision === 'normal' ? ` e foco${focusOrder ? ' (ativo)' : ''}` : ' (visão e foco, ativo)'}</span>
          </button>
      </DropdownMenu>
      {focusOrder && <FocusOrder root={root} />}
    </>
  )
}
