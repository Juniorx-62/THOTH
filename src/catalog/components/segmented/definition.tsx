import { LayoutGrid, List, Rows3 } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { SegmentedControl } from './SegmentedControl'
import { Stepper } from '../stepper/Stepper'
import { Button } from '../button/Button'
import source from './SegmentedControl.tsx?raw'
import stepperSource from '../stepper/Stepper.tsx?raw'

/* ---------------------------------------------------------------------- */
/* Segmented control                                                       */
/* ---------------------------------------------------------------------- */

interface SegmentedDemoProps {
  content: 'period' | 'view' | 'filter'
  size: 'sm' | 'md'
  fullWidth: boolean
  iconOnly: boolean
  disabledOption: boolean
}

const sets = {
  period: [
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: '90d', label: '90 days' },
    { value: '12m', label: '12 months' },
  ],
  view: [
    { value: 'grid', label: 'Grid', icon: <LayoutGrid /> },
    { value: 'list', label: 'List', icon: <List /> },
    { value: 'compact', label: 'Compact', icon: <Rows3 /> },
  ],
  filter: [
    { value: 'all', label: 'All', count: 128 },
    { value: 'open', label: 'Open', count: 24 },
    { value: 'review', label: 'In review', count: 7 },
    { value: 'done', label: 'Done', count: 97 },
  ],
}

export const segmentedDefinition = defineComponent<SegmentedDemoProps>({
  id: 'segmented-control',
  name: 'Segmented Control',
  description: 'Single choice among a few options that apply immediately — periods, view modes, filters with counts — with a sliding thumb.',
  category: 'radio-groups',
  tags: ['toggle group', 'radiogroup', 'filter', 'view switcher', 'keyboard'],
  addedAt: '2026-11-15T09:15:00Z',
  files: [{ name: 'SegmentedControl.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Radio group', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { content: 'period', size: 'md', fullWidth: false, iconOnly: false, disabledOption: false },
  controls: {
    content: { type: 'segmented', label: 'Content', options: options('period', 'view', 'filter') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md') },
    fullWidth: { type: 'boolean', label: 'Full width' },
    iconOnly: { type: 'boolean', label: 'Icons only', description: 'View content only' },
    disabledOption: { type: 'boolean', label: 'Disable last option' },
  },
  variants: [
    { name: 'Reporting period', props: { content: 'period' } },
    { name: 'View switcher', props: { content: 'view', iconOnly: true, size: 'sm' } },
    { name: 'Filter with counts', props: { content: 'filter' } },
    { name: 'Full width', props: { content: 'period', fullWidth: true } },
  ],
  Preview: ({ content, size, fullWidth, iconOnly, disabledOption }) => {
    const set = sets[content]
    const [value, setValue] = useSyncedState<string>(set[0].value)
    const opts = set.map((o, i) => ({ ...o, disabled: disabledOption && i === set.length - 1 }))
    return (
      <div className={fullWidth ? 'w-[min(520px,100%)]' : 'max-w-full'}>
        <SegmentedControl
          label={content === 'period' ? 'Period' : content === 'view' ? 'View' : 'Status'}
          options={opts}
          value={value}
          onValueChange={setValue}
          size={size}
          fullWidth={fullWidth}
          iconOnly={iconOnly && content === 'view'}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { SegmentedControl } from './SegmentedControl'\n\n` +
    `const [period, setPeriod] = useState('7d')\n\n` +
    jsx(
      'SegmentedControl',
      {
        label: 'Period',
        options: { __raw: "[{ value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }]" },
        value: { __raw: 'period' },
        onValueChange: { __raw: 'setPeriod' },
        size: p.size,
        fullWidth: p.fullWidth,
        iconOnly: p.iconOnly && p.content === 'view',
      },
      { defaults: { size: 'md' }, multiline: true },
    ),
  a11y: [
    'role="radiogroup" with role="radio" items — one Tab stop; ← → ↑ ↓ move and select, Home/End jump to the ends.',
    'Disabled options are skipped by the arrow keys.',
    'Icon-only items keep their text label as the accessible name.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Stepper                                                                 */
/* ---------------------------------------------------------------------- */

interface StepperDemoProps {
  orientation: 'horizontal' | 'vertical'
  current: number
  descriptions: boolean
  error: boolean
  clickable: boolean
}

const wizard = [
  { title: 'Account', description: 'Name and email' },
  { title: 'Workspace', description: 'Team and URL' },
  { title: 'Integrations', description: 'Connect your tools', optional: true },
  { title: 'Review', description: 'Confirm and launch' },
]

export const stepperDefinition = defineComponent<StepperDemoProps>({
  id: 'stepper',
  name: 'Stepper',
  description: 'Progress through a multi-step flow — horizontal or vertical, with completed, current, error and optional steps.',
  category: 'navigation',
  tags: ['wizard', 'steps', 'progress', 'onboarding', 'checkout'],
  addedAt: '2026-11-15T09:20:00Z',
  files: [{ name: 'Stepper.tsx', source: stepperSource }],
  reference: { label: 'MDN — aria-current="step"', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current' },
  defaultProps: { orientation: 'horizontal', current: 1, descriptions: true, error: false, clickable: true },
  controls: {
    orientation: { type: 'segmented', label: 'Orientation', options: options('horizontal', 'vertical') },
    current: { type: 'number', label: 'Current step', min: 0, max: 4, description: '4 = all done' },
    descriptions: { type: 'boolean', label: 'Descriptions' },
    error: { type: 'boolean', label: 'Error on step 2' },
    clickable: { type: 'boolean', label: 'Jump back to done steps' },
  },
  variants: [
    { name: 'Onboarding', props: {} },
    { name: 'Vertical checklist', props: { orientation: 'vertical', current: 2 } },
    { name: 'Validation error', props: { current: 2, error: true } },
    { name: 'Completed', props: { current: 4 } },
  ],
  Preview: ({ orientation, current, descriptions, error, clickable }) => {
    const [step, setStep] = useSyncedState(current)
    const steps = wizard.map((s, i) => ({ ...s, description: descriptions ? s.description : undefined, error: error && i === 1 }))
    return (
      <div className={orientation === 'vertical' ? 'flex w-[min(560px,100%)] items-start gap-8' : 'flex w-[min(640px,100%)] flex-col gap-6'}>
        <Stepper steps={steps} current={step} orientation={orientation} onStepClick={clickable ? setStep : undefined} label="Setup progress" />
        <div className="flex shrink-0 justify-end gap-2">
          <Button variant="ghost" size="sm" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>
            Back
          </Button>
          <Button size="sm" disabled={step >= steps.length} onClick={() => setStep(Math.min(steps.length, step + 1))}>
            {step >= steps.length - 1 ? 'Finish' : 'Next'}
          </Button>
        </div>
      </div>
    )
  },
  usage: (p) =>
    `import { Stepper } from './Stepper'\n\n` +
    jsx(
      'Stepper',
      {
        steps: { __raw: "[{ title: 'Account' }, { title: 'Workspace' }, { title: 'Review' }]" },
        current: { __raw: 'step' },
        orientation: p.orientation,
        onStepClick: p.clickable ? { __raw: 'setStep' } : undefined,
      },
      { defaults: { orientation: 'horizontal' }, multiline: true },
    ),
  a11y: [
    'A labelled <nav> with an ordered list; the current step has aria-current="step".',
    'Each step announces its state (completed, current step, not started, needs attention).',
    'Narrow horizontal steppers hide titles visually only — screen readers still get them — and show “Step N of M”.',
  ],
})
