import { useEffect, useId, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '../../components/button/Button'
import { Carousel } from '../../components/carousel/Carousel'
import { Dialog } from '../../components/dialog/Dialog'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios): os projetos do Estúdio Mandacaru, um estúdio de design do Recife. */

type Discipline = 'marca' | 'site' | 'aplicativo' | 'embalagem'
const disciplines: Discipline[] = ['marca', 'site', 'aplicativo', 'embalagem']
const disciplineLabel: Record<Discipline, string> = { marca: 'Marca', site: 'Site', aplicativo: 'Aplicativo', embalagem: 'Embalagem' }

interface Project {
  id: string
  client: string
  /** The project in one line. */
  name: string
  city: string
  year: number
  disciplines: Discipline[]
  photo: { src: string; width: number; height: number; alt: string }
  /** The result in one sentence. */
  result: string
  challenge: string
  solution: string
  numbers: Array<{ value: string; label: string }>
}

const projects: Project[] = [
  {
    id: 'trigo-bom',
    client: 'Padaria Trigo Bom',
    name: 'Uma padaria de bairro com cara de casa',
    city: 'Recife, PE',
    year: 2026,
    disciplines: ['marca', 'embalagem'],
    photo: { src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta de pães franceses da Padaria Trigo Bom' },
    result: 'As encomendas pela internet triplicaram em quatro meses.',
    challenge: 'A padaria tinha 30 anos de bairro, mas a marca não aparecia em lugar nenhum além da fachada. Os sacos eram genéricos e pouca gente lembrava o nome.',
    solution: 'Desenhamos a marca a partir do letreiro antigo, com o trigo como símbolo, e levamos para sacos, caixas de bolo e uniformes. O cardápio ganhou fotos dos próprios pães.',
    numbers: [
      { value: '3 vezes', label: 'mais encomendas pela internet' },
      { value: '+22%', label: 'no valor médio de cada compra' },
      { value: '4 meses', label: 'do primeiro encontro à fachada nova' },
    ],
  },
  {
    id: 'serra-azul',
    client: 'Café Serra Azul',
    name: 'Do grão à xícara, uma história só',
    city: 'Belo Horizonte, MG',
    year: 2025,
    disciplines: ['marca', 'embalagem', 'site'],
    photo: { src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passado no coador' },
    result: 'A loja virtual vendeu 1.800 pacotes no primeiro mês.',
    challenge: 'O café era premiado, mas o pacote parecia o de qualquer marca do supermercado. Quem provava na cafeteria não achava o grão para levar para casa.',
    solution: 'Criamos uma embalagem que conta a fazenda, a altitude e a torra de cada lote, e uma loja virtual com assinatura mensal de cafés.',
    numbers: [
      { value: '1.800', label: 'pacotes vendidos no primeiro mês' },
      { value: '38%', label: 'das vendas viraram assinatura' },
      { value: '2 prêmios', label: 'de embalagem em 2025' },
    ],
  },
  {
    id: 'lago-azul',
    client: 'Pousada Lago Azul',
    name: 'Reservas diretas, sem intermediário',
    city: 'Gramado, RS',
    year: 2026,
    disciplines: ['site'],
    photo: { src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em Gramado' },
    result: 'Metade das reservas passou a vir pelo próprio site.',
    challenge: 'Quase todas as reservas vinham de sites de viagem, que ficavam com até 18% de cada diária.',
    solution: 'Um site rápido no celular, com fotos dos quartos, calendário de preços e reserva com sinal por Pix, sem cadastro.',
    numbers: [
      { value: '50%', label: 'das reservas pelo próprio site' },
      { value: 'R$ 96 mil', label: 'a menos em comissões por ano' },
      { value: '1,4 s', label: 'para abrir no celular' },
    ],
  },
  {
    id: 'visao-clara',
    client: 'Ótica Visão Clara',
    name: 'Agendar o exame em três toques',
    city: 'Curitiba, PR',
    year: 2025,
    disciplines: ['site', 'aplicativo'],
    photo: { src: '/fotos/produtos/oculos-de-sol.webp', width: 600, height: 450, alt: 'Óculos de sol com armação dourada' },
    result: 'Os agendamentos de exame cresceram 64%.',
    challenge: 'Os clientes ligavam para marcar o exame e desistiam quando ninguém atendia. Nas segundas, a fila dava a volta na loja.',
    solution: 'Um aplicativo de agendamento com horários livres em tempo real, lembrete na véspera e a receita guardada para a próxima compra.',
    numbers: [
      { value: '+64%', label: 'exames agendados' },
      { value: '−70%', label: 'de faltas com o lembrete' },
      { value: '4,9', label: 'de nota nas lojas de aplicativos' },
    ],
  },
  {
    id: 'mare',
    client: 'Loja Maré',
    name: 'Mochilas que aguentam viagem',
    city: 'Florianópolis, SC',
    year: 2026,
    disciplines: ['site', 'aplicativo'],
    photo: { src: '/fotos/produtos/mochila.webp', width: 600, height: 450, alt: 'Mochila verde-escura' },
    result: 'As compras pelo celular dobraram.',
    challenge: 'Oito em cada dez visitas vinham do celular, mas a compra só funcionava bem no computador.',
    solution: 'Refizemos a loja pensando no celular primeiro: fotos que mostram o tamanho real, compra em uma página e troca grátis explicada logo no começo.',
    numbers: [
      { value: '2 vezes', label: 'mais compras pelo celular' },
      { value: '−35%', label: 'de carrinhos abandonados' },
      { value: '12 dias', label: 'para colocar no ar' },
    ],
  },
  {
    id: 'ponteiro',
    client: 'Relojoaria Ponteiro',
    name: 'Tradição que cabe no pulso',
    city: 'São Paulo, SP',
    year: 2024,
    disciplines: ['marca'],
    photo: { src: '/fotos/produtos/relogio.webp', width: 600, height: 450, alt: 'Relógio com pulseira de couro' },
    result: 'A marca nova levou a relojoaria para dois shoppings.',
    challenge: 'A relojoaria de três gerações queria abrir lojas novas sem perder o jeito de oficina que os clientes antigos adoravam.',
    solution: 'Uma marca com o ponteiro como símbolo, cores de couro e latão e um manual simples para as lojas novas seguirem.',
    numbers: [
      { value: '2 lojas', label: 'novas em shoppings' },
      { value: '+40%', label: 'de clientes com menos de 35 anos' },
      { value: '1 manual', label: 'de 24 páginas para as equipes' },
    ],
  },
  {
    id: 'algodao-cru',
    client: 'Ateliê Algodão Cru',
    name: 'Camisetas com etiqueta que conta a origem',
    city: 'Caruaru, PE',
    year: 2025,
    disciplines: ['marca', 'embalagem'],
    photo: { src: '/fotos/produtos/camiseta-areia-frente.webp', width: 1000, height: 1000, alt: 'Camiseta cor de areia vista de frente' },
    result: 'As trocas caíram pela metade com a tabela de medidas na embalagem.',
    challenge: 'Muita gente comprava o tamanho errado e devolvia, e o custo do frete de volta comia o lucro das vendas pela internet.',
    solution: 'Uma embalagem de papel reciclado com a tabela de medidas impressa por dentro e uma etiqueta que conta de onde vem o algodão.',
    numbers: [
      { value: '−50%', label: 'de trocas por tamanho' },
      { value: '100%', label: 'das embalagens recicláveis' },
      { value: '+18%', label: 'de clientes que voltam' },
    ],
  },
  {
    id: 'expedicao-noronha',
    client: 'Expedição Noronha',
    name: 'Passeios marcados pelo celular',
    city: 'Fernando de Noronha, PE',
    year: 2024,
    disciplines: ['aplicativo', 'site'],
    photo: { src: '/fotos/viagens/fernando-de-noronha.webp', width: 1600, height: 900, alt: 'Morro Dois Irmãos, em Fernando de Noronha' },
    result: 'Nove em cada dez passeios agora são marcados pelo aplicativo.',
    challenge: 'As reservas eram feitas por mensagem, uma a uma, e os guias só sabiam quantas pessoas iam na hora da saída.',
    solution: 'Um aplicativo com vagas por horário, previsão do mar e lista de presença para os guias, que funciona mesmo com sinal fraco.',
    numbers: [
      { value: '92%', label: 'dos passeios marcados pelo aplicativo' },
      { value: '−3 h', label: 'por dia em mensagens' },
      { value: '0', label: 'passeios com vaga a mais' },
    ],
  },
  {
    id: 'barro-bom',
    client: 'Cerâmica Barro Bom',
    name: 'Embalagem que chega inteira',
    city: 'Cunha, SP',
    year: 2024,
    disciplines: ['embalagem'],
    photo: { src: '/fotos/produtos/caneca.webp', width: 600, height: 450, alt: 'Caneca de cerâmica numa mesa de madeira' },
    result: 'As peças quebradas na entrega caíram de 8% para menos de 1%.',
    challenge: 'As canecas feitas à mão chegavam quebradas a cada doze entregas, e o plástico-bolha não combinava com a proposta do ateliê.',
    solution: 'Uma caixa de papelão com encaixes dobráveis, sem plástico, que segura a peça pelo cabo e pela base e vira porta-objetos depois.',
    numbers: [
      { value: '< 1%', label: 'de peças quebradas' },
      { value: '0 g', label: 'de plástico por caixa' },
      { value: '−30%', label: 'no custo da embalagem' },
    ],
  },
]

const tagList = (p: Project) => p.disciplines.map((d) => disciplineLabel[d]).join(', ')

/* ---------------------------------------------------------------------- */
/* Shared: the project details in a dialog, with previous and next          */
/* ---------------------------------------------------------------------- */

function ProjectDialog({ list, index, onIndexChange }: { list: Project[]; index: number | null; onIndexChange: (index: number | null) => void }) {
  // Keep the last project on screen while the dialog animates out (derived state, set during render).
  const [shown, setShown] = useState(index ?? 0)
  if (index !== null && index !== shown) setShown(index)
  const content = useRef<HTMLDivElement>(null)
  const p = list[Math.min(shown, list.length - 1)]
  const step = (d: number) => {
    const next = (shown + d + list.length) % list.length
    onIndexChange(next)
    content.current?.parentElement?.scrollTo({ top: 0 })
  }
  if (!p) return null

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => !open && onIndexChange(null)}
      title={p.client}
      description={p.name}
      size="lg"
      footer={
        <>
          <span className="mr-auto text-xs text-fg-subtle tabular-nums">
            {shown + 1} de {list.length}
          </span>
          <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={() => step(-1)}>
            Anterior
          </Button>
          <Button size="sm" variant="secondary" rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => step(1)}>
            Próximo
          </Button>
        </>
      }
    >
      <div ref={content}>
        <p aria-live="polite" className="sr-only">
          Projeto {shown + 1} de {list.length}: {p.client}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={p.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex flex-col gap-5">
            <img src={p.photo.src} width={p.photo.width} height={p.photo.height} alt={p.photo.alt} loading="lazy" decoding="async" className="aspect-video w-full rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
            <dl className="grid grid-cols-2 gap-3 text-sm @md:grid-cols-3">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-fg-subtle">Ano</dt>
                <dd className="tabular-nums">{p.year}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-fg-subtle">Cidade</dt>
                <dd>{p.city}</dd>
              </div>
              <div className="col-span-2 flex flex-col gap-0.5 @md:col-span-1">
                <dt className="text-xs text-fg-subtle">O que fizemos</dt>
                <dd>{tagList(p)}</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-base font-semibold">Desafio</h3>
              <p className="text-sm text-fg-muted">{p.challenge}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-base font-semibold">Solução</h3>
              <p className="text-sm text-fg-muted">{p.solution}</p>
            </div>
            <div className="flex flex-col gap-2.5">
              <h3 className="text-base font-semibold">Resultados</h3>
              <ul className="grid gap-2 @md:grid-cols-3">
                {p.numbers.map((n) => (
                  <li key={n.label} className="flex flex-col gap-0.5 rounded-lg border border-border bg-surface p-3">
                    <span className="text-xl font-semibold tracking-tight tabular-nums">{n.value}</span>
                    <span className="text-xs text-fg-muted">{n.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Dialog>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Projects with a filter: the grid rearranges, each one opens a dialog  */
/* ---------------------------------------------------------------------- */

type Filter = 'todos' | Discipline
const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

/** Portfolio grid: filters by kind of work with counts; each project opens its details. */
export function ShowcaseFilterGrid() {
  const base = useId()
  const [filter, setFilter] = useState<Filter>('todos')
  const [open, setOpen] = useState<number | null>(null)
  const shown = filter === 'todos' ? projects : projects.filter((p) => p.disciplines.includes(filter))
  const count = (f: Filter) => (f === 'todos' ? projects.length : projects.filter((p) => p.disciplines.includes(f)).length)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Estúdio Mandacaru · Recife"
          title="Projetos que fizeram negócios crescerem"
          description="Marcas, sites, aplicativos e embalagens para pequenos e médios negócios de todo o Brasil. Escolha um projeto para ver o desafio e o resultado."
        />

        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <SegmentedControl<Filter>
            label="Tipo de projeto"
            size="sm"
            value={filter}
            onValueChange={(f) => setFilter(f)}
            options={[{ value: 'todos' as Filter, label: 'Todos', count: count('todos') }, ...disciplines.map((d) => ({ value: d, label: disciplineLabel[d], count: count(d) }))]}
            className="self-start"
          />
          <p aria-live="polite" className="text-sm text-fg-muted tabular-nums">
            {shown.length} {shown.length === 1 ? 'projeto' : 'projetos'}
            {filter !== 'todos' && ` com ${disciplineLabel[filter].toLowerCase()}`}
          </p>
        </div>

        <motion.ul layout className="relative grid gap-5 @2xl:grid-cols-2 @4xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease }}
                className="flex"
              >
                <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-ring">
                  <div className="overflow-hidden">
                    <img
                      src={p.photo.src}
                      width={p.photo.width}
                      height={p.photo.height}
                      alt={p.photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10 transition-transform duration-300 ease-standard group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-4">
                    <div className="flex items-center justify-between gap-3 text-xs text-fg-subtle">
                      <span className="inscription">{tagList(p)}</span>
                      <span className="tabular-nums">{p.year}</span>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight">
                      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(i)} className="text-left after:absolute after:inset-0 focus-visible:outline-none">
                        {p.client}
                      </button>
                    </h3>
                    <p className="text-sm text-fg-muted">{p.name}</p>
                  </div>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      <ProjectDialog list={shown} index={open} onIndexChange={setOpen} />
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Case index: rows of cases; a sticky preview follows the pointer       */
/* ---------------------------------------------------------------------- */

const cases = projects.slice(0, 6)
/** Same width as the @4xl breakpoint: from here the preview sits beside the list. */
const WIDE = 896

/** Case index: on wide screens a sticky preview follows the row under the pointer or the focus; on narrow ones it opens inside the row. */
export function ShowcaseIndex() {
  const base = useId()
  const root = useRef<HTMLElement>(null)
  const [wide, setWide] = useState(false)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const p = cases[active]

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= WIDE))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <section ref={root} aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Casos"
          title="Seis projetos, seis negócios diferentes"
          description={wide ? 'Passe o mouse ou o foco por um caso para ver a foto e o resultado.' : 'Toque em um caso para ver a foto e o resultado.'}
        />

        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_380px] @4xl:items-start">
          <ol className="flex flex-col border-t border-border">
            {cases.map((c, i) => {
              const on = wide ? i === active : open === c.id
              const row = (
                <>
                  <span className="pt-1 font-mono text-xs text-fg-subtle tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className={cx('text-xl font-medium tracking-tight transition-colors duration-200', on ? 'text-fg' : 'text-fg-muted group-hover:text-fg')}>{c.name}</span>
                    <span className="text-sm text-fg-subtle">
                      {c.client} · {disciplineLabel[c.disciplines[0]]}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 pt-1 text-sm text-fg-subtle tabular-nums">
                    {c.year}
                    <HugeiconsIcon
                      icon={wide ? ArrowUpRight01Icon : ArrowRight01Icon}
                      className={cx('size-4 transition-transform duration-200', !wide && on && 'rotate-90', wide && on && 'translate-x-0.5 -translate-y-0.5 text-fg')}
                      aria-hidden
                    />
                  </span>
                </>
              )
              const rowClass = 'group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 py-5 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring'
              return (
                <li key={c.id} className="border-b border-border">
                  {wide ? (
                    <>
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        onPointerEnter={() => setActive(i)}
                        onFocus={() => setActive(i)}
                        aria-describedby={`${base}-${c.id}-result`}
                        className={rowClass}
                      >
                        {row}
                      </a>
                      <span id={`${base}-${c.id}-result`} className="sr-only">
                        {c.result}
                      </span>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-expanded={on}
                        aria-controls={`${base}-${c.id}-preview`}
                        onClick={() => setOpen((o) => (o === c.id ? null : c.id))}
                        className={rowClass}
                      >
                        {row}
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            key="preview"
                            id={`${base}-${c.id}-preview`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-3 pb-5">
                              <img src={c.photo.src} width={c.photo.width} height={c.photo.height} alt={c.photo.alt} loading="lazy" decoding="async" className="aspect-video w-full rounded-xl bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                              <p className="text-sm text-fg-muted">
                                <span className="font-medium text-fg">Resultado: </span>
                                {c.result}
                              </p>
                              <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-1.5 self-start rounded-sm text-sm font-medium text-primary-emphasis hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                                Ver o caso completo
                                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" aria-hidden />
                              </a>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </li>
              )
            })}
          </ol>

          <div aria-hidden className="hidden @4xl:sticky @4xl:top-6 @4xl:block">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={p.id}
                    src={p.photo.src}
                    width={p.photo.width}
                    height={p.photo.height}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease }}
                    className="absolute inset-0 size-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <div className="flex flex-col gap-1.5 p-5">
                <span className="inscription text-fg-subtle">
                  {p.client} · {p.year}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p key={p.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="text-md font-medium tracking-tight text-balance">
                    {p.result}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Case carousel: cards with the next one peeking, details in a dialog   */
/* ---------------------------------------------------------------------- */

/** Case carousel: three cards side by side with the next one peeking; each opens the project details. */
export function ShowcaseCarousel() {
  const base = useId()
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <div className="flex flex-col gap-3">
          <span className="inscription text-fg-subtle">Estúdio Mandacaru</span>
          <p className="max-w-2xl text-base text-fg-muted">Nove projetos recentes, com o resultado de cada um. Arraste para o lado, use as setas ou os pontos.</p>
        </div>
        <Carousel
          label="Casos do Estúdio Mandacaru"
          title={
            <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
              Casos recentes
            </h2>
          }
          perView={3}
          peek
          gap={16}
        >
          {projects.map((p, i) => (
            <article key={p.id} aria-labelledby={`${base}-${p.id}`} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface">
              <img src={p.photo.src} width={p.photo.width} height={p.photo.height} alt={p.photo.alt} loading="lazy" decoding="async" draggable={false} className="aspect-[4/3] w-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="inscription text-fg-subtle">
                  {tagList(p)} · {p.year}
                </span>
                <h3 id={`${base}-${p.id}`} className="text-base font-semibold tracking-tight">
                  {p.client}
                </h3>
                <p className="text-sm text-fg-muted">{p.result}</p>
                <Button size="sm" variant="secondary" aria-haspopup="dialog" onClick={() => setOpen(i)} className="mt-auto self-start" rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />}>
                  Ver projeto
                  <span className="sr-only">: {p.client}</span>
                </Button>
              </div>
            </article>
          ))}
        </Carousel>
      </div>
      <ProjectDialog list={projects} index={open} onIndexChange={setOpen} />
    </section>
  )
}

/**
 * Portfolio sections in three variations: projects with a filter and details
 * in a dialog, a case index whose sticky preview follows the pointer, and a
 * carousel of case cards.
 */
export default function ShowcaseSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'projetos', label: 'Projetos e filtros', description: 'Filtros com contagem reorganizam a grade; cada projeto abre uma janela com desafio, solução e resultados.', Component: ShowcaseFilterGrid },
        { id: 'indice', label: 'Índice com prévia', description: 'Casos em linhas; no computador, a prévia ao lado segue o mouse ou o foco, e no celular abre dentro da linha.', Component: ShowcaseIndex },
        { id: 'carrossel', label: 'Carrossel de casos', description: 'Cartões de projeto num carrossel com a borda do próximo à vista, setas e pontos; cada um abre os detalhes.', Component: ShowcaseCarousel },
      ]}
    />
  )
}
