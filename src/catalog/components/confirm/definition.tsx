import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { ConfirmProvider, useConfirm } from './Confirm'
import { SaveBar } from '../save-bar/SaveBar'
import { useDirty } from '../save-bar/use-dirty'
import { Button } from '../button/Button'
import { Field, TextField } from '../input/Input'
import { Switch } from '../switch/Switch'
import { Select } from '../select/Select'
import source from './Confirm.tsx?raw'
import dialogSource from '../dialog/Dialog.tsx?raw'
import buttonSource from '../button/Button.tsx?raw'
import saveBarSource from '../save-bar/SaveBar.tsx?raw'
import dirtySource from '../save-bar/use-dirty.ts?raw'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ---------------------------------------------------------------------- */
/* Confirm & alert                                                         */
/* ---------------------------------------------------------------------- */

interface ConfirmDemoProps {
  kind: 'confirm' | 'alert'
  tone: 'default' | 'danger'
  typeToConfirm: boolean
  async: boolean
  fail: boolean
}

function ConfirmDemo({ kind, tone, typeToConfirm, async, fail }: ConfirmDemoProps) {
  const { confirm, alert } = useConfirm()
  const [result, setResult] = useState<string | null>(null)
  const run = async () => {
    if (kind === 'alert') {
      await alert({ title: 'Export finished', description: '1,284 rows were exported to members.csv.' })
      setResult('Alert closed')
      return
    }
    const ok = await confirm({
      title: tone === 'danger' ? 'Delete “Q4 Launch”?' : 'Publish changes?',
      description:
        tone === 'danger'
          ? 'The project, its 12 screens and all comments are deleted for everyone. This can’t be undone.'
          : 'Everyone with access will see the new version immediately.',
      confirmLabel: tone === 'danger' ? 'Delete project' : 'Publish',
      tone,
      confirmText: typeToConfirm ? 'Q4 Launch' : undefined,
      onConfirm: async
        ? async () => {
            await wait(1200)
            if (fail) throw new Error('The server didn’t respond. Nothing was deleted — try again.')
          }
        : undefined,
    })
    setResult(ok ? 'Confirmed' : 'Cancelled')
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant={tone === 'danger' && kind === 'confirm' ? 'destructive' : 'primary'} leftIcon={tone === 'danger' && kind === 'confirm' ? <Trash2 /> : undefined} onClick={run}>
        {kind === 'alert' ? 'Export members' : tone === 'danger' ? 'Delete project' : 'Publish'}
      </Button>
      <p className="h-5 font-mono text-xs text-fg-subtle" aria-live="polite">
        {result && `→ ${result}`}
      </p>
    </div>
  )
}

