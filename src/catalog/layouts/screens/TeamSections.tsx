import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowRight01Icon, Calendar03Icon, Clock01Icon, Location01Icon, Mail01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button, buttonClasses } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Slider } from '../../components/slider/Slider'
import { SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios): a Ladrilho é um sistema de gestão para lojas de bairro, com equipe remota, inventado para a demo. */

/** Demo links stay on the page. */
const stay = (e: MouseEvent) => e.preventDefault()

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]
const photo = (path: string) => path
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/* ---------------------------------------------------------------------- */
/* 1. Grid by area: a filter with counts; each card shows what they do now  */
/* ---------------------------------------------------------------------- */

type Area = 'produto' | 'engenharia' | 'atendimento' | 'comercial'
type AreaFilter = 'todos' | Area

const areaLabel: Record<Area, string> = { produto: 'Produto', engenharia: 'Engenharia', atendimento: 'Atendimento', comercial: 'Comercial' }

const people: Array<{ name: string; role: string; area: Area; city: string; since: number; photo: string; now: string }> = [
  { name: 'Ana Souza', role: 'Gerente de produto', area: 'produto', city: 'Recife, PE', since: 2019, photo: '/fotos/pessoas/ana.webp', now: 'Entrevistando lojistas de Caruaru sobre o caixa' },
  { name: 'Bruno Carvalho', role: 'Designer de produto', area: 'produto', city: 'São Paulo, SP', since: 2021, photo: '/fotos/pessoas/bruno.webp', now: 'Redesenhando o cadastro de produtos' },
  { name: 'Gabriela Moreira', role: 'Pesquisadora de experiência', area: 'produto', city: 'Belo Horizonte, MG', since: 2023, photo: '/fotos/pessoas/gabriela.webp', now: 'Testando o novo caixa com 8 lojas' },
  { name: 'Rafael Lima', role: 'Engenheiro de software', area: 'engenharia', city: 'Recife, PE', since: 2018, photo: '/fotos/pessoas/rafael.webp', now: 'Deixando a busca duas vezes mais rápida' },
  { name: 'Fernanda Dias', role: 'Engenheira de dados', area: 'engenharia', city: 'Curitiba, PR', since: 2022, photo: '/fotos/pessoas/fernanda.webp', now: 'Montando o relatório de vendas por hora' },
  { name: 'Thiago Alves', role: 'Engenheiro de infraestrutura', area: 'engenharia', city: 'Florianópolis, SC', since: 2020, photo: '/fotos/pessoas/thiago.webp', now: 'Preparando os servidores para dezembro' },
  { name: 'Luana Ribeiro', role: 'Desenvolvedora de aplicativos', area: 'engenharia', city: 'Salvador, BA', since: 2024, photo: '/fotos/pessoas/luana.webp', now: 'Testando o leitor de código de barras' },
  { name: 'Carla Mendes', role: 'Líder de atendimento', area: 'atendimento', city: 'Fortaleza, CE', since: 2019, photo: '/fotos/pessoas/carla.webp', now: 'Treinando a equipe do plantão de Natal' },
  { name: 'Felipe Araújo', role: 'Especialista em suporte', area: 'atendimento', city: 'Natal, RN', since: 2022, photo: '/fotos/pessoas/felipe.webp', now: 'Importando 2 mil produtos de uma papelaria' },
  { name: 'Patrícia Gomes', role: 'Sucesso do cliente', area: 'atendimento', city: 'Porto Alegre, RS', since: 2021, photo: '/fotos/pessoas/patricia.webp', now: 'Visitando as lojas que chegaram este mês' },
  { name: 'Marcos Pereira', role: 'Executivo de vendas', area: 'comercial', city: 'Goiânia, GO', since: 2023, photo: '/fotos/pessoas/marcos.webp', now: 'Apresentando a Ladrilho a 12 farmácias' },
  { name: 'Elisa Barbosa', role: 'Gerente de parcerias', area: 'comercial', city: 'Campinas, SP', since: 2020, photo: '/fotos/pessoas/elisa.webp', now: 'Fechando parceria com dois bancos digitais' },
]

