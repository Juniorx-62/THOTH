import { useEffect, useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AtIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Field, TextField, type InputSize } from './Input'
import { OtpInput } from '../otp-input/OtpInput'

interface InputDemoProps {
  label: string
  placeholder: string
  hint: string
  error: string
  size: InputSize
  leading: 'none' | 'icon'
  affix: 'none' | 'prefix' | 'suffix' | 'both'
  maxLength: number
  required: boolean
  disabled: boolean
  readOnly: boolean
}

export const inputDefinition = defineComponent<InputDemoProps>({
  id: 'text-field',
  name: 'Campo de texto',
  term: 'Text field',
  description: 'Campo para digitar texto, com rótulo, texto de ajuda, mensagem de erro, ícone, texto fixo antes ou depois e contador de caracteres. Já vem preparado para leitores de tela.',
  category: 'inputs',
  tags: ['formulário', 'validação', 'rótulo', 'contador', 'prefixo', 'sufixo', 'input', 'textarea'],
  addedAt: '2026-11-14T10:10:00Z',
  files: [{ name: 'Input.tsx', path: 'components/input/Input.tsx' }],
  reference: { label: 'GOV.UK Design System: campo de texto', url: 'https://design-system.service.gov.uk/components/text-input/' },
  defaultProps: {
    label: 'E-mail',
    placeholder: 'voce@empresa.com.br',
    hint: 'Usamos só para enviar links de acesso.',
    error: '',
    size: 'md',
    leading: 'icon',
    affix: 'none',
    maxLength: 0,
    required: true,
    disabled: false,
    readOnly: false,
  },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    placeholder: { type: 'text', label: 'Texto de exemplo' },
    hint: { type: 'text', label: 'Texto de ajuda' },
    error: { type: 'text', label: 'Mensagem de erro', placeholder: 'Deixe vazio para o campo ficar válido' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    leading: { type: 'segmented', label: 'Ícone no início', options: options('none', 'icon') },
    affix: { type: 'segmented', label: 'Prefixo / sufixo', options: options('none', 'prefix', 'suffix', 'both'), description: 'Texto fixo antes ou depois do valor' },
    maxLength: { type: 'number', label: 'Limite de caracteres', min: 0, max: 200, step: 5, description: '0 = sem contador' },
    required: { type: 'boolean', label: 'Obrigatório' },
    disabled: { type: 'boolean', label: 'Desativado' },
    readOnly: { type: 'boolean', label: 'Somente leitura' },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Erro', props: { error: 'Digite um e-mail no formato nome@exemplo.com.br' } },
    { name: 'Busca', props: { label: 'Busca', placeholder: 'Buscar componentes…', hint: '', leading: 'icon', required: false } },
    { name: 'Prefixo e sufixo', props: { label: 'Endereço do espaço de trabalho', placeholder: 'minha-loja', leading: 'none', affix: 'both', hint: 'Letras, números e hífens.', required: false } },
    { name: 'Contador de caracteres', props: { label: 'Nome de exibição', placeholder: 'Como os outros veem você', leading: 'none', maxLength: 30, hint: 'Aparece nos comentários e nas avaliações.', required: false } },
  ],
  states: [
    { name: 'Normal', props: {} },
    { name: 'Inválido', props: { error: 'Este campo é obrigatório' } },
    { name: 'Desativado', props: { disabled: true } },
    { name: 'Somente leitura', props: { readOnly: true } },
  ],
  Preview: ({ label, placeholder, hint, error, size, leading, affix, maxLength, required, disabled, readOnly }) => {
    const [value, setValue] = useSyncedState(readOnly ? 'ana@thoth.dev' : '')
    return (
      <TextField
        className="w-80 max-w-full"
        label={label}
        placeholder={placeholder}
        hint={hint || undefined}
        error={error || undefined}
        inputSize={size}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        leading={leading === 'icon' ? label.toLowerCase().includes('busca') ? <HugeiconsIcon icon={Search01Icon} aria-hidden /> : <HugeiconsIcon icon={AtIcon} aria-hidden /> : undefined}
        prefix={affix === 'prefix' || affix === 'both' ? 'https://' : undefined}
        suffix={affix === 'suffix' || affix === 'both' ? '.thoth.dev' : undefined}
        maxLength={maxLength > 0 ? maxLength : undefined}
        showCount={maxLength > 0}
      />
    )
  },
  usage: (p) =>
    (p.leading === 'icon' ? `import { HugeiconsIcon } from '@hugeicons/react'\nimport { AtIcon } from '@hugeicons/core-free-icons'\n` : '') +
    `import { TextField } from './Input'\n\n` +
    jsx(
      'TextField',
      {
        label: p.label,
        placeholder: p.placeholder,
        hint: p.hint || undefined,
        error: p.error || undefined,
        inputSize: p.size,
        leading: p.leading === 'icon' ? raw('<HugeiconsIcon icon={AtIcon} aria-hidden />') : undefined,
        prefix: p.affix === 'prefix' || p.affix === 'both' ? 'https://' : undefined,
        suffix: p.affix === 'suffix' || p.affix === 'both' ? '.thoth.dev' : undefined,
        maxLength: p.maxLength > 0 ? p.maxLength : undefined,
        showCount: p.maxLength > 0 ? true : undefined,
        required: p.required,
        disabled: p.disabled,
        readOnly: p.readOnly,
        value: raw('value'),
        onChange: raw('(e) => setValue(e.target.value)'),
      },
      { defaults: { inputSize: 'md' }, multiline: true },
    ),
  a11y: [
    'O rótulo é um <label for> de verdade; o texto de ajuda e o erro ficam ligados ao campo por aria-describedby.',
    'Erros ativam aria-invalid e aparecem com ícone, não só com cor.',
    'Prefixo e sufixo são textos fixos, fora do valor, e entram na descrição do campo: "https:// … .thoth.dev" é lido junto.',
    'O contador é visual; um aviso discreto (aria-live="polite") só fala "Restam n caracteres" quando o limite está perto.',
  ],
})

