import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button, type ButtonSize, type ButtonVariant } from './Button'
import { CopyButton } from './CopyButton'
import source from './Button.tsx?raw'
import copySource from './CopyButton.tsx?raw'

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

const iconFor = (variant: ButtonVariant) => (variant === 'destructive' ? <Trash2 /> : <Plus />)

export const buttonDefinition = defineComponent<ButtonDemoProps>({
  id: 'button',
  name: 'Button',
  description: 'The primary action primitive: six variants, five sizes, icons, a loading state that keeps width stable and a blocked state that explains what is missing.',
  category: 'buttons',
  tags: ['action', 'cta', 'loading', 'icon', 'submit', 'disabled reason'],
  addedAt: '2026-11-14T10:00:00Z',
  files: [{ name: 'Button.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Button pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  defaultProps: { label: 'Create project', variant: 'primary', size: 'md', icon: 'left', loading: false, disabled: false, reason: '', fullWidth: false },
  controls: {
    label: { type: 'text', label: 'Label' },
    variant: { type: 'select', label: 'Variant', options: options('primary', 'secondary', 'outline', 'ghost', 'destructive', 'link') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg', 'icon') },
    icon: { type: 'segmented', label: 'Icon', options: options('none', 'left', 'right') },
    loading: { type: 'boolean', label: 'Loading', description: 'Disables and shows a spinner' },
    disabled: { type: 'boolean', label: 'Disabled' },
    reason: { type: 'text', label: 'Disabled reason', placeholder: 'e.g. Add a project name first', description: 'Blocked but focusable; explains on hover, focus or click' },
    fullWidth: { type: 'boolean', label: 'Full width' },
  },
  variants: [
    { name: 'Primary', props: { variant: 'primary' } },
    { name: 'Secondary', props: { variant: 'secondary', label: 'Cancel', icon: 'none' } },
    { name: 'Outline', props: { variant: 'outline', label: 'Export', icon: 'none' } },
    { name: 'Ghost', props: { variant: 'ghost', label: 'Skip', icon: 'none' } },
    { name: 'Destructive', props: { variant: 'destructive', label: 'Delete', icon: 'left' } },
    { name: 'Link', props: { variant: 'link', label: 'Learn more', icon: 'right' } },
  ],
  states: [
    { name: 'Default', props: {} },
    { name: 'Loading', props: { loading: true, label: 'Saving' } },
    { name: 'Disabled', props: { disabled: true } },
    { name: 'Blocked with reason', props: { reason: 'Add a project name first' } },
    { name: 'Icon only', props: { size: 'icon', icon: 'left' } },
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
        aria-label={size === 'icon' ? label : undefined}
        leftIcon={icon === 'left' || size === 'icon' ? iconFor(variant) : undefined}
        rightIcon={icon === 'right' && size !== 'icon' ? <ArrowRight /> : undefined}
      >
        {size === 'icon' ? null : label}
      </Button>
    </div>
  ),
  usage: (p) =>
    `import { Button } from './Button'\nimport { Plus } from 'lucide-react'\n\n` +
    jsx(
      'Button',
      {
        variant: p.variant,
        size: p.size,
        loading: p.loading,
        disabled: p.disabled,
        disabledReason: p.reason || undefined,
        fullWidth: p.fullWidth,
        leftIcon: p.icon === 'left' || p.size === 'icon' ? raw('<Plus />') : undefined,
        rightIcon: p.icon === 'right' ? raw('<ArrowRight />') : undefined,
        'aria-label': p.size === 'icon' ? p.label : undefined,
      },
      { defaults: { variant: 'primary', size: 'md' }, children: p.size === 'icon' ? '' : p.label },
    ),
  a11y: [
    'Native <button> — Enter and Space activate it; type="button" by default so it never submits forms by accident.',
    'Loading sets aria-busy and disables the button so double submits are impossible.',
    'Icon-only buttons must receive an aria-label.',
    'disabledReason keeps the button focusable with aria-disabled and links the reason through aria-describedby, so keyboard and screen-reader users learn why — a native disabled button is skipped silently.',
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
  name: 'Copy Button',
  description: 'Copies text to the clipboard with an animated confirmation and a polite live-region announcement.',
  category: 'buttons',
  tags: ['clipboard', 'copy', 'feedback', 'micro-interaction'],
  addedAt: '2026-11-14T10:05:00Z',
  files: [{ name: 'CopyButton.tsx', source: copySource }],
  reference: { label: 'MDN — Clipboard.writeText()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText' },
  defaultProps: { value: 'bun add motion', showLabel: true, variant: 'secondary', size: 'md' },
  controls: {
    value: { type: 'text', label: 'Text to copy' },
    showLabel: { type: 'boolean', label: 'Show label' },
    variant: { type: 'segmented', label: 'Variant', options: options('ghost', 'secondary') },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md') },
  },
  variants: [
    { name: 'With label', props: { showLabel: true, variant: 'secondary' } },
    { name: 'Icon only', props: { showLabel: false, variant: 'ghost' } },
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
  a11y: ['The result is announced through an aria-live region; failures (blocked clipboard) are reported, not hidden.'],
})
