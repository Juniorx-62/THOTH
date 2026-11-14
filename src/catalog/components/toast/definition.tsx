import { CircleCheck } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { Button } from '../button/Button'
import { ToastProvider, useToast, type ToastPosition, type ToastVariant } from './Toast'
import source from './Toast.tsx?raw'

interface ToastDemoProps {
  variant: ToastVariant
  position: ToastPosition
  title: string
  description: string
  withAction: boolean
  duration: number
}

function Trigger(p: ToastDemoProps) {
  const { toast } = useToast()
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        leftIcon={<CircleCheck />}
        onClick={() =>
          toast({
            title: p.title,
            description: p.description || undefined,
            variant: p.variant,
            duration: p.duration,
            action: p.withAction ? { label: 'Undo', onClick: () => toast({ title: 'Restored', variant: 'success' }) } : undefined,
          })
        }
      >
        Show toast
      </Button>
      <span className="text-xs text-fg-subtle">Appears {p.position.replace('-', ' ')} of the window · hover to pause</span>
    </div>
  )
}

export const toastDefinition = defineComponent<ToastDemoProps>({
  id: 'toast',
  name: 'Toast',
  description: 'Notification system with variants, actions, pause-on-hover and a top-layer region that stays above open modals.',
  category: 'toasts',
  tags: ['notification', 'snackbar', 'feedback', 'undo', 'live region'],
  addedAt: '2026-11-14T10:38:00Z',
  files: [{ name: 'Toast.tsx', source }],
  reference: { label: 'Carbon Design System — Notification usage', url: 'https://carbondesignsystem.com/components/notification/usage/' },
  defaultProps: {
    variant: 'success',
    position: 'bottom-right',
    title: 'Reference saved',
    description: 'Linear — product interface was added to Inspiration.',
    withAction: true,
    duration: 4000,
  },
  controls: {
    variant: { type: 'select', label: 'Variant', options: options('neutral', 'success', 'error', 'warning', 'info') },
    position: { type: 'select', label: 'Position', options: options('bottom-right', 'bottom-center', 'top-right', 'top-center') },
    title: { type: 'text', label: 'Title' },
    description: { type: 'text', label: 'Description' },
    withAction: { type: 'boolean', label: 'Undo action' },
    duration: { type: 'number', label: 'Duration', min: 0, max: 10000, step: 500, unit: 'ms', description: '0 = until dismissed' },
  },
  variants: [
    { name: 'Success with undo', props: { variant: 'success', withAction: true } },
    { name: 'Error', props: { variant: 'error', title: 'Upload failed', description: 'Images must be smaller than 15 MB.', withAction: false } },
    { name: 'Neutral', props: { variant: 'neutral', title: 'Copied to clipboard', description: '', withAction: false } },
  ],
  Preview: (p) => (
    <ToastProvider position={p.position}>
      <Trigger {...p} />
    </ToastProvider>
  ),
  usage: (p) =>
    `import { ToastProvider, useToast } from './Toast'\n\n// Wrap the app once:\n// <ToastProvider position="${p.position}">…</ToastProvider>\n\nconst { toast } = useToast()\n\ntoast({\n  title: ${JSON.stringify(p.title)},${p.description ? `\n  description: ${JSON.stringify(p.description)},` : ''}\n  variant: '${p.variant}',${p.duration !== 4000 ? `\n  duration: ${p.duration},` : ''}${p.withAction ? `\n  action: { label: 'Undo', onClick: restore },` : ''}\n})`,
  a11y: ['Each toast is a status (polite) or alert (assertive for errors) live region.', 'Auto-dismiss pauses on hover and keyboard focus.'],
})
