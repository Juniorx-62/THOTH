import { useState } from 'react'
import { Bell, CreditCard, KeyRound, Palette, Shield, User } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'
import { Switch } from '../../components/switch/Switch'

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'api', label: 'API keys', icon: KeyRound },
  { id: 'billing', label: 'Billing', icon: CreditCard },
]

/** Settings: section nav on the left, grouped forms with a sticky save bar. */
export default function SettingsLayout() {
  const [active, setActive] = useState('profile')
  const [toggles, setToggles] = useState({ weekly: true, mentions: true, deploys: false })
  const [dirty, setDirty] = useState(false)
  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 @3xl:flex-row @3xl:p-8">
        <nav aria-label="Settings sections" className="flex shrink-0 gap-1 overflow-x-auto @3xl:w-48 @3xl:flex-col">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm whitespace-nowrap ${active === s.id ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg'}`}
            >
              <s.icon className="size-4" /> {s.label}
            </button>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Profile</h1>
            <p className="text-sm text-fg-muted">How you appear to your workspace.</p>
          </header>
          <section className="grid gap-x-8 gap-y-4 border-t border-border pt-6 @2xl:grid-cols-[200px_1fr]">
            <div>
              <h2 className="text-sm font-medium">Personal info</h2>
              <p className="text-xs text-fg-subtle">Visible to teammates.</p>
            </div>
            <div className="grid gap-4 @lg:grid-cols-2">
              <TextField label="Full name" defaultValue="Ada Okafor" onChange={() => setDirty(true)} />
              <TextField label="Display name" defaultValue="ada" onChange={() => setDirty(true)} />
              <TextField className="@lg:col-span-2" label="Email" defaultValue="ada@northwind.dev" hint="Changing it requires re-verification." onChange={() => setDirty(true)} />
            </div>
          </section>
          <section className="grid gap-x-8 gap-y-4 border-t border-border pt-6 @2xl:grid-cols-[200px_1fr]">
            <div>
              <h2 className="text-sm font-medium">Email notifications</h2>
              <p className="text-xs text-fg-subtle">Choose what reaches your inbox.</p>
            </div>
            <div className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
              {(
                [
                  ['weekly', 'Weekly digest', 'A summary every Monday.'],
                  ['mentions', 'Mentions', 'When someone @mentions you.'],
                  ['deploys', 'Failed deploys', 'Only for projects you own.'],
                ] as const
              ).map(([k, label, desc]) => (
                <div key={k} className="p-3">
                  <Switch
                    labelPosition="start"
                    label={label}
                    description={desc}
                    checked={toggles[k]}
                    onCheckedChange={(v) => {
                      setToggles((t) => ({ ...t, [k]: v }))
                      setDirty(true)
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
          <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-border bg-background/90 py-3 backdrop-blur">
            {dirty && <span className="mr-auto text-xs text-fg-subtle">Unsaved changes</span>}
            <Button variant="ghost" disabled={!dirty} onClick={() => setDirty(false)}>
              Discard
            </Button>
            <Button disabled={!dirty} onClick={() => setDirty(false)}>
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
