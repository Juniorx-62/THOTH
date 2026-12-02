import { useRef, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutLeftIcon, LayoutRightIcon, LayoutTopIcon, MaximizeScreenIcon, MinimizeScreenIcon, PanelBottomIcon, RotateLeft01Icon, ViewIcon, ViewOffIcon } from '@hugeicons/core-free-icons'
import { Button, DropdownMenu, Tooltip, type MenuEntry } from '~/components/ui'
import { cn } from '~/lib/utils'
import type { Arrangement, ConsolePlacement } from './layout'

const OPTIONS: Array<{ id: Arrangement; label: string; hint: string; icon: ReactNode }> = [
  { id: 'editor-left', label: 'Editor à esquerda', hint: 'Editor à esquerda, prévia à direita', icon: <HugeiconsIcon icon={LayoutLeftIcon} aria-hidden /> },
  { id: 'editor-right', label: 'Editor à direita', hint: 'Editor à direita, prévia à esquerda', icon: <HugeiconsIcon icon={LayoutRightIcon} aria-hidden /> },
  { id: 'stacked', label: 'Empilhado', hint: 'Editor em cima, prévia embaixo', icon: <HugeiconsIcon icon={LayoutTopIcon} aria-hidden /> },
]

interface LayoutControlsProps {
  /** Phone: only the panel options matter, the arrangements need room. */
  wide: boolean
  arrangement: Arrangement
  consoleOpen: boolean
  consolePlacement: ConsolePlacement
  onArrangement: (a: Arrangement) => void
  onConsoleOpen: (open: boolean) => void
  onConsolePlacement: (p: ConsolePlacement) => void
  onReset: () => void
}

/** Toolbar controls to arrange the panels: the four arrangements, then a menu for the console and the reset. */
export function LayoutControls({ wide, arrangement, consoleOpen, consolePlacement, onArrangement, onConsoleOpen, onConsolePlacement, onReset }: LayoutControlsProps) {
  // O olho liga e desliga o foco na prévia; ao desligar, volta à última disposição escolhida.
  const lastLayout = useRef<Arrangement>('editor-left')
  if (arrangement !== 'preview-focus') lastLayout.current = arrangement
  const focused = arrangement === 'preview-focus'
  const menu: MenuEntry[] = [
    { type: 'checkbox', label: 'Mostrar console e dependências', checked: consoleOpen, onCheckedChange: onConsoleOpen },
    ...(wide
      ? ([
          { type: 'label', label: 'Posição do console' },
          { type: 'checkbox', label: 'Embaixo da prévia', checked: consolePlacement === 'bottom', onCheckedChange: () => onConsolePlacement('bottom') },
          { type: 'checkbox', label: 'Ao lado da prévia', checked: consolePlacement === 'side', onCheckedChange: () => onConsolePlacement('side') },
        ] as MenuEntry[])
      : []),
    { type: 'separator' },
    { label: 'Restaurar disposição padrão', icon: <HugeiconsIcon icon={RotateLeft01Icon} aria-hidden />, onSelect: onReset },
  ]
  return (
    <>
      {wide && (
        <div role="group" aria-label="Disposição dos painéis" className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
          {OPTIONS.map((o) => {
            const on = !focused && arrangement === o.id
            return (
              <Tooltip key={o.id} content={o.hint}>
                <button
                  type="button"
                  aria-label={o.label}
                  aria-pressed={on}
                  onClick={() => onArrangement(o.id)}
                  className={cn(
                    'inline-flex size-7 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none [&_svg]:size-4',
                    on ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-muted hover:bg-muted hover:text-fg',
                  )}
                >
                  <span aria-hidden className="inline-flex">{o.icon}</span>
                </button>
              </Tooltip>
            )
          })}
        </div>
      )}
      {wide && (
        <Tooltip content={focused ? 'Mostrar o editor de volta' : 'Esconder o editor e deixar só a prévia'}>
          <button
            type="button"
            aria-pressed={focused}
            aria-label={focused ? 'Mostrar o editor' : 'Esconder o editor (prévia em foco)'}
            onClick={() => onArrangement(focused ? lastLayout.current : 'preview-focus')}
            className="inline-flex size-8 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none [&_svg]:size-4"
          >
            {/* Sem fundo de "ligado": o ícone muda. Olho riscado = editor escondido. */}
            <HugeiconsIcon icon={focused ? ViewOffIcon : ViewIcon} aria-hidden />
          </button>
        </Tooltip>
      )}
      <DropdownMenu items={menu} align="end">
        <Button variant="ghost" size="sm" leftIcon={<HugeiconsIcon icon={PanelBottomIcon} aria-hidden />}>
          Painéis
        </Button>
      </DropdownMenu>
    </>
  )
}

/** Header button that gives a panel the whole workbench, and takes it back. */
export function MaximizeButton({ panel, maximized, onToggle }: { panel: string; maximized: boolean; onToggle: () => void }) {
  const label = maximized ? `Restaurar ${panel}` : `Maximizar ${panel}`
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        onClick={onToggle}
        className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
      >
        <HugeiconsIcon icon={maximized ? MinimizeScreenIcon : MaximizeScreenIcon} aria-hidden className="size-3.5" />
      </button>
    </Tooltip>
  )
}
