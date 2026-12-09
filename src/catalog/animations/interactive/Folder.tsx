import { useState } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FolderProps {
  /** Name of the folder, also its accessible name. */
  label?: string
  /** How many sheets sit inside (1 to 3). */
  sheets?: number
  /** How far the front tips open, in degrees. */
  open?: number
  className?: string
}

/** What is written on the sheets: a title, a few lines of text and a signature. */
const SHEETS = [
  { kind: 'PDF', title: 'Contrato de aluguel', lines: ['w-full', 'w-11/12', 'w-full', 'w-3/4'] },
  { kind: 'PDF', title: 'Proposta comercial', lines: ['w-full', 'w-10/12', 'w-full', 'w-2/3'] },
  { kind: 'PDF', title: 'Termo de sigilo', lines: ['w-11/12', 'w-full', 'w-3/4', 'w-full'] },
]

/**
 * A document folder that tips its front open and lets its papers slide up
 * when you hover, focus or press it, then closes again. Each paper is a
 * little page with a title, lines of text and a signature, fanned out when
 * open, and the front carries the name and the number of files. It is one
 * button that toggles aria-expanded; the papers and the front are drawn with
 * CSS transforms (perspective on the front). With reduced motion the folder
 * only swaps between its closed and open poses, with no travel.
 */
export function Folder({
  label = 'Contratos 2026',
  sheets = 3,
  open = 55,
  className = '',
}: FolderProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [over, setOver] = useState(false)
  // A click decides, even with the pointer on it: it opens and pins, or closes until the pointer leaves.
  const [clicked, setClicked] = useState<boolean | null>(null)
  const isOpen = clicked ?? over
  const t = reduce ? 'none' : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)'
  const n = Math.max(1, Math.min(3, sheets))
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-label={label}
      onClick={() => setClicked(!isOpen)}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => {
        setOver(false)
        setClicked((c) => (c === false ? null : c))
      }}
      onFocus={() => setOver(true)}
      onBlur={() => {
        setOver(false)
        setClicked((c) => (c === false ? null : c))
      }}
      className={`group relative block h-48 w-60 max-w-full rounded-2xl outline-offset-8 ${className}`}
      style={{ perspective: 1200 }}
    >
      {/* Shadow on the surface */}
      <span aria-hidden className="absolute inset-x-6 -bottom-3 h-5 rounded-full bg-black/45 blur-lg" />
      {/* Back panel and tab */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-8 bottom-0 rounded-2xl shadow-lg"
        style={{ background: 'linear-gradient(180deg, color-mix(in oklab, var(--color-chart-1) 70%, black), color-mix(in oklab, var(--color-chart-1) 85%, black))' }}
      />
      <span
        aria-hidden
        className="absolute top-2 left-0 h-9 w-24 rounded-t-xl"
        style={{ background: 'color-mix(in oklab, var(--color-chart-1) 72%, black)' }}
      />
      {/* Papers */}
      {SHEETS.slice(0, n).map((s, i) => (
        <span
          key={s.title}
          aria-hidden
          className="absolute inset-x-5 top-12 bottom-4 flex flex-col gap-2 overflow-hidden rounded-md bg-white p-3 text-neutral-800 shadow-md ring-1 ring-black/10"
          style={{
            transform: isOpen ? `translate(${(i - (n - 1) / 2) * 12}px, ${-52 - i * 6}px) rotate(${(i - (n - 1) / 2) * 5}deg)` : `translateY(${-i * 2}px)`,
            transition: t,
            zIndex: i,
          }}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold">{s.title}</span>
            <span className="rounded-sm bg-red-500/90 px-1 text-[10px] font-bold text-white">{s.kind}</span>
          </span>
          <span className="h-px bg-neutral-200" />
          {s.lines.map((w, k) => (
            <span key={k} className={`h-1 rounded-full bg-neutral-300 ${w}`} />
          ))}
          <span className="mt-auto h-3 w-12 border-b border-neutral-400 [border-radius:0_0_60%_40%]" />
        </span>
      ))}
      {/* Front */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-[4.25rem] bottom-0 z-10 flex flex-col justify-end rounded-2xl p-4 text-left shadow-xl ring-1 ring-white/20"
        style={{
          transformOrigin: 'bottom',
          transform: isOpen ? `rotateX(-${open * 0.42}deg)` : 'rotateX(0deg)',
          transition: t,
          background: 'linear-gradient(165deg, color-mix(in oklab, var(--color-chart-1) 82%, white), var(--color-chart-1) 55%, color-mix(in oklab, var(--color-chart-1) 85%, black))',
          boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.4), 0 18px 30px -12px rgb(0 0 0 / 0.5)',
        }}
      >
        <span className="text-md font-semibold text-white drop-shadow-sm">{label}</span>
        <span className="text-xs text-white/75">12 arquivos · 4,8 MB</span>
      </span>
    </button>
  )
}
