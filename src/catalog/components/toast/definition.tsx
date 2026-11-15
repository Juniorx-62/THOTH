import { CircleCheck, Upload } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { Button } from '../button/Button'
import { ToastProvider, useToast, type ToastPosition, type ToastVariant } from './Toast'
import source from './Toast.tsx?raw'

interface ToastDemoProps {
  kind: 'simple' | 'promise'
  outcome: 'success' | 'error'
  variant: ToastVariant
  position: ToastPosition
  title: string
  description: string
  withAction: boolean
  duration: number
}

function Trigger(p: ToastDemoProps) {
  const { toast, promise } = useToast()
  if (p.kind === 'promise') {
    const upload = () =>
      new Promise<number>((resolve, reject) =>
        setTimeout(() => (p.outcome === 'success' ? resolve(24) : reject(new Error('Images must be smaller than 15 MB.'))), 1800),
      )
    return (
      <div className="flex flex-col items-center gap-3">
        <Button
          variant="secondary"
          leftIcon={<Upload />}
          onClick={() =>
            promise(upload(), {
              loading: { title: 'Uploading 24 references…', description: 'You can keep working.' },
              success: (n) => ({ title: `${n} references uploaded`, description: 'Added to Inspiration.' }),
              error: (e) => ({ title: 'Upload failed', description: e instanceof Error ? e.message : undefined }),
            }).catch(() => {})
          }
        >
          Upload references
        </Button>
        <span className="text-xs text-fg-subtle">One toast follows the promise · swipe sideways to dismiss</span>
      </div>
    )
  }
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
  description: 'Notification system with variants, actions, promise tracking (loading → success/error in place), swipe to dismiss, pause-on-hover and a top-layer region above modals.',
  category: 'toasts',
  tags: ['notification', 'snackbar', 'feedback', 'undo', 'live region', 'promise', 'swipe'],
  addedAt: '2026-11-14T10:38:00Z',
  files: [{ name: 'Toast.tsx', source }],
  reference: { label: 'Carbon Design System — Notification usage', url: 'https://carbondesignsystem.com/components/notification/usage/' },
  defaultProps: {
    kind: 'simple',
    outcome: 'success',
    variant: 'success',
    position: 'bottom-right',
    title: 'Reference saved',
    description: 'Linear — product interface was added to Inspiration.',
    withAction: true,
    duration: 4000,
  },
  controls: {
    kind: { type: 'segmented', label: 'Kind', options: options('simple', 'promise') },
    outcome: { type: 'segmented', label: 'Promise result', options: options('success', 'error'), description: 'Promise kind only' },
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
    { name: 'Promise (upload)', props: { kind: 'promise', outcome: 'success' } },
    { name: 'Promise that fails', props: { kind: 'promise', outcome: 'error' } },
  ],
  Preview: (p) => (
    <ToastProvider position={p.position}>
      <Trigger {...p} />
    </ToastProvider>
  ),
  usage: (p) =>
    p.kind === 'promise'
      ? "import { useToast } from './Toast'\n\nconst { promise } = useToast()\n\npromise(uploadReferences(files), {\n  loading: 'Uploading…',\n  success: (n) => `${n} references uploaded`,\n  error: (e) => ({ title: 'Upload failed', description: e.message }),\n})"
      : `import { ToastProvider, useToast } from './Toast'\n\n// Wrap the app once:\n// <ToastProvider position="${p.position}">…</ToastProvider>\n\nconst { toast } = useToast()\n\ntoast({\n  title: ${JSON.stringify(p.title)},${p.description ? `\n  description: ${JSON.stringify(p.description)},` : ''}\n  variant: '${p.variant}',${p.duration !== 4000 ? `\n  duration: ${p.duration},` : ''}${p.withAction ? `\n  action: { label: 'Undo', onClick: restore },` : ''}\n})`,
  a11y: [
    'Each toast is a status (polite) or alert (assertive for errors) live region; a pending promise toast is aria-busy.',
    'Auto-dismiss pauses on hover, keyboard focus and while dragging.',
    'Swiping is a shortcut only — every toast keeps its labelled dismiss button.',
  ],
})
