/**
 * Runnable App.tsx for each component, used by "Open in Code Playground".
 * The component's real source files are added next to it.
 */
const wrap = (imports: string, body: string, hooks = '') => `${imports}

export default function App() {${hooks ? `\n${hooks}\n` : ''}
  return (
    <main className="grid min-h-screen place-items-center p-8">
${body}
    </main>
  )
}
`

export const sandboxApps: Record<string, string> = {
  button: wrap(
    `import { Plus, Trash2 } from 'lucide-react'\nimport { Button } from './Button'`,
    `      <div className="flex flex-wrap items-center gap-2">
        <Button leftIcon={<Plus />} onClick={() => console.log('create')}>Create</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="outline">Export</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="destructive" leftIcon={<Trash2 />}>Delete</Button>
        <Button loading>Saving</Button>
      </div>`,
  ),
  'copy-button': wrap(
    `import { CopyButton } from './CopyButton'`,
    `      <CopyButton value="bun add motion" showLabel variant="secondary" onCopied={(ok) => console.log('copied', ok)} />`,
  ),
  'text-field': wrap(
    `import { useState } from 'react'\nimport { TextField } from './Input'`,
    `      <TextField className="w-80" label="Email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)}
        error={email && !email.includes('@') ? 'Enter a valid email' : undefined} hint="We never share it." required />`,
    `  const [email, setEmail] = useState('')`,
  ),
  'otp-input': wrap(
    `import { useState } from 'react'\nimport { OtpInput } from './OtpInput'`,
    `      <OtpInput value={code} onValueChange={setCode} onComplete={(c) => console.log('complete', c)} />`,
    `  const [code, setCode] = useState('')`,
  ),
  select: wrap(
    `import { useState } from 'react'\nimport { Select } from './Select'`,
    `      <div className="w-64">
        <Select aria-label="Visibility" value={value} onValueChange={setValue} options={[
          { value: 'private', label: 'Private' },
          { value: 'team', label: 'Team' },
          { value: 'public', label: 'Public' },
        ]} />
      </div>`,
    `  const [value, setValue] = useState<string | null>(null)`,
  ),
  combobox: wrap(
    `import { useState } from 'react'\nimport { Combobox } from './Combobox'`,
    `      <div className="w-64">
        <Combobox aria-label="Framework" value={value} onValueChange={setValue}
          options={['React', 'Vue', 'Svelte', 'Solid'].map((l) => ({ value: l.toLowerCase(), label: l }))} />
      </div>`,
    `  const [value, setValue] = useState<string | null>('react')`,
  ),
  checkbox: wrap(
    `import { useState } from 'react'\nimport { Checkbox } from './Checkbox'`,
    `      <Checkbox checked={checked} onCheckedChange={setChecked} label="Email me release notes" description="One email per release." />`,
    `  const [checked, setChecked] = useState(false)`,
  ),
  'radio-group': wrap(
    `import { useState } from 'react'\nimport { RadioGroup } from './RadioGroup'`,
    `      <RadioGroup className="w-80" label="Plan" variant="cards" value={plan} onValueChange={setPlan} options={[
        { value: 'hobby', label: 'Hobby', meta: 'Free' },
        { value: 'pro', label: 'Pro', meta: '$20/mo' },
      ]} />`,
    `  const [plan, setPlan] = useState('pro')`,
  ),
  switch: wrap(
    `import { useState } from 'react'\nimport { Switch } from './Switch'`,
    `      <Switch checked={on} onCheckedChange={setOn} label="Deploy previews" description="Build every pull request." />`,
    `  const [on, setOn] = useState(true)`,
  ),
  card: wrap(
    `import { Card, CardHeader, CardFooter } from './Card'`,
    `      <Card className="w-80">
        <CardHeader title="thoth-web" description="Production · deployed 12 minutes ago" />
        <CardFooter><span className="text-xs text-fg-subtle">main</span></CardFooter>
      </Card>`,
  ),
  dialog: wrap(
    `import { useState } from 'react'\nimport { Dialog } from './Dialog'`,
    `      <button className="rounded-md bg-primary px-3 py-2 text-sm text-primary-fg" onClick={() => setOpen(true)}>Open dialog</button>
      <Dialog open={open} onOpenChange={setOpen} title="Invite teammate" description="They will get an email."
        footer={<button className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-fg" onClick={() => setOpen(false)}>Done</button>}>
        <p className="text-sm text-fg-muted">Dialog content.</p>
      </Dialog>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  drawer: wrap(
    `import { useState } from 'react'\nimport { Drawer } from './Drawer'`,
    `      <button className="rounded-md border border-border px-3 py-2 text-sm" onClick={() => setOpen(true)}>Open drawer</button>
      <Drawer open={open} onOpenChange={setOpen} title="Filters"><div className="p-5 text-sm text-fg-muted">Panel content</div></Drawer>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  tooltip: wrap(
    `import { Bold } from 'lucide-react'\nimport { Tooltip } from './Tooltip'`,
    `      <Tooltip content="Bold" shortcut="Ctrl B">
        <button aria-label="Bold" className="grid size-9 place-items-center rounded-md border border-border"><Bold className="size-4" /></button>
      </Tooltip>`,
  ),
  popover: wrap(
    `import { Popover } from './Popover'`,
    `      <Popover label="Settings" content={(close) => (
        <div className="flex flex-col gap-3 text-sm"><p>Popover content</p><button onClick={close} className="self-end text-primary-emphasis">Done</button></div>
      )}>
        <button className="rounded-md border border-border px-3 py-2 text-sm">Open popover</button>
      </Popover>`,
  ),
  toast: `import { ToastProvider, useToast } from './Toast'

function Demo() {
  const { toast } = useToast()
  return (
    <button className="rounded-md bg-primary px-3 py-2 text-sm text-primary-fg"
      onClick={() => toast({ title: 'Saved', description: 'Your changes are live.', variant: 'success' })}>
      Show toast
    </button>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <main className="grid min-h-screen place-items-center p-8"><Demo /></main>
    </ToastProvider>
  )
}
`,
  'data-table': wrap(
    `import { useState } from 'react'\nimport { DataTable } from './DataTable'`,
    `      <DataTable className="w-full max-w-xl" caption="Members" selectable selected={selected} onSelectedChange={setSelected}
        columns={[{ key: 'name', header: 'Name', sortable: true }, { key: 'role', header: 'Role', sortable: true }]}
        rows={[{ id: '1', name: 'Ada', role: 'Owner' }, { id: '2', name: 'Bruno', role: 'Admin' }, { id: '3', name: 'Chen', role: 'Editor' }]} />`,
    `  const [selected, setSelected] = useState<string[]>([])`,
  ),
  tabs: wrap(
    `import { useState } from 'react'\nimport { Tabs, TabPanel } from './Tabs'`,
    `      <div className="flex w-96 flex-col gap-4">
        <Tabs aria-label="Views" idBase="v" value={tab} onValueChange={setTab}
          items={[{ id: 'preview', label: 'Preview' }, { id: 'code', label: 'Code' }]} />
        <TabPanel idBase="v" tabId={tab} active>{tab} panel</TabPanel>
      </div>`,
    `  const [tab, setTab] = useState('preview')`,
  ),
  accordion: wrap(
    `import { Accordion } from './Accordion'`,
    `      <Accordion className="w-96" items={[
        { id: 'a', title: 'Where is data stored?', content: 'In IndexedDB.' },
        { id: 'b', title: 'Can I export tokens?', content: 'Yes, CSS or JSON.' },
      ]} />`,
  ),
  'dropdown-menu': wrap(
    `import { DropdownMenu } from './DropdownMenu'`,
    `      <DropdownMenu items={[
        { label: 'Rename', onSelect: () => console.log('rename') },
        { type: 'separator' },
        { label: 'Delete', destructive: true, onSelect: () => console.log('delete') },
      ]}>
        <button className="rounded-md border border-border px-3 py-2 text-sm">Actions</button>
      </DropdownMenu>`,
  ),
  'breadcrumbs-pagination': wrap(
    `import { useState } from 'react'\nimport { Breadcrumbs } from './Breadcrumbs'\nimport { Pagination } from './Pagination'`,
    `      <div className="flex flex-col items-center gap-6">
        <Breadcrumbs items={[{ label: 'Projects', href: '#' }, { label: 'thoth-web', href: '#' }, { label: 'Settings' }]} />
        <Pagination page={page} pageCount={12} onPageChange={setPage} />
      </div>`,
    `  const [page, setPage] = useState(4)`,
  ),
  spinner: wrap(
    `import { Spinner } from './Spinner'`,
    `      <div className="flex items-center gap-6">
        <Spinner /><Spinner variant="dots" /><Spinner variant="bars" /><Spinner variant="stylus" size="lg" />
      </div>`,
  ),
  progress: wrap(`import { Progress } from './Progress'`, `      <Progress className="w-80" label="Uploading" value={64} showValue />`),
  skeleton: wrap(`import { SkeletonPreset } from './Skeleton'`, `      <div className="w-96"><SkeletonPreset preset="card" /></div>`),
  'empty-state': wrap(
    `import { Inbox } from 'lucide-react'\nimport { EmptyState } from './EmptyState'`,
    `      <EmptyState variant="dashed" icon={<Inbox />} title="No references yet" description="Save something to come back to." />`,
  ),
  'bar-chart': wrap(
    `import { BarChart } from './BarChart'`,
    `      <div className="w-full max-w-xl">
        <BarChart title="Builds per day" data={[{ label: 'Mon', value: 42 }, { label: 'Tue', value: 58 }, { label: 'Wed', value: 51 }, { label: 'Thu', value: 77 }]} />
      </div>`,
  ),
  'line-chart': wrap(
    `import { LineChart } from './LineChart'`,
    `      <div className="w-full max-w-xl">
        <LineChart title="Sessions" labels={['Jan', 'Feb', 'Mar', 'Apr', 'May']} series={[{ name: 'Sessions', values: [320, 410, 380, 520, 610] }]} />
      </div>`,
  ),
}
