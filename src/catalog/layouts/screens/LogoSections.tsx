import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  Book02Icon,
  Bread01Icon,
  Building03Icon,
  CheckmarkCircle02Icon,
  Coffee02Icon,
  DentalToothIcon,
  Diamond01Icon,
  Dumbbell01Icon,
  FileVerifiedIcon,
  FlowerIcon,
  GlassesIcon,
  Leaf01Icon,
  Pizza01Icon,
  School01Icon,
  Scissor01Icon,
  StethoscopeIcon,
  TruckIcon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from 'motion/react'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'
import { PauseButton, SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios): clientes, resultados, auditorias e datas. */

type Icon = typeof Bread01Icon
interface Client {
  id: string
  name: string
  icon: Icon
}

const clients: Client[] = [
  { id: 'trigo-bom', name: 'Trigo Bom', icon: Bread01Icon },
  { id: 'bem-viver', name: 'Bem Viver', icon: StethoscopeIcon },
  { id: 'visao-clara', name: 'Visão Clara', icon: GlassesIcon },
  { id: 'serra-azul', name: 'Serra Azul', icon: Coffee02Icon },
  { id: 'alicerce', name: 'Alicerce', icon: Building03Icon },
  { id: 'ipe-flores', name: 'Ipê Flores', icon: FlowerIcon },
  { id: 'movimento', name: 'Movimento', icon: Dumbbell01Icon },
  { id: 'rota-sul', name: 'Rota Sul', icon: TruckIcon },
  { id: 'saber-mais', name: 'Saber Mais', icon: School01Icon },
  { id: 'forno-lenha', name: 'Forno a Lenha', icon: Pizza01Icon },
  { id: 'pagina-nova', name: 'Página Nova', icon: Book02Icon },
  { id: 'tesoura', name: 'Tesoura', icon: Scissor01Icon },
  { id: 'sorriso', name: 'Sorriso', icon: DentalToothIcon },
  { id: 'horta-viva', name: 'Horta Viva', icon: Leaf01Icon },
  { id: 'brilho', name: 'Brilho', icon: Diamond01Icon },
]

const demoLink = (e: { preventDefault: () => void }) => e.preventDefault()

