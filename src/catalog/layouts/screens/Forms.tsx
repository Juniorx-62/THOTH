import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Field, TextField, Textarea } from '../../components/input/Input'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { Checkbox } from '../../components/checkbox/Checkbox'

const steps = ['Project', 'Plan', 'Review']

/** Multi-step form: stepper, one question group per step, live summary aside. */
export default function FormLayout() {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Atlas')
  const [plan, setPlan] = useState('pro')
  const [terms, setTerms] = useState(false)
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-10">
      <div className="mx-auto grid max-w-5xl gap-8 @4xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-6">
          <ol className="flex items-center gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex flex-1 items-center gap-2">
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium ${i < step ? 'bg-primary text-primary-fg' : i === step ? 'border-2 border-primary text-fg' : 'border border-border-strong text-fg-subtle'}`}
                >
                  {i < step ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className={`text-sm ${i === step ? 'font-medium text-fg' : 'text-fg-muted'}`}>{s}</span>
                {i < steps.length - 1 && <span className="h-px flex-1 bg-border" />}
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
            {step === 0 && (
              <>
                <TextField label="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Field label="Description" hint="Optional — shown on the project card.">
                  {(f) => <Textarea {...f} placeholder="What is this project for?" />}
                </Field>
              </>
            )}
            {step === 1 && (
              <RadioGroup
                label="Plan"
                variant="cards"
                value={plan}
                onValueChange={setPlan}
                options={[
                  { value: 'hobby', label: 'Hobby', description: '1 seat', meta: 'Free' },
                  { value: 'pro', label: 'Pro', description: '5 seats, previews', meta: '$20/mo' },
                  { value: 'team', label: 'Team', description: 'SSO and roles', meta: '$60/mo' },
                ]}
              />
            )}
            {step === 2 && (
              <>
                <p className="text-sm text-fg-muted">Check the summary, then create the project.</p>
                <Checkbox checked={terms} onCheckedChange={setTerms} label="I agree to the workspace terms" />
              </>
            )}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
            {step < 2 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!name.trim()}>
                Continue
              </Button>
            ) : (
              <Button disabled={!terms}>Create project</Button>
            )}
          </div>
        </div>
        <aside className="flex h-fit flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Summary</span>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Name</dt>
              <dd className="truncate font-medium">{name || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Plan</dt>
              <dd className="font-medium capitalize">{plan}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2">
              <dt className="text-fg-muted">Due today</dt>
              <dd className="font-medium tabular-nums">{plan === 'hobby' ? '$0' : plan === 'pro' ? '$20' : '$60'}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
