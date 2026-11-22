import type { ReactNode } from 'react'
import { ThothSymbolMini } from './scene-parts'

/*
 * Demo scenes: a real piece of interface around an effect, so a background
 * is seen behind a headline and a button, not as a bare rectangle. They exist
 * only in the lab (the preview frame); the exported component is the effect.
 */

/** Classes that make a background component fill the scene instead of drawing its own card. */
export const FILL_SCENE = 'aspect-auto! size-full! max-w-none! rounded-none! border-0!'

/**
 * A hero in miniature: the effect fills the frame and a small card with a
 * title and a button sits in the middle. The card ignores the pointer, so the
 * mouse reaches the effect underneath (that is what makes the card in the
 * gallery interactive); it is plain opacity and colour, no blur on top of a
 * moving picture.
 */
export function HeroScene({ children }: { params: unknown; children: ReactNode }) {
  return (
    <div className="relative isolate aspect-[16/10] w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="absolute inset-0 overflow-hidden">{children}</div>
      <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center p-4">
        <div className="flex max-w-[78%] flex-col items-center gap-2.5 rounded-xl bg-surface/85 px-5 py-4 text-center shadow-lg ring-1 ring-fg/10">
          <span className="inline-flex items-center gap-1.5 text-2xs font-medium tracking-inscription text-fg-muted uppercase">
            <ThothSymbolMini /> Novidade
          </span>
          <p className="text-lg font-semibold tracking-tight text-fg">Lance com estilo</p>
          <p className="text-xs text-fg-muted">Um fundo vivo atrás do que importa.</p>
          <span className="mt-1 inline-flex h-control-sm items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-fg">Começar agora</span>
        </div>
      </div>
    </div>
  )
}
