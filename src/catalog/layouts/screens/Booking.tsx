import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft02Icon,
  Calendar03Icon,
  CalendarCheckIcon,
  Clock01Icon,
  Location01Icon,
  ScissorIcon,
  StarIcon,
  UserMultipleIcon,
  UserRoundIcon,
} from '@hugeicons/core-free-icons'
import { Avatar } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Field, Textarea, TextField } from '../../components/input/Input'
import { Stepper } from '../../components/stepper/Stepper'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const pad = (n: number) => String(n).padStart(2, '0')

type Step = 0 | 1 | 2 | 3

interface Service {
  id: string
  group: 'Cabelo' | 'Unhas' | 'Rosto'
  name: string
  minutes: number
  price: number
  note?: string
}

const services: Service[] = [
  { id: 'corte-fem', group: 'Cabelo', name: 'Corte feminino', minutes: 60, price: 90 },
  { id: 'corte-masc', group: 'Cabelo', name: 'Corte masculino', minutes: 30, price: 50 },
  { id: 'escova', group: 'Cabelo', name: 'Escova modelada', minutes: 45, price: 60 },
  { id: 'coloracao', group: 'Cabelo', name: 'Coloração', minutes: 120, price: 180, note: 'Inclui teste de mecha' },
  { id: 'manicure', group: 'Unhas', name: 'Manicure', minutes: 40, price: 35 },
  { id: 'pedicure', group: 'Unhas', name: 'Pedicure', minutes: 50, price: 40 },
  { id: 'sobrancelha', group: 'Rosto', name: 'Design de sobrancelhas', minutes: 30, price: 45 },
]
const groups = ['Cabelo', 'Unhas', 'Rosto'] as const

const pros = [
  { id: 'carla', name: 'Carla Mendes', photo: '/fotos/pessoas/carla.webp', role: 'Cabeleireira', rating: '4,9', reviews: 212, does: ['corte-fem', 'escova', 'coloracao'] },
  { id: 'rafael', name: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', role: 'Barbeiro e cabeleireiro', rating: '4,8', reviews: 154, does: ['corte-masc', 'corte-fem', 'escova'] },
  { id: 'juliana', name: 'Juliana Costa', photo: '/fotos/pessoas/eduarda.webp', role: 'Manicure e designer de sobrancelhas', rating: '5,0', reviews: 98, does: ['manicure', 'pedicure', 'sobrancelha'] },
  { id: 'beatriz', name: 'Beatriz Santos', photo: '/fotos/pessoas/beatriz.webp', role: 'Colorista', rating: '4,9', reviews: 76, does: ['coloracao', 'escova'] },
]
const ANY = 'any'

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const WEEKDAYS_LONG = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

/** Fixed "today" so the sample agenda always lines up: 15/11/2026, a Sunday. */
const days = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(2026, 10, 15 + i, 12)
  const key = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const closed = date.getDay() === 0 ? 'Fechado' : key === '2026-11-20' ? 'Feriado' : null
  return { index: i, key, date, closed }
})

const hhmm = (t: number) => `${pad(Math.floor(t / 60))}:${pad(t % 60)}`
const dayShort = (d: Date) => `${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`
const dayLong = (d: Date) => `${WEEKDAYS_LONG[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`

/** Opening hours: 9h to 20h, Saturdays until 14h. Slots every 30 minutes that fit the service. */
function slotTimes(date: Date, minutes: number) {
  const close = date.getDay() === 6 ? 14 * 60 : 20 * 60
  const list: number[] = []
  for (let t = 9 * 60; t + minutes <= close; t += 30) list.push(t)
  return list
}
/** Seeded "agenda": some slots are taken, the same ones on every visit. */
const proFree = (day: number, pro: number, t: number) => (day * 7 + pro * 13 + (t / 30) * 5) % 11 > 3

const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

type FormField = 'name' | 'phone' | 'email'

/**
 * Booking flow: service, professional (or anyone available), day and time,
 * then contact details with validation and a confirmation. A summary
 * follows every choice; the stepper lets people go back to finished steps.
 */