/** A client's wordmark: the icon and the name, quiet like a logo on a white label. */
function Wordmark({ client, className }: { client: Client; className?: string }) {
  return (
    <span className={cx('flex items-center gap-2 font-semibold tracking-tight whitespace-nowrap text-fg-muted', className)}>
      <HugeiconsIcon icon={client.icon} className="size-5 shrink-0" aria-hidden />
      {client.name}
    </span>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Cycling strip: five slots that swap one client at a time             */
/* ---------------------------------------------------------------------- */

const SWAP_EVERY = 2500
/* The slot that changes next, in a scattered order so the strip never reads left to right. */
const swapOrder: Record<number, number[]> = { 3: [0, 2, 1], 5: [1, 3, 0, 4, 2] }

/**
 * One swap: the client waiting first takes the slot, and the one that leaves goes to the end of the queue.
 * The first `slots` positions are on screen, so no client is ever shown twice.
 */
function swap(order: number[], slot: number, slots: number) {
  const next = [...order]
  const incoming = next[slots]
  const outgoing = next[slot]
  next[slot] = incoming
  next.splice(slots, 1)
  next.push(outgoing)
  return next
}

/** Logo strip: five slots (three on a phone) that change client one at a time; still with reduced motion, with the whole list a click away. */
export function LogosCycling() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const strip = useRef<HTMLUListElement>(null)
  const inView = useInView(strip)
  const [paused, setPaused] = useState(false)
  const [slots, setSlots] = useState(5)
  const [order, setOrder] = useState(() => clients.map((_, i) => i))
  const step = useRef(0)
  const [showAll, setShowAll] = useState(false)
  const still = reduce || paused

  // How many slots fit: three below 520 px of strip, five above (CSS hides the last two before this runs).
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setSlots(entry.contentRect.width < 520 ? 3 : 5))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (still || !inView) return
    const t = setInterval(() => {
      const sequence = swapOrder[slots]
      const slot = sequence[step.current % sequence.length]
      step.current += 1
      setOrder((o) => swap(o, slot, slots))
    }, SWAP_EVERY)
    return () => clearInterval(t)
  }, [still, inView, slots])

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <h2 id={`${base}-title`} className="text-center text-sm font-medium text-balance text-fg-muted">
          Mais de 4.000 empresas organizam o caixa com a gente
        </h2>

        <ul ref={strip} aria-label="Alguns clientes" className="grid grid-cols-3 border-y border-border @xl:grid-cols-5">
          {order.slice(0, 5).map((index, slot) => {
            const client = clients[index]
            return (
              <li key={slot} className={cx('grid h-24 place-items-center overflow-hidden px-2', slot >= 3 && 'hidden @xl:grid')}>
                <AnimatePresence initial={false}>
                  <motion.span
                    key={client.id}
                    initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -16, filter: 'blur(4px)' }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    className="col-start-1 row-start-1"
                  >
                    <Wordmark client={client} className="flex-col gap-1 text-xs @xl:flex-row @xl:gap-2 @xl:text-base @4xl:text-lg @4xl:[&_svg]:size-6" />
                  </motion.span>
                </AnimatePresence>
              </li>
            )
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-fg-subtle">
          {!reduce && <span>{paused ? 'A troca de logos está pausada.' : 'Os logos trocam sozinhos, um de cada vez.'}</span>}
          <PauseButton paused={paused} onPausedChange={setPaused} />
          {(still || showAll) && (
            <Button
              size="sm"
              variant="ghost"
              aria-expanded={showAll}
              aria-controls={`${base}-all`}
              rightIcon={<HugeiconsIcon icon={showAll ? ArrowUp01Icon : ArrowDown01Icon} aria-hidden />}
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll ? 'Esconder a lista' : `Ver todos os ${clients.length} clientes`}
            </Button>
          )}
        </div>

        <ul
          id={`${base}-all`}
          hidden={!showAll}
          aria-label="Todos os clientes"
          className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border @xl:grid-cols-3 @3xl:grid-cols-5"
        >
          {clients.map((c) => (
            <li key={c.id} className="grid h-16 place-items-center bg-background px-2">
              <Wordmark client={c} className="text-sm" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Result grid: hairline cells that turn into the client's result       */
/* ---------------------------------------------------------------------- */

const results: Array<{ client: Client; result: string }> = [
  { client: clients[0], result: 'Fecha o mês 4 dias antes' },
  { client: clients[1], result: 'Recebe os convênios 9 dias mais cedo' },
  { client: clients[2], result: 'R$ 8,5 mil a menos em juros por mês' },
  { client: clients[3], result: '22% menos dinheiro parado em estoque' },
  { client: clients[4], result: '12 obras acompanhadas num painel só' },
  { client: clients[5], result: '70% das vendas recebidas na hora' },
  { client: clients[6], result: 'Inadimplência caiu de 14% para 5%' },
  { client: clients[7], result: '12 horas por semana a menos conferindo fretes' },
  { client: clients[8], result: '1.800 mensalidades cobradas sem planilha' },
  { client: clients[9], result: 'Sabe o lucro de cada sabor do cardápio' },
  { client: clients[10], result: 'Previu o caixa de dezembro em setembro' },
  { client: clients[13], result: '40 produtores pagos no mesmo dia' },
]

/** Client grid: hovering, focusing or tapping a cell shows what changed for that client, one cell at a time. */
export function LogosResultGrid() {
  const base = useId()
  const [open, setOpen] = useState<string | null>(null)
  // Pointer type of the press in progress: a tap toggles, a mouse click keeps what the hover opened.
  const press = useRef<string | null>(null)
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({})

  const close = (id: string) => setOpen((o) => (o === id ? null : o))
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'Escape' || !open) return
    e.preventDefault()
    const button = buttons.current[open]
    setOpen(null)
    // Focus stays in the cell (on its button), so the next Tab carries on from there.
    if (button && e.currentTarget.contains(document.activeElement)) button.focus()
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Clientes"
          title="O que mudou no caixa de cada cliente"
          description="Passe o mouse, foque ou toque num logo para ver o resultado da empresa e ler o caso."
        />

        <ul onKeyDown={onKeyDown} className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border @2xl:grid-cols-3 @4xl:grid-cols-4">
          {results.map(({ client, result }) => {
            const isOpen = open === client.id
            const panelId = `${base}-${client.id}`
            return (
              <li
                key={client.id}
                // The open result covers the button, so the focus ring is drawn on the whole cell, inside its edge.
                className="relative bg-background has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ring"
                onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(client.id)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && close(client.id)}
                onFocus={() => !press.current && setOpen(client.id)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && close(client.id)}
              >
                <button
                  ref={(el) => {
                    buttons.current[client.id] = el
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onPointerDown={(e) => (press.current = e.pointerType)}
                  onClick={() => {
                    const by = press.current
                    press.current = null
                    setOpen((o) => (by === 'mouse' ? client.id : o === client.id ? null : client.id))
                  }}
                  className="grid h-36 w-full place-items-center px-3 transition-colors outline-none hover:bg-background-subtle"
                >
                  <Wordmark client={client} className="text-sm @2xl:text-base" />
                </button>
                <div
                  id={panelId}
                  inert={!isOpen || undefined}
                  onPointerDown={(e) => (press.current = e.pointerType)}
                  onClick={(e) => {
                    // A tap on the open cell (outside the link) closes it again; a mouse just moves away.
                    if (press.current === 'touch' && !(e.target as HTMLElement).closest('a')) setOpen(null)
                    press.current = null
                  }}
                  className={cx(
                    'absolute inset-0 flex flex-col justify-between gap-2 bg-surface-elevated p-4 transition-[opacity,translate] duration-200 ease-standard',
                    isOpen ? 'opacity-100' : 'pointer-events-none translate-y-1 opacity-0',
                  )}
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-fg-muted">
                    <HugeiconsIcon icon={client.icon} className="size-3.5" aria-hidden />
                    {client.name}
                  </span>
                  <p className="text-sm font-medium text-balance text-fg">{result}</p>
                  <a href="#" onClick={demoLink} className="inline-flex items-center gap-1 self-start rounded-sm text-xs font-medium text-primary-emphasis hover:underline">
                    Ler o caso<span className="sr-only"> da {client.name}</span>
                    <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-fg-subtle">Resultados dos seis primeiros meses de uso, informados pelos próprios clientes. Esc fecha o resultado aberto.</p>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Certification seals: drawn badges, audit details and the report form */
/* ---------------------------------------------------------------------- */

type SealId = 'lgpd' | 'iso' | 'pci' | 'soc2' | 'pentest'

interface Seal {
  id: SealId
  name: string
  summary: string
  auditor: string
  verb: string
  when: string
  validity: string
  scope: string
}

const seals: Seal[] = [
  { id: 'lgpd', name: 'LGPD', summary: 'Proteção de dados pessoais', auditor: 'Auditoria Paulista', verb: 'Auditado pela', when: '03/2026', validity: 'válido até 03/2027', scope: 'dados pessoais de clientes e de funcionários' },
  { id: 'iso', name: 'ISO 27001', summary: 'Gestão da segurança da informação', auditor: 'Norma Certificadora', verb: 'Certificado pela', when: '08/2025', validity: 'válido até 08/2028', scope: 'desenvolvimento e operação da plataforma' },
  { id: 'pci', name: 'PCI DSS', summary: 'Segurança dos dados de cartão', auditor: 'Auditoria Paulista', verb: 'Avaliado pela', when: '05/2026', validity: 'válido até 05/2027', scope: 'recebimento e guarda de pagamentos com cartão' },
  { id: 'soc2', name: 'SOC 2 Tipo II', summary: 'Controles testados durante um ano', auditor: 'Ápice Auditores', verb: 'Relatório da', when: '01/2026', validity: 'período de 01/2025 a 12/2025', scope: 'segurança, disponibilidade e sigilo' },
  { id: 'pentest', name: 'Teste de invasão anual', summary: 'Ataque simulado por especialistas', auditor: 'Escudo Digital', verb: 'Feito pela', when: '10/2026', validity: 'próximo em 10/2027', scope: 'aplicativo, site e integrações, sem falhas graves em aberto' },
]

/* Rosette for the yearly test: 32 points alternating between two radii, rounded so server and browser agree. */
const rosette = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 31 : 35
  const a = (i / 32) * Math.PI * 2 - Math.PI / 2
  return `${(40 + r * Math.cos(a)).toFixed(1)},${(40 + r * Math.sin(a)).toFixed(1)}`
}).join(' ')

/** The badge itself, drawn with theme tokens; it takes the brand colour while selected. */
function SealArt({ id, selected }: { id: SealId; selected: boolean }) {
  const shape = cx('transition-colors duration-200', selected ? 'fill-primary/12 stroke-primary' : 'fill-surface-elevated stroke-border-strong')
  const line = cx('fill-none transition-colors duration-200', selected ? 'stroke-primary/50' : 'stroke-border')
  const ink = cx('font-mono font-semibold transition-colors duration-200', selected ? 'fill-primary-emphasis' : 'fill-fg')
  const soft = cx('font-mono transition-colors duration-200', selected ? 'fill-primary-emphasis' : 'fill-fg-muted')
  const art: Record<SealId, ReactNode> = {
    lgpd: (
      <>
        <path d="M40 5 67 15v22c0 17-11 29-27 38C24 66 13 54 13 37V15Z" strokeWidth={2} className={shape} />
        <path d="M40 12 61 20v17c0 13-8 23-21 30C27 60 19 50 19 37V20Z" strokeWidth={1} className={line} />
        <rect x={34} y={24} width={12} height={9} rx={2} strokeWidth={1.5} className={line} />
        <path d="M36.5 24v-3a3.5 3.5 0 0 1 7 0v3" strokeWidth={1.5} className={line} />
        <text x={40} y={50} textAnchor="middle" fontSize={13} className={ink}>
          LGPD
        </text>
      </>
    ),
    iso: (
      <>
        <circle cx={40} cy={40} r={34} strokeWidth={2} className={shape} />
        <circle cx={40} cy={40} r={27} strokeWidth={1.25} strokeDasharray="1.5 3" className={line} />
        <text x={40} y={39} textAnchor="middle" fontSize={15} className={ink}>
          ISO
        </text>
        <text x={40} y={52} textAnchor="middle" fontSize={10} className={soft}>
          27001
        </text>
      </>
    ),
    pci: (
      <>
        <rect x={9} y={17} width={62} height={46} rx={8} strokeWidth={2} className={shape} />
        <path d="M9 29h62" strokeWidth={5} className={line} />
        <rect x={16} y={38} width={10} height={8} rx={1.5} strokeWidth={1.25} className={line} />
        <text x={47} y={45} textAnchor="middle" fontSize={11} className={ink}>
          PCI
        </text>
        <text x={47} y={56} textAnchor="middle" fontSize={9} className={soft}>
          DSS
        </text>
      </>
    ),
    soc2: (
      <>
        <path d="M40 5 70 22v36L40 75 10 58V22Z" strokeWidth={2} className={shape} />
        <path d="M40 13 63 26v28L40 67 17 54V26Z" strokeWidth={1} className={line} />
        <text x={40} y={41} textAnchor="middle" fontSize={13} className={ink}>
          SOC 2
        </text>
        <text x={40} y={53} textAnchor="middle" fontSize={9} className={soft}>
          TIPO II
        </text>
      </>
    ),
    pentest: (
      <>
        <polygon points={rosette} strokeWidth={2} strokeLinejoin="round" className={shape} />
        <circle cx={40} cy={40} r={22} strokeWidth={1} className={line} />
        <path d="m31 37 6 6 12-12" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={cx(line, selected ? 'stroke-primary' : 'stroke-fg-muted')} />
        <text x={40} y={55} textAnchor="middle" fontSize={8} className={soft}>
          ANUAL
        </text>
      </>
    ),
  }
  return (
    <svg viewBox="0 0 80 80" aria-hidden className="size-20 shrink-0">
      {art[id]}
    </svg>
  )
}

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
/* Personal mailboxes: an audit report goes to a company address. */
const personalDomains = ['gmail.com', 'hotmail.com', 'outlook.com', 'live.com', 'yahoo.com', 'yahoo.com.br', 'icloud.com', 'bol.com.br', 'uol.com.br', 'terra.com.br']

/** Certification seals: pick one to read who audited it, when and what it covers, then ask for the full report by e-mail. */
export function LogosSeals() {
  const base = useId()
  const [sealId, setSealId] = useState<SealId>('iso')
  const seal = seals.find((s) => s.id === sealId) ?? seals[0]
  const [asking, setAsking] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [sent, setSent] = useState<{ email: string; seal: string } | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const focusField = useRef(false)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  // Opening the form puts the cursor in the field: the person asked for it.
  useEffect(() => {
    if (!focusField.current || !asking || status !== 'idle') return
    focusField.current = false
    emailRef.current?.focus()
  }, [asking, status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const value = email.trim()
    const domain = value.split('@')[1]?.toLowerCase() ?? ''
    const problem = !value
      ? 'Informe o seu e-mail corporativo.'
      : !isEmail(value)
        ? 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).'
        : personalDomains.includes(domain)
          ? 'Use o e-mail da sua empresa. Relatórios de auditoria não vão para caixas de e-mail pessoais.'
          : null
    if (problem) {
      setError(problem)
      emailRef.current?.focus()
      return
    }
    setError(null)
    setStatus('sending')
    timer.current = setTimeout(() => {
      setSent({ email: value, seal: seal.name })
      setStatus('sent')
    }, 900)
  }

  const restart = () => {
    setSent(null)
    setStatus('idle')
    setEmail('')
    setAsking(true)
    focusField.current = true
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Segurança"
          title="Auditados por quem entende de segurança"
          description="Escolha um selo para ver quem fez a auditoria, quando e o que ela cobre. O relatório completo vai para o e-mail da sua empresa."
          align="center"
        />

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">Certificações</legend>
          <div className="flex flex-wrap justify-center gap-3">
            {seals.map((s) => {
              const checked = s.id === sealId
              return (
                <label
                  key={s.id}
                  className={cx(
                    'relative flex w-38 cursor-pointer flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors @3xl:w-44',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                    checked ? 'border-primary bg-primary/6 shadow-[0_0_0_1px_var(--color-primary)]' : 'border-border bg-surface hover:border-border-strong',
                  )}
                >
                  <input type="radio" name={`${base}-seal`} value={s.id} checked={checked} onChange={() => setSealId(s.id)} className="sr-only" />
                  <SealArt id={s.id} selected={checked} />
                  <span className="text-sm font-medium text-fg">{s.name}</span>
                  <span className="text-xs text-fg-muted">{s.summary}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-border bg-surface p-5">
          <div aria-live="polite" className="flex items-start gap-3">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary-emphasis">
              <HugeiconsIcon icon={FileVerifiedIcon} className="size-4.5" />
            </span>
            <p className="flex min-w-0 flex-col gap-0.5">
              <span className="text-md font-semibold tracking-tight text-fg">
                {seal.name}: {seal.summary.toLowerCase()}
              </span>
              <span className="text-sm text-fg-muted">
                {seal.verb} {seal.auditor} em {seal.when} · {seal.validity} · escopo: {seal.scope}
              </span>
            </p>
          </div>

          {status === 'sent' && sent ? (
            <div role="status" className="flex flex-col gap-3 border-t border-border pt-4">
              <p className="flex items-start gap-2 text-sm text-fg-muted">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                <span>
                  Pedido recebido. O relatório de {sent.seal} chega em <strong className="font-medium break-all text-fg">{sent.email}</strong> em alguns minutos, com um link
                  que vale por 7 dias.
                </span>
              </p>
              <Button size="sm" variant="ghost" onClick={restart} className="self-start">
                Pedir outro relatório
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant={asking ? 'ghost' : 'secondary'}
                aria-expanded={asking}
                aria-controls={`${base}-form`}
                onClick={() => {
                  focusField.current = !asking
                  setAsking(!asking)
                }}
                rightIcon={<HugeiconsIcon icon={asking ? ArrowUp01Icon : ArrowDown01Icon} aria-hidden />}
                className="self-start"
              >
                Pedir o relatório completo
              </Button>
              <form id={`${base}-form`} hidden={!asking} noValidate onSubmit={submit} className="flex flex-col gap-3 border-t border-border pt-4">
                <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start">
                  <TextField
                    ref={emailRef}
                    label="E-mail corporativo"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@suaempresa.com.br"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    error={error ?? undefined}
                    hint={`Enviamos o relatório de ${seal.name} em PDF, com marca-d'água no nome da empresa.`}
                    className="flex-1"
                  />
                  <Button type="submit" loading={status === 'sending'} className="@2xl:mt-6.5">
                    Enviar o relatório
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * Client logos: a strip whose slots swap one client at a time, a hairline
 * grid that reveals each client's result, and certification seals with the
 * audit details and a report request by company e-mail.
 */
export default function LogoSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'faixa', label: 'Faixa que troca', description: 'Cinco espaços que trocam de cliente um de cada vez, com pausa; parados, um botão mostra todos os clientes.', Component: LogosCycling },
        { id: 'grade', label: 'Logos e resultados', description: 'Passar o mouse, focar ou tocar num logo mostra o resultado daquele cliente e o link para o caso.', Component: LogosResultGrid },
        { id: 'selos', label: 'Certificações', description: 'Escolha um selo para ver quem auditou, quando e o escopo; o relatório completo é pedido por e-mail corporativo.', Component: LogosSeals },
      ]}
    />
  )
}