/** Team grid filtered by area; pointing at or focusing a card shows what the person is working on right now. */
export function TeamGrid() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [filter, setFilter] = useState<AreaFilter>('todos')
  const shown = filter === 'todos' ? people : people.filter((p) => p.area === filter)
  const options = [
    { value: 'todos' as const, label: 'Todos', count: people.length },
    ...(Object.keys(areaLabel) as Area[]).map((a) => ({ value: a, label: areaLabel[a], count: people.filter((p) => p.area === a).length })),
  ]

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <div className="flex flex-col gap-6">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Equipe"
            title="Quem faz a Ladrilho"
            description="140 pessoas em 19 estados, trabalhando de casa. Passe o mouse ou o foco num cartão para ver no que cada pessoa está trabalhando agora."
          />
          <div className="flex min-w-0 flex-col gap-2 @3xl:flex-row @3xl:items-center @3xl:gap-4">
            <SegmentedControl<AreaFilter> label="Filtrar por área" size="sm" value={filter} onValueChange={setFilter} options={options} className="self-start" />
            <p className="text-xs text-fg-subtle" aria-live="polite">
              {plural(shown.length, 'pessoa', 'pessoas')}
              {filter === 'todos' ? ' nesta amostra da equipe' : ` em ${areaLabel[filter]}`}
            </p>
          </div>
        </div>

        <motion.ul
          key={filter}
          aria-label={filter === 'todos' ? 'Equipe' : `Equipe de ${areaLabel[filter]}`}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease }}
          className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @2xl:gap-4 @4xl:grid-cols-4"
        >
          {shown.map((p) => (
            <li key={p.name} className="flex">
              <article className="group relative flex w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-highlight transition-colors duration-200 hover:border-border-strong hover:bg-surface-elevated has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  {/* Beside the name: decorative. */}
                  <img src={photo(p.photo)} width={160} height={160} alt="" loading="lazy" decoding="async" className="size-14 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10 @2xl:size-16 @4xl:size-20" />
                  <StatusBadge>{areaLabel[p.area]}</StatusBadge>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="text-sm font-semibold">
                    <a href="#" onClick={stay} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
                      {p.name}
                    </a>
                  </h3>
                  <p className="text-xs text-fg-muted">{p.role}</p>
                </div>
                <div className="mt-auto grid min-h-12 border-t border-border pt-3 text-xs">
                  <span className="col-start-1 row-start-1 flex flex-col gap-1 text-fg-subtle transition-[opacity,translate] duration-200 group-focus-within:-translate-y-1 group-focus-within:opacity-0 group-hover:-translate-y-1 group-hover:opacity-0 pointer-coarse:invisible">
                    <span className="flex items-center gap-1.5">
                      <HugeiconsIcon icon={Location01Icon} className="size-3.5 shrink-0" aria-hidden />
                      {p.city}
                    </span>
                    <span>Na Ladrilho desde {p.since}</span>
                  </span>
                  <span className="col-start-1 row-start-1 translate-y-1 text-fg-muted opacity-0 transition-[opacity,translate] duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 pointer-coarse:translate-y-0 pointer-coarse:opacity-100">
                    <span className="block font-medium text-primary-emphasis">No momento:</span>
                    {p.now}
                  </span>
                </div>
              </article>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Leadership index: names on the left, the chosen one in the portrait  */
/* ---------------------------------------------------------------------- */

const leaders = [
  {
    name: 'Mariana Freitas',
    role: 'Diretora-geral e cofundadora',
    photo: '/fotos/pessoas/mariana.webp',
    city: 'Recife, PE',
    since: 2017,
    email: 'mariana@ladrilho.com.br',
    bio: 'Mariana cresceu atrás do balcão da papelaria da família, em Garanhuns, e fundou a Ladrilho para resolver o caixa que nunca fechava. Hoje cuida da estratégia e passa um dia por mês atendendo lojistas ao lado do suporte.',
  },
  {
    name: 'Carlos Nogueira',
    role: 'Diretor de tecnologia e cofundador',
    photo: '/fotos/pessoas/carlos.webp',
    city: 'São Paulo, SP',
    since: 2017,
    email: 'carlos@ladrilho.com.br',
    bio: 'Carlos passou 15 anos construindo sistemas para bancos antes de aceitar o convite da Mariana. Lidera as quatro equipes de engenharia e ainda revisa, toda sexta, o que vai chegar às lojas.',
  },
  {
    name: 'Juliana Costa',
    role: 'Diretora de produto',
    photo: '/fotos/pessoas/juliana.webp',
    city: 'Belo Horizonte, MG',
    since: 2019,
    email: 'juliana@ladrilho.com.br',
    bio: 'Juliana veio de uma rede de supermercados, onde lançou o primeiro aplicativo de pedidos. Na Ladrilho, decide o que entra no roteiro depois de ouvir pelo menos dez lojistas por mês.',
  },
  {
    name: 'Eduardo Ramos',
    role: 'Diretor financeiro',
    photo: '/fotos/pessoas/eduardo.webp',
    city: 'Porto Alegre, RS',
    since: 2020,
    email: 'eduardo@ladrilho.com.br',
    bio: 'Eduardo foi contador de pequenas empresas por 20 anos e conhece de perto quem fecha o mês no papel. Cuida das finanças da Ladrilho e do crédito oferecido aos lojistas.',
  },
  {
    name: 'Beatriz Nunes',
    role: 'Diretora de pessoas',
    photo: '/fotos/pessoas/beatriz.webp',
    city: 'Recife, PE',
    since: 2021,
    email: 'beatriz@ladrilho.com.br',
    bio: 'Beatriz montou a equipe remota da Ladrilho, hoje com 140 pessoas em 19 estados. Criou o programa de primeiro emprego que já contratou 32 jovens de escolas técnicas.',
  },
  {
    name: 'Diego Santana',
    role: 'Diretor comercial',
    photo: '/fotos/pessoas/diego.webp',
    city: 'Fortaleza, CE',
    since: 2022,
    email: 'diego@ladrilho.com.br',
    bio: 'Diego começou vendendo maquininhas de cartão de porta em porta no Ceará. Lidera vendas e parcerias e mantém a regra de que toda loja nova recebe uma visita no primeiro mês.',
  },
]

type Leader = (typeof leaders)[number]

function LeaderDetails({ leader, showName }: { leader: Leader; showName: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {showName && (
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-semibold tracking-tight">{leader.name}</h3>
          <p className="text-sm text-fg-muted">{leader.role}</p>
        </div>
      )}
      <p className="text-base text-fg-muted">{leader.bio}</p>
      <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <div className="flex items-center gap-1.5">
          <dt>
            <HugeiconsIcon icon={Location01Icon} className="size-4 text-fg-subtle" aria-hidden />
            <span className="sr-only">Cidade</span>
          </dt>
          <dd>{leader.city}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt>
            <HugeiconsIcon icon={Calendar03Icon} className="size-4 text-fg-subtle" aria-hidden />
            <span className="sr-only">Na Ladrilho desde</span>
          </dt>
          <dd>Na Ladrilho desde {leader.since}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <span className="flex min-w-0 items-center gap-1 rounded-md border border-border bg-background-subtle py-0.5 pr-0.5 pl-2.5 text-sm">
          <HugeiconsIcon icon={Mail01Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
          <span className="truncate">{leader.email}</span>
          <CopyButton value={leader.email} size="sm" label={`Copiar o e-mail de ${leader.name}`} />
        </span>
        <a href="#" onClick={stay} className={buttonClasses('ghost', 'sm')}>
          Perfil profissional
          <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
        </a>
      </div>
    </div>
  )
}

/** Moves the selection along a vertical list with ↑ ↓ Home End and keeps the focus on the new item. */
function onListKey(e: KeyboardEvent, i: number, items: RefObject<Array<HTMLButtonElement | null>>, select: (i: number) => void) {
  const last = leaders.length - 1
  const next = e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
  if (next < 0) return
  e.preventDefault()
  select(next)
  items.current[next]?.focus()
}

/** Leadership index: the list of names works as vertical tabs; the chosen one fills the portrait space. On phones, the biography opens right below the name. */
export function TeamLeadership() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [sel, setSel] = useState(0)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const rows = useRef<Array<HTMLButtonElement | null>>([])
  const leader = leaders[sel]
  const fade = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: reduce ? 0 : 0.2, ease } }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Liderança"
          title="Quem toma as decisões, e de onde elas vêm"
          description="Seis pessoas que já estiveram do outro lado do balcão. Escolha um nome para conhecer a história de cada uma."
        />

        {/* From 768 px: vertical tabs beside the portrait space. */}
        <div className="hidden gap-8 @3xl:grid @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @5xl:gap-12">
          <div role="tablist" aria-orientation="vertical" aria-label="Pessoas da liderança" className="flex flex-col border-t border-border">
            {leaders.map((l, i) => {
              const selected = i === sel
              return (
                <button
                  key={l.name}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-tab-${i}`}
                  aria-selected={selected}
                  aria-controls={`${base}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setSel(i)}
                  onKeyDown={(e) => onListKey(e, i, tabs, setSel)}
                  className={cx(
                    'group relative flex items-center gap-4 border-b border-border py-4 pr-3 pl-4 text-left transition-colors duration-150 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
                    selected ? 'bg-surface' : 'hover:bg-surface/60',
                  )}
                >
                  <span aria-hidden className={cx('absolute inset-y-0 left-0 w-0.5 transition-colors', selected ? 'bg-primary' : 'bg-transparent')} />
                  <span aria-hidden className="w-6 font-mono text-xs text-fg-subtle tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={cx('text-md font-semibold tracking-tight', selected ? 'text-fg' : 'text-fg-muted group-hover:text-fg')}>{l.name}</span>
                    <span className="text-sm text-fg-subtle">{l.role}</span>
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className={cx('size-4 shrink-0 transition-[opacity,translate] duration-200', selected ? 'text-primary-emphasis opacity-100' : '-translate-x-1 opacity-0')} />
                </button>
              )
            })}
          </div>

          <div
            id={`${base}-panel`}
            role="tabpanel"
            aria-labelledby={`${base}-tab-${sel}`}
            className="overflow-hidden rounded-xl border border-border bg-surface shadow-highlight @3xl:self-start"
          >
            <div className="relative h-32 border-b border-border bg-construction">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={leader.photo}
                  src={photo(leader.photo)}
                  width={160}
                  height={160}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: reduce ? 0 : 0.2, ease }}
                  className="absolute -bottom-10 left-6 size-20 rounded-2xl border-4 border-surface object-cover shadow-md"
                />
              </AnimatePresence>
            </div>
            <div className="px-6 pt-14 pb-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={leader.name} {...fade}>
                  <LeaderDetails leader={leader} showName />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Below 768 px: the same people as a list; the chosen biography opens right below the name. */}
        <ul aria-label="Pessoas da liderança" className="flex flex-col border-t border-border @3xl:hidden">
          {leaders.map((l, i) => {
            const open = i === sel
            return (
              <li key={l.name} className="border-b border-border">
                <h3>
                  <button
                    ref={(el) => {
                      rows.current[i] = el
                    }}
                    type="button"
                    id={`${base}-row-${i}`}
                    aria-expanded={open}
                    aria-controls={`${base}-bio-${i}`}
                    onClick={() => setSel(i)}
                    onKeyDown={(e) => onListKey(e, i, rows, setSel)}
                    className="flex w-full items-center gap-3 py-3.5 text-left outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {/* Beside the name: decorative. */}
                    <img src={photo(l.photo)} width={160} height={160} alt="" loading="lazy" decoding="async" className="size-10 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={cx('text-base font-semibold', open ? 'text-fg' : 'text-fg-muted')}>{l.name}</span>
                      <span className="text-xs text-fg-subtle">{l.role}</span>
                    </span>
                    <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('size-4 shrink-0 text-fg-subtle transition-transform duration-200', open && 'rotate-180')} />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="bio"
                      id={`${base}-bio-${i}`}
                      role="region"
                      aria-labelledby={`${base}-row-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.24, ease }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5">
                        <LeaderDetails leader={l} showName={false} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. 24-hour ruler: everyone's working hours in Brasília time              */
/* ---------------------------------------------------------------------- */

/** Minutes after midnight, Brasília time. Fixed on the server and the first render. */
const NOW = 14 * 60 + 30
const DAY_MIN = 24 * 60
const WORK = { start: 9 * 60, end: 18 * 60 }

/** Offsets from Brasília in November 2026 (Lisbon and Porto on winter time, Toronto on standard time, Mexico without daylight saving). */
const remote = [
  { name: 'Marina Teixeira', role: 'Pesquisadora de experiência', city: 'Lisboa', country: 'Portugal', offset: 3, photo: '/fotos/pessoas/marina.webp' },
  { name: 'Fábio Cunha', role: 'Engenheiro de infraestrutura', city: 'Porto', country: 'Portugal', offset: 3, photo: '/fotos/pessoas/fabio.webp' },
  { name: 'Camila Rocha', role: 'Designer de produto', city: 'São Paulo', country: 'Brasil', offset: 0, photo: '/fotos/pessoas/camila.webp' },
  { name: 'Lucas Martins', role: 'Engenheiro de software', city: 'Recife', country: 'Brasil', offset: 0, photo: '/fotos/pessoas/lucas.webp' },
  { name: 'Pedro Henrique', role: 'Engenheiro de dados', city: 'Porto Alegre', country: 'Brasil', offset: 0, photo: '/fotos/pessoas/pedro.webp' },
  { name: 'Larissa Melo', role: 'Especialista em suporte', city: 'Manaus', country: 'Brasil', offset: -1, photo: '/fotos/pessoas/larissa.webp' },
  { name: 'Eduarda Lopes', role: 'Gerente de parcerias', city: 'Toronto', country: 'Canadá', offset: -2, photo: '/fotos/pessoas/eduarda.webp' },
  { name: 'Gabriel Rocha', role: 'Desenvolvedor de aplicativos', city: 'Cidade do México', country: 'México', offset: -3, photo: '/fotos/pessoas/gabriel.webp' },
]

const wrap = (m: number) => ((m % DAY_MIN) + DAY_MIN) % DAY_MIN
const clock = (m: number) => {
  const t = wrap(m)
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
const offsetText = (o: number) => (o === 0 ? 'Horário de Brasília' : `${Math.abs(o)} h a ${o > 0 ? 'mais' : 'menos'} que Brasília`)
const isWorking = (brasilia: number, offset: number) => {
  const local = wrap(brasilia + offset * 60)
  return local >= WORK.start && local < WORK.end
}
/** Position on the ruler: the track starts after the names column (--info). */
const at = (minutes: number) => `calc(var(--info) + (100% - var(--info)) * ${minutes / DAY_MIN})`

// Hours when everyone is at work, in Brasília time.
const overlap = {
  start: Math.max(...remote.map((p) => WORK.start - p.offset * 60)),
  end: Math.min(...remote.map((p) => WORK.end - p.offset * 60)),
}

/** A remote team on a 24-hour ruler in Brasília time: everyone's working hours, a "now" line and a slider to try other times. */
export function TeamTimezones() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [time, setTime] = useState(NOW)
  const working = remote.filter((p) => isWorking(time, p.offset)).length
  const simulated = time !== NOW
  const edge = time < 90 ? 'start' : time > DAY_MIN - 90 ? 'end' : 'middle'
  const box = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const scrolled = useRef(false)

  // On narrow screens the ruler scrolls inside its box: keep the line in sight.
  useEffect(() => {
    const el = box.current
    const names = el?.querySelector<HTMLElement>('[data-names]')
    if (!el || !names || el.scrollWidth <= el.clientWidth) return
    const track = el.scrollWidth - names.offsetWidth
    const x = names.offsetWidth + track * (time / DAY_MIN)
    const from = el.scrollLeft + names.offsetWidth + 32
    const to = el.scrollLeft + el.clientWidth - 32
    if (x >= from && x <= to) return
    const left = x - names.offsetWidth - (el.clientWidth - names.offsetWidth) / 2
    el.scrollTo({ left, behavior: scrolled.current && !reduce ? 'smooth' : 'auto' })
    scrolled.current = true
  }, [time, reduce])

  const backToNow = () => {
    setTime(NOW)
    // The button goes away: keep the focus on the slider.
    controls.current?.querySelector<HTMLInputElement>('input[type="range"]')?.focus()
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Equipe distribuída"
          title="Oito cidades, um dia de trabalho"
          description="Cada faixa é o expediente de uma pessoa, das 9 h às 18 h no horário dela, convertido para o horário de Brasília. Mexa no controle para ver quem está disponível em outra hora."
        />

        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="sr-only" aria-live="polite">{`${working} de ${remote.length} ${working === 1 ? 'pessoa trabalhando' : 'pessoas trabalhando'}`}</span>
            <span aria-hidden className="text-3xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
              {working}
              <span className="text-xl text-fg-subtle"> de {remote.length}</span>
            </span>
            <span className="text-sm text-fg-muted">
              <span aria-hidden>{working === 1 ? 'pessoa trabalhando' : 'pessoas trabalhando'} </span>às {clock(time)} de Brasília
            </span>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
            <HugeiconsIcon icon={UserGroupIcon} className="size-3.5 shrink-0" aria-hidden />
            Todo mundo junto: das {clock(overlap.start)} às {clock(overlap.end)} de Brasília
          </p>
        </div>

        <div ref={box} className="overflow-x-auto rounded-xl border border-border bg-surface shadow-highlight" role="region" aria-label="Régua de 24 horas" tabIndex={0}>
          <div className="relative min-w-176 [--info:11rem] @md:[--info:13rem] @4xl:min-w-0 @4xl:[--info:17rem]">
            {/* Hour grid, the common hours and the "now" line, behind the names column. */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <span className="absolute inset-y-0 border-x border-dashed border-border-strong bg-muted/40" style={{ left: at(overlap.start), width: `calc((100% - var(--info)) * ${(overlap.end - overlap.start) / DAY_MIN})` }} />
              {Array.from({ length: 9 }, (_, k) => (
                <span key={k} className="absolute top-12 bottom-0 w-px bg-border" style={{ left: at(k * 180) }} />
              ))}
              <span className="absolute inset-y-0 z-0 flex w-0 flex-col items-center transition-[left] duration-150 ease-standard" style={{ left: at(time) }}>
                <span
                  className={cx(
                    'mt-1 rounded-md px-1.5 py-0.5 font-mono text-2xs whitespace-nowrap shadow-xs tabular-nums',
                    simulated ? 'bg-fg text-background' : 'bg-primary text-primary-fg',
                    edge === 'start' ? 'translate-x-1/2' : edge === 'end' ? '-translate-x-1/2' : '',
                  )}
                >
                  {simulated ? 'Simulado' : 'Agora'} {clock(time)}
                </span>
                <span className={cx('w-0.5 flex-1 rounded-full', simulated ? 'bg-fg' : 'bg-primary')} />
              </span>
            </div>

            <div className="relative grid h-12 grid-cols-[var(--info)_minmax(0,1fr)] items-end">
              <span data-names className="sticky left-0 z-10 flex h-full items-end bg-surface px-3 pb-1.5 text-2xs text-fg-subtle">Horário de Brasília</span>
              <span className="relative h-full">
                {Array.from({ length: 9 }, (_, k) => (
                  <span
                    key={k}
                    className={cx('absolute bottom-1.5 font-mono text-2xs whitespace-nowrap text-fg-subtle tabular-nums', k === 0 ? '' : k === 8 ? '-translate-x-full pr-1' : '-translate-x-1/2')}
                    style={{ left: `${(k / 8) * 100}%`, paddingLeft: k === 0 ? 4 : undefined }}
                  >
                    {k * 3} h
                  </span>
                ))}
              </span>
            </div>

            <ul aria-label="Expediente de cada pessoa" className="relative">
              {remote.map((p) => {
                const on = isWorking(time, p.offset)
                const local = time + p.offset * 60
                const day = local >= DAY_MIN ? ' (dia seguinte)' : local < 0 ? ' (dia anterior)' : ''
                const start = WORK.start - p.offset * 60
                const end = WORK.end - p.offset * 60
                return (
                  <li key={p.name} className="grid grid-cols-[var(--info)_minmax(0,1fr)] border-t border-border">
                    <div className="sticky left-0 z-10 flex items-center gap-2.5 border-r border-border bg-surface px-3 py-2.5">
                      <span className="hidden @md:flex">
                        <Avatar name={p.name} src={photo(p.photo)} size="sm" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-sm font-medium">{p.name}</span>
                        <span className="truncate text-xs text-fg-muted">
                          <span className="font-mono font-medium text-fg tabular-nums">{clock(local)}</span>
                          {day && <span className="text-fg-subtle">{day}</span>} · {p.city}
                          {p.offset !== 0 && (
                            <span aria-hidden className="text-fg-subtle">
                              {' '}
                              ({p.offset > 0 ? '+' : '-'}
                              {Math.abs(p.offset)} h)
                            </span>
                          )}
                          <span className="sr-only">, {offsetText(p.offset)}</span>
                        </span>
                        <StatusBadge tone={on ? 'success' : 'neutral'} dot>
                          {on ? 'Trabalhando agora' : 'Fora do expediente'}
                        </StatusBadge>
                      </span>
                    </div>
                    <div className="relative">
                      <span
                        className={cx(
                          'absolute inset-y-3 flex items-center overflow-hidden rounded-md border px-2 transition-colors duration-200',
                          on ? 'border-primary/50 bg-primary/16 text-fg' : 'border-border-strong bg-muted text-fg-muted',
                        )}
                        style={{ left: `${(start / DAY_MIN) * 100}%`, width: `${((end - start) / DAY_MIN) * 100}%` }}
                      >
                        <span className="truncate text-2xs">9 h às 18 h em {p.city}</span>
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div ref={controls} className="flex flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4 @2xl:flex-row @2xl:items-center @2xl:gap-6">
          <Slider
            label="Simular horário"
            value={time}
            min={0}
            max={DAY_MIN - 15}
            step={15}
            onValueChange={setTime}
            format={(m) => `${clock(m)} em Brasília`}
            marks={[
              { value: 0, label: '0 h' },
              { value: 360, label: '6 h' },
              { value: 720, label: '12 h' },
              { value: 1080, label: '18 h' },
              { value: DAY_MIN - 15, label: '23:45' },
            ]}
            className="min-w-0 flex-1"
          />
          {simulated && (
            <Button variant="secondary" size="sm" leftIcon={<HugeiconsIcon icon={Clock01Icon} aria-hidden />} onClick={backToNow} className="self-start @2xl:self-center">
              Voltar para agora ({clock(NOW)})
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * Team sections in three variations: a portrait grid filtered by area that
 * shows what each person is doing right now, a leadership index with a
 * portrait and biography, and a remote team on a 24-hour ruler.
 */
export default function TeamSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'grade', label: 'Grade por área', description: 'Retratos com filtro por área e contagem; passar o mouse ou o foco num cartão mostra no que a pessoa está trabalhando agora.', Component: TeamGrid },
        { id: 'lideranca', label: 'Liderança', description: 'Lista de líderes que funciona como abas verticais; o nome escolhido aparece com retrato, biografia, cidade e contato.', Component: TeamLeadership },
        { id: 'fusos', label: 'Régua de 24 horas', description: 'O expediente de oito pessoas em cidades e fusos diferentes, com a linha do agora e um controle para simular outro horário.', Component: TeamTimezones },
      ]}
    />
  )
}
