import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Field, TextField, Textarea } from '../../components/input/Input'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { Checkbox } from '../../components/checkbox/Checkbox'

const steps = ['Projeto', 'Plano', 'Revisão']

/** Multi-step form: stepper, one question group per step, live summary aside. */
export default function FormLayout() {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Atlas')
  const [plan, setPlan] = useState('pro')
  const [terms, setTerms] = useState(false)
  return (
    <div className="@container flex min-h-full flex-col bg-background p-4 text-fg @3xl:p-10">
      {/* Full screen on a tall screen: the form sits in the middle, a little wider on big screens. */}
      <div className="mx-auto my-auto grid w-full max-w-5xl gap-8 @[100rem]:max-w-6xl @4xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-6">
          <ol className="flex items-center gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex flex-1 items-center gap-2">
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium ${i < step ? 'bg-primary text-primary-fg' : i === step ? 'border-2 border-primary text-fg' : 'border border-border-strong text-fg-subtle'}`}
                >
                  {i < step ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5" /> : i + 1}
                </span>
                <span className={`text-sm ${i === step ? 'font-medium text-fg' : 'text-fg-muted'}`}>{s}</span>
                {i < steps.length - 1 && <span className="h-px flex-1 bg-border" />}
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
            {step === 0 && (
              <>
                <TextField label="Nome do projeto" value={name} onChange={(e) => setName(e.target.value)} required />
                <Field label="Descrição" hint="Opcional. Aparece no cartão do projeto.">
                  {(f) => <Textarea {...f} placeholder="Para que serve este projeto?" />}
                </Field>
              </>
            )}
            {step === 1 && (
              <RadioGroup
                label="Plano"
                variant="cards"
                value={plan}
                onValueChange={setPlan}
                options={[
                  { value: 'hobby', label: 'Hobby', description: '1 usuário', meta: 'Grátis' },
                  { value: 'pro', label: 'Pro', description: '5 usuários e prévias', meta: 'R$ 20/mês' },
                  { value: 'team', label: 'Team', description: 'SSO e funções', meta: 'R$ 60/mês' },
                ]}
              />
            )}
            {step === 2 && (
              <>
                <p className="text-sm text-fg-muted">Confira o resumo e crie o projeto.</p>
                <Checkbox checked={terms} onCheckedChange={setTerms} label="Concordo com os termos do espaço de trabalho" />
              </>
            )}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Voltar
            </Button>
            {step < 2 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!name.trim()}>
                Continuar
              </Button>
            ) : (
              <Button disabled={!terms}>Criar projeto</Button>
            )}
          </div>
        </div>
        <aside className="flex h-fit flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Resumo</span>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Nome</dt>
              <dd className="truncate font-medium">{name || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-fg-muted">Plano</dt>
              <dd className="font-medium capitalize">{plan}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2">
              <dt className="text-fg-muted">A pagar hoje</dt>
              <dd className="font-medium tabular-nums">{plan === 'hobby' ? 'R$ 0' : plan === 'pro' ? 'R$ 20' : 'R$ 60'}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
