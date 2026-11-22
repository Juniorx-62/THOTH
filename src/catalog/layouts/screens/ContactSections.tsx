import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Agreement01Icon,
  Alert02Icon,
  Call02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  CustomerSupportIcon,
  Location01Icon,
  Mail01Icon,
  News01Icon,
  SentIcon,
  ShoppingBag01Icon,
} from '@hugeicons/core-free-icons'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { ChoiceCards } from '../../components/choice-cards/ChoiceCards'
import { Field, Input, Textarea, TextField } from '../../components/input/Input'
import { MaskInput } from '../../components/mask-input/MaskInput'
import { Select } from '../../components/select/Select'
import { Spinner } from '../../components/spinner/Spinner'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios): a Prateleira é uma loja virtual para pequenos negócios inventada para a demo. */

const photo = (path: string) => path
const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)

/* ---------------------------------------------------------------------- */
/* 1. Routed form: the subject changes the fields and who answers          */
/* ---------------------------------------------------------------------- */

type Subject = 'vendas' | 'suporte' | 'imprensa' | 'parcerias'

const subjects: Record<Subject, { title: string; description: string; icon: typeof Mail01Icon; prefix: string; who: { name: string; team: string; photo: string; time: string; hours: string } }> = {
  vendas: { title: 'Vendas', description: 'Planos, preços e demonstração', icon: ShoppingBag01Icon, prefix: 'VEN', who: { name: 'Marcos Pereira', team: 'Equipe comercial', photo: '/fotos/pessoas/marcos.webp', time: 'em até 2 horas', hours: 'Dias úteis, das 9 h às 18 h' } },
  suporte: { title: 'Suporte', description: 'Pedidos, pagamentos e problemas', icon: CustomerSupportIcon, prefix: 'SUP', who: { name: 'Carla Mendes', team: 'Suporte', photo: '/fotos/pessoas/carla.webp', time: 'em até 30 minutos', hours: 'Todos os dias, das 8 h às 22 h' } },
  imprensa: { title: 'Imprensa', description: 'Entrevistas, dados e pautas', icon: News01Icon, prefix: 'IMP', who: { name: 'Beatriz Nunes', team: 'Comunicação', photo: '/fotos/pessoas/beatriz.webp', time: 'em até 1 dia útil', hours: 'Dias úteis, das 9 h às 18 h' } },
  parcerias: { title: 'Parcerias', description: 'Integrações e revenda', icon: Agreement01Icon, prefix: 'PAR', who: { name: 'Gabriel Rocha', team: 'Parcerias', photo: '/fotos/pessoas/gabriel.webp', time: 'em até 2 dias úteis', hours: 'Dias úteis, das 9 h às 18 h' } },
}

const sizes = ['Só eu', '2 a 10 pessoas', '11 a 50 pessoas', '51 a 200 pessoas', 'Mais de 200 pessoas'].map((s) => ({ value: s, label: s }))
type Form = { name: string; email: string; company: string; size: string; order: string; outlet: string; message: string }
const blank: Form = { name: '', email: '', company: '', size: '', order: '', outlet: '', message: '' }

