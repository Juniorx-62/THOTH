import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Editable } from './Editable'

interface EditableDemoProps {
  multiline: boolean
  size: 'sm' | 'md' | 'lg'
  validate: boolean
  submitOnBlur: boolean
  showActions: boolean
  empty: boolean
  showLabel: boolean
  disabled: boolean
}

const NAME = 'Campanha de Dia dos Pais'
const DESCRIPTION = 'Peças para Instagram e e-mail marketing.\nEntrega das artes até 07/08.'

const checkName = (v: string) => (!v ? 'O nome não pode ficar vazio.' : v.length < 3 ? 'Use pelo menos 3 letras no nome.' : undefined)
const checkDescription = (v: string) => (v.length > 280 ? `Use no máximo 280 caracteres. Agora são ${v.length}.` : undefined)

function EditableDemo({ multiline, size, validate, submitOnBlur, showActions, empty, showLabel, disabled }: EditableDemoProps) {
  const [value, setValue] = useSyncedState(empty ? '' : multiline ? DESCRIPTION : NAME)
  const [saves, setSaves] = useSyncedState(0)
  return (
    <div className="flex w-[min(420px,100%)] flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
      <span className="font-mono text-2xs tracking-wide text-fg-subtle uppercase">Projeto · Marketing</span>
      <Editable
        label={multiline ? 'Descrição' : 'Nome do projeto'}
        showLabel={showLabel}
        value={value}
        onValueChange={(v) => {
          setValue(v)
          setSaves((n) => n + 1)
        }}
        placeholder={multiline ? 'Adicionar uma descrição' : 'Dê um nome ao projeto'}
        multiline={multiline}
        size={size}
        validate={validate ? (multiline ? checkDescription : checkName) : undefined}
        submitOnBlur={submitOnBlur}
        showActions={showActions}
        maxLength={multiline ? undefined : 60}
        disabled={disabled}
      />
      <p className="border-t border-border pt-3 text-xs text-fg-subtle">
        {saves === 0 ? 'Clique no texto, ou use Tab e Enter, para editar.' : saves === 1 ? '1 alteração salva' : `${saves} alterações salvas`}
      </p>
    </div>
  )
}

export const editableDefinition = defineComponent<EditableDemoProps>({
  id: 'editable',
  name: 'Texto editável',
  term: 'Inline edit',
  description:
    'Texto que vira campo no próprio lugar: clique ou pressione Enter para editar, Enter salva e Esc cancela. Tem versão de várias linhas, validação antes de salvar e um texto de exemplo quando está vazio.',
  category: 'inputs',
  tags: ['edição no lugar', 'renomear', 'título', 'descrição', 'validação', 'inline edit', 'editable'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Editable.tsx', path: 'components/editable/Editable.tsx' }],
  reference: { label: 'Ark UI: Editable', url: 'https://ark-ui.com/react/docs/components/editable' },
  defaultProps: { multiline: false, size: 'lg', validate: true, submitOnBlur: true, showActions: false, empty: false, showLabel: false, disabled: false },
  controls: {
    multiline: { type: 'boolean', label: 'Várias linhas', description: 'Enter quebra a linha; Ctrl+Enter salva' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    validate: { type: 'boolean', label: 'Validar antes de salvar' },
    submitOnBlur: { type: 'boolean', label: 'Salvar ao sair do campo' },
    showActions: { type: 'boolean', label: 'Botões Salvar e Cancelar', description: 'Sempre aparecem em várias linhas' },
    empty: { type: 'boolean', label: 'Começar vazio' },
    showLabel: { type: 'boolean', label: 'Mostrar o rótulo' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Título do projeto', props: {} },
    { name: 'Descrição em várias linhas', props: { multiline: true, size: 'sm', showLabel: true } },
    { name: 'Vazio, com texto de exemplo', props: { multiline: true, size: 'sm', empty: true, showLabel: true } },
    { name: 'Com botões', props: { size: 'md', showActions: true, submitOnBlur: false } },
  ],
  states: [
    { name: 'Com texto', props: {} },
    { name: 'Vazio', props: { empty: true } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  Preview: (props) => <EditableDemo key={`${props.multiline}-${props.empty}`} {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { Editable } from './Editable'\n\n` +
    `const [${p.multiline ? 'descricao, setDescricao' : 'nome, setNome'}] = useState(${p.empty ? "''" : `'${p.multiline ? DESCRIPTION.replace('\n', '\\n') : NAME}'`})\n\n` +
    jsx(
      'Editable',
      {
        label: p.multiline ? 'Descrição' : 'Nome do projeto',
        showLabel: p.showLabel,
        value: raw(p.multiline ? 'descricao' : 'nome'),
        onValueChange: raw(p.multiline ? 'setDescricao' : 'setNome'),
        placeholder: p.multiline ? 'Adicionar uma descrição' : 'Dê um nome ao projeto',
        multiline: p.multiline,
        size: p.size,
        validate: p.validate
          ? raw(p.multiline ? "(v) => (v.length > 280 ? 'Use no máximo 280 caracteres.' : undefined)" : "(v) => (v.length < 3 ? 'Use pelo menos 3 letras no nome.' : undefined)")
          : undefined,
        submitOnBlur: p.submitOnBlur,
        showActions: p.showActions,
        disabled: p.disabled,
      },
      { defaults: { size: 'md', submitOnBlur: true }, multiline: true },
    ),
  a11y: [
    'Para ler, o texto é um botão: Tab chega nele, e Enter, Espaço ou um clique abrem a edição. O nome lido junta o rótulo e o valor (“Nome do projeto: Campanha de Dia dos Pais. Editar”).',
    'Na edição, o campo tem rótulo e recebe o foco com o texto selecionado. Enter salva e Esc cancela; em várias linhas, Enter quebra a linha e Ctrl+Enter (⌘+Enter no Mac) salva.',
    'Se a validação falhar, o erro aparece com ícone, o campo fica com aria-invalid e o foco continua nele, sem perder o que foi digitado.',
    'Ao salvar ou cancelar pelo teclado, o foco volta para o texto, e “Alteração salva” é anunciado sem interromper.',
  ],
})
