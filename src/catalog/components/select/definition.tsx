import { Globe, Lock, Users } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Field } from '../input/Input'
import { Select } from './Select'
import { Combobox, MultiCombobox, type ComboboxOption } from '../combobox/Combobox'
import source from './Select.tsx?raw'
import comboSource from '../combobox/Combobox.tsx?raw'
import floating from '../_shared/floating.ts?raw'

interface SelectDemoProps {
  size: 'sm' | 'md' | 'lg'
  withIcons: boolean
  withDescriptions: boolean
  disabled: boolean
  invalid: boolean
  placeholder: string
  grouped: boolean
}

const timezones = [
  { value: 'america/sao_paulo', label: 'São Paulo', description: 'UTC−03:00', group: 'Americas' },
  { value: 'america/new_york', label: 'New York', description: 'UTC−05:00', group: 'Americas' },
  { value: 'america/los_angeles', label: 'Los Angeles', description: 'UTC−08:00', group: 'Americas' },
  { value: 'europe/lisbon', label: 'Lisbon', description: 'UTC±00:00', group: 'Europe' },
  { value: 'europe/london', label: 'London', description: 'UTC±00:00', group: 'Europe' },
  { value: 'europe/berlin', label: 'Berlin', description: 'UTC+01:00', group: 'Europe' },
  { value: 'asia/tokyo', label: 'Tokyo', description: 'UTC+09:00', group: 'Asia & Pacific' },
  { value: 'asia/singapore', label: 'Singapore', description: 'UTC+08:00', group: 'Asia & Pacific' },
  { value: 'australia/sydney', label: 'Sydney', description: 'UTC+10:00', group: 'Asia & Pacific' },
]

const visibility = [
  { value: 'private', label: 'Private', description: 'Only you can open it', icon: <Lock /> },
  { value: 'team', label: 'Team', description: 'Everyone in your workspace', icon: <Users /> },
  { value: 'public', label: 'Public', description: 'Anyone with the link', icon: <Globe /> },
  { value: 'archived', label: 'Archived', description: 'Read-only, hidden from lists', disabled: true },
]

