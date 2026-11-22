import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { Calendar03Icon, Comment01Icon, Image01Icon, Notification01Icon, Tag01Icon } from '@hugeicons/core-free-icons'

export interface GlassIconsProps {
  /** Tilt of the coloured tile behind each icon, in degrees. */
  tilt?: number
  className?: string
}

const ITEMS: { label: string; icon: IconSvgElement; tone: number }[] = [
  { label: 'Agenda', icon: Calendar03Icon, tone: 1 },
  { label: 'Mensagens', icon: Comment01Icon, tone: 2 },
  { label: 'Fotos', icon: Image01Icon, tone: 3 },
  { label: 'Avisos', icon: Notification01Icon, tone: 4 },
  { label: 'Etiquetas', icon: Tag01Icon, tone: 5 },
]

/**
 * A row of icon buttons made of two layers: a coloured tile tilted behind and
 * a pane of frosted glass in front. On hover or focus the tile swings
 * straight and the label rises from below. Each is a real button with its
 * name as the label, visible or not.
 */
export function GlassIcons({
  tilt = 15,
  className = '',
}: GlassIconsProps) {
  return (
    <ul className={`m-0 flex w-[min(520px,100%)] max-w-full list-none flex-wrap justify-center gap-6 p-4 ${className}`}>
      {ITEMS.map((it) => (
        <li key={it.label}>
          <button type="button" className="group relative block size-16 outline-offset-8" aria-label={it.label}>
            <span
              aria-hidden
              className="absolute inset-0 origin-bottom-right rounded-2xl transition-transform duration-300 ease-out group-hover:rotate-0 group-focus-visible:rotate-0 motion-reduce:transition-none"
              style={{ background: `linear-gradient(150deg, var(--color-chart-${it.tone}), color-mix(in oklab, var(--color-chart-${it.tone}) 40%, transparent))`, transform: `rotate(${tilt}deg)` }}
            />
            <span
              aria-hidden
              className="absolute inset-0 grid place-items-center rounded-2xl border border-white/20 bg-white/10 text-fg backdrop-blur-md transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:translate-y-1 motion-reduce:transition-none"
              style={{ boxShadow: 'inset 1px 1px 0 rgb(255 255 255 / 0.35)' }}
            >
              <HugeiconsIcon icon={it.icon} className="size-6" />
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-full mt-2 translate-y-1 text-center text-xs font-medium text-fg opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
            >
              {it.label}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
