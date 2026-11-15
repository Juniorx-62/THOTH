import { useState, type ReactNode } from 'react'
import { Bell, CreditCard, KeyRound, Palette, Shield, User } from 'lucide-react'
import { TextField } from '../../components/input/Input'
import { Switch } from '../../components/switch/Switch'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SaveBar } from '../../components/save-bar/SaveBar'
import { useDirty } from '../../components/save-bar/use-dirty'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const sections = [
  { id: 'profile', label: 'Profile', icon: User, title: 'Profile', description: 'How you appear to your workspace.' },
  { id: 'appearance', label: 'Appearance', icon: Palette, title: 'Appearance', description: 'Theme and density for this device.' },
  { id: 'notifications', label: 'Notifications', icon: Bell, title: 'Notifications', description: 'Choose what reaches your inbox.' },
  { id: 'security', label: 'Security', icon: Shield, title: 'Security', description: 'Sign-in protection for your account.' },
  { id: 'api', label: 'API keys', icon: KeyRound, title: 'API keys', description: 'Tokens for scripts and integrations.' },
  { id: 'billing', label: 'Billing', icon: CreditCard, title: 'Billing', description: 'Plan, invoices and payment method.' },
] as const

type SectionId = (typeof sections)[number]['id']

const saved = {
  name: 'Ada Okafor',
  handle: 'ada',
  email: 'ada@northwind.dev',
  theme: 'system',
  density: 'comfortable',
  weekly: true,
  mentions: true,
  deploys: false,
  twoFactor: true,
  alerts: true,
}

/** One "label | controls" row group, stacked on narrow frames. */
function Group({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-t border-border pt-6 @2xl:grid-cols-[200px_1fr]">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-fg-subtle">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function SwitchList({ children }: { children: ReactNode }) {
  return <div className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface [&>*]:p-3">{children}</div>
}

/**
 * Settings: section navigation, grouped label/field rows and a save bar that
 * exists only while the values differ from what was last saved — reverting a
 * change by hand makes it disappear again. ⌘/Ctrl+S saves.
 */
export default function SettingsLayout() {
  const [active, setActive] = useState<SectionId>('profile')
  const [values, setValues] = useState(saved)
  const { dirty, changed, baseline, commit } = useDirty(values)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const set = <K extends keyof typeof saved>(k: K, v: (typeof saved)[K]) => setValues((s) => ({ ...s, [k]: v }))

  const save = () => {
    setSaving(true)
    setTimeout(() => {
      commit()
      setSaving(false)
      setSavedAt('Saved just now')
    }, 700)
  }

  const section = sections.find((s) => s.id === active)!
  // Which sections hold unsaved edits — marked in the navigation.
  const owners: Record<string, SectionId> = {
    name: 'profile',
    handle: 'profile',
    email: 'profile',
    theme: 'appearance',
    density: 'appearance',
    weekly: 'notifications',
    mentions: 'notifications',
    deploys: 'notifications',
    twoFactor: 'security',
    alerts: 'security',
  }
  const dirtySections = new Set(changed.map((k) => owners[k as string]))

  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 @3xl:flex-row @3xl:p-8">
        <nav aria-label="Settings sections" className="flex shrink-0 gap-1 overflow-x-auto [scrollbar-width:none] @3xl:w-48 @3xl:flex-col">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              aria-current={active === s.id ? 'page' : undefined}
              className={cx(
                'flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                active === s.id ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg',
              )}
            >
              <s.icon className="size-4" aria-hidden /> {s.label}
              {dirtySections.has(s.id) && <span aria-label="Unsaved changes" className="ml-auto size-1.5 rounded-full bg-warning" />}
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">{section.title}</h1>
            <p className="text-sm text-fg-muted">{section.description}</p>
          </header>

          {active === 'profile' && (
            <>
              <Group title="Personal info" hint="Visible to teammates.">
                <div className="grid gap-4 @lg:grid-cols-2">
                  <TextField label="Full name" value={values.name} onChange={(e) => set('name', e.target.value)} />
                  <TextField label="Display name" value={values.handle} onChange={(e) => set('handle', e.target.value)} />
                  <TextField
                    className="@lg:col-span-2"
                    label="Email"
                    value={values.email}
                    onChange={(e) => set('email', e.target.value)}
                    hint="Changing it requires re-verification."
                  />
                </div>
              </Group>
            </>
          )}

          {active === 'appearance' && (
            <>
              <Group title="Theme" hint="Follows your system unless you pick one.">
                <SegmentedControl
                  label="Theme"
                  value={values.theme}
                  onValueChange={(v) => set('theme', v)}
                  options={[
                    { value: 'system', label: 'System' },
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                  ]}
                />
              </Group>
              <Group title="Density" hint="Row height in tables and lists.">
                <SegmentedControl
                  label="Density"
                  value={values.density}
                  onValueChange={(v) => set('density', v)}
                  options={[
                    { value: 'compact', label: 'Compact' },
                    { value: 'comfortable', label: 'Comfortable' },
                  ]}
                />
              </Group>
            </>
          )}

          {active === 'notifications' && (
            <Group title="Email" hint="Choose what reaches your inbox.">
              <SwitchList>
                {(
                  [
                    ['weekly', 'Weekly digest', 'A summary every Monday.'],
                    ['mentions', 'Mentions', 'When someone @mentions you.'],
                    ['deploys', 'Failed deploys', 'Only for projects you own.'],
                  ] as const
                ).map(([k, label, desc]) => (
                  <div key={k}>
                    <Switch labelPosition="start" label={label} description={desc} checked={values[k]} onCheckedChange={(v) => set(k, v)} />
                  </div>
                ))}
              </SwitchList>
            </Group>
          )}

          {active === 'security' && (
            <Group title="Sign-in" hint="Extra checks when you sign in.">
              <SwitchList>
                <div>
                  <Switch
                    labelPosition="start"
                    label="Two-factor authentication"
                    description="A code from your authenticator app at every sign-in."
                    checked={values.twoFactor}
                    onCheckedChange={(v) => set('twoFactor', v)}
                  />
                </div>
                <div>
                  <Switch
                    labelPosition="start"
                    label="New device alerts"
                    description="Email me when my account signs in somewhere new."
                    checked={values.alerts}
                    onCheckedChange={(v) => set('alerts', v)}
                  />
                </div>
              </SwitchList>
            </Group>
          )}

          {(active === 'api' || active === 'billing') && (
            <Group title={section.title} hint="Not part of this demo.">
              <p className="rounded-xl border border-dashed border-border-strong p-4 text-sm text-fg-muted">
                Edits in the other sections stay pending while you browse here — the save bar follows you.
              </p>
            </Group>
          )}

          <p className="h-4 text-xs text-fg-subtle" aria-live="polite">
            {!dirty && savedAt}
          </p>

          <SaveBar
            open={dirty}
            saving={saving}
            changes={changed.length}
            onSave={save}
            onDiscard={() => setValues(baseline)}
          />
        </div>
      </div>
    </div>
  )
}
