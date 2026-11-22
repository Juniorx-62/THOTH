import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  Building03Icon,
  Bread01Icon,
  FilterRemoveIcon,
  GlassesIcon,
  QuoteDownIcon,
  StethoscopeIcon,
  ThumbsUpIcon,
} from '@hugeicons/core-free-icons'
import { motion, useReducedMotionConfig } from 'motion/react'
import { Avatar } from '../../components/avatar/Avatar'
import { Button, buttonClasses } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field } from '../../components/input/Input'
import { Rating } from '../../components/rating/Rating'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Select } from '../../components/select/Select'
import { TabPanel, Tabs } from '../../components/tabs/Tabs'
import { ToggleGroup } from '../../components/toggle-group/ToggleGroup'
import { CountUp, Marquee, PauseButton, SectionHeading, SectionVariants, cx, int } from '../sections'

/* Dados de exemplo (fictícios): empresas, pessoas, notas e avaliações. Datas fixas, nunca new Date() na renderização. */

const oneDecimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const scoreFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const asPercent = (v: number) => `${int(v)}%`
const asThousands = (v: number) => `R$ ${oneDecimal.format(v)} mil`
const asScore = (v: number) => scoreFormat.format(v)

const demoLink = (e: { preventDefault: () => void }) => e.preventDefault()

/* ---------------------------------------------------------------------- */
/* 1. Story tabs: one client per tab, a large quote and three results       */
/* ---------------------------------------------------------------------- */

interface Story {
  id: string
  company: string
  sector: string
  city: string
  icon: typeof StethoscopeIcon
  person: { name: string; role: string; photo: string }
  quote: string
  results: Array<{ value: number; format: (v: number) => string; label: string }>
}

const stories: Story[] = [
  {
    id: 'clinica',
    company: 'Clínica Bem Viver',
    sector: 'Saúde',
    city: 'São Paulo, SP',
    icon: StethoscopeIcon,
    person: { name: 'Mariana Castro', role: 'Diretora financeira', photo: '/fotos/pessoas/mariana.webp' },
    quote:
      'O fechamento do mês levava uma semana de planilhas e conferência de convênio. Hoje os repasses entram conferidos sozinhos e eu fecho tudo em três dias.',
    results: [
      { value: 38, format: asPercent, label: 'menos tempo para fechar o mês' },
      { value: 12, format: asThousands, label: 'economizados por mês' },
      { value: 4.9, format: asScore, label: 'de nota dos clientes' },
    ],
  },
  {
    id: 'padaria',
    company: 'Padaria Trigo Bom',
    sector: 'Alimentação',
    city: 'Belo Horizonte, MG',
    icon: Bread01Icon,
    person: { name: 'Carlos Pereira', role: 'Sócio-fundador', photo: '/fotos/pessoas/carlos.webp' },
    quote:
      'Com três lojas, eu nunca sabia qual dava lucro de verdade. Agora abro o painel às sete da manhã e já vejo em qual caixa faltou dinheiro ontem.',
    results: [
      { value: 52, format: asPercent, label: 'menos tempo conferindo o caixa' },
      { value: 4.8, format: asThousands, label: 'a mais de margem por mês' },
      { value: 97, format: asPercent, label: 'das vendas conferidas sem ninguém digitar' },
    ],
  },
  {
    id: 'otica',
    company: 'Ótica Visão Clara',
    sector: 'Varejo',
    city: 'Recife, PE',
    icon: GlassesIcon,
    person: { name: 'Juliana Alves', role: 'Gerente administrativa', photo: '/fotos/pessoas/juliana.webp' },
    quote:
      'As vendas parceladas no cartão viraram previsão de caixa. Paramos de pegar empréstimo no começo do mês para pagar fornecedor.',
    results: [
      { value: 61, format: asPercent, label: 'menos atrasos com fornecedores' },
      { value: 8.5, format: asThousands, label: 'a menos em juros por mês' },
      { value: 4.8, format: asScore, label: 'de nota dos clientes' },
    ],
  },
  {
    id: 'construtora',
    company: 'Construtora Alicerce',
    sector: 'Construção',
    city: 'Curitiba, PR',
    icon: Building03Icon,
    person: { name: 'Rafael Lima', role: 'Gerente de controladoria', photo: '/fotos/pessoas/rafael.webp' },
    quote:
      'Cada obra virou um centro de custo com orçamento próprio. Em dois meses vimos que uma delas estava 18% acima do previsto, ainda a tempo de corrigir.',
    results: [
      { value: 45, format: asPercent, label: 'menos tempo para fechar o mês' },
      { value: 23, format: asThousands, label: 'economizados por mês' },
      { value: 12, format: int, label: 'obras acompanhadas em tempo real' },
    ],
  },
]

