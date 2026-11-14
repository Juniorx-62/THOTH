import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { TextField } from '../input/Input'
import { Dialog, type DialogSize } from './Dialog'
import { Drawer, type DrawerSide } from '../drawer/Drawer'
import { Switch } from '../switch/Switch'
import source from './Dialog.tsx?raw'
import drawerSource from '../drawer/Drawer.tsx?raw'

interface DialogDemoProps {
  kind: 'form' | 'confirm' | 'info'
  size: DialogSize
  dismissible: boolean
  title: string
}

export const dialogDefinition = defineComponent<DialogDemoProps>({
  id: 'dialog',
  name: 'Dialog',
  description: 'Modal on the native <dialog> element — real focus trap, inert background, Escape — with exit animations that finish before close.',
  category: 'modals',
  tags: ['modal', 'confirm', 'overlay', 'form', 'focus trap'],
  addedAt: '2026-11-14T10:30:00Z',
  files: [{ name: 'Dialog.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Dialog (Modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
  defaultProps: { kind: 'form', size: 'md', dismissible: true, title: 'Invite teammate' },
  controls: {
    kind: { type: 'segmented', label: 'Content', options: options('form', 'confirm', 'info') },
    title: { type: 'text', label: 'Title' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg', 'xl') },
    dismissible: { type: 'boolean', label: 'Close on backdrop', description: 'Escape always closes' },
  },
  variants: [
    { name: 'Form', props: { kind: 'form', title: 'Invite teammate', size: 'md' } },
    { name: 'Destructive confirm', props: { kind: 'confirm', title: 'Delete project?', size: 'sm', dismissible: false } },
    { name: 'Information', props: { kind: 'info', title: 'What’s new in THOTH', size: 'lg' } },
  ],
  Preview: ({ kind, size, dismissible, title }) => {
    const [open, setOpen] = useState(false)
    const close = () => setOpen(false)
    return (
      <>
        <Button variant={kind === 'confirm' ? 'destructive' : 'secondary'} leftIcon={kind === 'confirm' ? <Trash2 /> : undefined} onClick={() => setOpen(true)}>
          {kind === 'confirm' ? 'Delete project' : 'Open dialog'}
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={title}
          size={size}
          dismissible={dismissible}
          description={
            kind === 'form'
              ? 'They will get an email with a link to join this workspace.'
              : kind === 'confirm'
                ? 'This permanently removes thoth-web, its deployments and environment variables.'
                : undefined
          }
          footer={
            kind === 'info' ? (
              <Button onClick={close}>Got it</Button>
            ) : (
              <>
                <Button variant="ghost" onClick={close}>
                  Cancel
                </Button>
                <Button variant={kind === 'confirm' ? 'destructive' : 'primary'} onClick={close}>
                  {kind === 'confirm' ? 'Delete project' : 'Send invite'}
                </Button>
              </>
            )
          }
        >
          {kind === 'form' && (
            <div className="flex flex-col gap-4">
              <TextField label="Email" type="email" placeholder="name@company.com" required />
              <TextField label="Message" placeholder="Optional note" />
            </div>
          )}
          {kind === 'info' && (
            <ul className="flex list-disc flex-col gap-2 pl-4 text-sm text-fg-muted">
              <li>Design System Studio exports CSS variables and JSON.</li>
              <li>Animation Lab respects prefers-reduced-motion.</li>
              <li>Code Playground runs in a sandboxed iframe.</li>
            </ul>
          )}
        </Dialog>
      </>
    )
  },
  usage: (p) =>
    `import { Dialog } from './Dialog'\n\n` +
    jsx(
      'Dialog',
      {
        open: raw('open'),
        onOpenChange: raw('setOpen'),
        title: p.title,
        size: p.size,
        dismissible: p.dismissible,
        footer: raw('<Button onClick={() => setOpen(false)}>Done</Button>'),
      },
      { defaults: { size: 'md', dismissible: true }, children: '…', multiline: true },
    ),
  a11y: [
    'showModal() makes the rest of the page inert; focus moves inside and returns to the trigger on close.',
    'Labelled by its title (aria-labelledby) and described by the description.',
    'Destructive confirmations should disable backdrop dismissal.',
  ],
})

interface DrawerDemoProps {
  side: DrawerSide
  footer: boolean
  title: string
}

export const drawerDefinition = defineComponent<DrawerDemoProps>({
  id: 'drawer',
  name: 'Drawer',
  description: 'Edge-anchored modal panel (left, right or bottom sheet) with spring motion — for filters, details and mobile navigation.',
  category: 'drawers',
  tags: ['sheet', 'side panel', 'mobile', 'navigation', 'filters'],
  addedAt: '2026-11-14T10:32:00Z',
  files: [{ name: 'Drawer.tsx', source: drawerSource }],
  reference: { label: 'Material Design 3 — Side sheets', url: 'https://m3.material.io/components/side-sheets/overview' },
  defaultProps: { side: 'right', footer: true, title: 'Filters' },
  controls: {
    side: { type: 'segmented', label: 'Side', options: options('left', 'right', 'bottom') },
    title: { type: 'text', label: 'Title' },
    footer: { type: 'boolean', label: 'Footer actions' },
  },
  variants: [
    { name: 'Right panel', props: { side: 'right' } },
    { name: 'Left navigation', props: { side: 'left', title: 'Navigation', footer: false } },
    { name: 'Bottom sheet', props: { side: 'bottom', title: 'Share' } },
  ],
  Preview: ({ side, footer, title }) => {
    const [open, setOpen] = useState(false)
    const [a, setA] = useState(true)
    const [b, setB] = useState(false)
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open {side} drawer
        </Button>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          side={side}
          title={title}
          description="Changes apply when you press Apply."
          footer={
            footer ? (
              <>
                <Button variant="ghost" onClick={() => setOpen(false)}>
                  Reset
                </Button>
                <Button onClick={() => setOpen(false)}>Apply</Button>
              </>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-4 p-5">
            <Switch checked={a} onCheckedChange={setA} label="Only my projects" />
            <Switch checked={b} onCheckedChange={setB} label="Include archived" />
            <TextField label="Owner" placeholder="Anyone" />
          </div>
        </Drawer>
      </>
    )
  },
  usage: (p) =>
    `import { Drawer } from './Drawer'\n\n` +
    jsx('Drawer', { open: raw('open'), onOpenChange: raw('setOpen'), side: p.side, title: p.title }, { defaults: { side: 'right' }, children: '…' }),
  a11y: ['Same platform guarantees as Dialog (native <dialog>); the backdrop and Escape both close it.'],
})
