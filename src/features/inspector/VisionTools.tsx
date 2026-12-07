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
  { id: 'protanopia', label: 'Protanopia (sem vermelho)', hint: 'cerca de 1% dos homens' },
  { id: 'deuteranopia', label: 'Deuteranopia (sem verde)', hint: 'a mais comum, cerca de 1% dos homens' },
  { id: 'tritanopia', label: 'Tritanopia (sem azul)', hint: 'rara' },
  { id: 'achromatopsia', label: 'Sem cores (acromatopsia)', hint: 'confere se a informação depende só da cor' },
  { id: 'blur', label: 'Visão borrada', hint: 'confere tamanho de texto e contraste' },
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
  useEffect(() => {
    let frame = 0
    let last = ''
    const tick = () => {
      const el = root.current
      const next = el ? tabbables(el).map((t) => t.getBoundingClientRect()).map((r) => ({ x: Math.round(r.left), y: Math.round(r.top) })) : []
      const key = JSON.stringify(next)
      if (key !== last) {
        last = key
        setMarks(next)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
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
    { type: 'label', label: 'Como a prévia aparece' },
    ...VISIONS.map((v) => ({ type: 'checkbox' as const, label: v.hint ? `${v.label}: ${v.hint}` : v.label, checked: vision === v.id, onCheckedChange: () => setVision(v.id) })),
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
      <DropdownMenu items={items}>
          <button
            type="button"
            title="Simular daltonismo e visão borrada, e numerar a ordem do Tab"
            aria-label={`Visão e foco${active ? ' (ativo)' : ''}`}
            className={cn(
              'inline-flex h-8 pointer-coarse:h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
              active ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border bg-background-subtle text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            <HugeiconsIcon icon={ViewIcon} aria-hidden />
            {vision === 'normal' ? 'Visão' : VISIONS.find((v) => v.id === vision)!.label.split(' (')[0]}
          </button>
      </DropdownMenu>
      {focusOrder && <FocusOrder root={root} />}
    </>
  )
}