/** Contact form routed by subject: the fields and the person who answers follow the choice. */
export function ContactRouted() {
  const base = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [subject, setSubject] = useState<Subject>('vendas')
  const [form, setForm] = useState<Form>(blank)
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'editing' | 'sending' | 'sent'>('editing')
  const [protocol, setProtocol] = useState('')
  const info = subjects[subject]

  useEffect(() => {
    if (attempt) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  const set = (k: keyof Form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const f: Partial<Record<keyof Form, string>> = {}
    if (!form.name.trim()) f.name = 'Informe o seu nome.'
    if (!form.email.trim()) f.email = 'Informe o seu e-mail para receber a resposta.'
    else if (!isEmail(form.email.trim())) f.email = 'Confira o e-mail: parece faltar o @ ou o domínio.'
    if ((subject === 'vendas' || subject === 'parcerias') && !form.company.trim()) f.company = 'Informe o nome da empresa.'
    if (subject === 'vendas' && !form.size) f.size = 'Escolha o tamanho da empresa.'
    if (subject === 'suporte' && !/^\d{6}$/.test(form.order.replace(/\D/g, ''))) f.order = 'O número do pedido tem 6 dígitos e está no e-mail de confirmação.'
    if (subject === 'imprensa' && !form.outlet.trim()) f.outlet = 'Informe o veículo (jornal, site, revista ou podcast).'
    if (form.message.trim().length < 10) f.message = 'Conte um pouco mais, com pelo menos 10 caracteres.'
    setErrors(f)
    if (Object.keys(f).length) return setAttempt((a) => a + 1)
    let h = 0
    for (const c of form.name + form.email + subject) h = (h * 31 + c.charCodeAt(0)) % 1000000
    setProtocol(`${info.prefix}-${String(h).padStart(6, '0')}`)
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 900)
  }

  const who = (
    <div className="flex items-center gap-3">
      <img src={photo(info.who.photo)} width={160} height={160} alt="" loading="lazy" decoding="async" className="size-14 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10 @4xl:size-20" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-semibold">{info.who.name}</span>
        <span className="text-sm text-fg-muted">{info.who.team}</span>
        <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <HugeiconsIcon icon={Clock01Icon} className="size-3.5" aria-hidden />
          Responde {info.who.time}
        </span>
      </span>
    </div>
  )

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Contato" title="Fale com quem resolve" description="Escolha o assunto: a mensagem vai direto para a equipe certa, e você já sabe em quanto tempo recebe a resposta." />
        <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:items-start">
          {status === 'sent' ? (
            <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-success/30 bg-surface p-5">
              <span className="flex items-center gap-2 text-md font-semibold">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 text-success" aria-hidden />
                Mensagem enviada
              </span>
              <p className="flex items-center gap-1 text-sm">
                Protocolo <strong className="font-mono tabular-nums">{protocol}</strong>
                <CopyButton value={protocol} size="sm" label="Copiar o protocolo" />
              </p>
              <p className="text-sm text-fg-muted">
                {info.who.name} responde {info.who.time} em <strong className="font-medium break-all text-fg">{form.email.trim()}</strong>.
              </p>
              <Button variant="secondary" onClick={() => { setForm(blank); setStatus('editing') }}>
                Enviar outra mensagem
              </Button>
            </div>
          ) : (
            <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-5">
              <ChoiceCards<Subject>
                label="Assunto"
                columns={2}
                value={subject}
                onValueChange={(s) => { setSubject(s); setErrors({}) }}
                options={(Object.keys(subjects) as Subject[]).map((s) => ({ value: s, title: subjects[s].title, description: subjects[s].description, icon: <HugeiconsIcon icon={subjects[s].icon} /> }))}
              />
              <div className="rounded-xl border border-border bg-background-subtle p-3 @4xl:hidden">{who}</div>
              <div className="grid gap-4 @md:grid-cols-2">
                <TextField label="Nome" autoComplete="name" required value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
                <TextField label="E-mail" type="email" autoComplete="email" required value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
                {(subject === 'vendas' || subject === 'parcerias') && <TextField label="Empresa" autoComplete="organization" required value={form.company} onChange={(e) => set('company', e.target.value)} error={errors.company} />}
                {subject === 'vendas' && (
                  <Field label="Tamanho da empresa" required error={errors.size}>
                    {(f) => <Select id={f.id} aria-describedby={f['aria-describedby']} invalid={!!errors.size} value={form.size || null} onValueChange={(v) => set('size', v)} options={sizes} placeholder="Escolha" />}
                  </Field>
                )}
                {subject === 'suporte' && <TextField label="Número do pedido" inputMode="numeric" required placeholder="104582" hint="Está no e-mail de confirmação da compra." value={form.order} onChange={(e) => set('order', e.target.value)} error={errors.order} />}
                {subject === 'imprensa' && <TextField label="Veículo" required value={form.outlet} onChange={(e) => set('outlet', e.target.value)} error={errors.outlet} />}
              </div>
              <Field label="Mensagem" required error={errors.message}>
                {(f) => <Textarea {...f} rows={4} invalid={!!errors.message} value={form.message} onChange={(e) => set('message', e.target.value)} />}
              </Field>
              <Button type="submit" loading={status === 'sending'} className="self-start" leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />}>
                Enviar mensagem
              </Button>
            </form>
          )}
          <aside aria-label="Quem vai responder" className="hidden flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-highlight @4xl:flex @4xl:sticky @4xl:top-6">
            <span className="inscription text-fg-subtle">Quem vai responder</span>
            {who}
            <p className="text-xs text-fg-subtle">{info.who.hours}</p>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Offices: local time that moves after mounting, open or closed          */
/* ---------------------------------------------------------------------- */

/** Saturday, 21/11/2026, 14:30 (Brasília time, same in all three cities). */
const BASE = 14 * 60 + 30
const BASE_DAY = 6
const weekday = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

const offices = [
  { city: 'São Paulo', state: 'SP', kind: 'Sede', address: 'Rua Fradique Coutinho, 1.120, Pinheiros, São Paulo, SP, 05416-001', phone: '(11) 3456-7890', rules: [{ days: [1, 2, 3, 4, 5], open: 540, close: 1080 }, { days: [6], open: 540, close: 780 }], hours: ['Segunda a sexta, das 9 h às 18 h', 'Sábado, das 9 h às 13 h'], photo: { src: '/fotos/lugares/equipe-reuniao.webp', width: 960, height: 1080, alt: 'Equipe conversando à mesa no escritório de São Paulo' } },
  { city: 'Recife', state: 'PE', kind: 'Atendimento', address: 'Rua do Bom Jesus, 180, Recife Antigo, Recife, PE, 50030-170', phone: '(81) 3345-6789', rules: [{ days: [1, 2, 3, 4, 5], open: 480, close: 1020 }], hours: ['Segunda a sexta, das 8 h às 17 h', 'Sábado e domingo, fechado'], photo: { src: '/fotos/lugares/recife-mar.webp', width: 1600, height: 400, alt: 'Mar e quebra-mar no Recife' } },
  { city: 'Gramado', state: 'RS', kind: 'Loja e estúdio', address: 'Avenida Borges de Medeiros, 2.450, Centro, Gramado, RS, 95670-000', phone: '(54) 3286-1234', rules: [{ days: [0, 1, 2, 3, 4, 5, 6], open: 600, close: 1140 }], hours: ['Todos os dias, das 10 h às 19 h'], photo: { src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em Gramado' } },
]

const hh = (m: number) => `${Math.floor(m / 60)} h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`

function officeState(rules: (typeof offices)[number]['rules'], day: number, min: number) {
  const today = rules.find((r) => r.days.includes(day) && min >= r.open && min < r.close)
  if (today) return { open: true, note: `Fecha às ${hh(today.close)}` }
  for (let k = 0; k < 8; k++) {
    const d = (day + k) % 7
    const r = rules.find((x) => x.days.includes(d) && (k > 0 || x.open > min))
    if (r) return { open: false, note: `Abre ${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : weekday[d]} às ${hh(r.open)}` }
  }
  return { open: false, note: '' }
}

/** Three offices with photo, address to copy, phone, hours, local time and whether they are open now. */
export function ContactOffices() {
  const base = useId()
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 60000)), 1000)
    return () => clearInterval(id)
  }, [])
  const total = BASE + elapsed
  const day = (BASE_DAY + Math.floor(total / 1440)) % 7
  const min = total % 1440
  const clock = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Escritórios" title="Venha tomar um café com a gente" description="Três endereços, com a hora local e se estão abertos agora." />
        <ul className="grid gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
          {offices.map((o) => {
            const st = officeState(o.rules, day, min)
            return (
              <li key={o.city} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-highlight">
                <img src={o.photo.src} width={o.photo.width} height={o.photo.height} alt={o.photo.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="flex flex-col">
                      <h3 className="text-md font-semibold">{o.city}, {o.state}</h3>
                      <span className="text-xs text-fg-subtle">{o.kind}</span>
                    </span>
                    <StatusBadge tone={st.open ? 'success' : 'neutral'} dot>{st.open ? 'Aberto agora' : 'Fechado'}</StatusBadge>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm">
                    <HugeiconsIcon icon={Clock01Icon} className="size-4 text-fg-subtle" aria-hidden />
                    <time className="font-mono tabular-nums">{clock}</time>
                    <span className="text-fg-muted">de {weekday[day]} · {st.note}</span>
                  </p>
                  <div className="flex items-start gap-1.5 text-sm text-fg-muted">
                    <HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
                    <span className="min-w-0 flex-1">{o.address}</span>
                    <CopyButton value={o.address} size="sm" label={`Copiar o endereço de ${o.city}`} />
                  </div>
                  <a href={`tel:+55${o.phone.replace(/\D/g, '')}`} className="flex w-fit items-center gap-1.5 text-sm text-primary-emphasis hover:underline">
                    <HugeiconsIcon icon={Call02Icon} className="size-4" aria-hidden />
                    {o.phone}
                  </a>
                  <ul className="mt-auto flex flex-col gap-0.5 border-t border-border pt-3 text-xs text-fg-subtle">
                    {o.hours.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Channels: a chat in the card, phone, e-mail and a scheduled call       */
/* ---------------------------------------------------------------------- */

const replies: Array<[RegExp, string]> = [
  [/pedido/i, 'Claro! Me passa o número do pedido? Ele tem 6 dígitos e está no e-mail de confirmação.'],
  [/troc|devol/i, 'Você tem 30 dias para trocar ou devolver. Quer que eu gere a etiqueta de envio agora?'],
  [/vend|plano/i, 'Vou te passar para o Marcos, do comercial. Ele responde em até 2 horas, tudo bem?'],
]
const quick = ['Acompanhar um pedido', 'Trocar ou devolver', 'Falar de planos']

function Chat() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Array<{ me: boolean; text: string }>>([])
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [msgs, typing])

  const send = (t: string) => {
    const v = t.trim()
    if (!v || typing) return
    setMsgs((m) => [...m, { me: true, text: v }])
    setText('')
    setTyping(true)
    const answer = msgs.some((m) => m.me) ? 'Anotado! Pode mandar mais detalhes, estou acompanhando.' : (replies.find(([r]) => r.test(v))?.[1] ?? 'Entendi. Vou verificar e já te respondo por aqui.')
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { me: false, text: answer }])
    }, 1200)
  }
  const focusIn = (sel: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(sel)?.focus())

  return (
    <div ref={box} className="flex flex-1 flex-col gap-4">
      {!open ? (
        <Button data-start onClick={() => { setOpen(true); setMsgs([{ me: false, text: 'Oi! Aqui é a Carla, do atendimento da Prateleira. Como posso ajudar?' }]); focusIn('input') }}>
          Iniciar conversa
        </Button>
      ) : (
        <>
          <div ref={log} role="log" aria-label="Conversa com o atendimento" className="flex max-h-64 min-h-40 flex-col gap-2 overflow-y-auto rounded-lg border border-border bg-background-subtle p-3">
            {msgs.map((m, i) => (
              <p key={i} className={cx('max-w-[85%] rounded-lg px-3 py-2 text-sm', m.me ? 'self-end bg-primary text-primary-fg' : 'self-start bg-surface-elevated')}>
                <span className="sr-only">{m.me ? 'Você: ' : 'Carla: '}</span>
                {m.text}
              </p>
            ))}
            {typing && <Spinner variant="dots" size="sm" tone="muted" label="Carla está digitando" className="self-start" />}
          </div>
          {!msgs.some((m) => m.me) && (
            <div className="flex flex-wrap gap-1.5">
              {quick.map((q) => <Button key={q} size="sm" variant="secondary" onClick={() => send(q)}>{q}</Button>)}
            </div>
          )}
          <form noValidate onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2">
            <Input aria-label="Sua mensagem" placeholder="Escreva aqui" value={text} onChange={(e) => setText(e.target.value)} className="flex-1" />
            <Tooltip content="Enviar mensagem">
              <Button type="submit" size="icon" aria-label="Enviar mensagem"><HugeiconsIcon icon={SentIcon} aria-hidden /></Button>
            </Tooltip>
          </form>
          <Button variant="ghost" size="sm" className="self-start" onClick={() => { setOpen(false); setMsgs([]); setTyping(false); focusIn('[data-start]') }}>
            Encerrar conversa
          </Button>
        </>
      )}
    </div>
  )
}