export default function BookingLayout() {
  const base = useId()
  const [step, setStep] = useState<Step>(0)
  const [done, setDone] = useState(false)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [proId, setProId] = useState<string | null>(null)
  const [dayIndex, setDayIndex] = useState(1)
  const [time, setTime] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' })
  const [reminder, setReminder] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({})
  const [sending, setSending] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const card = useRef<HTMLElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const moved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    heading.current?.focus()
  }, [step, done])

  const service = services.find((s) => s.id === serviceId) ?? null
  const eligible = service ? pros.filter((p) => p.does.includes(service.id)) : pros
  const day = days[dayIndex]
  const freeAt = (dIdx: number, t: number, who: string | null) => {
    const pool = who && who !== ANY ? eligible.filter((p) => p.id === who) : eligible
    return pool.find((p) => proFree(dIdx, pros.indexOf(p), t)) ?? null
  }
  const timesFor = (dIdx: number) => (service && !days[dIdx].closed ? slotTimes(days[dIdx].date, service.minutes) : [])
  const openCount = (dIdx: number) => timesFor(dIdx).filter((t) => freeAt(dIdx, t, proId)).length
  const assigned = time !== null ? freeAt(dayIndex, time, proId) : null
  const pro = proId && proId !== ANY ? pros.find((p) => p.id === proId)! : null
  const nextFree = (who: string) => {
    for (const d of days) {
      if (d.closed) continue
      const t = timesFor(d.index).find((x) => freeAt(d.index, x, who))
      if (t !== undefined) return `${d.index === 1 ? 'amanhã' : dayShort(d.date)}, ${hhmm(t)}`
    }
    return 'sem horários nas próximas 2 semanas'
  }

  const go = (s: Step) => {
    // Entering the calendar on a full or closed day jumps to the first day with free times.
    if (s === 2 && (days[dayIndex].closed || openCount(dayIndex) === 0)) {
      const open = days.find((d) => !d.closed && openCount(d.index) > 0)
      if (open) setDayIndex(open.index)
    }
    moved.current = true
    setStepError(null)
    setStep(s)
  }

  const chooseService = (id: string) => {
    setServiceId(id)
    if (proId && proId !== ANY && !pros.find((p) => p.id === proId)!.does.includes(id)) setProId(null)
    setTime(null)
    setStepError(null)
  }

  const next = () => {
    const missing = ['Escolha um serviço para continuar.', 'Escolha quem vai atender você.', 'Escolha um dia e um horário.'][step]
    const ok = [!!service, !!proId, time !== null][step]
    if (!ok) {
      setStepError(missing)
      card.current?.querySelector<HTMLInputElement>('input[type="radio"]:not(:disabled)')?.focus()
      return
    }
    go((step + 1) as Step)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Partial<Record<FormField, string>> = {}
    if (form.name.trim().split(/\s+/).length < 2) errs.name = 'Informe o nome e o sobrenome.'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length !== 11 || digits[2] !== '9') errs.phone = 'Informe um celular com DDD, como (11) 98765-4321.'
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Confira o e-mail ou deixe o campo em branco.'
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true)
    timer.current = setTimeout(() => {
      setSending(false)
      moved.current = true
      setDone(true)
    }, 900)
  }

  const reset = () => {
    setServiceId(null)
    setProId(null)
    setDayIndex(1)
    setTime(null)
    setForm({ name: '', phone: '', email: '', notes: '' })
    setErrors({})
    setDone(false)
    go(0)
  }

  const setField = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in errors) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const headingClass = 'text-lg font-semibold tracking-tight outline-none'
  const slotsByPeriod = (['Manhã', 'Tarde', 'Noite'] as const).map((label, i) => ({
    label,
    times: timesFor(dayIndex).filter((t) => (i === 0 ? t < 12 * 60 : i === 1 ? t >= 12 * 60 && t < 18 * 60 : t >= 18 * 60)),
  }))

  const summary = (
    <dl className="flex flex-col gap-3 text-sm">
      {[
        { icon: ScissorIcon, label: 'Serviço', value: service ? `${service.name} · ${service.minutes} min` : null, empty: 'Escolha um serviço' },
        { icon: UserRoundIcon, label: 'Profissional', value: assigned ? `${assigned.name}${proId === ANY ? ' (primeira disponível)' : ''}` : pro ? pro.name : proId === ANY ? 'Qualquer profissional' : null, empty: 'Escolha quem atende' },
        { icon: Calendar03Icon, label: 'Data e horário', value: time !== null ? `${dayShort(day.date)} às ${hhmm(time)}` : null, empty: 'Escolha dia e horário' },
        { icon: Location01Icon, label: 'Local', value: 'Studio Bem-Estar, Vila Madalena', empty: '' },
      ].map((row) => (
        // Each pair sits directly in its div (the only grouping a <dl> allows); the icon goes inside the <dt>.
        <div key={row.label} className="relative flex min-w-0 flex-col pl-6.5">
          <dt className="text-xs text-fg-subtle">
            <HugeiconsIcon icon={row.icon} className="absolute top-0.5 left-0 size-4 text-fg-subtle" aria-hidden />
            {row.label}
          </dt>
          <dd className={cx(row.value ? 'font-medium' : 'text-fg-subtle italic')}>{row.value ?? row.empty}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
        <dt className="text-fg-muted">Total</dt>
        <dd className="text-right">
          <span className="text-md font-semibold tabular-nums">{service ? money(service.price) : 'R$ 0,00'}</span>
          <span className="block text-xs text-fg-subtle">pago no local, em Pix ou cartão</span>
        </dd>
      </div>
    </dl>
  )

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      {/* Full screen on a tall screen: the form sits in the middle, a little wider on big screens. */}
      <div className="mx-auto my-auto flex w-full max-w-6xl flex-col gap-6 p-4 @3xl:p-8 @[100rem]:max-w-7xl">
        <header className="flex flex-col gap-1">
          <p className="flex items-center gap-2 text-xs text-fg-subtle">
            <span aria-hidden className="size-4 rounded-md bg-primary" />
            Studio Bem-Estar · Rua Harmonia, 410 · Vila Madalena, São Paulo
          </p>
          <h1 className="text-xl font-semibold tracking-tight">Agendar horário</h1>
        </header>

        {done && service && assigned && time !== null ? (
          <section aria-labelledby={`${base}-h`} className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 rounded-2xl border border-border bg-surface p-6 text-center @3xl:p-8">
            <span aria-hidden className="grid size-12 place-items-center rounded-full bg-success/14 text-success">
              <HugeiconsIcon icon={CalendarCheckIcon} aria-hidden className="size-6" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                Agendamento confirmado
              </h2>
              <p className="text-sm text-fg-muted">
                Até {dayLong(day.date)}, {form.name.trim().split(/\s+/)[0]}! Código <strong className="font-mono font-medium text-fg">AG-{day.key.slice(8)}{day.key.slice(5, 7)}-{pad(time / 30)}</strong>.
              </p>
            </div>
            <div className="w-full rounded-xl border border-border bg-background p-4 text-left">{summary}</div>
            <p className="text-xs text-fg-subtle">
              {reminder ? `Enviamos um lembrete por SMS para ${form.phone} um dia antes. ` : ''}Remarque ou cancele sem custo até 24 horas antes.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setDone(false)
                  setTime(null)
                  go(2)
                }}
              >
                Remarcar
              </Button>
              <Button onClick={reset}>Fazer outro agendamento</Button>
            </div>
          </section>
        ) : (
          <>
            <Stepper
              label="Etapas do agendamento"
              steps={[{ title: 'Serviço' }, { title: 'Profissional' }, { title: 'Data e horário' }, { title: 'Seus dados' }]}
              current={step}
              onStepClick={(i) => go(i as Step)}
            />
            <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_300px] @4xl:items-start">
              <section ref={card} aria-labelledby={`${base}-h`} className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border bg-surface p-4 @3xl:p-6">
                {step === 0 && (
                  <>
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Qual serviço você quer?
                    </h2>
                    <fieldset className="flex flex-col gap-4">
                      <legend className="sr-only">Serviço</legend>
                      {groups.map((g) => (
                        <div key={g} className="flex flex-col gap-2">
                          <h3 aria-hidden className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">
                            {g}
                          </h3>
                          <div className="grid gap-2 @2xl:grid-cols-2">
                            {services
                              .filter((s) => s.group === g)
                              .map((s) => {
                                const checked = s.id === serviceId
                                return (
                                  <label
                                    key={s.id}
                                    className={cx(
                                      'relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors',
                                      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                                      checked ? 'border-primary bg-primary/6 shadow-[0_0_0_1px_var(--color-primary)]' : 'border-border bg-background hover:border-border-strong',
                                    )}
                                  >
                                    <input type="radio" name={`${base}-service`} value={s.id} checked={checked} onChange={() => chooseService(s.id)} className="sr-only" />
                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                      <span className="text-sm font-medium">{s.name}</span>
                                      <span className="flex items-center gap-1 text-xs text-fg-subtle">
                                        <HugeiconsIcon icon={Clock01Icon} className="size-3" aria-hidden />
                                        {s.minutes} min{s.note ? ` · ${s.note}` : ''}
                                      </span>
                                    </span>
                                    <span className="text-sm font-semibold tabular-nums">{money(s.price)}</span>
                                    <span
                                      aria-hidden
                                      className={cx('grid size-4 shrink-0 place-items-center rounded-full border', checked ? 'border-primary bg-primary' : 'border-border-strong')}
                                    >
                                      {checked && <span className="size-1.5 rounded-full bg-primary-fg" />}
                                    </span>
                                  </label>
                                )
                              })}
                          </div>
                        </div>
                      ))}
                    </fieldset>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Com quem?
                    </h2>
                    <fieldset className="grid gap-2 @2xl:grid-cols-2">
                      <legend className="sr-only">Profissional</legend>
                      {[{ id: ANY, name: 'Qualquer profissional', photo: '', role: 'O primeiro horário livre, com quem estiver disponível', rating: '', reviews: 0 }, ...eligible].map((p) => {
                        const checked = p.id === proId
                        return (
                          <label
                            key={p.id}
                            className={cx(
                              'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors',
                              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                              checked ? 'border-primary bg-primary/6 shadow-[0_0_0_1px_var(--color-primary)]' : 'border-border bg-background hover:border-border-strong',
                            )}
                          >
                            <input
                              type="radio"
                              name={`${base}-pro`}
                              value={p.id}
                              checked={checked}
                              onChange={() => {
                                setProId(p.id)
                                setTime(null)
                                setStepError(null)
                              }}
                              className="sr-only"
                            />
                            {p.id === ANY ? (
                              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-fg-muted">
                                <HugeiconsIcon icon={UserMultipleIcon} aria-hidden className="size-4" />
                              </span>
                            ) : (
                              <Avatar name={p.name} src={p.photo || undefined} size="md" />
                            )}
                            <span className="flex min-w-0 flex-col gap-0.5">
                              <span className="text-sm font-medium">{p.name}</span>
                              <span className="text-xs text-fg-muted">{p.role}</span>
                              {p.rating && (
                                <span className="flex items-center gap-1 text-xs text-fg-subtle">
                                  <HugeiconsIcon icon={StarIcon} className="size-3 fill-current text-warning" aria-hidden />
                                  {p.rating} ({p.reviews} avaliações)
                                </span>
                              )}
                              <span className="text-xs text-success">Próximo horário: {nextFree(p.id)}</span>
                            </span>
                          </label>
                        )
                      })}
                    </fieldset>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Escolha o dia e o horário
                    </h2>
                    <fieldset className="min-w-0">
                      <legend className="mb-2 text-sm font-medium">Dia</legend>
                      <div className="relative -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 @3xl:-mx-6 @3xl:scroll-px-6 @3xl:px-6">
                        {days.map((d) => {
                          const count = d.closed ? 0 : openCount(d.index)
                          const disabled = !!d.closed || count === 0
                          const checked = d.index === dayIndex
                          return (
                            <label
                              key={d.key}
                              className={cx(
                                'flex w-16 shrink-0 snap-start flex-col items-center gap-0.5 rounded-xl border py-2 text-center transition-colors',
                                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                                disabled
                                  ? 'cursor-not-allowed border-dashed border-border text-fg-subtle'
                                  : checked
                                    ? 'cursor-pointer border-primary bg-primary/8'
                                    : 'cursor-pointer border-border bg-background hover:border-border-strong',
                              )}
                            >
                              <input
                                type="radio"
                                name={`${base}-day`}
                                value={d.key}
                                checked={checked}
                                disabled={disabled}
                                onChange={() => {
                                  setDayIndex(d.index)
                                  setTime(null)
                                }}
                                className="sr-only"
                              />
                              <span aria-hidden className="text-2xs uppercase">
                                {WEEKDAYS[d.date.getDay()]}
                              </span>
                              <span aria-hidden className="text-md font-semibold tabular-nums">
                                {d.date.getDate()}
                              </span>
                              <span aria-hidden className="text-2xs">
                                {d.closed ?? (count ? `${count} livres` : 'Lotado')}
                              </span>
                              <span className="sr-only">
                                {dayLong(d.date)}: {d.closed ? (d.closed === 'Feriado' ? 'feriado, fechado' : 'fechado') : count ? `${count} horários livres` : 'lotado'}
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </fieldset>
                    <fieldset className="flex flex-col gap-4">
                      <legend className="mb-2 text-sm font-medium">Horários de {dayLong(day.date)}</legend>
                      {day.closed ? (
                        <p className="text-sm text-fg-muted">O salão não abre neste dia. Escolha outra data.</p>
                      ) : (
                        slotsByPeriod
                          .filter((p) => p.times.length)
                          .map((p) => (
                            <div key={p.label} className="flex flex-col gap-2">
                              <span aria-hidden className="text-xs text-fg-subtle">
                                {p.label}
                              </span>
                              <div className="grid grid-cols-3 gap-2 @md:grid-cols-4 @2xl:grid-cols-6">
                                {p.times.map((t) => {
                                  const free = !!freeAt(dayIndex, t, proId)
                                  const checked = time === t
                                  return (
                                    <label
                                      key={t}
                                      className={cx(
                                        'grid h-9 place-items-center rounded-md border text-sm tabular-nums transition-colors',
                                        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                                        !free
                                          ? 'cursor-not-allowed border-transparent text-fg-subtle line-through'
                                          : checked
                                            ? 'cursor-pointer border-primary bg-primary font-medium text-primary-fg'
                                            : 'cursor-pointer border-border-strong hover:border-fg-subtle',
                                      )}
                                    >
                                      <input
                                        type="radio"
                                        name={`${base}-time`}
                                        value={t}
                                        checked={checked}
                                        disabled={!free}
                                        onChange={() => {
                                          setTime(t)
                                          setStepError(null)
                                        }}
                                        className="sr-only"
                                      />
                                      {hhmm(t)}
                                      {!free && <span className="sr-only"> (ocupado)</span>}
                                    </label>
                                  )
                                })}
                              </div>
                            </div>
                          ))
                      )}
                    </fieldset>
                  </>
                )}

                {step === 3 && (
                  <form ref={formRef} id={`${base}-form`} noValidate onSubmit={submit} className="flex flex-col gap-4">
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Seus dados
                    </h2>
                    <div className="grid gap-4 @2xl:grid-cols-2">
                      <TextField
                        label="Nome completo"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => setField('name', e.target.value)}
                        error={errors.name}
                        required
                        className="@2xl:col-span-2"
                      />
                      <TextField
                        label="Celular"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="(11) 98765-4321"
                        value={form.phone}
                        onChange={(e) => setField('phone', maskPhone(e.target.value))}
                        error={errors.phone}
                        hint="Usamos só para avisos sobre este horário."
                        required
                      />
                      <TextField
                        label="E-mail"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setField('email', e.target.value)}
                        error={errors.email}
                        hint="Opcional. Para receber a confirmação."
                      />
                      <Field label="Observações" hint="Opcional. Ex.: alergias ou preferências." className="@2xl:col-span-2">
                        {(f) => <Textarea {...f} rows={2} value={form.notes} onChange={(e) => setField('notes', e.target.value)} />}
                      </Field>
                    </div>
                    <Checkbox checked={reminder} onCheckedChange={setReminder} label="Quero receber um lembrete por SMS um dia antes" />
                  </form>
                )}

                {stepError && (
                  <p role="alert" className="flex items-center gap-2 text-sm text-error">
                    <HugeiconsIcon icon={AlertCircleIcon} className="size-4 shrink-0" aria-hidden />
                    {stepError}
                  </p>
                )}
                <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
                  <Button variant="ghost" leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} disabled={step === 0} onClick={() => go((step - 1) as Step)}>
                    Voltar
                  </Button>
                  {step < 3 ? (
                    <Button onClick={next}>Continuar</Button>
                  ) : (
                    <Button type="submit" form={`${base}-form`} loading={sending}>
                      Confirmar agendamento
                    </Button>
                  )}
                </div>
              </section>

              <aside aria-labelledby={`${base}-summary`} className="flex flex-col gap-4 rounded-2xl border border-border bg-background-subtle p-4 @4xl:sticky @4xl:top-4">
                <h2 id={`${base}-summary`} className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">
                  Seu agendamento
                </h2>
                {summary}
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
