import { useState, type ChangeEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Link02Icon, Mail01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { InputCopyButton, InputGroup, InputGroupButton, type InputGroupSize } from './InputGroup'

type Preset = 'site' | 'money' | 'search' | 'copy' | 'email'

interface InputGroupDemoProps {
  preset: Preset
  size: InputGroupSize
  error: boolean
  disabled: boolean
}

const INVITE = 'https://thoth.app/convite/7KQ2-M9XA'

const presets: Record<Preset, { label: string; initial: string; error: string; hint?: string }> = {
  site: { label: 'Endereço da loja', initial: 'doce-de-leite-da-vovo', error: 'Use só letras minúsculas, números e hífens.', hint: 'Letras minúsculas, números e hífens.' },
  money: { label: 'Orçamento mensal', initial: '2.500,00', error: 'O orçamento mínimo é R$ 100,00.', hint: 'Valor máximo que a campanha pode gastar.' },
  search: { label: 'Buscar pedidos', initial: '', error: 'Digite pelo menos 3 caracteres para buscar.' },
  copy: { label: 'Link de convite', initial: INVITE, error: 'Este link expirou. Gere um novo convite.', hint: 'Quem abrir o link entra na equipe Marketing.' },
  email: { label: 'E-mail corporativo', initial: 'ana.souza', error: 'Esse e-mail já está em uso. Tente outro.' },
}

function InputGroupDemo({ preset, size, error, disabled }: InputGroupDemoProps) {
  const p = presets[preset]
  const [value, setValue] = useSyncedState(p.initial)
  const [searched, setSearched] = useState('')
  const shared = {
    label: p.label,
    size,
    disabled,
    hint: p.hint,
    error: error ? p.error : undefined,
    value,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
  }

  if (preset === 'search')
    return (
      <form
        role="search"
        className="flex w-[min(380px,100%)] flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setSearched(value.trim())
        }}
      >
        <InputGroup
          {...shared}
          hideLabel
          type="search"
          placeholder="Número do pedido ou nome do cliente"
          startIcon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
          endAction={<InputGroupButton type="submit" variant="primary" label="Buscar" />}
        />
        <p className="text-xs text-fg-subtle" aria-live="polite">
          {searched ? `Mostrando pedidos para “${searched}”` : 'Experimente: 10482 ou Rafael Lima'}
        </p>
      </form>
    )

  return (
    <div className="w-[min(380px,100%)]">
      {preset === 'site' && <InputGroup {...shared} prefix="https://" suffix=".com.br" placeholder="minha-loja" autoCapitalize="off" spellCheck={false} />}
      {preset === 'money' && <InputGroup {...shared} prefix="R$" suffix="por mês" inputMode="decimal" placeholder="0,00" className="tabular-nums" />}
      {preset === 'copy' && <InputGroup {...shared} readOnly startIcon={<HugeiconsIcon icon={Link02Icon} aria-hidden />} onFocus={(e) => e.currentTarget.select()} endAction={<InputCopyButton value={value} label="Copiar link" iconOnly={false} />} />}
      {preset === 'email' && <InputGroup {...shared} startIcon={<HugeiconsIcon icon={Mail01Icon} aria-hidden />} suffix="@empresa.com.br" autoCapitalize="off" spellCheck={false} placeholder="nome.sobrenome" />}
    </div>
  )
}

