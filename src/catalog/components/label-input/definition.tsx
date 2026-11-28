import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { LabelInput } from './LabelInput'

interface LabelInputDemoProps {
  label: string
  initial: string
  hint: string
  error: string
  type: 'text' | 'email' | 'password'
  disabled: boolean
}

function LabelInputDemo({ label, initial, hint, error, type, disabled }: LabelInputDemoProps) {
  const [value, setValue] = useState(initial)
  return (
    <div className="w-full max-w-sm">
      <LabelInput key={initial} label={label} type={type} value={value} onChange={(e) => setValue(e.target.value)} hint={hint || undefined} error={error || undefined} disabled={disabled} />
    </div>
  )
}

export const labelInputDefinition = defineComponent<LabelInputDemoProps>({
  id: 'label-input',
  name: 'Rótulo flutuante',
  term: 'Floating label',
  description: 'Campo de texto em que o rótulo começa dentro da caixa e sobe para a borda quando a pessoa clica ou digita. Tem texto de apoio e mensagem de erro ligados ao campo.',
  category: 'inputs',
  tags: ['rótulo flutuante', 'campo', 'input', 'floating label', 'formulário', 'texto'],
  addedAt: '2026-11-26T12:20:00Z',
  files: [{ name: 'LabelInput.tsx', path: 'components/label-input/LabelInput.tsx' }],
  reference: { label: 'W3C: rótulos de formulário', url: 'https://www.w3.org/WAI/tutorials/forms/labels/' },
  defaultProps: { label: 'E-mail', initial: '', hint: 'Usamos só para enviar o recibo.', error: '', type: 'email', disabled: false },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    initial: { type: 'text', label: 'Valor inicial' },
    hint: { type: 'text', label: 'Texto de apoio' },
    error: { type: 'text', label: 'Mensagem de erro', description: 'Se tiver texto, o campo fica inválido' },
    type: {
      type: 'segmented',
      label: 'Tipo',
      options: [
        { value: 'text', label: 'Texto' },
        { value: 'email', label: 'E-mail' },
        { value: 'password', label: 'Senha' },
      ],
    },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Vazio', props: {} },
    { name: 'Preenchido', props: { initial: 'ana@exemplo.com' } },
    { name: 'Senha', props: { label: 'Senha', type: 'password', hint: 'Mínimo de 8 caracteres.' } },
  ],
  states: [
    { name: 'Com erro', props: { initial: 'ana@exemplo', error: 'Esse e-mail parece incompleto.' } },
    { name: 'Desativado', props: { initial: 'ana@exemplo.com', disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <LabelInputDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { LabelInput } from './LabelInput'\n\nconst [email, setEmail] = useState('${p.initial}')\n\n` +
    jsx('LabelInput', { label: p.label, type: p.type, value: raw('email'), onChange: raw('(e) => setEmail(e.target.value)'), hint: p.hint || undefined, error: p.error || undefined, disabled: p.disabled }, { defaults: { disabled: false } }),
  a11y: [
    'O rótulo é um <label> de verdade ligado ao campo: o leitor de tela o anuncia ao entrar, mesmo depois de ele subir para a borda.',
    'O texto de apoio e o erro são lidos junto com o campo; o erro também é anunciado na hora em que aparece e marca o campo como inválido.',
    'Com movimento reduzido, o rótulo muda de posição sem deslizar.',
  ],
})
