import { defineComponent, options, toneOptions, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Checkbox } from './Checkbox'
import { RadioGroup } from '../radio-group/RadioGroup'
import { Switch, type SwitchColor, type SwitchSize } from '../switch/Switch'
import source from './Checkbox.tsx?raw'
import radioSource from '../radio-group/RadioGroup.tsx?raw'
import switchSource from '../switch/Switch.tsx?raw'

interface CheckboxDemoProps {
  label: string
  description: string
  size: 'sm' | 'md'
  mode: 'single' | 'group'
  disabled: boolean
  invalid: boolean
}

const perms = ['Read', 'Write', 'Deploy']

export const checkboxDefinition = defineComponent<CheckboxDemoProps>({
  id: 'checkbox',
  name: 'Checkbox',
  description: 'Native checkbox restyled with brand tokens, with description text and a true indeterminate state for parent rows.',
  category: 'checkboxes',
  tags: ['form', 'boolean', 'indeterminate', 'select all'],
  addedAt: '2026-11-14T10:20:00Z',
  files: [{ name: 'Checkbox.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Checkbox (mixed)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
  defaultProps: { label: 'Email me release notes', description: 'One email per release. No marketing.', size: 'md', mode: 'single', disabled: false, invalid: false },
  controls: {
    mode: { type: 'segmented', label: 'Demo', options: [{ value: 'single', label: 'Single' }, { value: 'group', label: 'Parent + children' }] },
    label: { type: 'text', label: 'Label' },
    description: { type: 'text', label: 'Description' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md') },
    disabled: { type: 'boolean', label: 'Disabled' },
    invalid: { type: 'boolean', label: 'Invalid' },
  },
  variants: [
    { name: 'With description', props: { mode: 'single' } },
    { name: 'Indeterminate parent', props: { mode: 'group' } },
    { name: 'Label only', props: { mode: 'single', description: '' } },
  ],
  Preview: ({ label, description, size, mode, disabled, invalid }) => {
    const [checked, setChecked] = useSyncedState(false)
    const [selected, setSelected] = useSyncedState<string[]>(['Read'])
    if (mode === 'single')
      return (
        <Checkbox checked={checked} onCheckedChange={setChecked} label={label} description={description || undefined} size={size} disabled={disabled} invalid={invalid} />
      )
    const all = selected.length === perms.length
    return (
      <div className="flex flex-col gap-3">
        <Checkbox
          label="All permissions"
          size={size}
          disabled={disabled}
          checked={all}
          indeterminate={!all && selected.length > 0}
          onCheckedChange={(v) => setSelected(v ? perms : [])}
        />
        <div className="ml-6 flex flex-col gap-2.5 border-l border-border pl-4">
          {perms.map((p) => (
            <Checkbox
              key={p}
              label={p}
              size={size}
              disabled={disabled}
              checked={selected.includes(p)}
              onCheckedChange={(v) => setSelected((s) => (v ? [...s, p] : s.filter((x) => x !== p)))}
            />
          ))}
        </div>
      </div>
    )
  },
  usage: (p) =>
    `import { Checkbox } from './Checkbox'\n\n` +
    (p.mode === 'group'
      ? jsx('Checkbox', { label: 'All permissions', checked: raw('all'), indeterminate: raw('some && !all'), onCheckedChange: raw('toggleAll') }, { multiline: true })
      : jsx(
          'Checkbox',
          { label: p.label, description: p.description || undefined, size: p.size, checked: raw('checked'), onCheckedChange: raw('setChecked'), disabled: p.disabled, invalid: p.invalid },
          { defaults: { size: 'md' }, multiline: true },
        )),
  a11y: ['Native input — Space toggles, form submission works, indeterminate is exposed as aria-checked="mixed".'],
})

interface RadioDemoProps {
  variant: 'default' | 'cards'
  orientation: 'vertical' | 'horizontal'
  withDescriptions: boolean
  disabled: boolean
}

const plans = [
  { value: 'hobby', label: 'Hobby', description: 'Personal projects, 1 seat', meta: 'Free' },
  { value: 'pro', label: 'Pro', description: 'Unlimited projects, 5 seats', meta: '$20/mo' },
  { value: 'team', label: 'Team', description: 'SSO, audit log, roles', meta: '$60/mo' },
]

export const radioDefinition = defineComponent<RadioDemoProps>({
  id: 'radio-group',
  name: 'Radio Group',
  description: 'Fieldset of native radios with a card variant for plan pickers — arrow keys move selection like the platform.',
  category: 'radio-groups',
  tags: ['form', 'single choice', 'plan picker', 'cards', 'fieldset'],
  addedAt: '2026-11-14T10:22:00Z',
  files: [{ name: 'RadioGroup.tsx', source: radioSource }],
  reference: { label: 'WAI-ARIA APG — Radio Group', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { variant: 'cards', orientation: 'vertical', withDescriptions: true, disabled: false },
  controls: {
    variant: { type: 'segmented', label: 'Variant', options: options('default', 'cards') },
    orientation: { type: 'segmented', label: 'Orientation', options: options('vertical', 'horizontal') },
    withDescriptions: { type: 'boolean', label: 'Descriptions' },
    disabled: { type: 'boolean', label: 'Disabled' },
  },
  variants: [
    { name: 'Plan cards', props: { variant: 'cards', orientation: 'vertical' } },
    { name: 'Inline', props: { variant: 'default', orientation: 'horizontal', withDescriptions: false } },
    { name: 'Stacked list', props: { variant: 'default', orientation: 'vertical' } },
  ],
  Preview: ({ variant, orientation, withDescriptions, disabled }) => {
    const [value, setValue] = useSyncedState('pro')
    return (
      <RadioGroup
        className={orientation === 'horizontal' && variant === 'cards' ? 'w-[min(640px,100%)]' : 'w-80 max-w-full'}
        label="Plan"
        variant={variant}
        orientation={orientation}
        disabled={disabled}
        value={value}
        onValueChange={setValue}
        options={plans.map((p) => ({ ...p, description: withDescriptions ? p.description : undefined, meta: variant === 'cards' ? p.meta : undefined }))}
      />
    )
  },
  usage: (p) =>
    `import { RadioGroup } from './RadioGroup'\n\n` +
    jsx('RadioGroup', { label: 'Plan', options: raw('plans'), value: raw('plan'), onValueChange: raw('setPlan'), variant: p.variant, orientation: p.orientation, disabled: p.disabled }, { defaults: { variant: 'default', orientation: 'vertical' } }),
  a11y: ['<fieldset>/<legend> name the group; native radios provide arrow-key roving.', 'Card variant shows a focus ring on the whole card via :has(:focus-visible).'],
})

interface SwitchDemoProps {
  label: string
  description: string
  size: SwitchSize
  color: SwitchColor
  labelPosition: 'start' | 'end'
  disabled: boolean
}

export const switchDefinition = defineComponent<SwitchDemoProps>({
  id: 'switch',
  name: 'Switch',
  description: 'Immediate on/off control with three sizes, semantic colours and start/end label placement.',
  category: 'switches',
  tags: ['toggle', 'settings', 'boolean'],
  addedAt: '2026-11-14T10:24:00Z',
  files: [{ name: 'Switch.tsx', source: switchSource }],
  reference: { label: 'WAI-ARIA APG — Switch', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/' },
  defaultProps: { label: 'Deploy previews', description: 'Build every pull request automatically.', size: 'md', color: 'primary', labelPosition: 'end', disabled: false },
  controls: {
    label: { type: 'text', label: 'Label' },
    description: { type: 'text', label: 'Description' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg') },
    color: { type: 'color', label: 'Colour', options: toneOptions('primary', 'success', 'warning', 'error', 'accent') },
    labelPosition: { type: 'segmented', label: 'Label position', options: options('start', 'end') },
    disabled: { type: 'boolean', label: 'Disabled' },
  },
  variants: [
    { name: 'Settings row', props: { labelPosition: 'start' } },
    { name: 'Success colour', props: { color: 'success', label: 'Healthy checks only', description: '' } },
    { name: 'Small', props: { size: 'sm', description: '' } },
  ],
  states: [
    { name: 'Default', props: {} },
    { name: 'Disabled', props: { disabled: true } },
  ],
  Preview: ({ label, description, size, color, labelPosition, disabled }) => {
    const [on, setOn] = useSyncedState(true)
    return (
      <Switch
        className={labelPosition === 'start' ? 'w-80 max-w-full' : ''}
        checked={on}
        onCheckedChange={setOn}
        label={label || undefined}
        aria-label={label || 'Toggle'}
        description={description || undefined}
        size={size}
        color={color}
        labelPosition={labelPosition}
        disabled={disabled}
      />
    )
  },
  usage: (p) =>
    `import { Switch } from './Switch'\n\n` +
    jsx(
      'Switch',
      { checked: raw('enabled'), onCheckedChange: raw('setEnabled'), label: p.label, description: p.description || undefined, size: p.size, color: p.color, labelPosition: p.labelPosition, disabled: p.disabled },
      { defaults: { size: 'md', color: 'primary', labelPosition: 'end' }, multiline: true },
    ),
  a11y: ['role="switch" + aria-checked; Space and Enter toggle.', 'State changes apply immediately — use a Checkbox when the change needs a submit.'],
})
