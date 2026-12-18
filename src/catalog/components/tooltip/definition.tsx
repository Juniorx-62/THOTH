import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FilterHorizontalIcon, Link02Icon, TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { TextField } from '../input/Input'
import { Switch } from '../switch/Switch'
import { Tooltip } from './Tooltip'
import { Popover } from '../popover/Popover'
import type { Side, Align } from '../_shared/floating'

interface TooltipDemoProps {
  side: Side
  delay: number
  shortcut: boolean
  content: string
  skipDelay: number
}

export const tooltipDefinition = defineComponent<TooltipDemoProps>({
  id: 'tooltip',
  name: 'Dica',
  term: 'Tooltip',
  description: 'Texto curto que explica um controle quando o mouse passa por cima ou o teclado chega nele, com atalho opcional. Muda de lado se faltar espaço, fecha com Esc e, depois da primeira, as dicas vizinhas abrem na hora.',
  category: 'popovers',
  tags: ['dica', 'rótulo', 'atalho', 'passar o mouse', 'barra de ferramentas', 'tooltip'],
  addedAt: '2026-11-14T10:34:00Z',
  files: [
    { name: 'Tooltip.tsx', path: 'components/tooltip/Tooltip.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: tooltip (dica)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/' },
  defaultProps: { side: 'top', delay: 350, shortcut: true, content: 'Negrito', skipDelay: 400 },
  controls: {
    content: { type: 'text', label: 'Texto (primeiro botão)' },
    side: { type: 'segmented', label: 'Lado', options: options('top', 'right', 'bottom', 'left') },
    delay: { type: 'number', label: 'Atraso ao passar o mouse', min: 0, max: 1200, step: 50, unit: 'ms' },
    shortcut: { type: 'boolean', label: 'Mostrar atalho' },
    skipDelay: { type: 'number', label: 'Janela de abertura imediata', min: 0, max: 1500, step: 50, unit: 'ms', description: 'Depois que uma dica fecha, a próxima abre na hora durante este tempo. 0 desliga.' },
  },
  variants: [
    { name: 'Barra de ferramentas', props: { side: 'top' } },
    { name: 'Sem abertura imediata', props: { skipDelay: 0 } },
    { name: 'Instantânea', props: { delay: 0 } },
    { name: 'Embaixo', props: { side: 'bottom', shortcut: false } },
  ],
  Preview: ({ side, delay, shortcut, content, skipDelay }) => {
    const tools = [
      { icon: <HugeiconsIcon icon={TextBoldIcon} aria-hidden />, label: content || 'Negrito', key: 'Ctrl B' },
      { icon: <HugeiconsIcon icon={TextItalicIcon} aria-hidden />, label: 'Itálico', key: 'Ctrl I' },
      { icon: <HugeiconsIcon icon={TextUnderlineIcon} aria-hidden />, label: 'Sublinhado', key: 'Ctrl U' },
      { icon: <HugeiconsIcon icon={Link02Icon} aria-hidden />, label: 'Inserir link', key: 'Ctrl K' },
    ]
    return (
      <div role="toolbar" aria-label="Formatação" className="flex gap-0.5 rounded-lg border border-border bg-surface p-1 shadow-sm">
        {tools.map((t) => (
          <Tooltip key={t.label} content={t.label} side={side} delay={delay} skipDelay={skipDelay} shortcut={shortcut ? t.key : undefined}>
            <Button variant="ghost" size="icon-sm" aria-label={t.label}>
              {t.icon}
            </Button>
          </Tooltip>
        ))}
      </div>
    )
  },
  usage: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { TextBoldIcon } from '@hugeicons/core-free-icons'\nimport { Tooltip } from './Tooltip'\nimport { Button } from './Button'\n\n` +
    jsx('Tooltip', { content: p.content, side: p.side, delay: p.delay, skipDelay: p.skipDelay, shortcut: p.shortcut ? 'Ctrl B' : undefined }, {
      defaults: { side: 'top', delay: 350, skipDelay: 400 },
      children: '<Button size="icon" aria-label="Negrito"><HugeiconsIcon icon={TextBoldIcon} aria-hidden /></Button>',
    }),
  a11y: [
    'Nunca coloque uma informação essencial só numa dica.',
    'Enquanto aparece, a dica fica ligada ao controle por aria-describedby; Esc a esconde sem mover o foco.',
    'A abertura imediata vale para todas as dicas da página: passe o mouse pela barra e cada dica aparece na hora.',
  ],
})

interface PopoverDemoProps {
  side: Side
  align: Align
  label: string
  sheetBelow: number
}

export const popoverDefinition = defineComponent<PopoverDemoProps>({
  id: 'popover',
  name: 'Balão',
  term: 'Popover',
  description: 'Painel flutuante, preso ao botão que o abre, para ajustes rápidos e pequenos formulários. Leva o foco para dentro, devolve ao fechar e, no celular, pode virar um painel que sobe da parte de baixo da tela.',
  category: 'popovers',
  tags: ['flutuante', 'painel', 'formulário', 'configurações', 'celular', 'popover', 'bottom sheet'],
  addedAt: '2026-11-14T10:36:00Z',
  files: [
    { name: 'Popover.tsx', path: 'components/popover/Popover.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'MDN: papel ARIA dialog (diálogo não modal)', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role' },
  defaultProps: { side: 'bottom', align: 'center', label: 'Configurações da prévia', sheetBelow: 640 },
  controls: {
    side: { type: 'segmented', label: 'Lado', options: options('top', 'right', 'bottom', 'left') },
    align: { type: 'segmented', label: 'Alinhamento', options: options('start', 'center', 'end') },
    label: { type: 'text', label: 'Nome do balão', description: 'Lido pelos leitores de tela; na prévia, aparece também como título' },
    sheetBelow: { type: 'number', label: 'Painel inferior abaixo de', min: 0, max: 4000, step: 40, unit: 'px', description: 'Largura de tela abaixo da qual ele abre como painel na parte de baixo. 0 = sempre preso ao botão.' },
  },
  variants: [
    { name: 'Embaixo', props: { side: 'bottom' } },
    { name: 'À direita, no início', props: { side: 'right', align: 'start' } },
    { name: 'Sempre painel inferior', props: { sheetBelow: 4000 } },
  ],
  Preview: ({ side, align, label, sheetBelow }) => {
    const [grid, setGrid] = useState(true)
    return (
      <Popover
        side={side}
        align={align}
        label={label}
        sheetBelow={sheetBelow}
        content={(close) => (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">
              <h4 className="text-sm font-medium text-fg">{label}</h4>
              <p className="text-xs text-fg-subtle">Vale só para esta prévia.</p>
            </div>
            <TextField label="Largura" defaultValue="1280" inputSize="sm" />
            <Switch checked={grid} onCheckedChange={setGrid} label="Mostrar grade" size="sm" />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={close}>
                Cancelar
              </Button>
              <Button size="sm" onClick={close}>
                Aplicar
              </Button>
            </div>
          </div>
        )}
      >
        <Button variant="secondary" leftIcon={<HugeiconsIcon icon={FilterHorizontalIcon} aria-hidden />}>
          Ajustes da prévia
        </Button>
      </Popover>
    )
  },
  usage: (p) =>
    `import { Popover } from './Popover'\nimport { Button } from './Button'\n\n` +
    jsx('Popover', { label: p.label, side: p.side, align: p.align, sheetBelow: p.sheetBelow, content: raw('(close) => <Settings onDone={close} />') }, {
      defaults: { side: 'bottom', align: 'center', sheetBelow: 0 },
      children: '<Button>Ajustes da prévia</Button>',
      multiline: true,
    }),
  a11y: [
    'O botão que abre o balão usa aria-expanded e aria-controls; o painel tem role="dialog" e um nome acessível.',
    'Fecha ao clicar fora ou com Esc, e o foco volta para o botão que o abriu.',
    'Como painel inferior, fica aria-modal, sobre um fundo escurecido que o fecha ao ser tocado, e respeita a área segura da tela (safe area).',
  ],
})
