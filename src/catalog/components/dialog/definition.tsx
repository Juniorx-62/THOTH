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
  guardEdits: boolean
  title: string
}

export const dialogDefinition = defineComponent<DialogDemoProps>({
  id: 'dialog',
  name: 'Dialog',
  description:
    'Modal on the native <dialog> element — real focus trap, inert background, Escape — with exit animations, and a guard that keeps edited forms from closing on a stray click.',
  category: 'modals',
  tags: ['modal', 'confirm', 'overlay', 'form', 'focus trap'],
  addedAt: '2026-11-14T10:30:00Z',
  files: [{ name: 'Dialog.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Dialog (Modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
  defaultProps: { kind: 'form', size: 'md', dismissible: true, guardEdits: true, title: 'Invite teammate' },
  controls: {
    kind: { type: 'segmented', label: 'Content', options: options('form', 'confirm', 'info') },
    title: { type: 'text', label: 'Title' },
    size: { type: 'segmented', label: 'Size', options: options('sm', 'md', 'lg', 'xl') },
    dismissible: { type: 'boolean', label: 'Close on backdrop', description: 'Escape always closes' },
    guardEdits: { type: 'boolean', label: 'Guard after editing', description: 'Form: a backdrop click nudges instead of closing once you type' },
  },
  variants: [
    { name: 'Form', props: { kind: 'form', title: 'Invite teammate', size: 'md' } },
    { name: 'Destructive confirm', props: { kind: 'confirm', title: 'Delete project?', size: 'sm', dismissible: false } },
    { name: 'Information', props: { kind: 'info', title: 'What’s new in THOTH', size: 'lg' } },
  ],
  Preview: ({ kind, size, dismissible, guardEdits, title }) => {
    const [open, setOpen] = useState(false)
    const [edited, setEdited] = useState(false)
    const close = () => setOpen(false)
    return (
      <>
        <Button variant={kind === 'confirm' ? 'destructive' : 'secondary'} leftIcon={kind === 'confirm' ? <Trash2 /> : undefined} onClick={() => {
          setEdited(false)
          setOpen(true)
        }}>
          {kind === 'confirm' ? 'Delete project' : 'Open dialog'}
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={title}
          size={size}
          dismissible={dismissible && !(guardEdits && kind === 'form' && edited)}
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
            <div className="flex flex-col gap-4" onInput={() => setEdited(true)}>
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
    'Destructive confirmations and edited forms should not close on a backdrop click — the panel nudges instead, and Escape or Cancel still close it.',
  ],
})

interface DrawerDemoProps {
  mode: 'filters' | 'detail'
  side: DrawerSide
  modal: boolean
  footer: boolean
  title: string
}

const people = [
  { name: 'Ada Okafor', role: 'Owner', email: 'ada@studio.dev', joined: 'Mar 2024' },
  { name: 'Bruno Lima', role: 'Admin', email: 'bruno@studio.dev', joined: 'Jun 2024' },
  { name: 'Chen Wei', role: 'Editor', email: 'chen@studio.dev', joined: 'Sep 2025' },
  { name: 'Dana Novak', role: 'Viewer', email: 'dana@studio.dev', joined: 'Jan 2026' },
]

function DetailDemo({ side, modal }: Pick<DrawerDemoProps, 'side' | 'modal'>) {
  const [index, setIndex] = useState<number | null>(null)
  const person = index === null ? null : people[index]
  return (
    <div className="w-[min(420px,100%)]">
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
        {people.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={index === i || undefined}
              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current]:bg-primary/8"
            >
              <span className="text-fg">{p.name}</span>
              <span className="text-xs text-fg-subtle">{p.role}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fg-subtle">
        {modal ? 'Modal: the list is blocked while the panel is open.' : 'Non-modal: keep clicking the list while the panel stays open.'}
      </p>
      <Drawer
        open={person !== null}
        onOpenChange={(o) => !o && setIndex(null)}
        side={side}
        modal={modal}
        title={person?.name ?? ''}
        description={person?.role}
        position={index !== null ? `${index + 1} of ${people.length}` : undefined}
        onPrevious={index !== null && index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index !== null && index < people.length - 1 ? () => setIndex(index + 1) : undefined}
      >
        {person && (
          <dl className="flex flex-col divide-y divide-border px-5">
            {[
              ['Email', person.email],
              ['Role', person.role],
              ['Joined', person.joined],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="text-fg-subtle">{k}</dt>
                <dd className="text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Drawer>
    </div>
  )
}

function FiltersDemo({ side, modal, footer, title }: Omit<DrawerDemoProps, 'mode'>) {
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
        modal={modal}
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
}

export const drawerDefinition = defineComponent<DrawerDemoProps>({
  id: 'drawer',
  name: 'Drawer',
  description:
    'Edge-anchored panel (left, right or bottom sheet) with spring motion — modal for filters and navigation, or non-modal beside a list with previous/next stepping.',
  category: 'drawers',
  tags: ['sheet', 'side panel', 'mobile', 'navigation', 'filters', 'master-detail'],
  addedAt: '2026-11-14T10:32:00Z',
  files: [{ name: 'Drawer.tsx', source: drawerSource }],
  reference: { label: 'Material Design 3 — Side sheets', url: 'https://m3.material.io/components/side-sheets/overview' },
  defaultProps: { mode: 'filters', side: 'right', modal: true, footer: true, title: 'Filters' },
  controls: {
    mode: { type: 'segmented', label: 'Demo', options: options('filters', 'detail') },
    side: { type: 'segmented', label: 'Side', options: options('left', 'right', 'bottom') },
    modal: { type: 'boolean', label: 'Modal', description: 'Off: no scrim, the page stays usable' },
    title: { type: 'text', label: 'Title' },
    footer: { type: 'boolean', label: 'Footer actions' },
  },
  variants: [
    { name: 'Right panel', props: { side: 'right' } },
    { name: 'Detail beside a list', props: { mode: 'detail', modal: false } },
    { name: 'Left navigation', props: { side: 'left', title: 'Navigation', footer: false } },
    { name: 'Bottom sheet', props: { side: 'bottom', title: 'Share' } },
  ],
  Preview: ({ mode, side, modal, footer, title }) =>
    mode === 'detail' ? <DetailDemo side={side} modal={modal} /> : <FiltersDemo side={side} modal={modal} footer={footer} title={title} />,
  usage: (p) =>
    `import { Drawer } from './Drawer'\n\n` +
    jsx(
      'Drawer',
      {
        open: raw('open'),
        onOpenChange: raw('setOpen'),
        side: p.side,
        modal: p.modal,
        title: p.mode === 'detail' ? raw('person.name') : p.title,
        position: p.mode === 'detail' ? raw('`${index + 1} of ${people.length}`') : undefined,
        onPrevious: p.mode === 'detail' ? raw('previous') : undefined,
        onNext: p.mode === 'detail' ? raw('next') : undefined,
      },
      { defaults: { side: 'right', modal: true }, children: '…', multiline: true },
    ),
  a11y: [
    'Modal drawers have the same platform guarantees as Dialog (native <dialog>): inert page, focus trap; the backdrop and Escape close them.',
    'Non-modal drawers leave the page usable — no scrim, focus moves into the panel, Escape still closes and focus returns.',
    'Previous/next buttons are labelled and disabled at the ends of the list; the position (“3 of 12”) is shown beside them.',
  ],
})