interface OtpDemoProps {
  length: number
  groupSize: number
  mode: 'numeric' | 'alphanumeric'
  invalid: boolean
  verify: boolean
}

export const otpDefinition = defineComponent<OtpDemoProps>({
  id: 'otp-input',
  name: 'Código de verificação',
  term: 'OTP input',
  description: 'Campo para digitar um código de verificação, uma casa por caractere. Avança sozinho, volta com Backspace, aceita colar o código inteiro e mostra verificação, erro e sucesso.',
  category: 'inputs',
  tags: ['código', 'verificação', 'autenticação', 'colar', 'otp', '2fa'],
  addedAt: '2026-11-14T10:12:00Z',
  files: [{ name: 'OtpInput.tsx', path: 'components/otp-input/OtpInput.tsx' }],
  reference: { label: 'web.dev: boas práticas para códigos enviados por SMS', url: 'https://web.dev/articles/sms-otp-form' },
  defaultProps: { length: 6, groupSize: 3, mode: 'numeric', invalid: false, verify: true },
  controls: {
    length: { type: 'number', label: 'Tamanho do código', min: 4, max: 8 },
    groupSize: { type: 'number', label: 'Casas por grupo', min: 0, max: 4, description: '0 remove o separador' },
    mode: { type: 'segmented', label: 'Caracteres', options: options('numeric', 'alphanumeric') },
    invalid: { type: 'boolean', label: 'Inválido' },
    verify: { type: 'boolean', label: 'Simular verificação', description: 'Ao completar, verifica: sucesso com o código de exemplo, erro com qualquer outro' },
  },
  variants: [
    { name: 'Seis dígitos', props: { length: 6, groupSize: 3 } },
    { name: 'Quatro dígitos', props: { length: 4, groupSize: 0 } },
    { name: 'Código de recuperação', props: { length: 8, groupSize: 4, mode: 'alphanumeric' } },
  ],
  Preview: ({ length, groupSize, mode, invalid, verify }) => {
    const [value, setValue] = useSyncedState('')
    const [done, setDone] = useSyncedState(false)
    const [status, setStatus] = useSyncedState<'idle' | 'verifying' | 'error' | 'success'>('idle')
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])
    const expected = '123456'.slice(0, length).padEnd(length, '7')
    return (
      <Field label="Código de verificação" hint={verify ? `Código de exemplo: ${expected}` : done ? `Completo: ${value}` : 'Cole o código inteiro ou digite.'} error={invalid ? 'Esse código expirou.' : undefined}>
        {() => (
          <OtpInput
            length={length}
            groupSize={groupSize}
            mode={mode}
            invalid={invalid}
            status={verify ? status : 'idle'}
            value={value}
            onValueChange={(v) => {
              setValue(v)
              setDone(false)
              if (status === 'error') setStatus('idle')
            }}
            onComplete={(code) => {
              setDone(true)
              if (!verify) return
              setStatus('verifying')
              clearTimeout(timer.current)
              timer.current = setTimeout(() => setStatus(code === expected ? 'success' : 'error'), 900)
            }}
          />
        )}
      </Field>
    )
  },
  usage: (p) =>
    `import { OtpInput } from './OtpInput'\n\n` +
    jsx(
      'OtpInput',
      { length: p.length, groupSize: p.groupSize, mode: p.mode, invalid: p.invalid, status: p.verify ? raw('status') : undefined, value: raw('code'), onValueChange: raw('setCode'), onComplete: raw('verify') },
      { defaults: { length: 6, groupSize: 3, mode: 'numeric' } },
    ),
  a11y: [
    'As casas ficam num role="group" com rótulo, e cada uma é anunciada como "Caractere n de N".',
    'A primeira casa usa autocomplete="one-time-code", para o celular preencher sozinho o código recebido por SMS.',
    'As mudanças de status são lidas por um aviso discreto (aria-live="polite"). Durante a verificação, o grupo fica aria-busy e as casas, somente leitura. No erro, o foco volta para a primeira casa, e o tremor não acontece com movimento reduzido.',
  ],
})

