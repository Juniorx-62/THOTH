import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, ThumbsUpIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { Button } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Switch } from '../../components/switch/Switch'
import { RollingNumber, SectionHeading, SectionVariants, cx, scrollParent, useIsoLayoutEffect } from '../sections'

/* Dados de exemplo (fictícios): o Balcão é um sistema de pedidos e pagamentos para pequenos negócios inventado para a demo. */

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

/* ---------------------------------------------------------------------- */
/* 1. Central spine: milestones on both sides, a line that fills on scroll */
/* ---------------------------------------------------------------------- */

const milestones = [
  { year: '2019', title: 'O caderno vira aplicativo', text: 'Ana Souza e Rafael Lima criam o Balcão para a padaria da família de Ana, em Olinda, que anotava as encomendas num caderno.' },
  { year: '2020', title: 'Pedidos por um link', text: 'Com as portas fechadas na pandemia, 1.200 negócios passam a receber pedidos por um link, sem pagar comissão por venda.' },
  { year: '2021', title: 'O dinheiro cai no mesmo dia', text: 'Pix e cartão entram no mesmo link, e o valor das vendas chega à conta do lojista no mesmo dia.' },
  { year: '2022', title: 'Do litoral à serra', text: 'Pousadas de Gramado e de Bonito começam a vender diárias e passeios pelo Balcão. Já são 600 cidades.' },
  { year: '2023', title: 'Casa nova no Recife', text: 'A equipe chega a 80 pessoas e ganha uma sede no bairro do Recife, de frente para o mar.' },
  { year: '2024', title: 'Estoque que se atualiza sozinho', text: 'Cada venda dá baixa no estoque e avisa quando um produto está acabando. Os lojistas ganham 3 horas por semana.' },
  { year: '2026', title: 'Cinquenta mil negócios', text: 'Padarias, cafés, pousadas e lojas de bairro de todos os estados vendem pelo Balcão todos os dias.' },
]

/**
 * Whether the element has reached the reading line (a little above the foot of the box that scrolls).
 * It stays true while the element is above the line, even scrolled out of sight, and goes back to
 * false when the person scrolls up past it, so whatever depends on it also goes back.
 */
function useReached(ref: RefObject<Element | null>, root: RefObject<Element | null>) {
  const [reached, setReached] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        const line = e.rootBounds ? e.rootBounds.bottom : window.innerHeight
        setReached(e.boundingClientRect.top < line)
      },
      { root: root.current, rootMargin: '0px 0px -30% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, root])
  return reached
}

function Milestone({
  item,
  index,
  root,
  reduce,
  onReach,
  dotRef,
}: {
  item: (typeof milestones)[number]
  index: number
  root: RefObject<Element | null>
  reduce: boolean
  onReach: (index: number, reached: boolean) => void
  dotRef: (el: HTMLSpanElement | null) => void
}) {
  const ref = useRef<HTMLLIElement>(null)
  // The root is the box that scrolls (the preview frame, or the page itself).
  const reached = useReached(ref, root)
  const shown = reduce || reached
  const left = index % 2 === 0

  useEffect(() => {
    onReach(index, shown)
  }, [shown, index, onReach])

  return (
    <li ref={ref} className={cx('relative grid pl-12 @3xl:grid-cols-2 @3xl:gap-x-20 @3xl:pl-0', index > 0 && '@3xl:-mt-8')}>
      <span
        ref={dotRef}
        aria-hidden
        className={cx(
          'absolute top-1 left-4 size-3.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-300 @3xl:left-1/2',
          shown ? 'border-primary bg-primary shadow-[0_0_0_4px_var(--color-background)]' : 'border-border-strong bg-background',
        )}
      />
      <motion.div
        initial={false}
        animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: reduce ? 0 : 0.45, ease }}
        className={cx('flex flex-col gap-1.5 pb-10', left ? '@3xl:col-start-1 @3xl:items-end @3xl:text-right' : '@3xl:col-start-2')}
      >
        <span className="font-mono text-sm text-primary-emphasis tabular-nums">{item.year}</span>
        <h3 className="text-md font-semibold tracking-tight">{item.title}</h3>
        <p className="max-w-sm text-sm text-fg-muted">{item.text}</p>
      </motion.div>
    </li>
  )
}

