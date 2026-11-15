import { Building2, Cloud, Server, Users } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { NumberField } from './NumberField'
import { Slider } from '../slider/Slider'
import { PasswordField } from '../password-field/PasswordField'
import { MoneyInput } from '../money-input/MoneyInput'
import { ChoiceCards } from '../choice-cards/ChoiceCards'
import source from './NumberField.tsx?raw'
import sliderSource from '../slider/Slider.tsx?raw'
import passwordSource from '../password-field/PasswordField.tsx?raw'
import moneySource from '../money-input/MoneyInput.tsx?raw'
import choiceSource from '../choice-cards/ChoiceCards.tsx?raw'

const ADDED = '2026-11-15T18:30:00Z'

/* ---------------------------------------------------------------------- */

interface NumberDemoProps {
  value: number
  min: number
  max: number
  step: number
  decimals: number
  suffix: string
}

export const numberFieldDefinition = defineComponent<NumberDemoProps>({
  id: 'number-field',
  name: 'Number Field',
  description: 'A spinbutton: type freely, step with ↑/↓ (Shift ×10), jump with Home/End, and hold −/+ to repeat. Clamped and formatted on commit.',
  category: 'inputs',
  tags: ['stepper', 'spinbutton', 'quantity', 'numeric', 'keyboard'],
  addedAt: ADDED,
  files: [{ name: 'NumberField.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Spinbutton', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/' },
  defaultProps: { value: 10, min: 1, max: 500, step: 1, decimals: 0, suffix: 'seats' },
  controls: {
    value: { type: 'number', label: 'Value', min: 0, max: 500 },
    min: { type: 'number', label: 'Min', min: 0, max: 100 },
    max: { type: 'number', label: 'Max', min: 10, max: 1000, step: 10 },
    step: { type: 'number', label: 'Step', min: 0.1, max: 50, step: 0.1 },
    decimals: { type: 'number', label: 'Decimals', min: 0, max: 3 },
    suffix: { type: 'text', label: 'Suffix' },
  },
  variants: [
    { name: 'Seats', props: {} },
    { name: 'Storage (decimals)', props: { value: 2.5, min: 0.5, max: 64, step: 0.5, decimals: 1, suffix: 'TB' } },
    { name: 'Percentage', props: { value: 20, min: 0, max: 100, step: 5, suffix: '%' } },
  ],
  Preview: ({ value, min, max, step, decimals, suffix }) => {
    const [v, setV] = useSyncedState(value)
    return (
      <NumberField
        className="w-56"
        label="Quantity"
        value={v}
        onValueChange={setV}
        min={min}
        max={max}
        step={step}
        decimals={decimals}
        suffix={suffix || undefined}
        hint={`Between ${min} and ${max}`}
      />
    )
  },
  usage: (p) =>
    `import { NumberField } from './NumberField'\n\n` +
    jsx('NumberField', { label: 'Seats', value: raw('seats'), onValueChange: raw('setSeats'), min: p.min, max: p.max, step: p.step, decimals: p.decimals, suffix: p.suffix || undefined }, { defaults: { step: 1, decimals: 0 }, multiline: true }),
  a11y: [
    'role="spinbutton" with aria-valuenow/min/max and a valuetext that includes the unit.',
    '↑/↓ step, Shift+↑/↓ and PageUp/PageDown ×10, Home/End to the limits, Enter commits typed text.',
    'The −/+ buttons are pointer helpers outside the tab order; the keyboard path is the input itself.',
  ],
})

/* ---------------------------------------------------------------------- */

interface SliderDemoProps {
  value: number
  min: number
  max: number
  step: number
  unit: string
  marks: boolean
}

export const sliderDefinition = defineComponent<SliderDemoProps>({
  id: 'slider',
  name: 'Slider',
  description: 'Native range input with a filled track, a live readout and labelled marks — keyboard, touch and screen readers work out of the box.',
  category: 'inputs',
  tags: ['range', 'volume', 'threshold', 'native'],
  addedAt: ADDED,
  files: [{ name: 'Slider.tsx', source: sliderSource }],
  reference: { label: 'MDN — <input type="range">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range' },
  defaultProps: { value: 60, min: 0, max: 100, step: 5, unit: '%', marks: true },
  controls: {
    value: { type: 'number', label: 'Value', min: 0, max: 100 },
    step: { type: 'number', label: 'Step', min: 1, max: 25 },
    unit: { type: 'text', label: 'Unit' },
    marks: { type: 'boolean', label: 'Marks' },
  },
  variants: [
    { name: 'Percentage', props: {} },
    { name: 'Fine (step 1)', props: { step: 1, marks: false } },
  ],
  Preview: ({ value, min, max, step, unit, marks }) => {
    const [v, setV] = useSyncedState(value)
    return (
      <Slider
        className="w-[min(320px,100%)]"
        label="Alert threshold"
        value={v}
        onValueChange={setV}
        min={min}
        max={max}
        step={step}
        format={(n) => `${n}${unit}`}
        marks={marks ? [{ value: min, label: `${min}${unit}` }, { value: (min + max) / 2, label: 'Default' }, { value: max, label: `${max}${unit}` }] : undefined}
      />
    )
  },
  usage: (p) =>
    `import { Slider } from './Slider'\n\n` +
    jsx('Slider', { label: 'Alert threshold', value: raw('value'), onValueChange: raw('setValue'), step: p.step, format: raw(`(n) => \`\${n}${p.unit}\``) }, { defaults: { step: 1 }, multiline: true }),
  a11y: ['A real <input type="range">: arrows, PageUp/PageDown, Home/End and touch dragging are native.', 'aria-valuetext reads the formatted value (“60%”), and the readout is an <output> tied to the input.'],
})

/* ---------------------------------------------------------------------- */

interface PasswordDemoProps {
  mode: 'new' | 'current'
  meter: boolean
}

export const passwordFieldDefinition = defineComponent<PasswordDemoProps>({
  id: 'password-field',
  name: 'Password Field',
  description: 'Show/hide toggle, rules that tick off as you type and a strength meter — with the right autocomplete for sign-up versus sign-in.',
  category: 'inputs',
  tags: ['password', 'security', 'validation', 'sign up', 'autocomplete'],
  addedAt: ADDED,
  files: [{ name: 'PasswordField.tsx', source: passwordSource }],
  reference: { label: 'web.dev — Sign-up form best practices', url: 'https://web.dev/articles/sign-up-form-best-practices' },
  defaultProps: { mode: 'new', meter: true },
  controls: {
    mode: { type: 'segmented', label: 'Context', options: options('new', 'current'), description: 'Sign-in hides the rules' },
    meter: { type: 'boolean', label: 'Strength meter' },
  },
  variants: [
    { name: 'Create password', props: { mode: 'new' } },
    { name: 'Sign in', props: { mode: 'current' } },
  ],
  Preview: ({ mode, meter }) => {
    const [v, setV] = useSyncedState('')
    return (
      <PasswordField
        className="w-[min(320px,100%)]"
        label={mode === 'new' ? 'New password' : 'Password'}
        value={v}
        onValueChange={setV}
        autoComplete={mode === 'new' ? 'new-password' : 'current-password'}
        rules={mode === 'new' ? undefined : false}
        meter={mode === 'new' && meter}
      />
    )
  },
  usage: (p) =>
    `import { PasswordField } from './PasswordField'\n\n` +
    jsx(
      'PasswordField',
      { value: raw('password'), onValueChange: raw('setPassword'), autoComplete: p.mode === 'new' ? 'new-password' : 'current-password', rules: p.mode === 'new' ? undefined : false, meter: p.mode === 'new' ? p.meter : undefined },
      { defaults: { autoComplete: 'new-password', meter: true }, multiline: true },
    ),
  a11y: [
    'The toggle is a button with aria-pressed and a label that says what it will do.',
    'Rules are linked with aria-describedby and each one says “met” or “not met”; progress is announced politely.',
    'autocomplete="new-password" lets password managers generate one; sign-in uses current-password.',
  ],
})

/* ---------------------------------------------------------------------- */

interface MoneyDemoProps {
  currency: string
  max: number
  fee: number
}

export const moneyInputDefinition = defineComponent<MoneyDemoProps>({
  id: 'money-input',
  name: 'Money Input',
  description: 'Large amount field that types like a cash register (no decimal separator to get wrong), stores cents, and spells out limits and fees live.',
  category: 'inputs',
  tags: ['currency', 'amount', 'withdrawal', 'payment', 'cents'],
  addedAt: ADDED,
  files: [{ name: 'MoneyInput.tsx', source: moneySource }],
  reference: { label: 'MDN — Intl.NumberFormat (currency)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
  defaultProps: { currency: 'USD', max: 2480, fee: 0.5 },
  controls: {
    currency: { type: 'select', label: 'Currency', options: [
      { value: 'USD', label: 'USD — en-US' },
      { value: 'BRL', label: 'BRL — pt-BR' },
      { value: 'EUR', label: 'EUR — de-DE' },
    ] },
    max: { type: 'number', label: 'Available', min: 10, max: 10000, step: 10 },
    fee: { type: 'number', label: 'Fee', min: 0, max: 10, step: 0.5 },
  },
  variants: [
    { name: 'Withdrawal', props: {} },
    { name: 'Real (BRL)', props: { currency: 'BRL', max: 5000, fee: 3.5 } },
  ],
  Preview: ({ currency, max, fee }) => {
    const [cents, setCents] = useSyncedState(15000)
    const locale = currency === 'BRL' ? 'pt-BR' : currency === 'EUR' ? 'de-DE' : 'en-US'
    return (
      <MoneyInput
        className="w-[min(340px,100%)]"
        label="Withdraw"
        cents={cents}
        onCentsChange={setCents}
        currency={currency}
        locale={locale}
        min={1000}
        max={Math.round(max * 100)}
        fee={Math.round(fee * 100)}
      />
    )
  },
  usage: (p) =>
    `import { MoneyInput } from './MoneyInput'\n\n` +
    jsx('MoneyInput', { label: 'Withdraw', cents: raw('cents'), onCentsChange: raw('setCents'), currency: p.currency, min: 1000, max: Math.round(p.max * 100), fee: Math.round(p.fee * 100) }, { defaults: { currency: 'USD' }, multiline: true }),
  a11y: [
    'The input is named with its currency (“Withdraw in USD”); limits and fees are linked and announced politely.',
    'Delete or Escape clears the amount; pasting “1,234.56” or “1234” both work.',
    'Amounts are integers in cents — never floats.',
  ],
})

/* ---------------------------------------------------------------------- */

interface ChoiceDemoProps {
  set: 'plan' | 'region'
  columns: 1 | 2 | 3
  disabled: boolean
}

export const choiceCardsDefinition = defineComponent<ChoiceDemoProps>({
  id: 'choice-cards',
  name: 'Choice Cards',
  description: 'Radio group as cards for choices that need context — icon, description, a badge, and disabled options that explain why.',
  category: 'radio-groups',
  tags: ['radio', 'plans', 'cards', 'selection', 'onboarding'],
  addedAt: ADDED,
  files: [{ name: 'ChoiceCards.tsx', source: choiceSource }],
  reference: { label: 'WAI-ARIA APG — Radio group', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { set: 'plan', columns: 3, disabled: true },
  controls: {
    set: { type: 'segmented', label: 'Content', options: options('plan', 'region') },
    columns: { type: 'segmented', label: 'Columns', options: [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }] },
    disabled: { type: 'boolean', label: 'One disabled option' },
  },
  variants: [
    { name: 'Workspace type', props: {} },
    { name: 'Region (2 columns)', props: { set: 'region', columns: 2 } },
    { name: 'Stacked', props: { columns: 1 } },
  ],
  layout: 'center',
  Preview: ({ set, columns, disabled }) => {
    const [v, setV] = useSyncedState(set === 'plan' ? 'team' : 'eu')
    const opts =
      set === 'plan'
        ? [
            { value: 'personal', title: 'Personal', description: 'Just you, for side projects.', icon: <Users /> },
            { value: 'team', title: 'Team', description: 'Shared projects and roles.', icon: <Building2 />, badge: 'Recommended' },
            { value: 'enterprise', title: 'Enterprise', description: 'SSO, audit log and SLA.', icon: <Server />, disabledReason: disabled ? 'Talk to sales to enable.' : undefined },
          ]
        : [
            { value: 'us', title: 'United States', description: 'Virginia · lowest latency for the Americas.', icon: <Cloud /> },
            { value: 'eu', title: 'European Union', description: 'Frankfurt · data stays in the EU.', icon: <Cloud />, badge: 'GDPR' },
            { value: 'sa', title: 'South America', description: 'São Paulo.', icon: <Cloud />, disabledReason: disabled ? 'Available from January.' : undefined },
          ]
    return (
      <div className="w-[min(720px,100%)]">
        <ChoiceCards label={set === 'plan' ? 'Workspace type' : 'Data region'} options={opts} value={v} onValueChange={setV} columns={Number(columns) as 1 | 2 | 3} />
      </div>
    )
  },
  usage: (p) =>
    `import { ChoiceCards } from './ChoiceCards'\n\n` +
    jsx('ChoiceCards', { label: 'Workspace type', options: raw('options'), value: raw('type'), onValueChange: raw('setType'), columns: Number(p.columns) }, { defaults: { columns: 2 }, multiline: true }),
  a11y: [
    'A <fieldset> with a <legend> around real radio inputs — arrow keys move and select natively.',
    'The focus ring is drawn on the whole card; disabled options keep their reason linked with aria-describedby.',
  ],
})