export const confirmDefinition = defineComponent<ConfirmDemoProps>({
  id: 'confirm',
  name: 'Confirm & Alert',
  description: 'Promise-based dialogs — `if (await confirm({…}))` — with destructive tone, type-to-confirm and async actions that keep the dialog open on failure.',
  category: 'modals',
  tags: ['confirmation', 'destructive', 'promise', 'async', 'dialog'],
  addedAt: '2026-11-15T09:30:00Z',
  files: [
    { name: 'Confirm.tsx', source },
    { name: 'Dialog.tsx', source: dialogSource },
    { name: 'Button.tsx', source: buttonSource },
  ],
  reference: { label: 'WAI-ARIA APG — Alert dialog', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/' },
  defaultProps: { kind: 'confirm', tone: 'danger', typeToConfirm: false, async: true, fail: false },
  controls: {
    kind: { type: 'segmented', label: 'Kind', options: options('confirm', 'alert') },
    tone: { type: 'segmented', label: 'Tone', options: options('default', 'danger') },
    typeToConfirm: { type: 'boolean', label: 'Type to confirm' },
    async: { type: 'boolean', label: 'Async action', description: 'Waits 1.2 s with the button busy' },
    fail: { type: 'boolean', label: 'Action fails', description: 'Error shown inside, dialog stays open' },
  },
  variants: [
    { name: 'Destructive', props: {} },
    { name: 'Type to confirm', props: { typeToConfirm: true } },
    { name: 'Failing action', props: { fail: true } },
    { name: 'Neutral confirm', props: { tone: 'default', async: false } },
    { name: 'Alert', props: { kind: 'alert' } },
  ],
  Preview: (props) => (
    <ConfirmProvider>
      <ConfirmDemo {...props} />
    </ConfirmProvider>
  ),
  usage: (p) =>
    p.kind === 'alert'
      ? `import { useConfirm } from './Confirm'\n\nconst { alert } = useConfirm()\n\nawait alert({ title: 'Export finished', description: '1,284 rows exported.' })`
      : `import { ConfirmProvider, useConfirm } from './Confirm'\n\n// once, near the root: <ConfirmProvider>{app}</ConfirmProvider>\n\nconst { confirm } = useConfirm()\n\n` +
        `const ok = await confirm({\n  title: 'Delete “Q4 Launch”?',\n  description: 'This can’t be undone.',\n  confirmLabel: 'Delete project',\n` +
        (p.tone === 'danger' ? `  tone: 'danger',\n` : '') +
        (p.typeToConfirm ? `  confirmText: 'Q4 Launch',\n` : '') +
        (p.async ? `  onConfirm: () => api.deleteProject(id), // throws → error shown, dialog stays open\n` : '') +
        `})`,
  a11y: [
    'Built on the native modal <dialog>: focus is trapped, the page is inert and Escape cancels.',
    'Destructive confirms start with focus on Cancel; neutral ones on the confirm button.',
    'While the action runs the confirm button is aria-busy and Escape/backdrop are ignored.',
    'Failures are announced with role="alert" inside the dialog.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Save bar                                                                */
/* ---------------------------------------------------------------------- */

interface SaveBarDemoProps {
  delay: number
  showCount: boolean
  fail: boolean
}

const initialProfile = { name: 'Ada Lovelace', email: 'ada@thoth.dev', role: 'editor', digest: true }

function SaveBarDemo({ delay, showCount, fail }: SaveBarDemoProps) {
  const [values, setValues] = useState(initialProfile)
  const { dirty, changed, baseline, commit } = useDirty(values)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) => setValues((s) => ({ ...s, [k]: v }))

  const save = async () => {
    setSaving(true)
    setStatus(null)
    await wait(delay)
    setSaving(false)
    if (fail) return setStatus('Couldn’t save — your changes are still here.')
    commit()
    setStatus('Saved')
  }

  return (
    <div className="w-[min(520px,100%)] rounded-xl border border-border bg-surface">
      <div className="flex max-h-80 flex-col overflow-y-auto">
        <div className="flex flex-col gap-4 p-5">
          <TextField label="Display name" value={values.name} onChange={(e) => set('name', e.target.value)} />
          <TextField label="Email" type="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
          <Field label="Role">
            {(field) => (
              <Select
                id={field.id}
                value={values.role}
                onValueChange={(v) => set('role', v)}
                options={[
                  { value: 'viewer', label: 'Viewer' },
                  { value: 'editor', label: 'Editor' },
                  { value: 'admin', label: 'Admin' },
                ]}
              />
            )}
          </Field>
          <Switch checked={values.digest} onCheckedChange={(v) => set('digest', v)} label="Weekly digest" description="A summary of activity every Monday." />
          <p className="h-4 text-xs text-fg-subtle" aria-live="polite">
            {status}
          </p>
        </div>
        {/* A direct child of the scroller, so `sticky` can pin it to the bottom edge. */}
        <SaveBar
          className="px-3"
          open={dirty}
          onSave={save}
          onDiscard={() => setValues(baseline)}
          saving={saving}
          changes={showCount ? changed.length : undefined}
        />
      </div>
    </div>
  )
}

export const saveBarDefinition = defineComponent<SaveBarDemoProps>({
  id: 'save-bar',
  name: 'Unsaved Changes Bar',
  description: 'A save bar that appears only while a form differs from what was saved, with discard, ⌘/Ctrl+S and the useDirty hook behind it.',
  category: 'forms',
  tags: ['dirty', 'form', 'save', 'settings', 'unsaved changes', 'hook'],
  addedAt: '2026-11-15T09:35:00Z',
  files: [
    { name: 'SaveBar.tsx', source: saveBarSource },
    { name: 'use-dirty.ts', source: dirtySource },
  ],
  reference: { label: 'MDN — beforeunload', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event' },
  defaultProps: { delay: 900, showCount: true, fail: false },
  controls: {
    delay: { type: 'number', label: 'Save takes', min: 0, max: 3000, step: 100, unit: 'ms' },
    showCount: { type: 'boolean', label: 'Show change count' },
    fail: { type: 'boolean', label: 'Save fails' },
  },
  variants: [
    { name: 'Settings form', props: {} },
    { name: 'Slow save', props: { delay: 2500 } },
    { name: 'Failing save', props: { fail: true } },
  ],
  layout: 'center',
  Preview: (props) => <SaveBarDemo key={`${props.fail}`} {...props} />,
  usage: () =>
    `import { SaveBar } from './SaveBar'\nimport { useDirty, useUnsavedChangesWarning } from './use-dirty'\n\n` +
    `const [values, setValues] = useState(profile)\nconst { dirty, changed, baseline, commit } = useDirty(values)\nuseUnsavedChangesWarning(dirty)\n\n` +
    `<SaveBar\n  open={dirty}\n  changes={changed.length}\n  saving={saving}\n  onSave={async () => { await api.save(values); commit() }}\n  onDiscard={() => setValues(baseline)}\n/>`,
  a11y: [
    'The bar is a labelled region; its appearance is announced once through a polite live region.',
    'Save is never a dead button — the bar only exists while there is something to save.',
    '⌘/Ctrl+S saves while the bar is open; useUnsavedChangesWarning guards closing the tab.',
  ],
})
