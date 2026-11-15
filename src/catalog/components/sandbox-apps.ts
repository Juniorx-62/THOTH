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
  'status-badge': wrap(
    `import { StatusBadge } from './StatusBadge'`,
    `      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="success" dot="pulse">Live</StatusBadge>
        <StatusBadge tone="warning" dot>Pending review</StatusBadge>
        <StatusBadge tone="error" appearance="solid">Failed</StatusBadge>
        <StatusBadge tone="neutral" appearance="outline">Draft</StatusBadge>
      </div>`,
  ),
  avatar: wrap(
    `import { Avatar, AvatarStack } from './Avatar'`,
    `      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-3">
          <Avatar name="Ada Lovelace" status="online" size="lg" />
          <Avatar name="Grace Hopper" status="away" size="lg" />
          <Avatar name="Broken Image" src="/missing.png" status="busy" size="lg" />
        </div>
        <AvatarStack people={['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Barbara Liskov', 'Linus Torvalds', 'Margaret Hamilton'].map((name) => ({ name }))} max={4} label="6 collaborators" />
      </div>`,
  ),
  alert: wrap(
    `import { useState } from 'react'\nimport { Alert } from './Alert'`,
    `      <div className="flex w-full max-w-xl flex-col gap-3">
        {open && (
          <Alert tone="warning" title="Your plan renews in 3 days" onDismiss={() => setOpen(false)}
            actions={<button className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm text-white">Update card</button>}>
            The card ending in 4242 expires this month.
          </Alert>
        )}
        <Alert tone="error" compact title="Couldn’t refresh — showing data from 10:42." />
        <Alert tone="success" appearance="accent" title="Domain verified">thoth.dev now points to this workspace.</Alert>
      </div>`,
    `  const [open, setOpen] = useState(true)`,
  ),
  'segmented-control': wrap(
    `import { useState } from 'react'\nimport { SegmentedControl } from './SegmentedControl'`,
    `      <div className="flex flex-col items-center gap-3">
        <SegmentedControl label="Period" value={period} onValueChange={setPeriod}
          options={[{ value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }, { value: '90d', label: '90 days' }]} />
        <p className="text-sm opacity-70">Showing the last {period}</p>
      </div>`,
    `  const [period, setPeriod] = useState('30d')`,
  ),
  stepper: wrap(
    `import { useState } from 'react'\nimport { Stepper } from './Stepper'`,
    `      <div className="flex w-full max-w-2xl flex-col gap-6">
        <Stepper current={step} onStepClick={setStep}
          steps={[{ title: 'Account', description: 'Name and email' }, { title: 'Workspace', description: 'Team and URL' }, { title: 'Review', description: 'Confirm and launch' }]} />
        <div className="flex justify-end gap-2">
          <button className="rounded-md px-3 py-1.5 text-sm" onClick={() => setStep(Math.max(0, step - 1))}>Back</button>
          <button className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm text-white" onClick={() => setStep(Math.min(3, step + 1))}>Next</button>
        </div>
      </div>`,
    `  const [step, setStep] = useState(1)`,
  ),
  'stat-card': wrap(
    `import { StatCard } from './StatCard'`,
    `      <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
        <StatCard label="Revenue" value="$48,320" delta={{ value: 12.4, label: 'vs last month' }} series={[12, 14, 13, 17, 16, 19, 21, 24, 27]} />
        <StatCard label="Churn" value="2.1%" tone="success" delta={{ value: -0.8, goodWhen: 'down', label: 'vs last month' }} series={[30, 28, 27, 25, 22, 21, 19, 18]} />
        <StatCard label="Failed payments" value="37" tone="error" delta={{ value: 18, goodWhen: 'down', label: 'vs last month' }} series={[8, 9, 12, 11, 15, 18, 21]} />
      </div>`,
  ),
  confirm: wrap(
    `import { useState } from 'react'\nimport { ConfirmProvider, useConfirm } from './Confirm'\n\nfunction DeleteButton() {\n  const { confirm } = useConfirm()\n  const [result, setResult] = useState('')\n  return (\n    <div className="flex flex-col items-center gap-3">\n      <button className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white" onClick={async () => {\n        const ok = await confirm({ title: 'Delete project?', description: 'This can’t be undone.', confirmLabel: 'Delete', tone: 'danger',\n          onConfirm: () => new Promise((r) => setTimeout(r, 1000)) })\n        setResult(ok ? 'Deleted' : 'Cancelled')\n      }}>Delete project</button>\n      <p className="text-sm opacity-70">{result}</p>\n    </div>\n  )\n}`,
    `      <ConfirmProvider>
        <DeleteButton />
      </ConfirmProvider>`,
  ),
  'save-bar': wrap(
    `import { useState } from 'react'\nimport { SaveBar } from './SaveBar'\nimport { useDirty } from './use-dirty'`,
    `      <div className="w-full max-w-md rounded-xl border p-5">
        <label className="flex flex-col gap-1.5 text-sm">Display name
          <input className="rounded-md border px-3 py-2" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        </label>
        <SaveBar open={dirty} changes={changed.length} saving={saving} onDiscard={() => setValues(baseline)}
          onSave={() => { setSaving(true); setTimeout(() => { setSaving(false); commit() }, 800) }} />
      </div>`,
    `  const [values, setValues] = useState({ name: 'Ada Lovelace' })\n  const { dirty, changed, baseline, commit } = useDirty(values)\n  const [saving, setSaving] = useState(false)`,
  ),
  'date-picker': wrap(
    `import { useState } from 'react'\nimport { DatePicker } from './DatePicker'`,
    `      <div className="flex w-72 flex-col gap-4">
        <DatePicker label="Due date" value={date} onChange={setDate} />
        <DatePicker mode="range" label="Reporting period" value={range} onChange={setRange} />
      </div>`,
    `  const [date, setDate] = useState(null)\n  const [range, setRange] = useState(null)`,
  ),
  'number-field': wrap(
    `import { useState } from 'react'\nimport { NumberField } from './NumberField'`,
    `      <NumberField className="w-56" label="Seats" value={seats} onValueChange={setSeats} min={1} max={50} suffix="seats" />`,
    `  const [seats, setSeats] = useState(5)`,
  ),
  slider: wrap(
    `import { useState } from 'react'\nimport { Slider } from './Slider'`,
    `      <Slider className="w-72" label="Volume" value={v} onValueChange={setV} format={(n) => n + '%'} />`,
    `  const [v, setV] = useState(40)`,
  ),
  'password-field': wrap(
    `import { useState } from 'react'\nimport { PasswordField } from './PasswordField'`,
    `      <PasswordField className="w-72" value={pw} onValueChange={setPw} />`,
    `  const [pw, setPw] = useState('')`,
  ),
  'money-input': wrap(
    `import { useState } from 'react'\nimport { MoneyInput } from './MoneyInput'`,
    `      <MoneyInput className="w-80" label="Withdraw" cents={cents} onCentsChange={setCents} min={1000} max={248000} fee={50} />`,
    `  const [cents, setCents] = useState(15000)`,
  ),
  'choice-cards': wrap(
    `import { useState } from 'react'\nimport { ChoiceCards } from './ChoiceCards'`,
    `      <ChoiceCards className="w-full max-w-2xl" label="Plan" value={plan} onValueChange={setPlan} columns={3} options={[
        { value: 'starter', title: 'Starter', description: 'For one person.' },
        { value: 'team', title: 'Team', description: 'Shared projects.', badge: 'Popular' },
        { value: 'scale', title: 'Scale', description: 'SSO and SLA.', disabledReason: 'Talk to sales.' },
      ]} />`,
    `  const [plan, setPlan] = useState('team')`,
  ),
  'tag-input': wrap(
    `import { useState } from 'react'\nimport { TagInput } from './TagInput'`,
    `      <div className="w-80 pb-40"><TagInput label="Topics" value={tags} onValueChange={setTags} options={['design', 'motion', 'tokens', 'research'].map((t) => ({ value: t, label: t }))} /></div>`,
    `  const [tags, setTags] = useState(['motion'])`,
  ),
  dropzone: wrap(
    `import { Dropzone } from './Dropzone'`,
    `      <Dropzone className="w-96" accept="image/*" maxSize={5e6} onFiles={(ok, rejected) => console.log('accepted', ok.map((f) => f.name), 'rejected', rejected)} hint="Images up to 5 MB" />`,
  ),
  'toggle-group': wrap(
    `import { useState } from 'react'\nimport { ToggleGroup, Toolbar } from './ToggleGroup'`,
    `      <Toolbar label="Formatting">
        <ToggleGroup type="multiple" label="Style" value={marks} onValueChange={setMarks}
          items={[{ value: 'b', label: 'Bold' }, { value: 'i', label: 'Italic' }, { value: 'u', label: 'Underline' }]} />
      </Toolbar>`,
    `  const [marks, setMarks] = useState(['b'])`,
  ),
  'context-menu': wrap(
    `import { ContextMenu } from './ContextMenu'`,
    `      <ContextMenu label="File: report.pdf" items={[
        { label: 'Rename', onSelect: () => console.log('rename') },
        { type: 'separator' },
        { label: 'Delete', destructive: true, onSelect: () => console.log('delete') },
      ]}>
        <div className="rounded-xl border border-dashed p-10 text-sm">Right-click me (or Shift+F10)</div>
      </ContextMenu>`,
  ),
  'hover-card': wrap(
    `import { HoverCard } from './HoverCard'`,
    `      <p>Reviewed by <HoverCard content={<div><b>Grace Hopper</b><p>Staff engineer</p></div>}><a href="#">@grace</a></HoverCard>.</p>`,
  ),
  'guided-tour': wrap(
    `import { useState } from 'react'\nimport { Tour } from './Tour'`,
    `      <div className="flex flex-col items-center gap-4">
        <span id="step-a" className="rounded-md border px-3 py-2">Search</span>
        <span id="step-b" className="rounded-md bg-neutral-900 px-3 py-2 text-white">New project</span>
        <button onClick={() => setOpen(true)}>Start tour</button>
        <Tour open={open} onClose={() => setOpen(false)} steps={[
          { target: '#step-a', title: 'Find anything', body: 'Search by name or tag.' },
          { target: '#step-b', title: 'Start a project', body: 'From scratch or a template.' },
        ]} />
      </div>`,
    `  const [open, setOpen] = useState(false)`,
  ),
  timeline: wrap(
    `import { Timeline } from './Timeline'`,
    `      <Timeline className="w-80" label="Deploy" variant="progress" events={[
        { id: '1', title: 'Build', state: 'done', time: '14:02' },
        { id: '2', title: 'Tests', state: 'current', time: '14:03' },
        { id: '3', title: 'Deploy', state: 'upcoming' },
      ]} />`,
  ),
  'banner-queue': wrap(
    `import { BannerQueue } from './BannerQueue'`,
    `      <div className="w-full max-w-2xl"><BannerQueue banners={[
        { id: 'a', tone: 'critical', message: 'Payment failed — update your card.' },
        { id: 'b', tone: 'info', message: 'New: CSV export.', dismissible: true },
      ]} onDismiss={(id) => console.log('dismiss', id)} /></div>`,
  ),
}