export const selectDefinition = defineComponent<SelectDemoProps>({
  id: 'select',
  name: 'Select',
  description: 'Custom listbox that behaves like a native select: typeahead open or closed, option groups, Home/End, disabled options and viewport-aware placement.',
  category: 'selects',
  tags: ['listbox', 'dropdown', 'form', 'keyboard', 'options', 'optgroup', 'typeahead'],
  addedAt: '2026-11-14T10:15:00Z',
  files: [
    { name: 'Select.tsx', source },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Select-only combobox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/' },
  defaultProps: { size: 'md', withIcons: true, withDescriptions: true, disabled: false, invalid: false, placeholder: 'Choose visibility', grouped: false },
  controls: {
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg') },
    withIcons: { type: 'boolean', label: 'Option icons' },
    withDescriptions: { type: 'boolean', label: 'Descriptions' },
    placeholder: { type: 'text', label: 'Placeholder' },
    disabled: { type: 'boolean', label: 'Disabled' },
    invalid: { type: 'boolean', label: 'Invalid' },
    grouped: { type: 'boolean', label: 'Option groups', description: 'Time zones grouped by region' },
  },
  variants: [
    { name: 'Rich options', props: { withIcons: true, withDescriptions: true } },
    { name: 'Grouped', props: { grouped: true, placeholder: 'Choose a time zone' } },
    { name: 'Simple', props: { withIcons: false, withDescriptions: false } },
    { name: 'Compact', props: { size: 'sm', withDescriptions: false } },
  ],
  Preview: ({ size, withIcons, withDescriptions, disabled, invalid, placeholder, grouped }) => {
    const [value, setValue] = useSyncedState<string | null>(null)
    const source = grouped ? timezones : visibility
    const opts = source.map((o) => ({ ...o, icon: withIcons && 'icon' in o ? o.icon : undefined, description: withDescriptions ? o.description : undefined }))
    return (
      <Field
        label={grouped ? 'Time zone' : 'Visibility'}
        hint={grouped ? 'Focus the field and type “l” — repeat it to cycle Los Angeles, Lisbon, London.' : undefined}
        error={invalid ? 'Choose who can see this project.' : undefined}
        className="w-72 max-w-full"
      >
        {(f) => <Select {...f} options={opts} value={value} onValueChange={setValue} size={size} disabled={disabled} invalid={invalid} placeholder={placeholder} />}
      </Field>
    )
  },
  usage: (p) =>
    `import { Select } from './Select'\n\nconst options = [\n  { value: 'private', label: 'Private', description: 'Only you can open it' },\n  { value: 'team', label: 'Team' },\n]\n\n` +
    jsx('Select', { options: raw('options'), value: raw('value'), onValueChange: raw('setValue'), size: p.size, placeholder: p.placeholder, disabled: p.disabled, invalid: p.invalid }, { defaults: { size: 'md' } }),
  a11y: [
    'Keys: ↑ ↓ Home End move, Enter/Space select, Esc closes.',
    'Typing jumps by label: open, it moves the highlight; closed, it changes the value like a native select. Repeating a letter cycles.',
    'Groups are role="group" labelled by their heading, so the region is announced on entry.',
    'Uses aria-activedescendant so focus stays on the trigger.',
  ],
})

const frameworks: ComboboxOption[] = [
  { value: 'react', label: 'React', hint: 'UI library' },
  { value: 'vue', label: 'Vue', hint: 'Framework' },
  { value: 'svelte', label: 'Svelte', hint: 'Compiler' },
  { value: 'solid', label: 'Solid', hint: 'Signals' },
  { value: 'angular', label: 'Angular', hint: 'Framework' },
  { value: 'qwik', label: 'Qwik', hint: 'Resumable' },
  { value: 'preact', label: 'Preact', hint: '3 kB' },
  { value: 'lit', label: 'Lit', hint: 'Web components' },
]

interface ComboDemoProps {
  multiple: boolean
  allowCreate: boolean
  disabled: boolean
  placeholder: string
}

export const comboboxDefinition = defineComponent<ComboDemoProps>({
  id: 'combobox',
  name: 'Combobox',
  description: 'Searchable select with list autocomplete, clear button and optional “create” row — or multi-select with checkboxes, a count and Clear.',
  category: 'selects',
  tags: ['autocomplete', 'search', 'filter', 'typeahead', 'create', 'multi-select'],
  addedAt: '2026-11-14T10:17:00Z',
  files: [
    { name: 'Combobox.tsx', source: comboSource },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Combobox with list autocomplete', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/' },
  defaultProps: { multiple: false, allowCreate: true, disabled: false, placeholder: 'Search frameworks…' },
  controls: {
    multiple: { type: 'boolean', label: 'Multiple', description: 'Toggle options, list stays open' },
    allowCreate: { type: 'boolean', label: 'Allow create', description: 'Adds a “Create …” row' },
    placeholder: { type: 'text', label: 'Placeholder' },
    disabled: { type: 'boolean', label: 'Disabled' },
  },
  variants: [
    { name: 'Creatable', props: { allowCreate: true } },
    { name: 'Fixed list', props: { allowCreate: false } },
    { name: 'Multi-select', props: { multiple: true, placeholder: 'Filter frameworks…' } },
  ],
  Preview: ({ multiple, allowCreate, disabled, placeholder }) => {
    const [opts, setOpts] = useSyncedState(frameworks)
    const [value, setValue] = useSyncedState<string | null>('react')
    const [values, setValues] = useSyncedState<string[]>(['react', 'svelte'])
    if (multiple)
      return (
        <div className="w-72 max-w-full pb-56">
          <MultiCombobox aria-label="Frameworks" options={opts} values={values} onValuesChange={setValues} placeholder={placeholder} disabled={disabled} />
        </div>
      )
    return (
      <div className="w-72 max-w-full">
        <Combobox
          aria-label="Framework"
          options={opts}
          value={value}
          onValueChange={setValue}
          placeholder={placeholder}
          disabled={disabled}
          onCreate={
            allowCreate
              ? (label) => {
                  const v = label.toLowerCase().replace(/\s+/g, '-')
                  setOpts((o) => [...o, { value: v, label, hint: 'Added' }])
                  setValue(v)
                }
              : undefined
          }
        />
      </div>
    )
  },
  usage: (p) =>
    p.multiple
      ? `import { MultiCombobox } from './Combobox'\n\n` +
        jsx('MultiCombobox', { 'aria-label': 'Frameworks', options: raw('frameworks'), values: raw('values'), onValuesChange: raw('setValues'), placeholder: p.placeholder, disabled: p.disabled }, { multiline: true })
      : `import { Combobox } from './Combobox'\n\n` +
    jsx(
      'Combobox',
      { 'aria-label': 'Framework', options: raw('frameworks'), value: raw('value'), onValueChange: raw('setValue'), placeholder: p.placeholder, onCreate: p.allowCreate ? raw('addFramework') : undefined, disabled: p.disabled },
      { multiline: true },
    ),
  a11y: [
    'role="combobox" with aria-autocomplete="list" and aria-activedescendant.',
    'Esc closes the list, a second Esc clears the query.',
    'Multi-select: the listbox is aria-multiselectable, each option reports aria-selected, and the field describes itself with the selected count.',
  ],
})
