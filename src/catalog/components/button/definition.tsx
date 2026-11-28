import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, ArrowRight02Icon, Delete02Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button, type ButtonSize, type ButtonVariant } from './Button'
import { CopyButton } from './CopyButton'
import { BUTTON_SIZE_OPTIONS, isIconSize } from './sizes'

interface ButtonDemoProps {
  label: string
  variant: ButtonVariant
  size: ButtonSize
  icon: 'none' | 'left' | 'right'
  loading: boolean
  disabled: boolean
  reason: string
  fullWidth: boolean
}

const iconFor = (variant: ButtonVariant) => (variant === 'destructive' ? <HugeiconsIcon icon={Delete02Icon} aria-hidden /> : <HugeiconsIcon icon={Add01Icon} aria-hidden />)

export const buttonDefinition = defineComponent<ButtonDemoProps>({
  id: 'button',
  name: 'Botão',
  term: 'Button',
  description: 'Dispara uma ação, como salvar, criar ou enviar. Tem seis estilos, cinco tamanhos, ícones, estado de carregamento que mantém a largura e um modo bloqueado que explica o que falta.',
  category: 'buttons',
  tags: ['ação', 'cta', 'carregando', 'ícone', 'enviar', 'motivo do bloqueio', 'button'],
  addedAt: '2026-11-14T10:00:00Z',
  files: [{ name: 'Button.tsx', path: 'components/button/Button.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de botão', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  defaultProps: { label: 'Criar projeto', variant: 'primary', size: 'md', icon: 'left', loading: false, disabled: false, reason: '', fullWidth: false },
  controls: {
    label: { type: 'text', label: 'Texto' },
    variant: { type: 'select', label: 'Variação', options: options('primary', 'secondary', 'outline', 'ghost', 'destructive', 'link') },
    size: { type: 'segmented', label: 'Tamanho', options: BUTTON_SIZE_OPTIONS },
    icon: { type: 'segmented', label: 'Ícone', options: options('none', 'left', 'right') },
    loading: { type: 'boolean', label: 'Carregando', description: 'Desativa o botão e mostra um indicador de carregamento' },
    disabled: { type: 'boolean', label: 'Desativado' },
    reason: { type: 'text', label: 'Motivo do bloqueio', placeholder: 'Ex.: Dê um nome ao projeto primeiro', description: 'O botão continua focável, mas não age; o motivo aparece ao passar o mouse, focar ou clicar' },
    fullWidth: { type: 'boolean', label: 'Largura total' },
  },
  variants: [
    { name: 'Principal', props: { variant: 'primary' } },
    { name: 'Secundário', props: { variant: 'secondary', label: 'Cancelar', icon: 'none' } },
    { name: 'Contorno', props: { variant: 'outline', label: 'Exportar', icon: 'none' } },
    { name: 'Fantasma', props: { variant: 'ghost', label: 'Pular', icon: 'none' } },
    { name: 'Destrutivo', props: { variant: 'destructive', label: 'Excluir', icon: 'left' } },
    { name: 'Link', props: { variant: 'link', label: 'Saiba mais', icon: 'right' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Carregando', props: { loading: true, label: 'Salvando' } },
    { name: 'Desativado', props: { disabled: true } },
    { name: 'Bloqueado com motivo', props: { reason: 'Dê um nome ao projeto primeiro' } },
    { name: 'Só ícone', props: { size: 'icon', icon: 'left' } },
  ],
  Preview: ({ label, variant, size, icon, loading, disabled, reason, fullWidth }) => (
    <div className={fullWidth ? 'w-72 max-w-full' : ''}>
      <Button
        variant={variant}
        size={size}
        loading={loading}
        disabled={disabled}
        disabledReason={reason || undefined}
        fullWidth={fullWidth}
        aria-label={isIconSize(size) ? label : undefined}
        leftIcon={icon === 'left' || isIconSize(size) ? iconFor(variant) : undefined}
        rightIcon={icon === 'right' && !isIconSize(size) ? <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden /> : undefined}
      >
        {isIconSize(size) ? null : label}
      </Button>
    </div>
  ),
  usage: (p) => {
    const left = p.icon === 'left' || isIconSize(p.size)
    const right = p.icon === 'right' && !isIconSize(p.size)
    const icons = [left && 'Add01Icon', right && 'ArrowRight02Icon'].filter(Boolean).join(', ')
    return (
      `import { Button } from './Button'\n` +
      (icons ? `import { HugeiconsIcon } from '@hugeicons/react'\nimport { ${icons} } from '@hugeicons/core-free-icons'\n` : '') +
      '\n' +
      jsx(
        'Button',
        {
          variant: p.variant,
          size: p.size,
          loading: p.loading,
          disabled: p.disabled,
          disabledReason: p.reason || undefined,
          fullWidth: p.fullWidth,
          leftIcon: left ? raw('<HugeiconsIcon icon={Add01Icon} aria-hidden />') : undefined,
          rightIcon: right ? raw('<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />') : undefined,
          'aria-label': isIconSize(p.size) ? p.label : undefined,
        },
        { defaults: { variant: 'primary', size: 'md' }, children: isIconSize(p.size) ? '' : p.label },
      )
    )
  },
  a11y: [
    'É um <button> nativo: Enter e Espaço o acionam. Usa type="button" por padrão, então nunca envia um formulário sem querer.',
    'No carregamento, o botão recebe aria-busy e fica desativado, o que impede envios duplicados.',
    'Botões só com ícone precisam de um aria-label (o nome lido pelo leitor de tela).',
    'Com disabledReason, o botão continua focável (aria-disabled) e o motivo fica ligado a ele por aria-describedby. Assim, quem usa teclado ou leitor de tela descobre o porquê; um botão desativado comum é pulado sem aviso.',
  ],
})

interface CopyDemoProps {
  value: string
  showLabel: boolean
  variant: 'ghost' | 'secondary'
  size: 'sm' | 'md'
}

export const copyButtonDefinition = defineComponent<CopyDemoProps>({
  id: 'copy-button',
  name: 'Botão de copiar',
  term: 'Copy button',
  description: 'Copia um texto para a área de transferência e confirma com uma animação e um aviso para leitores de tela. Use ao lado de códigos, links e chaves que a pessoa vai colar em outro lugar.',
  category: 'buttons',
  tags: ['área de transferência', 'copiar', 'clipboard', 'confirmação', 'microinteração'],
  addedAt: '2026-11-14T10:05:00Z',
  files: [{ name: 'CopyButton.tsx', path: 'components/button/CopyButton.tsx' }],
  reference: { label: 'MDN: Clipboard.writeText()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText' },
  defaultProps: { value: 'bun add motion', showLabel: true, variant: 'secondary', size: 'md' },
  controls: {
    value: { type: 'text', label: 'Texto a copiar' },
    showLabel: { type: 'boolean', label: 'Mostrar texto no botão' },
    variant: { type: 'segmented', label: 'Variação', options: options('ghost', 'secondary') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
  },
  variants: [
    { name: 'Com texto', props: { showLabel: true, variant: 'secondary' } },
    { name: 'Só ícone', props: { showLabel: false, variant: 'ghost' } },
  ],
  Preview: ({ value, showLabel, variant, size }) => (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-surface py-1 pr-1 pl-3">
      <code className="font-mono text-sm text-fg-muted">{value}</code>
      <CopyButton value={value} showLabel={showLabel} variant={variant} size={size} />
    </div>
  ),
  usage: (p) =>
    `import { CopyButton } from './CopyButton'\n\n` +
    jsx('CopyButton', { value: p.value, showLabel: p.showLabel, variant: p.variant, size: p.size }, { defaults: { variant: 'ghost', size: 'md', showLabel: false } }),
  a11y: ['O resultado é anunciado por uma região aria-live; falhas (área de transferência bloqueada) também são avisadas, não escondidas.'],
})
