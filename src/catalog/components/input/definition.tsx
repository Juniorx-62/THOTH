import { AtSign, Search } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Field, TextField, type InputSize } from './Input'
import { OtpInput } from '../otp-input/OtpInput'
import source from './Input.tsx?raw'
import otpSource from '../otp-input/OtpInput.tsx?raw'

interface InputDemoProps {
  label: string
  placeholder: string
  hint: string
  error: string
  size: InputSize
  leading: 'none' | 'icon' | 'text'
  required: boolean
  disabled: boolean
  readOnly: boolean
}

export const inputDefinition = defineComponent<InputDemoProps>({
  id: 'text-field',
  name: 'Text Field',
  description: 'Labelled input with hint, inline error, leading adornment and three sizes — fully wired for screen readers.',
  category: 'inputs',
  tags: ['form', 'input', 'validation', 'label', 'textarea'],
  addedAt: '2026-11-14T10:10:00Z',
  files: [{ name: 'Input.tsx', source }],
  reference: { label: 'GOV.UK Design System — Text input', url: 'https://design-system.service.gov.uk/components/text-input/' },
  defaultProps: {
    label: 'Email address',
    placeholder: 'you@company.com',
    hint: 'We only use it for sign-in links.',
    error: '',
    size: 'md',
    leading: 'icon',
    required: true,
    disabled: false,
    readOnly: false,
  },
  controls: {
    label: { type: 'text', label: 'Label' },
    placeholder: { type: 'text', label: 'Placeholder' },
    hint: { type: 'text', label: 'Hint' },
    error: { type: 'text', label: 'Error message', placeholder: 'Leave empty for valid state' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg') },
    leading: { type: 'segmented', label: 'Leading', options: options('none', 'icon', 'text') },
    required: { type: 'boolean', label: 'Required' },
    disabled: { type: 'boolean', label: 'Disabled' },
    readOnly: { type: 'boolean', label: 'Read only' },
  },
  variants: [
    { name: 'Default', props: {} },
    { name: 'Error', props: { error: 'Enter an email address like name@example.com' } },
    { name: 'Search', props: { label: 'Search', placeholder: 'Search components…', hint: '', leading: 'icon', required: false } },
    { name: 'URL prefix', props: { label: 'Website', placeholder: 'thoth.dev', leading: 'text', hint: '', required: false } },
  ],
  states: [
    { name: 'Default', props: {} },
    { name: 'Invalid', props: { error: 'This field is required' } },
    { name: 'Disabled', props: { disabled: true } },
    { name: 'Read only', props: { readOnly: true } },
  ],
  Preview: ({ label, placeholder, hint, error, size, leading, required, disabled, readOnly }) => {
    const [value, setValue] = useSyncedState(readOnly ? 'ada@thoth.dev' : '')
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
        leading={
          leading === 'icon' ? (
            label.toLowerCase().includes('search') ? <Search /> : <AtSign />
          ) : leading === 'text' ? (
            <span className="font-mono text-xs">https://</span>
          ) : undefined
        }
        style={leading === 'text' ? { paddingLeft: '4.25rem' } : undefined}
      />
    )
  },
  usage: (p) =>
    `import { TextField } from './Input'\n\n` +
    jsx(
      'TextField',
      {
        label: p.label,
        placeholder: p.placeholder,
        hint: p.hint || undefined,
        error: p.error || undefined,
        inputSize: p.size,
        leading: p.leading === 'icon' ? raw('<AtSign />') : undefined,
        required: p.required,
        disabled: p.disabled,
        readOnly: p.readOnly,
        value: raw('value'),
        onChange: raw('(e) => setValue(e.target.value)'),
      },
      { defaults: { inputSize: 'md' }, multiline: true },
    ),
  a11y: [
    'Label is a real <label for>; hint and error are linked with aria-describedby.',
    'Errors set aria-invalid and are shown with an icon, not colour alone.',
  ],
})

interface OtpDemoProps {
  length: number
  groupSize: number
  mode: 'numeric' | 'alphanumeric'
  invalid: boolean
}

export const otpDefinition = defineComponent<OtpDemoProps>({
  id: 'otp-input',
  name: 'One-time Code',
  description: 'Segmented verification-code input with auto-advance, backspace navigation and full-code paste.',
  category: 'inputs',
  tags: ['otp', '2fa', 'verification', 'auth', 'paste'],
  addedAt: '2026-11-14T10:12:00Z',
  files: [{ name: 'OtpInput.tsx', source: otpSource }],
  reference: { label: 'web.dev — SMS OTP form best practices', url: 'https://web.dev/articles/sms-otp-form' },
  defaultProps: { length: 6, groupSize: 3, mode: 'numeric', invalid: false },
  controls: {
    length: { type: 'number', label: 'Length', min: 4, max: 8 },
    groupSize: { type: 'number', label: 'Group size', min: 0, max: 4, description: '0 removes the divider' },
    mode: { type: 'segmented', label: 'Characters', options: options('numeric', 'alphanumeric') },
    invalid: { type: 'boolean', label: 'Invalid' },
  },
  variants: [
    { name: 'Six digits', props: { length: 6, groupSize: 3 } },
    { name: 'Four digits', props: { length: 4, groupSize: 0 } },
    { name: 'Recovery code', props: { length: 8, groupSize: 4, mode: 'alphanumeric' } },
  ],
  Preview: ({ length, groupSize, mode, invalid }) => {
    const [value, setValue] = useSyncedState('')
    const [done, setDone] = useSyncedState(false)
    return (
      <Field label="Verification code" hint={done ? `Complete: ${value}` : 'Paste the whole code or type it.'} error={invalid ? 'That code has expired.' : undefined}>
        {() => (
          <OtpInput
            length={length}
            groupSize={groupSize}
            mode={mode}
            invalid={invalid}
            value={value}
            onValueChange={(v) => {
              setValue(v)
              setDone(false)
            }}
            onComplete={() => setDone(true)}
          />
        )}
      </Field>
    )
  },
  usage: (p) =>
    `import { OtpInput } from './OtpInput'\n\n` +
    jsx(
      'OtpInput',
      { length: p.length, groupSize: p.groupSize, mode: p.mode, invalid: p.invalid, value: raw('code'), onValueChange: raw('setCode'), onComplete: raw('verify') },
      { defaults: { length: 6, groupSize: 3, mode: 'numeric' } },
    ),
  a11y: ['Grouped with role="group" and a label; each cell announces "Character n of N".', 'First cell sets autocomplete="one-time-code" for SMS autofill.'],
})

