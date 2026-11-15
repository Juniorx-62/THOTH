import type { CSSProperties, ReactNode } from 'react'
import { Grid3x3, Monitor, Moon, Smartphone, Square, SquareDashed, Sun, Tablet, Grip } from 'lucide-react'
import { Tooltip } from '~/components/ui'
import type { PreviewBackground } from '~/data/types'
import { cn } from '~/lib/utils'

export type PreviewTheme = 'dark' | 'light'
export type PreviewViewport = 'full' | 'tablet' | 'mobile'

const viewportWidth: Record<PreviewViewport, number | null> = { full: null, tablet: 768, mobile: 375 }

interface PreviewCanvasProps {
  children: ReactNode
  theme: PreviewTheme
  background: PreviewBackground
  viewport?: PreviewViewport
  layout?: 'center' | 'top' | 'fill'
  minHeight?: number | string
  /** Extra CSS variables (Design System Studio token overrides). */
  vars?: Record<string, string>
  className?: string
  /** Allow motion inside even with reduced-motion preference (Animation Lab). */
  allowMotion?: boolean
  label?: string
  /** Dashed outline around every element (spacing check). */
  outline?: boolean
}

const bg: Record<PreviewBackground, string> = {
  grid: 'bg-construction',
  plain: 'bg-background',
  checker: 'bg-checker',
}

/** Corner registration marks — the brand's "construction" frame. */
function RegistrationMarks() {
  const mark = 'pointer-events-none absolute size-2.5 border-fg-subtle/40'
  return (
    <>
      <span aria-hidden className={cn(mark, 'top-2 left-2 border-t border-l')} />
      <span aria-hidden className={cn(mark, 'top-2 right-2 border-t border-r')} />
      <span aria-hidden className={cn(mark, 'bottom-2 left-2 border-b border-l')} />
      <span aria-hidden className={cn(mark, 'right-2 bottom-2 border-r border-b')} />
    </>
  )
}

/**
 * The stage where every live preview renders. Theme is scoped with
 * [data-theme], so a light preview can sit inside the dark app.
 */
export function PreviewCanvas({
  children,
  theme,
  background,
  viewport = 'full',
  layout = 'center',
  minHeight = 320,
  vars,
  className,
  allowMotion,
  label = 'Prévia ao vivo',
  outline,
}: PreviewCanvasProps) {
  const width = viewportWidth[viewport]
  return (
    <section
      aria-label={label}
      data-theme={theme}
      data-allow-motion={allowMotion || undefined}
      style={{ minHeight, ...(vars as CSSProperties) }}
      className={cn('relative isolate flex overflow-auto rounded-xl border border-border text-fg', bg[background], className)}
    >
      <RegistrationMarks />
      <div
        className={cn(
          'relative mx-auto flex w-full font-sans transition-[max-width] duration-300 ease-emphasized',
          layout === 'center' && 'items-center justify-center p-8 sm:p-10',
          layout === 'top' && 'items-start justify-center p-6 sm:p-8',
          layout === 'fill' && 'items-stretch p-4 sm:p-6',
          width !== null && 'border-x border-dashed border-border-strong/70',
          outline && 'preview-outline',
        )}
        style={{ maxWidth: width ?? undefined }}
      >
        <div className={cn('min-w-0', layout === 'fill' ? 'w-full' : 'w-full max-w-full', layout === 'center' && 'flex justify-center')}>
          {children}
        </div>
      </div>
    </section>
  )
}

interface ToolbarProps {
  theme: PreviewTheme
  onThemeChange: (t: PreviewTheme) => void
  background: PreviewBackground
  onBackgroundChange: (b: PreviewBackground) => void
  viewport?: PreviewViewport
  onViewportChange?: (v: PreviewViewport) => void
  outline?: boolean
  onOutlineChange?: (on: boolean) => void
  children?: ReactNode
  className?: string
}

function ToolButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          'grid size-7 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
          pressed ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg',
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

function Group({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
      {children}
    </div>
  )
}

/** Preview controls: theme, background, viewport width. */
export function PreviewToolbar({
  theme,
  onThemeChange,
  background,
  onBackgroundChange,
  viewport,
  onViewportChange,
  outline,
  onOutlineChange,
  children,
  className,
}: ToolbarProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Group label="Tema da prévia">
        <ToolButton label="Prévia escura" pressed={theme === 'dark'} onClick={() => onThemeChange('dark')}>
          <Moon />
        </ToolButton>
        <ToolButton label="Prévia clara" pressed={theme === 'light'} onClick={() => onThemeChange('light')}>
          <Sun />
        </ToolButton>
      </Group>
      <Group label="Fundo da prévia">
        <ToolButton label="Fundo em grade" pressed={background === 'grid'} onClick={() => onBackgroundChange('grid')}>
          <Grip />
        </ToolButton>
        <ToolButton label="Fundo liso" pressed={background === 'plain'} onClick={() => onBackgroundChange('plain')}>
          <Square />
        </ToolButton>
        <ToolButton label="Fundo xadrez" pressed={background === 'checker'} onClick={() => onBackgroundChange('checker')}>
          <Grid3x3 />
        </ToolButton>
      </Group>
      {viewport && onViewportChange && (
        <Group label="Largura da tela">
          <ToolButton label="Largura total" pressed={viewport === 'full'} onClick={() => onViewportChange('full')}>
            <Monitor />
          </ToolButton>
          <ToolButton label="Tablet · 768 px" pressed={viewport === 'tablet'} onClick={() => onViewportChange('tablet')}>
            <Tablet />
          </ToolButton>
          <ToolButton label="Celular · 375 px" pressed={viewport === 'mobile'} onClick={() => onViewportChange('mobile')}>
            <Smartphone />
          </ToolButton>
        </Group>
      )}
      {onOutlineChange && (
        <Group label="Contornos">
          <ToolButton label={outline ? 'Esconder os contornos' : 'Mostrar o contorno de cada elemento (confere espaçamentos)'} pressed={!!outline} onClick={() => onOutlineChange(!outline)}>
            <SquareDashed />
          </ToolButton>
        </Group>
      )}
      {children}
    </div>
  )
}
