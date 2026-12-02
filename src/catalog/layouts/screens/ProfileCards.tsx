import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Call02Icon,
  Camera01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Download01Icon,
  Location01Icon,
  Mail01Icon,
  Message01Icon,
  Search01Icon,
  Tick02Icon,
  UserAdd01Icon,
  UserCheck01Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons'
import { Avatar, type AvatarStatus } from '../../components/avatar/Avatar'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, TextField, Textarea } from '../../components/input/Input'
import { Popover } from '../../components/popover/Popover'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { TabPanel, Tabs } from '../../components/tabs/Tabs'
import { Timeline } from '../../components/timeline/Timeline'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { RollingNumber, SectionVariants, brl, cx, int } from '../sections'

/* Dados de exemplo (fictícios). O "agora" da demo é fixo: sábado, 21/11/2026, 14:32 em Brasília. */
const NOW = { hour: 14, minute: 32, offset: -3 }

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const demoLink = { href: '#', onClick: (e: { preventDefault: () => void }) => e.preventDefault() }

/** A value that settles `ms` after the last change, so live regions speak once. */
function useSettled<T>(value: T, ms = 450) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return settled
}

/** Icon-only copy button with its label as a tooltip too. */
function CopyIcon({ value, label }: { value: string; label: string }) {
  return (
    <Tooltip content={label}>
      <span className="inline-flex">
        <CopyButton value={value} label={label} size="sm" />
      </span>
    </Tooltip>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Creator card                                                          */
/* ---------------------------------------------------------------------- */

const creator = {
  name: 'Marina Costa',
  handle: '@marinacosta.foto',
  city: 'Recife, PE',
  photo: '/fotos/pessoas/marina.webp',
  bio: 'Fotografo o Brasil de mochila nas costas. Guias, pôsteres e oficinas para quem quer viajar e fotografar melhor.',
  followers: 12_480,
  posts: 318,
  reviews: 892,
  link: 'perfil.exemplo.com.br/marinacosta',
}

const creatorLinks = [
  { title: 'Portfólio de viagens', detail: 'Fotos de 22 estados, atualizado em 18/11/2026', icon: Camera01Icon },
  { title: 'Newsletter Rota de Domingo', detail: 'Um roteiro por semana, para 9.300 leitores', icon: Mail01Icon },
  { title: 'Vídeos de bastidores', detail: 'Como eu planejo, fotografo e edito', icon: Video01Icon },
  { title: 'Guia grátis: 10 dicas de paisagem', detail: 'PDF de 12 páginas, sem cadastro', icon: BookOpen01Icon },
]

const creatorProducts = [
  { name: 'Guia digital: Lençóis Maranhenses em 5 dias', detail: 'E-book em PDF, 64 páginas', price: 39.9, photo: '/fotos/viagens/lencois-maranhenses-p.webp', width: 640, height: 360, alt: 'Lagoa entre as dunas dos Lençóis Maranhenses' },
  { name: 'Mochila Trilha 25 L', detail: 'A mochila que eu uso nas trilhas', price: 289.9, photo: '/fotos/produtos/mochila-p.webp', width: 160, height: 160, alt: 'Mochila verde-escura com bolso frontal' },
  { name: 'Óculos de sol Horizonte', detail: 'Lentes com proteção UV 400', price: 199.9, photo: '/fotos/produtos/oculos-de-sol-p.webp', width: 160, height: 160, alt: 'Óculos de sol de armação dourada' },
]

const creatorEvents = [
  { id: 'bonito', day: '28', month: 'NOV', date: '28/11/2026', title: 'Oficina de fotografia de paisagem', place: 'Bonito, MS', spots: 4 },
  { id: 'live', day: '05', month: 'DEZ', date: '05/12/2026', title: 'Conversa ao vivo: como planejar a viagem', place: 'On-line, às 19h', spots: null },
  { id: 'lencois', day: '16', month: 'JAN', date: '16/01/2027', title: 'Expedição Lençóis Maranhenses', place: 'Barreirinhas, MA', spots: 2 },
]

/** Creator profile: numbers that react to Seguir, tabs with links, products and dates, and a copyable profile link. */
export function ProfileCreator() {
  const base = useId()
  const [following, setFollowing] = useState(false)
  const [tab, setTab] = useState('links')
  const [going, setGoing] = useState<string[]>([])
  const [news, setNews] = useState('')
  const followers = creator.followers + (following ? 1 : 0)

  const stats = [
    { label: 'Seguidores', value: <RollingNumber value={followers} /> },
    { label: 'Publicações', value: int(creator.posts) },
    { label: 'Avaliações', value: int(creator.reviews) },
  ]

  return (
    <section aria-labelledby={`${base}-name`} className="@container flex justify-center bg-background-subtle px-4 py-10">
      <article className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <img src="/fotos/lugares/recife-mar.webp" alt="" width={1600} height={400} loading="lazy" decoding="async" className="block h-24 w-full bg-muted object-cover" />
        <div className="flex flex-col gap-5 p-5">
          <div className="-mt-14 flex items-end justify-between gap-3">
            <img
              src={creator.photo}
              alt={`Foto de ${creator.name}`}
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              className="size-20 shrink-0 rounded-full border-4 border-surface bg-muted object-cover"
            />
            <Button
              variant={following ? 'secondary' : 'primary'}
              leftIcon={<HugeiconsIcon icon={following ? UserCheck01Icon : UserAdd01Icon} aria-hidden />}
              onClick={() => {
                setFollowing(!following)
                setNews(following ? `Você deixou de seguir ${creator.name}.` : `Agora você segue ${creator.name}.`)
              }}
            >
              {following ? 'Seguindo' : 'Seguir'}
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 id={`${base}-name`} className="text-md font-semibold tracking-tight">
              {creator.name}
            </h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
              <span>{creator.handle}</span>
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon icon={Location01Icon} className="size-3.5" aria-hidden />
                {creator.city}
              </span>
            </p>
            <p className="pt-1 text-sm text-fg">{creator.bio}</p>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-background-subtle">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse items-center gap-0.5 px-1 py-2.5 text-center">
                <dt className="text-xs text-fg-subtle">{s.label}</dt>
                <dd className="text-base font-semibold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            <Tabs
              aria-label={`Conteúdo de ${creator.name}`}
              idBase={`${base}-tabs`}
              value={tab}
              onValueChange={setTab}
              fullWidth
              items={[
                { id: 'links', label: 'Links', badge: creatorLinks.length },
                { id: 'produtos', label: 'Produtos', badge: creatorProducts.length },
                { id: 'agenda', label: 'Agenda', badge: creatorEvents.length },
              ]}
            />
            <TabPanel idBase={`${base}-tabs`} tabId="links" active={tab === 'links'}>
              <ul className="flex flex-col gap-2">
                {creatorLinks.map((l) => (
                  <li key={l.title}>
                    <a
                      {...demoLink}
                      className="group flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:border-border-strong hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-fg-muted">
                        <HugeiconsIcon icon={l.icon} className="size-4" aria-hidden />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{l.title}</span>
                        <span className="text-xs text-fg-subtle">{l.detail}</span>
                      </span>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </TabPanel>
            <TabPanel idBase={`${base}-tabs`} tabId="produtos" active={tab === 'produtos'}>
              <ul className="flex flex-col divide-y divide-border">
                {creatorProducts.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <img src={p.photo} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" className="size-14 shrink-0 rounded-lg bg-muted object-cover" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-medium">{p.name}</span>
                      <span className="text-xs text-fg-subtle">{p.detail}</span>
                      <span className="text-sm font-semibold tabular-nums">{brl(p.price)}</span>
                    </span>
                    <a {...demoLink} aria-label={`Comprar ${p.name}`} className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-primary-emphasis underline-offset-4 hover:underline">
                      Comprar
                    </a>
                  </li>
                ))}
              </ul>
            </TabPanel>
            <TabPanel idBase={`${base}-tabs`} tabId="agenda" active={tab === 'agenda'}>
              <ul className="flex flex-col gap-2">
                {creatorEvents.map((ev) => {
                  const joined = going.includes(ev.id)
                  const left = ev.spots === null ? null : ev.spots - (joined ? 1 : 0)
                  return (
                    <li key={ev.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <span aria-hidden className="flex w-11 shrink-0 flex-col items-center rounded-md bg-muted py-1">
                        <span className="text-base font-semibold tabular-nums">{ev.day}</span>
                        <span className="text-2xs text-fg-subtle">{ev.month}</span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{ev.title}</span>
                        <span className="text-xs text-fg-subtle">
                          <span className="sr-only">{ev.date}, </span>
                          {ev.place}
                          {left !== null && ` · ${left === 1 ? 'resta 1 vaga' : `restam ${left} vagas`}`}
                        </span>
                      </span>
                      <Button
                        size="sm"
                        variant={joined ? 'secondary' : 'outline'}
                        aria-label={`${joined ? 'Cancelar inscrição' : 'Quero ir'}: ${ev.title}`}
                        leftIcon={joined ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : undefined}
                        onClick={() => {
                          setGoing((g) => (joined ? g.filter((x) => x !== ev.id) : [...g, ev.id]))
                          setNews(joined ? `Inscrição cancelada: ${ev.title}.` : `Inscrição feita: ${ev.title}, em ${ev.date}.`)
                        }}
                      >
                        {joined ? 'Inscrito' : 'Quero ir'}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </TabPanel>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
            <span className="min-w-0 truncate font-mono text-xs text-fg-subtle">{creator.link}</span>
            <CopyButton value={`https://${creator.link}`} label="Copiar link do perfil" showLabel size="sm" variant="secondary" />
          </div>
          <p className="sr-only" aria-live="polite">
            {news}
          </p>
        </div>
      </article>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Resume                                                                */
/* ---------------------------------------------------------------------- */

const person = {
  name: 'Rafael Lima',
  role: 'Desenvolvedor front-end sênior',
  city: 'Recife, PE',
  email: 'rafael.lima@email.com.br',
  phone: '(81) 98877-6655',
  photo: '/fotos/pessoas/rafael.webp',
  summary: 'Dez anos criando interfaces para bancos, varejo e saúde. Gosto de sistemas de design, de acessibilidade e de explicar código para quem está começando.',
}

const SKILLS = ['React', 'TypeScript', 'Acessibilidade', 'Sistemas de design', 'Node.js', 'Testes automatizados', 'Liderança'] as const
type Skill = (typeof SKILLS)[number]

const jobs: Array<{ id: string; role: string; company: string; place: string; from: string; to: string | null; text: string; skills: Skill[] }> = [
  {
    id: 'capibaribe',
    role: 'Desenvolvedor front-end sênior',
    company: 'Banco Capibaribe',
    place: 'Recife, PE (híbrido)',
    from: '03/2023',
    to: null,
    text: 'Lidero a migração do internet banking para React e o sistema de design usado por seis equipes.',
    skills: ['React', 'TypeScript', 'Sistemas de design', 'Liderança'],
  },
  {
    id: 'bomdia',
    role: 'Desenvolvedor front-end pleno',
    company: 'Farmácias Bom Dia',
    place: 'Remoto',
    from: '01/2020',
    to: '02/2023',
    text: 'Refiz o checkout da loja virtual: o tempo médio de compra caiu de 4 para 2 minutos.',
    skills: ['React', 'Testes automatizados', 'Acessibilidade'],
  },
  {
    id: 'bemviver',
    role: 'Desenvolvedor web',
    company: 'Clínica Bem Viver',
    place: 'Recife, PE',
    from: '06/2017',
    to: '12/2019',
    text: 'Criei o agendamento on-line e o portal de resultados de exames, que funciona com leitores de tela.',
    skills: ['Acessibilidade', 'Node.js', 'TypeScript'],
  },
  {
    id: 'mare',
    role: 'Estagiário de desenvolvimento',
    company: 'Agência Maré Alta',
    place: 'Recife, PE',
    from: '02/2016',
    to: '05/2017',
    text: 'Sites institucionais e páginas de campanha para lojas e restaurantes da cidade.',
    skills: ['Node.js', 'Testes automatizados'],
  },
]

const education = [
  { title: 'Bacharelado em Ciência da Computação', place: 'Faculdade Capibaribe', when: '2012 a 2016' },
  { title: 'Especialização em Experiência do Usuário', place: 'Instituto Boa Vista', when: '2019' },
  { title: 'Curso de acessibilidade digital (40 h)', place: 'Escola Aberta de Tecnologia', when: '2021' },
]
const languages = [
  { name: 'Português', level: 'Nativo' },
  { name: 'Inglês', level: 'Avançado' },
  { name: 'Espanhol', level: 'Intermediário' },
]

const joinOr = (list: string[]) => (list.length < 2 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} ou ${list[list.length - 1]}`)

/** Resume: contact you can copy, skills that filter the experience timeline, education and a pretend PDF export. */
export function ProfileResume() {
  const base = useId()
  const [selected, setSelected] = useState<Skill[]>([])
  const [pdf, setPdf] = useState<'idle' | 'making' | 'ready'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const shown = selected.length ? jobs.filter((j) => j.skills.some((s) => selected.includes(s))) : jobs
  const toggle = (s: Skill) => setSelected((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))
  const summary = selected.length
    ? `Mostrando ${shown.length} de ${jobs.length} experiências com ${joinOr(selected)}.`
    : `Mostrando as ${jobs.length} experiências. Escolha habilidades para filtrar.`

  const makePdf = () => {
    if (pdf === 'making') return
    setPdf('making')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPdf('ready'), 1400)
  }

  return (
    <section aria-labelledby={`${base}-name`} className="@container px-4 py-10 @3xl:px-8">
      <article className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 @2xl:flex-row @2xl:items-start">
          <img src={person.photo} alt={`Foto de ${person.name}`} width={160} height={160} loading="lazy" decoding="async" className="size-20 shrink-0 rounded-xl bg-muted object-cover" />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 id={`${base}-name`} className="text-2xl font-semibold tracking-tight">
                {person.name}
              </h2>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
                <span>{person.role}</span>
                <span className="inline-flex items-center gap-1">
                  <HugeiconsIcon icon={Location01Icon} className="size-3.5" aria-hidden />
                  {person.city}
                </span>
              </p>
            </div>
            <p className="text-sm text-fg">{person.summary}</p>
            <ul aria-label="Contato" className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <li className="flex min-w-0 items-center gap-1.5">
                <HugeiconsIcon icon={Mail01Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                <span className="min-w-0 break-all">{person.email}</span>
                <CopyIcon value={person.email} label="Copiar e-mail" />
              </li>
              <li className="flex items-center gap-1.5">
                <HugeiconsIcon icon={Call02Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                <span className="tabular-nums">{person.phone}</span>
                <CopyIcon value={person.phone} label="Copiar telefone" />
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-2 @2xl:w-48 @2xl:items-stretch">
            <Button leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} loading={pdf === 'making'} onClick={makePdf}>
              {pdf === 'making' ? 'Gerando o PDF…' : 'Baixar currículo em PDF'}
            </Button>
            <p role="status" className="min-h-4 text-xs text-fg-muted">
              {pdf === 'ready' && (
                <span className="flex items-start gap-1.5">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-px size-3.5 shrink-0 text-success" aria-hidden />
                  curriculo-rafael-lima.pdf pronto (2 páginas, 84 KB). Na demonstração, nada é baixado.
                </span>
              )}
            </p>
          </div>
        </header>

        <div className="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_220px]">
          <section aria-labelledby={`${base}-exp`} className="flex min-w-0 flex-col gap-4">
            <h3 id={`${base}-exp`} className="text-md font-semibold tracking-tight">
              Experiência
            </h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <span id={`${base}-skills`} className="text-sm font-medium">
                  Habilidades
                </span>
                {selected.length > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
                    Limpar
                  </Button>
                )}
              </div>
              <div role="group" aria-labelledby={`${base}-skills`} className="flex flex-wrap gap-1.5">
                {SKILLS.map((s) => {
                  const on = selected.includes(s)
                  const count = jobs.filter((j) => j.skills.includes(s)).length
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(s)}
                      className={cx(
                        'inline-flex h-control-sm items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                        on ? 'border-primary bg-primary/14 text-fg' : 'border-border-strong text-fg-muted hover:border-fg-subtle hover:text-fg',
                      )}
                    >
                      {on && <HugeiconsIcon icon={Tick02Icon} className="size-3" aria-hidden />}
                      {s}
                      <span className="text-2xs text-fg-subtle tabular-nums">{count}</span>
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-fg-subtle" aria-live="polite">
                {summary}
              </p>
            </div>
            <Timeline
              label="Experiências profissionais"
              className="pt-2"
              events={shown.map((j) => ({
                id: j.id,
                state: j.to ? 'done' : 'current',
                title: (
                  <>
                    {j.role} · {j.company}
                  </>
                ),
                time: `${j.from} a ${j.to ?? 'hoje'}`,
                description: (
                  <span className="flex flex-col gap-2">
                    <span className="text-xs text-fg-subtle">{j.place}</span>
                    <span>{j.text}</span>
                    <span className="flex flex-wrap gap-1">
                      <span className="sr-only">Habilidades: </span>
                      {j.skills.map((s) => (
                        <span key={s} className={cx('rounded-md px-1.5 py-0.5 text-2xs', selected.includes(s) ? 'bg-primary/14 text-fg' : 'bg-muted text-fg-muted')}>
                          {s}
                        </span>
                      ))}
                    </span>
                  </span>
                ),
              }))}
            />
          </section>

          <aside className="flex flex-col gap-6">
            <section aria-labelledby={`${base}-edu`} className="flex flex-col gap-3">
              <h3 id={`${base}-edu`} className="text-md font-semibold tracking-tight">
                Formação
              </h3>
              <ul className="flex flex-col gap-3">
                {education.map((e) => (
                  <li key={e.title} className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{e.title}</span>
                    <span className="text-xs text-fg-muted">{e.place}</span>
                    <span className="font-mono text-2xs text-fg-subtle">{e.when}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby={`${base}-lang`} className="flex flex-col gap-3">
              <h3 id={`${base}-lang`} className="text-md font-semibold tracking-tight">
                Idiomas
              </h3>
              <dl className="flex flex-col gap-1.5 text-sm">
                {languages.map((l) => (
                  <div key={l.name} className="flex justify-between gap-3">
                    <dt>{l.name}</dt>
                    <dd className="text-fg-muted">{l.level}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </aside>
        </div>
      </article>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Team grid with presence                                               */
/* ---------------------------------------------------------------------- */

const presence: Record<AvatarStatus, { label: string; tone: BadgeTone }> = {
  online: { label: 'Online', tone: 'success' },
  away: { label: 'Ausente', tone: 'warning' },
  busy: { label: 'Ocupado', tone: 'error' },
  offline: { label: 'Offline', tone: 'neutral' },
}

interface Member {
  id: string
  /** Example photo on THOTH, a literal path so the export carries the file. */
  photo: string
  name: string
  role: string
  city: string
  /** Hours from UTC. */
  offset: number
  status: AvatarStatus
  note?: string
}

const team: Member[] = [
  { id: 'ana', photo: '/fotos/pessoas/ana.webp', name: 'Ana Souza', role: 'Gerente de produto', city: 'São Paulo, SP', offset: -3, status: 'online', note: 'Disponível para conversar' },
  { id: 'rafael', photo: '/fotos/pessoas/rafael.webp', name: 'Rafael Lima', role: 'Desenvolvedor front-end', city: 'Recife, PE', offset: -3, status: 'busy', note: 'Em reunião até 15:30' },
  { id: 'camila', photo: '/fotos/pessoas/camila.webp', name: 'Camila Rocha', role: 'Designer de produto', city: 'Porto Alegre, RS', offset: -3, status: 'online' },
  { id: 'lucas', photo: '/fotos/pessoas/lucas.webp', name: 'Lucas Martins', role: 'Desenvolvedor back-end', city: 'Manaus, AM', offset: -4, status: 'away', note: 'Volta às 15:00, horário dele' },
  { id: 'beatriz', photo: '/fotos/pessoas/beatriz.webp', name: 'Beatriz Santos', role: 'Analista de dados', city: 'Belo Horizonte, MG', offset: -3, status: 'online' },
  { id: 'thiago', photo: '/fotos/pessoas/thiago.webp', name: 'Thiago Almeida', role: 'Suporte ao cliente', city: 'Rio Branco, AC', offset: -5, status: 'offline', note: 'Começa às 8:00, horário dele' },
  { id: 'juliana', photo: '/fotos/pessoas/eduarda.webp', name: 'Juliana Costa', role: 'Líder de engenharia', city: 'Lisboa, Portugal', offset: 0, status: 'busy', note: 'Em foco, avisos pausados' },
  { id: 'pedro', photo: '/fotos/pessoas/pedro.webp', name: 'Pedro Oliveira', role: 'Desenvolvedor mobile', city: 'Fernando de Noronha, PE', offset: -2, status: 'away', note: 'No almoço' },
  { id: 'larissa', photo: '/fotos/pessoas/larissa.webp', name: 'Larissa Gomes', role: 'Redatora de conteúdo', city: 'Salvador, BA', offset: -3, status: 'online' },
  { id: 'eduardo', photo: '/fotos/pessoas/eduardo.webp', name: 'Eduardo Ribeiro', role: 'Financeiro', city: 'Curitiba, PR', offset: -3, status: 'offline', note: 'De férias até 30/11/2026' },
]

const photoOf = (m: Member) => m.photo

/** "17:32 (3 h a mais que Brasília)" from the demo's fixed "now". */
function localTime(offset: number) {
  const diff = offset - NOW.offset
  const minutes = (((NOW.hour + diff) * 60 + NOW.minute) % 1440 + 1440) % 1440
  const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  const note = diff === 0 ? 'mesmo horário de Brasília' : `${Math.abs(diff)} h a ${diff > 0 ? 'mais' : 'menos'} que Brasília`
  return { time, note }
}

/** What opens from a team card: local time, role, situation and a short message. */
function MemberDetails({ member, close }: { member: Member; close: () => void }) {
  const [composing, setComposing] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const first = member.name.split(' ')[0]
  const local = localTime(member.offset)
  const p = presence[member.status]

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    if (!text.trim()) {
      setError(`Escreva a mensagem para ${first}.`)
      fieldRef.current?.focus()
      return
    }
    setSending(true)
    timer.current = setTimeout(() => {
      setSending(false)
      setSent(true)
    }, 700)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex">
          <Avatar name={member.name} src={photoOf(member)} size="lg" status={member.status} />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm font-semibold">{member.name}</p>
          <p className="truncate text-xs text-fg-muted">{member.city}</p>
        </div>
      </div>
      <dl className="flex flex-col gap-2 border-t border-border pt-3 text-sm">
        <div className="flex flex-col">
          <dt className="text-xs text-fg-subtle">Hora local</dt>
          <dd className="flex items-center gap-1.5">
            <HugeiconsIcon icon={Clock01Icon} className="size-3.5 text-fg-subtle" aria-hidden />
            <span className="tabular-nums">{local.time}</span>
            <span className="text-xs text-fg-muted">({local.note})</span>
          </dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-xs text-fg-subtle">Função</dt>
          <dd>{member.role}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-xs text-fg-subtle">Situação</dt>
          <dd className="flex flex-wrap items-center gap-1.5">
            <StatusBadge tone={p.tone} dot>
              {p.label}
            </StatusBadge>
            {member.note && <span className="text-xs text-fg-muted">{member.note}</span>}
          </dd>
        </div>
      </dl>
      {sent ? (
        <div role="status" className="flex flex-col gap-2 border-t border-border pt-3">
          <p className="flex items-start gap-1.5 text-sm">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            Mensagem enviada para {first}.{member.status === 'offline' ? ' A pessoa vai ver quando voltar.' : ''}
          </p>
          <Button size="sm" variant="secondary" onClick={close}>
            Fechar
          </Button>
        </div>
      ) : composing ? (
        <form noValidate onSubmit={send} className="flex flex-col gap-2 border-t border-border pt-3">
          <Field label={`Mensagem para ${first}`} error={error ?? undefined}>
            {(f) => (
              <Textarea
                {...f}
                ref={fieldRef}
                rows={3}
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  if (error) setError(null)
                }}
              />
            )}
          </Field>
          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={sending}>
              Enviar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setComposing(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-1.5 border-t border-border pt-3">
          <Button
            size="sm"
            leftIcon={<HugeiconsIcon icon={Message01Icon} aria-hidden />}
            onClick={() => {
              setComposing(true)
              requestAnimationFrame(() => fieldRef.current?.focus())
            }}
          >
            Enviar mensagem
          </Button>
          {member.status !== 'online' && (
            <p className="text-xs text-fg-subtle">{member.status === 'offline' ? `${first} está fora agora e vai ler depois.` : `${first} pode demorar a responder.`}</p>
          )}
        </div>
      )}
    </div>
  )
}

type PresenceFilter = 'all' | AvatarStatus

/** Team grid: every person's situation in words and colour, a filter with counts, a search and the details in a popover. */
export function ProfileTeamGrid() {
  const base = useId()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<PresenceFilter>('all')
  const q = fold(query.trim())

  const matching = useMemo(() => team.filter((m) => !q || fold(`${m.name} ${m.role} ${m.city}`).includes(q)), [q])
  const shown = filter === 'all' ? matching : matching.filter((m) => m.status === filter)
  const count = (s: PresenceFilter) => (s === 'all' ? matching.length : matching.filter((m) => m.status === s).length)
  const spoken = useSettled(`Mostrando ${shown.length} de ${team.length} pessoas.`)

  const reset = () => {
    setQuery('')
    setFilter('all')
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-10 @3xl:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight">
            Equipe de produto
          </h2>
          <p className="text-base text-fg-muted">
            {team.length} pessoas em {new Set(team.map((m) => m.offset)).size} fusos horários. Agora são {String(NOW.hour).padStart(2, '0')}:{NOW.minute} em Brasília. Toque numa pessoa para ver os detalhes.
          </p>
        </div>

        <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-end @4xl:justify-between">
          <TextField
            label="Buscar na equipe"
            type="search"
            inputSize="sm"
            leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            placeholder="Nome, função ou cidade"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="@4xl:w-80"
          />
          <SegmentedControl<PresenceFilter>
            label="Filtrar por situação"
            size="sm"
            value={filter}
            onValueChange={setFilter}
            className="self-start @4xl:self-auto"
            options={[
              { value: 'all', label: 'Todos', count: count('all') },
              ...(Object.keys(presence) as AvatarStatus[]).map((s) => ({ value: s, label: presence[s].label, count: count(s) })),
            ]}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {spoken}
        </p>

        {shown.length ? (
          <ul className="grid gap-3 @md:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
            {shown.map((m) => {
              const p = presence[m.status]
              return (
                <li key={m.id}>
                  <Popover label={`Detalhes de ${m.name}`} align="start" content={(close) => <MemberDetails member={m} close={close} />}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-border-strong hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:border-primary"
                    >
                      <span aria-hidden className="flex">
                        <Avatar name={m.name} src={photoOf(m)} size="md" status={m.status} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-sm font-medium">{m.name}</span>
                        <span className="truncate text-xs text-fg-muted">{m.role}</span>
                        <StatusBadge tone={p.tone} dot>
                          {p.label}
                        </StatusBadge>
                      </span>
                    </button>
                  </Popover>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            variant="dashed"
            icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            title="Ninguém encontrado"
            description={
              q
                ? `Ninguém da equipe combina com “${query.trim()}”${filter !== 'all' ? ` na situação ${presence[filter].label}` : ''}.`
                : `Ninguém está na situação ${filter !== 'all' ? presence[filter].label : ''} agora.`
            }
            actions={
              <Button size="sm" variant="secondary" onClick={reset}>
                Limpar a busca e o filtro
              </Button>
            }
          />
        )}

        <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" aria-hidden />
          Situação atualizada em 21/11/2026, 14:32. Fotos e nomes de exemplo.
        </p>
      </div>
    </section>
  )
}

/**
 * Profile cards in three variations: a creator card whose numbers react to
 * Seguir, a resume whose skills filter the timeline, and a team grid with each
 * person's situation, a filter with counts and details in a popover.
 */
export default function ProfileCardsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'criador', label: 'Criador', description: 'Cartão de criador com números, Seguir que soma um seguidor, abas de links, produtos e agenda e o link do perfil para copiar.', Component: ProfileCreator },
        { id: 'curriculo', label: 'Currículo', description: 'Currículo com contato para copiar, habilidades que filtram a linha do tempo, formação e o PDF gerado na hora.', Component: ProfileResume },
        { id: 'equipe', label: 'Equipe com situação', description: 'Equipe com a situação de cada pessoa em texto e cor, filtro com contagem, busca e detalhes num balão.', Component: ProfileTeamGrid },
      ]}
    />
  )
}