/** Company milestones on both sides of a central line that follows the scroll: it fills down to the last milestone reached and shrinks back when scrolling up. */
export function TimelineSpine() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const list = useRef<HTMLOListElement>(null)
  const root = useRef<Element | null>(null)
  const dots = useRef<Array<HTMLSpanElement | null>>([])
  const [reachedFlags, setReachedFlags] = useState<boolean[]>([])
  const [fill, setFill] = useState(0)
  // The last milestone the reading line has passed: the line grows to it, and shrinks back when scrolling up.
  const last = reduce ? milestones.length - 1 : reachedFlags.lastIndexOf(true)

  // Before the milestones start watching: the box that scrolls is their root.
  useIsoLayoutEffect(() => {
    root.current = scrollParent(list.current)
  }, [])

  const onReach = useCallback(
    (i: number, reached: boolean) =>
      setReachedFlags((flags) => {
        if (flags[i] === reached) return flags
        const next = flags.slice()
        next[i] = reached
        return next
      }),
    [],
  )

  // The line ends at the dot of the last milestone seen; measured again when the layout changes.
  useIsoLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => {
      const dot = last >= 0 ? dots.current[last] : null
      if (!dot) return setFill(0)
      const box = el.getBoundingClientRect()
      const scale = box.height / el.offsetHeight || 1
      const r = dot.getBoundingClientRect()
      setFill((r.top + r.height / 2 - box.top) / scale)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [last])

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          align="center"
          eyebrow="Nossa trajetória"
          title="De um caderno de encomendas a 50 mil negócios"
          description="Sete momentos que mudaram o Balcão. Role a página: a linha desce com você até o último marco que passou e volta quando você rola para cima."
        />
        <ol ref={list} className="relative">
          <span aria-hidden className="absolute top-2 bottom-12 left-4 w-px -translate-x-1/2 bg-border @3xl:left-1/2" />
          <motion.span
            aria-hidden
            className="absolute top-2 left-4 w-0.5 -translate-x-1/2 rounded-full bg-primary @3xl:left-1/2"
            initial={false}
            animate={{ height: Math.max(0, fill - 8) }}
            transition={{ duration: reduce ? 0 : 0.6, ease }}
          />
          {milestones.map((m, i) => (
            <Milestone
              key={m.year}
              item={m}
              index={i}
              root={root}
              reduce={reduce}
              onReach={onReach}
              dotRef={(el) => {
                dots.current[i] = el
              }}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Roadmap with votes: three quarters, a status filter, one vote each    */
/* ---------------------------------------------------------------------- */

type Status = 'planejado' | 'andamento' | 'entregue'
type StatusFilter = 'todos' | Status

const statusInfo: Record<Status, { label: string; dot: string; order: number }> = {
  entregue: { label: 'Entregue', dot: 'bg-success', order: 0 },
  andamento: { label: 'Em andamento', dot: 'bg-warning', order: 1 },
  planejado: { label: 'Planejado', dot: 'bg-fg-subtle', order: 2 },
}

const quarters = [
  { id: 't1', label: 'T1 2027', months: 'janeiro a março' },
  { id: 't2', label: 'T2 2027', months: 'abril a junho' },
  { id: 't3', label: 'T3 2027', months: 'julho a setembro' },
] as const

const roadmap: Array<{ id: string; quarter: (typeof quarters)[number]['id']; status: Status; title: string; text: string; votes: number; delivered?: string }> = [
  { id: 'nota', quarter: 't1', status: 'entregue', title: 'Nota fiscal automática', text: 'A nota sai sozinha a cada venda, já com os impostos do seu regime.', votes: 518, delivered: '18/11/2026' },
  { id: 'qr', quarter: 't1', status: 'andamento', title: 'Pedidos pelo código da mesa', text: 'O cliente aponta a câmera para o código na mesa, pede e paga sem esperar.', votes: 342 },
  { id: 'caixa', quarter: 't1', status: 'entregue', title: 'Resumo do fechamento do caixa', text: 'Vendas do dia por forma de pagamento, prontas às 22 h no seu celular.', votes: 276, delivered: '09/11/2026' },
  { id: 'cupons', quarter: 't1', status: 'andamento', title: 'Cupons de desconto', text: 'Crie cupons por valor ou porcentagem e veja quantos foram usados.', votes: 189 },
  { id: 'fidelidade', quarter: 't2', status: 'planejado', title: 'Cartão fidelidade', text: 'A cada 10 compras, o cliente ganha um item à escolha dele.', votes: 401 },
  { id: 'encomendas', quarter: 't2', status: 'andamento', title: 'Agenda de encomendas', text: 'Bolos e salgados para festas, com data de retirada e sinal pago pelo link.', votes: 233 },
  { id: 'caixas', quarter: 't2', status: 'planejado', title: 'Vários caixas na mesma loja', text: 'Duas ou mais pessoas vendendo ao mesmo tempo, com um estoque só.', votes: 158 },
  { id: 'entregadores', quarter: 't3', status: 'planejado', title: 'Aplicativo para entregadores', text: 'Rotas do dia, endereço no mapa e confirmação de entrega com foto.', votes: 297 },
  { id: 'fornecedores', quarter: 't3', status: 'planejado', title: 'Compras com fornecedores', text: 'Peça farinha, café e embalagens a fornecedores da sua região.', votes: 212 },
  { id: 'lojas', quarter: 't3', status: 'planejado', title: 'Painel para várias lojas', text: 'Vendas e estoque de todas as suas lojas numa tela só.', votes: 144 },
]

/** Public roadmap by quarter: filter by status, sort by votes and vote once per item (and take it back). */
export function TimelineRoadmap() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [filter, setFilter] = useState<StatusFilter>('todos')
  const [byVotes, setByVotes] = useState(false)
  const [voted, setVoted] = useState<string[]>([])
  const votes = (id: string, n: number) => n + (voted.includes(id) ? 1 : 0)
  const toggle = (id: string) => setVoted((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))
  const count = (s: StatusFilter) => (s === 'todos' ? roadmap.length : roadmap.filter((r) => r.status === s).length)
  const visible = filter === 'todos' ? roadmap : roadmap.filter((r) => r.status === filter)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Roteiro público"
          title="O que vem por aí no Balcão"
          description="Os planos para os três primeiros trimestres de 2027. Vote no que faria mais diferença na sua loja: os mais votados entram primeiro."
        />

        <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <SegmentedControl<StatusFilter>
            label="Filtrar por situação"
            size="sm"
            value={filter}
            onValueChange={setFilter}
            options={(['todos', 'planejado', 'andamento', 'entregue'] as const).map((s) => ({ value: s, label: s === 'todos' ? 'Todos' : statusInfo[s].label, count: count(s) }))}
            className="self-start"
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-xs text-fg-subtle" aria-live="polite">
              {voted.length === 0 ? 'Você ainda não votou' : `Você votou em ${voted.length} ${voted.length === 1 ? 'item' : 'itens'}`}
            </p>
            <Switch checked={byVotes} onCheckedChange={setByVotes} label="Ordenar por votos" size="sm" />
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {visible.length} {visible.length === 1 ? 'item' : 'itens'} {filter === 'todos' ? 'no roteiro' : `com a situação ${statusInfo[filter].label}`}
          {byVotes ? ', do mais votado para o menos votado' : ''}
        </p>

        <div className="grid gap-6 @5xl:grid-cols-3 @5xl:gap-5">
          {quarters.map((q) => {
            const items = visible
              .filter((r) => r.quarter === q.id)
              .sort((a, b) => (byVotes ? votes(b.id, b.votes) - votes(a.id, a.votes) : statusInfo[a.status].order - statusInfo[b.status].order))
            return (
              <section key={q.id} aria-labelledby={`${base}-${q.id}`} className="flex flex-col gap-3 rounded-xl border border-border bg-background-subtle p-3">
                <header className="flex items-baseline justify-between gap-2 px-1 pt-1">
                  <h3 id={`${base}-${q.id}`} className="text-base font-semibold">
                    {q.label}
                  </h3>
                  <span className="text-xs text-fg-subtle">
                    {q.months} · {items.length} {items.length === 1 ? 'item' : 'itens'}
                  </span>
                </header>
                {items.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    title={filter === 'entregue' ? 'Nada entregue neste trimestre ainda' : `Nada ${filter === 'andamento' ? 'em andamento' : 'planejado'} neste trimestre`}
                    description="Troque o filtro para ver o resto do trimestre."
                    actions={
                      <Button size="sm" variant="ghost" onClick={() => setFilter('todos')}>
                        Ver todos
                      </Button>
                    }
                    className="rounded-lg border border-dashed border-border-strong"
                  />
                ) : (
                  <motion.ul
                    key={`${filter}-${byVotes}`}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease }}
                    className="flex flex-col gap-2"
                  >
                    {items.map((r) => {
                      const on = voted.includes(r.id)
                      const n = votes(r.id, r.votes)
                      return (
                        <li key={r.id}>
                          <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-highlight">
                            <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                              <span aria-hidden className={cx('size-2 rounded-full', statusInfo[r.status].dot)} />
                              {statusInfo[r.status].label}
                              {r.delivered && <span className="text-fg-subtle">em {r.delivered}</span>}
                            </span>
                            <div className="flex flex-col gap-1">
                              <h4 className="text-sm font-semibold">{r.title}</h4>
                              <p className="text-sm text-fg-muted">{r.text}</p>
                            </div>
                            <button
                              type="button"
                              aria-pressed={on}
                              aria-label={`Votar em ${r.title}, ${n} votos`}
                              onClick={() => toggle(r.id)}
                              className={cx(
                                'inline-flex h-control-sm w-fit items-center gap-1.5 rounded-md border px-2.5 text-sm font-medium transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                                on ? 'border-primary bg-primary/14 text-primary-emphasis' : 'border-border-strong text-fg-muted hover:border-fg-subtle hover:text-fg',
                              )}
                            >
                              <HugeiconsIcon icon={ThumbsUpIcon} className="size-3.5" aria-hidden />
                              <RollingNumber value={n} />
                              <span className="text-xs font-normal">{on ? 'Votado' : 'Votar'}</span>
                            </button>
                          </article>
                        </li>
                      )
                    })}
                  </motion.ul>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Year ruler: one year at a time, with its milestone, number and photo  */
/* ---------------------------------------------------------------------- */

const years = [
  {
    year: 2019,
    title: 'O caderno vira aplicativo',
    text: 'A padaria da família de Ana, em Olinda, troca o caderno de encomendas pela primeira versão do Balcão.',
    stat: '38',
    statLabel: 'encomendas no primeiro dia',
    photo: { src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta de pães franceses' },
  },
  {
    year: 2020,
    title: 'Pedidos por um link',
    text: 'Com as portas fechadas, cafés e padarias passam a vender por um link, sem comissão por pedido.',
    stat: '1.200',
    statLabel: 'negócios em seis meses',
    photo: { src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passado no coador' },
  },
  {
    year: 2021,
    title: 'O dinheiro no mesmo dia',
    text: 'Pix e cartão entram no link, e o valor das vendas chega à conta do lojista no mesmo dia.',
    stat: 'R$ 48 mi',
    statLabel: 'vendidos no ano',
    photo: { src: '/fotos/lugares/balcao-pagamento.webp', width: 1400, height: 1000, alt: 'Cliente pagando pelo celular no balcão de uma loja' },
  },
  {
    year: 2022,
    title: 'Do litoral à serra',
    text: 'Pousadas de Gramado passam a vender diárias pelo Balcão, com o sinal pago na hora da reserva.',
    stat: '600',
    statLabel: 'cidades com lojistas',
    photo: { src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em Gramado' },
  },
  {
    year: 2023,
    title: 'Casa nova no Recife',
    text: 'A equipe ganha uma sede de frente para o mar e passa a atender também aos domingos.',
    stat: '80',
    statLabel: 'pessoas na equipe',
    photo: { src: '/fotos/premium/costa-turquesa.webp', width: 1600, height: 1067, alt: 'Costa de águas turquesa vista de cima' },
  },
  {
    year: 2024,
    title: 'Estoque que se atualiza sozinho',
    text: 'Cada venda dá baixa no estoque e avisa quando um produto está acabando, mesmo nas lojas de bairro com muitas prateleiras.',
    stat: '3 h',
    statLabel: 'a menos de planilha por semana',
    photo: { src: '/fotos/lugares/estoque-tablet.webp', width: 1400, height: 1000, alt: 'Lojistas conferindo o estoque das prateleiras num tablet' },
  },
  {
    year: 2025,
    title: 'Passeios com hora marcada',
    text: 'Guias de Bonito vendem flutuação e trilhas com horário, vagas e pagamento num link só.',
    stat: '2.300',
    statLabel: 'passeios por mês',
    photo: { src: '/fotos/viagens/bonito.webp', width: 1600, height: 900, alt: 'Rio de água cristalina em Bonito' },
  },
  {
    year: 2026,
    title: 'Cinquenta mil negócios',
    text: 'Padarias, cafés, pousadas e lojas de bairro de todos os estados vendem pelo Balcão todos os dias.',
    stat: '50 mil',
    statLabel: 'negócios em 27 estados',
    photo: { src: '/fotos/lugares/equipe-reuniao.webp', width: 960, height: 1080, alt: 'Equipe conversando ao redor de uma mesa' },
  },
]

/** A ruler of years from 2019 to 2026: choosing one swaps the milestone, its number and the photo. */
export function TimelineYears() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [sel, setSel] = useState(0)
  const [dir, setDir] = useState(1)
  const marks = useRef<Array<HTMLButtonElement | null>>([])
  const item = years[sel]
  const last = years.length - 1

  const choose = (i: number, focus = false) => {
    const next = Math.max(0, Math.min(last, i))
    setDir(next >= sel ? 1 : -1)
    setSel(next)
    if (focus) marks.current[next]?.focus()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? Math.min(last, sel + 1)
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? Math.max(0, sel - 1)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1
    if (next < 0) return
    e.preventDefault()
    choose(next, true)
  }
  const slide = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 24 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -24 }),
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Ano a ano"
          title="Oito anos de Balcão"
          description="Escolha um ano na régua ou use as setas do teclado para ver o que aconteceu em cada um."
        />

        <div className="relative">
          <span aria-hidden className="absolute inset-x-0 top-4 h-px bg-border" />
          <span
            aria-hidden
            className="absolute top-4 h-px bg-primary transition-[width] duration-300 ease-standard"
            style={{ left: `${50 / years.length}%`, width: `${(sel / years.length) * 100}%` }}
          />
          <div role="radiogroup" aria-label="Ano" className="relative grid grid-cols-8">
            {years.map((y, i) => {
              const checked = i === sel
              return (
                <button
                  key={y.year}
                  ref={(el) => {
                    marks.current[i] = el
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={onKeyDown}
                  className="group flex flex-col items-center gap-2 rounded-md pt-1.5 pb-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span
                    aria-hidden
                    className={cx(
                      'grid size-5 place-items-center rounded-full border-2 bg-background transition-[border-color,transform] duration-200',
                      checked ? 'scale-110 border-primary' : i < sel ? 'border-primary/60' : 'border-border-strong group-hover:border-fg-subtle',
                    )}
                  >
                    <span className={cx('size-2 rounded-full transition-colors duration-200', checked ? 'bg-primary' : 'bg-transparent')} />
                  </span>
                  <span className={cx('font-mono text-xs tabular-nums transition-colors', checked ? 'font-semibold text-fg' : 'text-fg-subtle group-hover:text-fg-muted')}>
                    <span className="@md:hidden" aria-hidden>
                      {String(y.year).slice(2)}
                    </span>
                    <span className="hidden @md:inline">{y.year}</span>
                    <span className="sr-only @md:hidden">{y.year}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid overflow-hidden rounded-xl border border-border bg-surface shadow-highlight @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="relative aspect-video overflow-hidden bg-muted @3xl:aspect-auto @3xl:min-h-[400px]">
            <AnimatePresence initial={false}>
              <motion.img
                key={item.photo.src}
                src={item.photo.src}
                width={item.photo.width}
                height={item.photo.height}
                alt={item.photo.alt}
                loading="lazy"
                decoding="async"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.35 }}
                className="absolute inset-0 size-full object-cover"
              />
            </AnimatePresence>
          </div>
          <div className="flex min-w-0 flex-col gap-6 p-5 @md:p-6 @3xl:p-8">
            <div aria-live="polite" aria-atomic="true" className="min-h-64 @3xl:flex-1">
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={item.year}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduce ? 0 : 0.24, ease }}
                  className="flex flex-col gap-4"
                >
                  <span className="font-mono text-sm text-fg-subtle tabular-nums">{item.year}</span>
                  <h3 className="text-xl font-semibold tracking-tight text-balance">{item.title}</h3>
                  <p className="text-base text-fg-muted">{item.text}</p>
                  <p className="flex flex-col gap-0.5 border-t border-border pt-4">
                    <span className="text-4xl font-semibold tracking-tight text-primary-emphasis tabular-nums">{item.stat}</span>
                    <span className="text-sm text-fg-muted">{item.statLabel}</span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />}
                onClick={() => choose(sel - 1)}
                disabledReason={sel === 0 ? 'Este é o primeiro ano da régua.' : undefined}
              >
                {sel === 0 ? 'Anterior' : years[sel - 1].year}
              </Button>
              <span className="text-xs text-fg-subtle tabular-nums">
                {sel + 1} de {years.length}
              </span>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />}
                onClick={() => choose(sel + 1)}
                disabledReason={sel === last ? 'Este é o ano mais recente.' : undefined}
              >
                {sel === last ? 'Próximo' : years[sel + 1].year}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Company timeline sections in three variations: milestones along a central
 * line that fills as they come into view, a public roadmap by quarter with
 * votes, and a ruler of years that swaps the milestone and the photo.
 */
export default function TimelineSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'linha', label: 'Linha central', description: 'Marcos dos dois lados de uma linha que desce com a rolagem até o último marco que passou e volta quando você rola para cima; no celular, numa coluna só.', Component: TimelineSpine },
        { id: 'roteiro', label: 'Roteiro com votos', description: 'Planos de 2027 por trimestre, com filtro por situação, ordenação por votos e um voto por item, que pode ser desfeito.', Component: TimelineRoadmap },
        { id: 'anos', label: 'Régua de anos', description: 'Uma régua de 2019 a 2026: o ano escolhido troca o marco, o número de destaque e a foto, com anterior e próximo.', Component: TimelineYears },
      ]}
    />
  )
}
