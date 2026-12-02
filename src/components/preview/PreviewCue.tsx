import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { HandGripIcon, MousePointerClickIcon, PointerIcon, ScrollIcon } from '@hugeicons/core-free-icons'
import type { Gesture } from '~/catalog/types'
import { cn } from '~/lib/utils'

/**
 * How the lists name a gesture: the label of a badge and the hint in the
 * corner of a live preview. Shared by the animation and Orthos UI cards, so a
 * demo that answers the mouse says it the same way in both.
 */
export const gestureInfo: Record<Gesture, { icon: IconSvgElement; label: string; hint: string }> = {
  hover: { icon: PointerIcon, label: 'Ao passar o mouse', hint: 'Passe o mouse no exemplo' },
  press: { icon: MousePointerClickIcon, label: 'Ao clicar', hint: 'Clique no exemplo' },
  drag: { icon: HandGripIcon, label: 'Ao arrastar', hint: 'Arraste no exemplo' },
  scroll: { icon: ScrollIcon, label: 'Ao rolar', hint: 'Role dentro do exemplo' },
}

/**
 * The hint in the corner of a card's live preview ("Arraste no exemplo"). It
 * fades while the mouse is on the card and never shows on touch screens,
 * where a tap on the card only opens the page.
 */
export function PreviewCue({ icon, hint, hidden = false }: { icon: IconSvgElement; hint: string; hidden?: boolean }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md border border-border bg-surface/80 px-1.5 py-0.5 text-2xs text-fg-subtle backdrop-blur transition-opacity pointer-coarse:hidden',
        hidden && 'opacity-0',
      )}
    >
      <HugeiconsIcon icon={icon} aria-hidden className="size-2.5" /> {hint}
    </span>
  )
}
