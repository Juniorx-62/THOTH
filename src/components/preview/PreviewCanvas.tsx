import type { CSSProperties, ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Cancel01Icon,
  ComputerIcon,
  DragDropIcon,
  GridTableIcon,
  Moon02Icon,
  SmartPhone01Icon,
  SquareDashedIcon,
  SquareDashedMousePointerIcon,
  SquareIcon,
  Sun03Icon,
  Tablet01Icon,
} from '@hugeicons/core-free-icons'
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
  /** Custom size from the resize handles; overrides the viewport preset. */
  frameSize?: { width?: number; height?: number } | null
  /** Rendered inside the frame, over the content (resize handles). */
  frameAddon?: ReactNode
  /** Rendered over the whole canvas (inspector overlay). */
  overlay?: ReactNode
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
  frameSize,
  frameAddon,
  overlay,
}: PreviewCanvasProps) {
  const width = frameSize?.width ?? viewportWidth[viewport]
  const height = frameSize?.height
  return (
    <section
      aria-label={label}
      data-theme={theme}
      // Sample content: a browser translator would rewrite labels and push the layout out of shape.
      translate="no"
      data-allow-motion={allowMotion || undefined}
      style={{ minHeight, ...(vars as CSSProperties) }}
      className={cn('relative isolate flex overflow-auto rounded-xl border border-border text-fg', bg[background], className)}
    >
      <RegistrationMarks />
      {/* The frame takes the viewport width; the inner box holds the padding and, with a custom height, scrolls like a device screen. */}
      <div
        data-preview-frame
        className="relative mx-auto flex w-full transition-[max-width] duration-300 ease-emphasized"
        style={{ maxWidth: width ?? undefined, height }}
      >
        <div
          className={cn(
            'relative flex w-full font-sans',
            layout === 'center' && 'items-center justify-center p-8 sm:p-10',
            layout === 'top' && 'items-start justify-center p-6 sm:p-8',
            layout === 'fill' && 'items-stretch p-4 sm:p-6',
            width != null && 'border-x border-dashed border-border-strong/70',
            height !== undefined && 'overflow-auto',
            outline && 'preview-outline',
          )}
        >
          <div className={cn('min-w-0', layout === 'fill' ? 'w-full [&>*]:mx-auto' : 'w-full max-w-full', (layout === 'center' || layout === 'top') && 'flex justify-center')}>
            {children}
          </div>
        </div>
        {frameAddon}
      </div>
      {overlay}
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
  /** Custom size set by dragging the frame; shown as "W × H" with a reset button. */
  customSize?: { width?: number; height?: number } | null
  onCustomSizeReset?: () => void
  /** Inspector toggle (Área de testes). */
  inspect?: boolean
  onInspectChange?: (on: boolean) => void
  /** Animações com cenário: "Cenário" mostra a página de demonstração, "Só o efeito" tira o cenário. */
  scene?: 'scene' | 'effect'
  onSceneChange?: (s: 'scene' | 'effect') => void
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
          'grid size-control-md pointer-coarse:size-11 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4',
          pressed ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg',
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

function Group({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn('flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5', className)}>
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
  customSize,
  onCustomSizeReset,
  inspect,
  onInspectChange,
  scene,
  onSceneChange,
  children,
  className,
}: ToolbarProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Group label="Tema da prévia">
        <ToolButton label="Prévia escura" pressed={theme === 'dark'} onClick={() => onThemeChange('dark')}>
          <HugeiconsIcon icon={Moon02Icon} aria-hidden />
        </ToolButton>
        <ToolButton label="Prévia clara" pressed={theme === 'light'} onClick={() => onThemeChange('light')}>
          <HugeiconsIcon icon={Sun03Icon} aria-hidden />
        </ToolButton>
      </Group>
      <Group label="Fundo da prévia">
        <ToolButton label="Fundo em grade" pressed={background === 'grid'} onClick={() => onBackgroundChange('grid')}>
          <HugeiconsIcon icon={DragDropIcon} aria-hidden />
        </ToolButton>
        <ToolButton label="Fundo liso" pressed={background === 'plain'} onClick={() => onBackgroundChange('plain')}>
          <HugeiconsIcon icon={SquareIcon} aria-hidden />
        </ToolButton>
        <ToolButton label="Fundo xadrez" pressed={background === 'checker'} onClick={() => onBackgroundChange('checker')}>
          <HugeiconsIcon icon={GridTableIcon} aria-hidden />
        </ToolButton>
      </Group>
      {scene && onSceneChange && (
        <Group label="O que a prévia mostra">
          {(
            [
              ['scene', 'Cenário', 'Mostra o efeito dentro de uma página de demonstração'],
              ['effect', 'Só o efeito', 'Tira o cenário: só o efeito, no fundo da cor do tema'],
            ] as const
          ).map(([value, text, hint]) => (
            <Tooltip key={value} content={hint}>
              <button
                type="button"
                aria-pressed={scene === value}
                onClick={() => onSceneChange(value)}
                className={cn(
                  'h-control-md pointer-coarse:h-11 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  scene === value ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg',
                )}
              >
                {text}
              </button>
            </Tooltip>
          ))}
        </Group>
      )}
      {viewport && onViewportChange && (
        // On a phone the screen is already phone-sized: the width presets only take a row.
        <Group label="Largura da tela" className="max-sm:hidden">
          <ToolButton label="Largura total" pressed={!customSize && viewport === 'full'} onClick={() => onViewportChange('full')}>
            <HugeiconsIcon icon={ComputerIcon} aria-hidden />
          </ToolButton>
          <ToolButton label="Tablet · 768 px" pressed={!customSize && viewport === 'tablet'} onClick={() => onViewportChange('tablet')}>
            <HugeiconsIcon icon={Tablet01Icon} aria-hidden />
          </ToolButton>
          <ToolButton label="Celular · 375 px" pressed={!customSize && viewport === 'mobile'} onClick={() => onViewportChange('mobile')}>
            <HugeiconsIcon icon={SmartPhone01Icon} aria-hidden />
          </ToolButton>
          {customSize && (
            <span className="flex h-control-md items-center gap-0.5 rounded-md bg-surface-elevated pl-2 font-mono text-2xs text-fg tabular-nums ring-1 ring-border-strong">
              <span aria-live="polite">
                <span className="sr-only">Tamanho da prévia: </span>
                {customSize.width ?? 'auto'} × {customSize.height ?? 'auto'}
              </span>
              {onCustomSizeReset && (
                <Tooltip content="Voltar à largura total">
                  <button
                    type="button"
                    onClick={onCustomSizeReset}
                    aria-label="Voltar à largura total"
                    className="grid size-control-md pointer-coarse:size-11 place-items-center rounded-md text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} className="size-3" aria-hidden />
                  </button>
                </Tooltip>
              )}
            </span>
          )}
        </Group>
      )}
      {onOutlineChange && (
        <Group label="Contornos" className="max-sm:hidden">
          <ToolButton label={outline ? 'Esconder os contornos' : 'Mostrar o contorno de cada elemento (confere espaçamentos)'} pressed={!!outline} onClick={() => onOutlineChange(!outline)}>
            <HugeiconsIcon icon={SquareDashedIcon} aria-hidden />
          </ToolButton>
        </Group>
      )}
      {onInspectChange && (
        <Tooltip content={inspect ? 'Parar de inspecionar' : 'Inspecionar: passe o mouse para ver as medidas; clique para editar'} shortcut="I">
          <button
            type="button"
            aria-pressed={!!inspect}
            onClick={() => onInspectChange(!inspect)}
            className={cn(
              'inline-flex h-8 pointer-coarse:h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
              inspect
                ? 'border-primary/60 bg-primary/12 text-primary-emphasis'
                : 'border-border bg-background-subtle text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            <HugeiconsIcon icon={SquareDashedMousePointerIcon} aria-hidden />
            Inspecionar
          </button>
        </Tooltip>
      )}
      {children}
    </div>
  )
}