const code: Record<Preset, (p: InputGroupDemoProps) => string> = {
  site: (p) =>
    `import { InputGroup } from './InputGroup'\n\n` +
    jsx('InputGroup', { label: presets.site.label, prefix: 'https://', suffix: '.com.br', placeholder: 'minha-loja', size: p.size, error: p.error ? presets.site.error : undefined, disabled: p.disabled, value: raw('slug'), onChange: raw('(e) => setSlug(e.target.value)') }, { defaults: { size: 'md' }, multiline: true }),
  money: (p) =>
    `import { InputGroup } from './InputGroup'\n\n` +
    jsx('InputGroup', { label: presets.money.label, prefix: 'R$', suffix: 'por mês', inputMode: 'decimal', placeholder: '0,00', size: p.size, error: p.error ? presets.money.error : undefined, disabled: p.disabled, value: raw('valor'), onChange: raw('(e) => setValor(e.target.value)') }, { defaults: { size: 'md' }, multiline: true }),
  search: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Search01Icon } from '@hugeicons/core-free-icons'\nimport { InputGroup, InputGroupButton } from './InputGroup'\n\n` +
    `<form role="search" onSubmit={(e) => { e.preventDefault(); buscar(busca) }}>\n` +
    jsx(
      'InputGroup',
      {
        label: presets.search.label,
        hideLabel: true,
        type: 'search',
        startIcon: raw('<HugeiconsIcon icon={Search01Icon} aria-hidden />'),
        endAction: raw('<InputGroupButton type="submit" variant="primary" label="Buscar" />'),
        size: p.size,
        error: p.error ? presets.search.error : undefined,
        disabled: p.disabled,
        value: raw('busca'),
        onChange: raw('(e) => setBusca(e.target.value)'),
      },
      { defaults: { size: 'md' }, multiline: true, indent: '  ' },
    ).replace(/^/, '  ') +
    `\n</form>`,
  copy: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Link02Icon } from '@hugeicons/core-free-icons'\nimport { InputCopyButton, InputGroup } from './InputGroup'\n\n` +
    jsx('InputGroup', { label: presets.copy.label, readOnly: true, value: INVITE, startIcon: raw('<HugeiconsIcon icon={Link02Icon} aria-hidden />'), endAction: raw(`<InputCopyButton value="${INVITE}" label="Copiar link" iconOnly={false} />`), size: p.size, error: p.error ? presets.copy.error : undefined, disabled: p.disabled }, { defaults: { size: 'md' }, multiline: true }),
  email: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Mail01Icon } from '@hugeicons/core-free-icons'\nimport { InputGroup } from './InputGroup'\n\n` +
    jsx('InputGroup', { label: presets.email.label, startIcon: raw('<HugeiconsIcon icon={Mail01Icon} aria-hidden />'), suffix: '@empresa.com.br', placeholder: 'nome.sobrenome', size: p.size, error: p.error ? presets.email.error : undefined, disabled: p.disabled, value: raw('usuario'), onChange: raw('(e) => setUsuario(e.target.value)') }, { defaults: { size: 'md' }, multiline: true }),
}

export const inputGroupDefinition = defineComponent<InputGroupDemoProps>({
  id: 'input-group',
  name: 'Grupo de campo',
  term: 'Input group',
  description:
    'Campo de texto com partes coladas antes e depois: textos fixos como “https://” e “R$”, ícones e botões, como copiar e buscar. Os textos fixos não entram no valor e são lidos junto com o campo.',
  category: 'inputs',
  tags: ['prefixo', 'sufixo', 'ícone', 'botão de copiar', 'busca', 'moeda', 'input group', 'addon'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'InputGroup.tsx', path: 'components/input-group/InputGroup.tsx' }],
  reference: { label: 'Bootstrap: grupo de campo (input group)', url: 'https://getbootstrap.com/docs/5.3/forms/input-group/' },
  defaultProps: { preset: 'site', size: 'md', error: false, disabled: false },
  controls: {
    preset: {
      type: 'select',
      label: 'Exemplo',
      options: [
        { value: 'site', label: 'Endereço do site (https:// e .com.br)' },
        { value: 'money', label: 'Valor em reais (R$)' },
        { value: 'search', label: 'Busca com botão' },
        { value: 'copy', label: 'Link com botão de copiar' },
        { value: 'email', label: 'E-mail com domínio fixo' },
      ],
    },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    error: { type: 'boolean', label: 'Com erro' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Endereço do site', props: {} },
    { name: 'Valor em reais', props: { preset: 'money' } },
    { name: 'Busca com botão', props: { preset: 'search' } },
    { name: 'Link para copiar', props: { preset: 'copy' } },
    { name: 'E-mail com domínio', props: { preset: 'email' } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Com erro', props: { error: true } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <InputGroupDemo key={props.preset} {...props} />,
  usage: (p) => code[p.preset](p),
  a11y: [
    'O rótulo é um <label for> de verdade, mesmo quando fica escondido (como na busca com botão); os textos fixos entram na descrição do campo, então “https:// … .com.br” é lido junto.',
    'Ícones são decorativos e ficam fora da leitura; botões só com ícone têm nome próprio, como “Copiar link”.',
    'O contorno de foco envolve o grupo inteiro quando o campo está em foco, e cada botão colado tem o próprio contorno.',
    'Ao desativar o campo, os botões colados também ficam desativados. O botão de copiar confirma com ícone e com um aviso falado.',
  ],
})