const callDays = [
  { id: '23', short: 'seg.', date: '23/11', long: 'segunda, 23/11' },
  { id: '24', short: 'ter.', date: '24/11', long: 'terça, 24/11' },
  { id: '25', short: 'qua.', date: '25/11', long: 'quarta, 25/11' },
  { id: '26', short: 'qui.', date: '26/11', long: 'quinta, 26/11' },
  { id: '27', short: 'sex.', date: '27/11', long: 'sexta, 27/11' },
]
const callTimes = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00']
const callBusy: Record<string, string[]> = { '23': ['09:00', '10:00', '15:00'], '24': ['09:30', '14:00', '14:30', '16:00'], '25': ['10:30', '11:00'], '26': ['09:00', '09:30', '15:30'], '27': ['14:00', '16:00'] }

function ScheduleCall() {
  const base = useId()
  const box = useRef<HTMLDivElement>(null)
  const [day, setDay] = useState('23')
  const [slot, setSlot] = useState<string | null>(null)
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ slot?: string; phone?: string }>({})
  const [status, setStatus] = useState<'editing' | 'sending' | 'done'>('editing')
  const [shown, setShown] = useState('')
  const info = callDays.find((d) => d.id === day) ?? callDays[0]

  const confirm = () => {
    const e: typeof errors = {}
    if (!slot) e.slot = 'Escolha um horário livre.'
    if (phone.length < 10) e.phone = 'Informe um telefone com DDD, como (81) 98765-4321.'
    setErrors(e)
    if (e.slot) return box.current?.querySelector<HTMLElement>(`input[name="${base}-slot"]:not(:disabled)`)?.focus()
    if (e.phone) return box.current?.querySelector<HTMLElement>('input[inputmode="tel"]')?.focus()
    setStatus('sending')
    setTimeout(() => {
      setStatus('done')
      requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[data-done]')?.focus())
    }, 900)
  }

  const chip = (checked: boolean, disabled: boolean) =>
    cx(
      'flex items-center justify-center rounded-md border text-sm tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
      disabled ? 'cursor-not-allowed border-dashed border-border text-fg-disabled line-through' : checked ? 'cursor-pointer border-primary bg-primary text-primary-fg' : 'cursor-pointer border-border-strong bg-surface hover:border-fg-subtle',
    )

  return (
    <div ref={box}>
      {status === 'done' ? (
        <div role="status" data-done tabIndex={-1} className="flex flex-col items-start gap-3 rounded-lg border border-success/30 bg-success/8 p-4 outline-none">
          <p className="flex items-start gap-2 text-sm">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            <span>Ligação marcada para <strong className="font-medium">{info.long}, às {slot}</strong>. Vamos ligar para {shown}.</span>
          </p>
          <Button variant="ghost" size="sm" onClick={() => setStatus('editing')}>Remarcar</Button>
        </div>
      ) : (
        <div className="grid gap-5 @3xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="flex flex-col gap-4">
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className="mb-2 text-sm font-medium">Dia (próximos dias úteis)</legend>
              <div className="grid grid-cols-5 gap-1.5">
                {callDays.map((d) => (
                  <label key={d.id} className={cx(chip(day === d.id, false), 'h-14 flex-col')}>
                    <input type="radio" name={`${base}-day`} className="sr-only" checked={day === d.id} onChange={() => { setDay(d.id); setSlot(null) }} />
                    <span className="text-xs">{d.short}</span>
                    <span>{d.date}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="m-0 min-w-0 border-0 p-0" aria-describedby={errors.slot ? `${base}-slot-err` : undefined}>
              <legend className="mb-2 text-sm font-medium">Horário em {info.long}</legend>
              <div className="grid grid-cols-3 gap-1.5 @md:grid-cols-5">
                {callTimes.map((t) => {
                  const taken = callBusy[day]?.includes(t) ?? false
                  return (
                    <label key={t} className={cx(chip(slot === t, taken), 'h-control-md')}>
                      <input type="radio" name={`${base}-slot`} className="sr-only" disabled={taken} checked={slot === t} onChange={() => { setSlot(t); setErrors((e) => ({ ...e, slot: undefined })) }} />
                      {t}
                      {taken && <span className="sr-only"> (ocupado)</span>}
                    </label>
                  )
                })}
              </div>
              {errors.slot && (
                <p id={`${base}-slot-err`} role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-error">
                  <HugeiconsIcon icon={Alert02Icon} className="size-3.5" aria-hidden />
                  {errors.slot}
                </p>
              )}
            </fieldset>
          </div>
          <div className="flex flex-col gap-4">
            <MaskInput label="Telefone" mask="phone" required validate value={phone} error={errors.phone} onValueChange={(raw, fmt) => { setPhone(raw); setShown(fmt); setErrors((e) => ({ ...e, phone: undefined })) }} />
            <Button onClick={confirm} loading={status === 'sending'}>{slot ? `Confirmar ${info.short} ${info.date} às ${slot}` : 'Confirmar ligação'}</Button>
            <p className="text-xs text-fg-subtle">Riscados: horários ocupados. Ligações de até 20 minutos.</p>
          </div>
        </div>
      )}
    </div>
  )
}

/** Contact channels: a chat that opens in the card, phone and e-mail to copy, and a call scheduled by day and time. */
export function ContactChannels() {
  const base = useId()
  const card = 'flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-highlight'
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Atendimento" title="Escolha como prefere falar com a gente" description="Chat para o que é rápido, telefone e e-mail para o resto, ou uma ligação no horário que for melhor para você." />
        <div className="grid gap-4 @3xl:grid-cols-2">
          <div className={cx(card, '@3xl:row-span-2')}>
            <div className="flex items-center gap-3">
              <Avatar name="Carla Mendes" src={photo('/fotos/pessoas/carla.webp')} status="online" />
              <span className="flex min-w-0 flex-1 flex-col">
                <h3 className="text-base font-semibold">Chat</h3>
                <span className="text-xs text-fg-muted">Carla e mais 6 pessoas · cerca de 2 minutos</span>
              </span>
              <StatusBadge tone="success" dot="pulse">Online</StatusBadge>
            </div>
            <Chat />
          </div>
          <div className={card}>
            <h3 className="flex items-center gap-2 text-base font-semibold"><HugeiconsIcon icon={Call02Icon} className="size-4 text-fg-subtle" aria-hidden />Telefone</h3>
            <p className="flex items-center gap-1 text-md font-semibold tabular-nums">
              <a href="tel:08009412020" className="hover:underline">0800 941 2020</a>
              <CopyButton value="0800 941 2020" size="sm" label="Copiar o telefone" />
            </p>
            <p className="text-xs text-fg-subtle">Grátis, de segunda a sábado, das 8 h às 20 h.</p>
          </div>
          <div className={card}>
            <h3 className="flex items-center gap-2 text-base font-semibold"><HugeiconsIcon icon={Mail01Icon} className="size-4 text-fg-subtle" aria-hidden />E-mail</h3>
            <p className="flex min-w-0 items-center gap-1 text-md font-semibold">
              <span className="truncate">ajuda@prateleira.com.br</span>
              <CopyButton value="ajuda@prateleira.com.br" size="sm" label="Copiar o e-mail" />
            </p>
            <p className="text-xs text-fg-subtle">Resposta em até 1 dia útil.</p>
          </div>
          <div className={cx(card, '@3xl:col-span-2')}>
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-semibold">Agendar uma ligação</h3>
              <p className="text-sm text-fg-muted">A gente liga para você no dia e no horário que escolher.</p>
            </div>
            <ScheduleCall />
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Contact sections in three variations: a form routed by subject with the
 * person who answers, offices with local time and opening status, and the
 * service channels with a chat and a scheduled call.
 */
export default function ContactSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'formulario', label: 'Por assunto', description: 'O assunto escolhido muda os campos e o cartão de quem responde; validação, envio e número de protocolo.', Component: ContactRouted },
        { id: 'escritorios', label: 'Escritórios', description: 'Três escritórios com foto, endereço para copiar, telefone, hora local que anda e se estão abertos agora.', Component: ContactOffices },
        { id: 'canais', label: 'Canais', description: 'Chat que abre uma conversa no cartão, telefone e e-mail para copiar e uma ligação agendada por dia e horário.', Component: ContactChannels },
      ]}
    />
  )
}