/** Client stories behind tabs: the quote and the person on one side, three results that count up on the other. */
export function ProofStoryTabs() {
  const base = useId()
  const [active, setActive] = useState(stories[0].id)
  const story = stories.find((s) => s.id === active) ?? stories[0]

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Casos de clientes"
          title="Quem organizou o caixa conta como ficou o fim do mês"
          description="Quatro empresas de setores diferentes, com os números dos seis primeiros meses de uso."
        />

        <div className="flex flex-col gap-6">
          <Tabs
            aria-label="Clientes"
            idBase={base}
            value={active}
            onValueChange={setActive}
            items={stories.map((s) => ({ id: s.id, label: s.company, icon: <HugeiconsIcon icon={s.icon} aria-hidden /> }))}
            fullWidth
          />

          {stories.map((s) => (
            <TabPanel key={s.id} idBase={base} tabId={s.id} active={s.id === story.id} className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="grid gap-8 @4xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] @4xl:items-start @4xl:gap-12"
              >
                <figure className="m-0 flex flex-col gap-6 pt-2">
                  <HugeiconsIcon icon={QuoteDownIcon} className="size-8 text-primary-emphasis" aria-hidden />
                  <blockquote className="m-0 text-xl font-medium tracking-tight text-balance text-fg">“{s.quote}”</blockquote>
                  <figcaption className="flex items-center gap-3">
                    <Avatar name={s.person.name} src={s.person.photo} size="md" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-medium text-fg">{s.person.name}</span>
                      <span className="text-xs text-fg-muted">
                        {s.person.role}, {s.company} · {s.city}
                      </span>
                    </span>
                  </figcaption>
                </figure>

                <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inscription text-fg-subtle">Seis meses depois</span>
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-2xs text-fg-muted">{s.sector}</span>
                  </div>
                  <ul className="flex flex-col divide-y divide-border">
                    {s.results.map((r) => (
                      <li key={r.label} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                        <CountUp value={r.value} format={r.format} className="text-2xl font-semibold tracking-tight text-fg tabular-nums" />
                        <span className="text-sm text-fg-muted">{r.label}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#"
                    onClick={demoLink}
                    className={buttonClasses('secondary', 'md', 'self-start')}
                  >
                    Ler o caso completo
                    <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />
                  </a>
                </div>
              </motion.div>
            </TabPanel>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Wall: three columns of testimonials sliding up and down              */
/* ---------------------------------------------------------------------- */

interface Testimonial {
  name: string
  city: string
  photo: string
  rating: number
  text: string
}

const testimonials: Testimonial[] = [
  { name: 'Ana Souza', city: 'Salvador, BA', photo: '/fotos/pessoas/ana.webp', rating: 5, text: 'Em 20 minutos conectei a conta do banco e as despesas já estavam separadas por categoria. Parei de digitar extrato.' },
  { name: 'Bruno Carvalho', city: 'Porto Alegre, RS', photo: '/fotos/pessoas/bruno.webp', rating: 5, text: 'A previsão de caixa avisou com duas semanas de antecedência que dezembro ia apertar. Deu tempo de negociar com o fornecedor.' },
  { name: 'Patrícia Gomes', city: 'Fortaleza, CE', photo: '/fotos/pessoas/patricia.webp', rating: 4, text: 'Sinto falta de um relatório por vendedor, mas o resto resolveu a minha vida. A conferência do cartão é certeira.' },
  { name: 'Diego Martins', city: 'Goiânia, GO', photo: '/fotos/pessoas/diego.webp', rating: 5, text: 'A minha contadora recebe tudo direto pelo sistema. O fechamento que levava dez dias agora leva dois.' },
  { name: 'Fernanda Rocha', city: 'Campinas, SP', photo: '/fotos/pessoas/fernanda.webp', rating: 5, text: 'Cobrança por Pix com lembrete automático: a inadimplência da escola caiu pela metade no primeiro semestre.' },
  { name: 'Thiago Almeida', city: 'Manaus, AM', photo: '/fotos/pessoas/thiago.webp', rating: 4, text: 'Uso pelo celular no meio das entregas. Bato o olho e sei quanto entrou no dia.' },
  { name: 'Luana Ribeiro', city: 'Florianópolis, SC', photo: '/fotos/pessoas/luana.webp', rating: 5, text: 'O suporte respondeu no chat em dois minutos, num sábado à noite. Isso diz muito sobre a empresa.' },
  { name: 'Marcos Vieira', city: 'Belém, PA', photo: '/fotos/pessoas/marcos.webp', rating: 5, text: 'Tenho duas empresas e vejo as duas num painel só, sem misturar as contas de uma com a outra.' },
  { name: 'Larissa Mendes', city: 'Natal, RN', photo: '/fotos/pessoas/larissa.webp', rating: 5, text: 'As notas fiscais saem junto com a cobrança. É uma tarefa a menos no fim de cada dia.' },
  { name: 'Pedro Nogueira', city: 'Vitória, ES', photo: '/fotos/pessoas/pedro.webp', rating: 4, text: 'Levei uma semana para me acostumar com as categorias. Depois ficou natural, e não volto mais para a planilha.' },
  { name: 'Gabriela Teixeira', city: 'Brasília, DF', photo: '/fotos/pessoas/gabriela.webp', rating: 5, text: 'O demonstrativo de resultados que o banco pediu para liberar o empréstimo saiu em um clique.' },
  { name: 'Eduardo Farias', city: 'Recife, PE', photo: '/fotos/pessoas/eduardo.webp', rating: 5, text: 'Soube que a meta do mês estava batida antes do fechamento. O painel mostra as vendas na hora em que acontecem.' },
]

/* Columns: direction and speed (px/s) differ, so the wall never moves in lockstep. */
const wallColumns = [
  { direction: 'up' as const, speed: 26, items: testimonials.filter((_, i) => i % 3 === 0), className: '' },
  { direction: 'down' as const, speed: 20, items: testimonials.filter((_, i) => i % 3 === 1), className: 'hidden @xl:block' },
  { direction: 'up' as const, speed: 32, items: testimonials.filter((_, i) => i % 3 === 2), className: 'hidden @3xl:block' },
]

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    // 100cqw: the width of the column (the wrapper is the container). The sliding strip sizes itself to its content.
    <figure className="m-0 flex w-[100cqw] max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-xs">
      <figcaption className="flex items-center gap-3">
        <Avatar name={t.name} src={t.photo} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium text-fg">{t.name}</span>
          <span className="truncate text-xs text-fg-subtle">{t.city}</span>
        </span>
        <Rating label={`Nota de ${t.name}`} value={t.rating} readOnly size="sm" className="shrink-0" />
      </figcaption>
      <blockquote className="m-0 text-sm text-fg">{t.text}</blockquote>
    </figure>
  )
}

/** Testimonial wall: columns that slide in opposite directions at different speeds, paused by hover, focus or the button. */
export function ProofWallColumns() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [paused, setPaused] = useState(false)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Depoimentos"
            title="Pequenas empresas de todo o Brasil já fecham o mês com a gente"
            description="Opiniões publicadas por clientes depois de pelo menos três meses de uso."
          />
          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">4,8</span>
            <span className="flex flex-col gap-0.5">
              <Rating label="Nota média dos clientes" value={4.8} readOnly size="sm" />
              <span className="text-xs text-fg-muted">média de 2.317 avaliações</span>
            </span>
            <PauseButton paused={paused} onPausedChange={setPaused} className="ml-1" />
          </div>
        </div>

        <div className="grid gap-4 @xl:grid-cols-2 @3xl:grid-cols-3">
          {wallColumns.map((col, i) => (
            <div key={i} className={cx('@container min-w-0', col.className)}>
              <Marquee
                direction={col.direction}
                speed={col.speed}
                gap={16}
                paused={paused}
                // A sliding column needs a height; a still one (reduced motion) shows every card instead.
                className={reduce ? undefined : 'h-140'}
              >
                {col.items.map((t) => (
                  <TestimonialCard key={t.name} t={t} />
                ))}
              </Marquee>
            </div>
          ))}
        </div>
        <p className="text-xs text-fg-subtle">
          {reduce ? 'Com o movimento reduzido, as colunas ficam paradas.' : 'Passe o mouse ou o foco sobre uma coluna para ler com calma.'}
        </p>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Reviews: average, star bars that filter, filters, sort and "Útil"     */
/* ---------------------------------------------------------------------- */

type Size = 'P' | 'M' | 'G' | 'GG'
type Usage = 'ate1' | '1a6' | 'mais6'
type UsageFilter = 'all' | Usage
type Sort = 'recent' | 'helpful'

interface Review {
  id: string
  name: string
  city: string
  /** ISO date, so sorting is a string compare. */
  date: string
  size: Size
  usage: string
  bucket: Usage
  rating: number
  text: string
  helpful: number
}

const reviews: Review[] = [
  { id: 'r1', name: 'Juliana Prado', city: 'São Paulo, SP', date: '2026-11-18', size: 'M', usage: '2 semanas', bucket: 'ate1', rating: 5, text: 'Tecido macio e encorpado na medida certa. A cor é igual à da foto, um verde bem suave.', helpful: 12 },
  { id: 'r2', name: 'Rodrigo Lopes', city: 'Curitiba, PR', date: '2026-11-12', size: 'G', usage: '3 semanas', bucket: 'ate1', rating: 4, text: 'Caimento ótimo nos ombros. Achei a manga um pouco comprida, mas nada que incomode.', helpful: 7 },
  { id: 'r3', name: 'Camila Duarte', city: 'Belo Horizonte, MG', date: '2026-10-30', size: 'P', usage: '1 mês', bucket: 'ate1', rating: 5, text: 'Comprei a P e serviu certinho. Lavei três vezes e não encolheu nada.', helpful: 21 },
  { id: 'r4', name: 'Felipe Andrade', city: 'Recife, PE', date: '2026-10-22', size: 'GG', usage: '1 mês', bucket: 'ate1', rating: 3, text: 'Gostei do tecido, mas a GG ficou curta no comprimento. Se for alto, peça um tamanho acima.', helpful: 18 },
  { id: 'r5', name: 'Beatriz Moura', city: 'Porto Alegre, RS', date: '2026-10-05', size: 'M', usage: '2 meses', bucket: '1a6', rating: 5, text: 'Uso para trabalhar e para sair. É a camiseta mais confortável que eu tenho.', helpful: 9 },
  { id: 'r6', name: 'Lucas Ferreira', city: 'Salvador, BA', date: '2026-09-19', size: 'G', usage: '2 meses', bucket: '1a6', rating: 4, text: 'Boa para o calor, não esquenta. A gola mantém o formato depois de lavar.', helpful: 14 },
  { id: 'r7', name: 'Mariana Lima', city: 'Brasília, DF', date: '2026-08-28', size: 'P', usage: '3 meses', bucket: '1a6', rating: 5, text: 'Dá para sentir que o algodão é de qualidade. Já comprei a cor areia também.', helpful: 6 },
  { id: 'r8', name: 'Gabriel Souza', city: 'Fortaleza, CE', date: '2026-08-10', size: 'M', usage: '4 meses', bucket: '1a6', rating: 2, text: 'Desbotou um pouco depois de secar no sol forte. Agora seco à sombra e melhorou.', helpful: 25 },
  { id: 'r9', name: 'Elisa Campos', city: 'Florianópolis, SC', date: '2026-07-21', size: 'M', usage: '4 meses', bucket: '1a6', rating: 5, text: 'Veio numa embalagem sem plástico, o que adorei. O tecido continua igual ao do primeiro dia.', helpful: 4 },
  { id: 'r10', name: 'Diego Ramos', city: 'Goiânia, GO', date: '2026-06-03', size: 'GG', usage: '5 meses', bucket: '1a6', rating: 4, text: 'Ficou boa no corpo e não marca. Só queria mais opções de cor no GG.', helpful: 3 },
  { id: 'r11', name: 'Larissa Nunes', city: 'Manaus, AM', date: '2026-04-15', size: 'G', usage: '7 meses', bucket: 'mais6', rating: 5, text: 'Sete meses de uso quase diário e nenhum furo nem bolinha. Vale cada centavo.', helpful: 31 },
  { id: 'r12', name: 'Thiago Barros', city: 'Vitória, ES', date: '2026-03-02', size: 'M', usage: '8 meses', bucket: 'mais6', rating: 4, text: 'Amaciou com as lavagens. No começo achei um pouco áspera.', helpful: 8 },
  { id: 'r13', name: 'Patrícia Rocha', city: 'Campinas, SP', date: '2026-01-14', size: 'P', usage: '10 meses', bucket: 'mais6', rating: 5, text: 'Tenho quatro e uso todas. Foi a melhor compra do ano passado.', helpful: 11 },
  { id: 'r14', name: 'Bruno Teixeira', city: 'Natal, RN', date: '2025-12-20', size: 'G', usage: '11 meses', bucket: 'mais6', rating: 1, text: 'A costura lateral abriu depois de dois meses. A troca foi rápida, mas a nova veio com o mesmo defeito.', helpful: 16 },
  { id: 'r15', name: 'Fernanda Alves', city: 'Belém, PA', date: '2025-11-08', size: 'GG', usage: '1 ano', bucket: 'mais6', rating: 5, text: 'Um ano depois, ainda parece nova. Lavo na máquina, com água fria.', helpful: 19 },
  { id: 'r16', name: 'Pedro Carvalho', city: 'João Pessoa, PB', date: '2025-10-25', size: 'M', usage: '1 ano', bucket: 'mais6', rating: 4, text: 'Confortável e bem acabada. Só demorou nove dias para chegar.', helpful: 2 },
]

const usageOptions: Array<{ value: UsageFilter; label: string }> = [
  { value: 'all', label: 'Qualquer tempo' },
  { value: 'ate1', label: 'Até 1 mês' },
  { value: '1a6', label: 'De 1 a 6 meses' },
  { value: 'mais6', label: 'Mais de 6 meses' },
]
const sizes: Size[] = ['P', 'M', 'G', 'GG']
const brDate = (iso: string) => iso.split('-').reverse().join('/')
const stars = (n: number) => `${n} ${n === 1 ? 'estrela' : 'estrelas'}`
const reviewsWord = (n: number) => (n === 1 ? 'avaliação' : 'avaliações')

const average = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
const distribution = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: reviews.filter((r) => r.rating === s).length }))
const mostCommon = Math.max(...distribution.map((d) => d.count))
const PAGE = 5

/** Product reviews: the average and the star distribution (each bar filters), filters, sort, "Útil" and an empty state. */
export function ProofReviews() {
  const base = useId()
  const [star, setStarFilter] = useState<number | null>(null)
  const [usage, setUsageFilter] = useState<UsageFilter>('all')
  const [picked, setPickedSizes] = useState<string[]>([])
  const [sort, setSortOrder] = useState<Sort>('recent')
  const [votes, setVotes] = useState<string[]>([])
  const [limit, setLimit] = useState(PAGE)
  const items = useRef<Array<HTMLLIElement | null>>([])
  const focusNext = useRef<number | null>(null)

  const filtered = useMemo(() => {
    const list = reviews.filter(
      (r) => (star === null || r.rating === star) && (usage === 'all' || r.bucket === usage) && (picked.length === 0 || picked.includes(r.size)),
    )
    // "Mais úteis" ranks by the votes the review already had, so a list does not jump under the pointer after a click.
    return [...list].sort((a, b) => (sort === 'helpful' ? b.helpful - a.helpful : 0) || b.date.localeCompare(a.date))
  }, [star, usage, picked, sort])
  const shown = filtered.slice(0, limit)
  const more = Math.min(PAGE, filtered.length - shown.length)

  // A new filter or order starts from the first page.
  const setStar = (v: number | null) => {
    setStarFilter(v)
    setLimit(PAGE)
  }
  const setUsage = (v: UsageFilter) => {
    setUsageFilter(v)
    setLimit(PAGE)
  }
  const setPicked = (v: string[]) => {
    setPickedSizes(v)
    setLimit(PAGE)
  }
  const setSort = (v: Sort) => {
    setSortOrder(v)
    setLimit(PAGE)
  }

  // "Mostrar mais": focus lands on the first review that just appeared, not back at the top of the page.
  useEffect(() => {
    if (focusNext.current === null) return
    items.current[focusNext.current]?.focus()
    focusNext.current = null
  }, [limit])

  const filtering = star !== null || usage !== 'all' || picked.length > 0
  const clear = () => {
    setStarFilter(null)
    setUsageFilter('all')
    setPickedSizes([])
    setLimit(PAGE)
  }
  const toggleVote = (id: string) => setVotes((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <div className="flex items-center gap-4">
          <img
            src="/fotos/produtos/camiseta-verde-dobrada-p.webp"
            width={240}
            height={240}
            alt="Camiseta verde-clara dobrada, com ramos de algodão ao lado"
            loading="lazy"
            decoding="async"
            className="size-20 shrink-0 rounded-xl border border-border bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10 @md:size-24"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="inscription text-fg-subtle">Camiseta de algodão orgânico · R$ 89,90</span>
            <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
              Avaliações de quem comprou
            </h2>
          </div>
        </div>

        <div className="grid gap-8 @4xl:grid-cols-[280px_minmax(0,1fr)] @4xl:gap-10">
          <aside aria-label="Resumo das avaliações" className="flex flex-col gap-5 self-start rounded-xl border border-border bg-surface p-5 @4xl:sticky @4xl:top-4">
            <div className="flex items-end gap-3">
              <span className="text-4xl leading-none font-semibold tracking-tight tabular-nums">{scoreFormat.format(average)}</span>
              <span className="flex flex-col gap-1 pb-0.5">
                <Rating label="Nota média" value={Math.round(average * 10) / 10} readOnly size="sm" />
                <span className="text-xs text-fg-muted">
                  {reviews.length} {reviewsWord(reviews.length)}
                </span>
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <p id={`${base}-bars`} className="text-xs text-fg-muted">
                Toque numa barra para ver só aquela nota.
              </p>
              <ul aria-labelledby={`${base}-bars`} className="flex flex-col gap-0.5">
                {distribution.map((d) => {
                  const on = star === d.stars
                  return (
                    <li key={d.stars}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setStar(on ? null : d.stars)}
                        className={cx(
                          'grid h-control-sm w-full grid-cols-[4.75rem_minmax(0,1fr)_2rem] items-center gap-2 rounded-md px-2 text-left text-xs transition-colors',
                          on ? 'bg-primary/12 text-fg' : 'text-fg-muted hover:bg-muted hover:text-fg',
                        )}
                      >
                        <span>{stars(d.stars)}</span>
                        <span aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
                          <span className="block h-full rounded-full bg-accent" style={{ width: `${(d.count / mostCommon) * 100}%` }} />
                        </span>
                        <span className="text-right tabular-nums">
                          {d.count}
                          <span className="sr-only"> {reviewsWord(d.count)}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-5">
            <div className="grid gap-4 rounded-xl border border-border bg-background-subtle p-4 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-start">
              <div className="flex flex-col gap-4 @md:flex-row @md:items-start">
                <Field label="Tempo de uso" className="@md:w-48">
                  {(f) => (
                    <Select
                      id={f.id}
                      aria-describedby={f['aria-describedby']}
                      options={usageOptions}
                      value={usage}
                      onValueChange={(v) => setUsage(v as UsageFilter)}
                    />
                  )}
                </Field>
                <div className="flex flex-col gap-1.5">
                  <span aria-hidden className="text-sm font-medium text-fg">
                    Tamanho
                  </span>
                  <ToggleGroup
                    type="multiple"
                    label="Tamanho"
                    items={sizes.map((s) => ({ value: s, label: s }))}
                    value={picked}
                    onValueChange={setPicked}
                    className="self-start"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <span aria-hidden className="text-sm font-medium text-fg">
                  Ordenar por
                </span>
                <SegmentedControl<Sort>
                  label="Ordenar por"
                  value={sort}
                  onValueChange={setSort}
                  options={[
                    { value: 'recent', label: 'Mais recentes' },
                    { value: 'helpful', label: 'Mais úteis' },
                  ]}
                  className="self-start"
                />
              </div>
            </div>

            <div className="flex min-h-control-sm flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm text-fg-muted">
                {filtering ? (
                  <>
                    <strong className="font-medium text-fg tabular-nums">{filtered.length}</strong> de {reviews.length} {reviewsWord(reviews.length)}
                    {star !== null && ` com ${stars(star)}`}
                  </>
                ) : (
                  <>
                    <strong className="font-medium text-fg tabular-nums">{reviews.length}</strong> {reviewsWord(reviews.length)}
                  </>
                )}
              </p>
              {filtering && (
                <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={FilterRemoveIcon} aria-hidden />} onClick={clear}>
                  Limpar filtros
                </Button>
              )}
            </div>

            {filtered.length ? (
              <div className="flex flex-col gap-4">
                <ul aria-label="Avaliações" className="flex flex-col divide-y divide-border border-y border-border">
                  {shown.map((r, i) => {
                    const voted = votes.includes(r.id)
                    return (
                      <li
                        key={r.id}
                        ref={(el) => {
                          items.current[i] = el
                        }}
                        tabIndex={-1}
                        className="flex flex-col gap-2.5 rounded-md py-5 outline-offset-2"
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Rating label={`Nota de ${r.name}`} value={r.rating} readOnly size="sm" />
                          <span className="text-sm font-medium text-fg">{r.name}</span>
                          <span className="text-xs text-fg-subtle">
                            {r.city} · <time dateTime={r.date}>{brDate(r.date)}</time>
                          </span>
                        </div>
                        <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-fg-muted">
                          <span>
                            Tamanho <strong className="font-medium text-fg">{r.size}</strong>
                          </span>
                          <span>Usa há {r.usage}</span>
                        </p>
                        <p className="max-w-2xl text-sm text-fg">{r.text}</p>
                        <Button
                          size="sm"
                          variant={voted ? 'secondary' : 'ghost'}
                          aria-pressed={voted}
                          leftIcon={<HugeiconsIcon icon={ThumbsUpIcon} aria-hidden />}
                          onClick={() => toggleVote(r.id)}
                          className={cx('self-start tabular-nums', !voted && '-ml-2.5')}
                        >
                          {`Útil (${r.helpful + (voted ? 1 : 0)})`}
                        </Button>
                      </li>
                    )
                  })}
                </ul>
                {more > 0 && (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        focusNext.current = shown.length
                        setLimit((l) => l + PAGE)
                      }}
                    >
                      {`Mostrar mais ${more} ${reviewsWord(more)}`}
                    </Button>
                    <span className="text-xs text-fg-subtle tabular-nums">
                      {shown.length} de {filtered.length} na tela
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <EmptyState
                variant="dashed"
                icon={<HugeiconsIcon icon={FilterRemoveIcon} />}
                title="Nenhuma avaliação com esses filtros"
                description={`Tente outro tamanho ou outro tempo de uso, ou limpe os filtros para ver as ${reviews.length} avaliações.`}
                actions={
                  <Button variant="secondary" onClick={clear}>
                    Limpar filtros
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Social proof: client stories behind tabs with results that count up, a
 * wall of testimonials in columns that slide, and product reviews with the
 * star distribution, filters and sorting.
 */
export default function SocialProofSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'historias', label: 'Histórias em abas', description: 'Uma aba por cliente, com a citação, a pessoa e três resultados que contam ao aparecer.', Component: ProofStoryTabs },
        { id: 'mural', label: 'Mural rolando', description: 'Três colunas de depoimentos que sobem e descem em velocidades diferentes; o mouse, o foco ou o botão pausam.', Component: ProofWallColumns },
        { id: 'avaliacoes', label: 'Avaliações', description: 'Nota média e barras de estrelas que filtram, filtros de tempo de uso e tamanho, ordenação e o botão Útil.', Component: ProofReviews },
      ]}
    />
  )
}
