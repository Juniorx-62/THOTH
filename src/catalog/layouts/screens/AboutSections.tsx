import { useId, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowRight02Icon, QuoteDownIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig } from 'motion/react'
import { Button, buttonClasses } from '../../components/button/Button'
import { Kbd } from '../../components/kbd/Kbd'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { PauseButton, ProgressLine, SectionHeading, SectionVariants, cx, useAutoplay } from '../sections'

/* Dados de exemplo (fictícios): a Vento Leste é uma agência de viagens pelo Brasil inventada para a demo. */

/** Demo links stay on the page. */
const stay = (e: MouseEvent) => e.preventDefault()

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

/* ---------------------------------------------------------------------- */
/* 1. Mission and values: the founder's words beside five numbered values   */
/* ---------------------------------------------------------------------- */

const founder = {
  name: 'Patrícia Gomes',
  role: 'Fundadora e diretora-geral',
  photo: '/fotos/pessoas/patricia.webp',
  quote:
    'Abri a Vento Leste numa sala emprestada no Recife Antigo, com um computador e uma lista de pousadas que eu mesma tinha visitado. Até hoje, só vendemos o que alguém daqui conhece de perto.',
}

const facts = [
  { value: '12 anos', label: 'de estrada' },
  { value: '48 pessoas', label: 'em 6 cidades' },
  { value: '38 mil', label: 'viajantes' },
]

const values = [
  {
    title: 'Conhecer antes de vender',
    summary: 'Toda pousada, passeio e guia do catálogo foi visitado por alguém da equipe.',
    practice: 'Antes de entrar no catálogo, cada pousada recebe uma visita de dois dias. Em 2026, 14 das 40 candidatas não passaram.',
  },
  {
    title: 'Atender como gente',
    summary: 'Quem viaja fala com uma pessoa de verdade, do orçamento à volta para casa.',
    practice: 'Cada viagem tem uma consultora responsável, com telefone direto. Se o voo atrasar de madrugada, é ela quem resolve.',
  },
  {
    title: 'Preço claro desde o começo',
    summary: 'Taxas, traslados e passeios aparecem já no primeiro orçamento.',
    practice: 'O orçamento mostra cada item separado. Se um preço subir depois da viagem fechada, a diferença fica por nossa conta.',
  },
  {
    title: 'Deixar algo no lugar',
    summary: 'Preferimos guias, pousadas e restaurantes da própria região.',
    practice: 'De cada 10 reais de um pacote, 8 ficam com negócios locais. Em Bonito, todos os passeios são feitos com guias da cidade.',
  },
  {
    title: 'Aprender com cada volta',
    summary: 'Toda viagem termina com uma conversa sobre o que poderia ter sido melhor.',
    practice: 'A pesquisa de volta tem 3 perguntas, e a equipe toda lê as respostas na segunda-feira. Foi assim que nasceram os roteiros com crianças.',
  },
]

/** About page opening: the founder's words on one side, the values on the other; each value opens an everyday example. */
export function AboutValues() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [open, setOpen] = useState<number[]>([0])
  const toggle = (i: number) => setOpen((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]))

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Sobre a Vento Leste"
          title="Viagens pelo Brasil montadas por quem já esteve lá"
          description="Desde 2014, só vendemos pousadas, guias e passeios que alguém da equipe conhece de perto. Estes são os combinados que guiam o nosso trabalho."
        />

        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:gap-14">
          <figure className="m-0 flex flex-col gap-6 rounded-xl border border-border bg-surface p-5 shadow-highlight @md:p-6 @4xl:sticky @4xl:top-6 @4xl:self-start">
            <HugeiconsIcon icon={QuoteDownIcon} className="size-6 text-fg-subtle" aria-hidden />
            <blockquote className="m-0">
              <p className="text-lg font-medium tracking-tight text-balance @md:text-xl">{founder.quote}</p>
            </blockquote>
            <figcaption className="flex items-center gap-4">
              {/* Beside the name: decorative. */}
              <img src={founder.photo} width={160} height={160} alt="" loading="lazy" decoding="async" className="size-16 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10 @md:size-20" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-base font-semibold">{founder.name}</span>
                <span className="text-sm text-fg-muted">{founder.role}</span>
              </span>
            </figcaption>
            <dl className="grid grid-cols-3 gap-3 border-t border-border pt-5">
              {facts.map((f) => (
                <div key={f.label} className="flex min-w-0 flex-col gap-0.5">
                  <dt className="order-2 text-xs text-fg-subtle">{f.label}</dt>
                  <dd className="order-1 text-base font-semibold tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          </figure>

          <div className="flex flex-col gap-2">
            <h3 className="inscription text-fg-subtle">Nossos valores</h3>
            <ol className="flex flex-col divide-y divide-border">
              {values.map((v, i) => {
                const isOpen = open.includes(i)
                const num = String(i + 1).padStart(2, '0')
                return (
                  <li key={v.title} className="flex gap-4 py-5 @md:gap-6">
                    <span aria-hidden className="w-7 shrink-0 pt-0.5 font-mono text-sm text-primary-emphasis tabular-nums">
                      {num}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <h4 className="text-base font-semibold tracking-tight">
                        <span className="sr-only">{num}. </span>
                        {v.title}
                      </h4>
                      <p className="text-sm text-fg-muted">{v.summary}</p>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${base}-practice-${i}`}
                        onClick={() => toggle(i)}
                        className="mt-1 -ml-1.5 inline-flex h-control-sm w-fit items-center gap-1.5 rounded-md px-1.5 text-sm font-medium text-primary-emphasis transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {isOpen ? 'Esconder o exemplo' : 'Ver na prática'}
                        <span className="sr-only">: {v.title}</span>
                        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('size-4 transition-transform duration-200 ease-emphasized', isOpen && 'rotate-180')} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`${base}-practice-${i}`}
                            key="practice"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.24, ease }}
                            className="overflow-hidden"
                          >
                            <p className="mt-2 rounded-lg border border-border bg-background-subtle p-3 text-sm text-fg-muted">
                              <strong className="font-semibold text-fg">Na prática:</strong> {v.practice}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Portrait collage: the brand line in the middle, the team around it    */
/* ---------------------------------------------------------------------- */

interface Portrait {
  name: string
  role: string
  city: string
  trip: string
  photo: string
  /** Size and place in the collage (from 1024 px): left and top in %, tilt in degrees. */
  size: string
  x: string
  y: string
  tilt: string
}

const crew: Portrait[] = [
  { name: 'Patrícia Gomes', role: 'Fundadora e diretora-geral', city: 'Recife', trip: 'Fernando de Noronha', photo: '/fotos/pessoas/patricia.webp', size: '@5xl:size-20', x: '3%', y: '6%', tilt: '-6deg' },
  { name: 'Rafael Lima', role: 'Consultor de viagens', city: 'Recife', trip: 'Chapada Diamantina', photo: '/fotos/pessoas/rafael.webp', size: '@5xl:size-14', x: '15%', y: '27%', tilt: '5deg' },
  { name: 'Camila Rocha', role: 'Coordenadora de roteiros', city: 'São Paulo', trip: 'Lençóis Maranhenses', photo: '/fotos/pessoas/camila.webp', size: '@5xl:size-16', x: '2%', y: '46%', tilt: '3deg' },
  { name: 'Thiago Alves', role: 'Fotógrafo dos roteiros', city: 'Recife', trip: 'Jalapão', photo: '/fotos/pessoas/thiago.webp', size: '@5xl:size-18', x: '13%', y: '65%', tilt: '-4deg' },
  { name: 'Mariana Freitas', role: 'Atendimento durante a viagem', city: 'Salvador', trip: 'Morro de São Paulo', photo: '/fotos/pessoas/mariana.webp', size: '@5xl:size-14', x: '4%', y: '84%', tilt: '7deg' },
  { name: 'Diego Santana', role: 'Viagens em grupo', city: 'Fortaleza', trip: 'Jericoacoara', photo: '/fotos/pessoas/diego.webp', size: '@5xl:size-16', x: '85%', y: '4%', tilt: '5deg' },
  { name: 'Beatriz Nunes', role: 'Parcerias com pousadas', city: 'Recife', trip: 'Bonito', photo: '/fotos/pessoas/beatriz.webp', size: '@5xl:size-20', x: '74%', y: '21%', tilt: '-3deg' },
  { name: 'Lucas Martins', role: 'Site e aplicativo', city: 'São Paulo', trip: 'Ilhabela', photo: '/fotos/pessoas/lucas.webp', size: '@5xl:size-14', x: '90%', y: '41%', tilt: '-7deg' },
  { name: 'Larissa Melo', role: 'Financeiro', city: 'Recife', trip: 'Porto de Galinhas', photo: '/fotos/pessoas/larissa.webp', size: '@5xl:size-16', x: '77%', y: '61%', tilt: '4deg' },
  { name: 'Felipe Araújo', role: 'Consultor de viagens', city: 'Natal', trip: 'Gramado', photo: '/fotos/pessoas/felipe.webp', size: '@5xl:size-18', x: '87%', y: '79%', tilt: '-5deg' },
]

/** Brand line in the middle, portraits around it; pointing at, focusing or tapping a portrait shows who it is. */
export function AboutCollage() {
  const base = useId()
  const [hovered, setHovered] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const active = hovered ?? pinned
  const person = active === null ? null : crew[active]

  return (
    <section aria-labelledby={`${base}-title`} className="@container overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 py-12 @3xl:px-8 @3xl:py-16">
        <div className="relative flex flex-col items-center gap-8 @5xl:min-h-[600px] @5xl:justify-center">
          <span aria-hidden className="pointer-events-none absolute inset-0 hidden bg-construction opacity-50 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_65%)] @5xl:block" />

          <SectionHeading
            id={`${base}-title`}
            align="center"
            eyebrow="A equipe da Vento Leste"
            title="Quem planeja a sua viagem já dormiu na pousada que indica"
            description="Somos 48 pessoas no Recife, em São Paulo e em mais quatro cidades. Cada roteiro do catálogo foi montado por alguém daqui."
            className="relative @5xl:max-w-md"
          />

          <ul
            aria-label="Parte da equipe"
            className="relative grid w-full max-w-md grid-cols-5 justify-items-center gap-3 @md:gap-4 @5xl:pointer-events-none @5xl:absolute @5xl:inset-0 @5xl:block @5xl:max-w-none"
          >
            {crew.map((p, i) => (
              <li
                key={p.name}
                className="@5xl:pointer-events-auto @5xl:absolute @5xl:top-(--y) @5xl:left-(--x) @5xl:rotate-(--tilt)"
                style={{ '--x': p.x, '--y': p.y, '--tilt': p.tilt } as CSSProperties}
              >
                <button
                  type="button"
                  aria-label={`${p.name}, ${p.role.toLowerCase()}`}
                  aria-pressed={pinned === i}
                  onClick={() => setPinned((cur) => (cur === i ? null : i))}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(i)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={(e: FocusEvent<HTMLButtonElement>) => e.currentTarget.matches(':focus-visible') && setHovered(i)}
                  onBlur={() => setHovered(null)}
                  className={cx(
                    'group block rounded-2xl outline-offset-4 transition-transform duration-200 ease-emphasized focus-visible:outline-2 focus-visible:outline-ring',
                    '@5xl:hover:z-10 @5xl:hover:scale-110 @5xl:hover:rotate-(--untilt) @5xl:focus-visible:scale-110',
                  )}
                  style={{ '--untilt': `calc(${p.tilt} * -1)` } as CSSProperties}
                >
                  <img
                    src={p.photo}
                    width={160}
                    height={160}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={cx(
                      'size-14 rounded-2xl border-2 object-cover outline outline-1 -outline-offset-1 outline-fg/10 shadow-md transition-[border-color,filter] duration-200 @md:size-16',
                      p.size,
                      active === i ? 'border-primary' : 'border-surface-elevated',
                      active !== null && active !== i && 'grayscale-[60%]',
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="relative flex w-full max-w-md flex-col items-center gap-6 text-center">
            <div className="flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border border-border bg-surface px-4 py-3 shadow-highlight">
              {person ? (
                <>
                  <span className="text-base font-semibold">{person.name}</span>
                  <span className="text-sm text-fg-muted">
                    {person.role} · {person.city}
                  </span>
                  <span className="text-xs text-fg-subtle">Viagem preferida: {person.trip}</span>
                </>
              ) : (
                <span className="text-sm text-balance text-fg-muted">Passe o mouse ou toque num retrato para saber quem é.</span>
              )}
            </div>
            <div className="flex flex-col items-center gap-2 @md:flex-row">
              <a href="#" onClick={stay} className={buttonClasses('primary', 'lg')}>
                Conheça a equipe
                <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />
              </a>
              <a href="#" onClick={stay} className={buttonClasses('ghost', 'lg')}>
                Ver vagas abertas
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Story chapters: stories-style bars, autoplay with pause, arrows        */
/* ---------------------------------------------------------------------- */

const chapters = [
  {
    year: '2014',
    title: 'Uma sala emprestada no Recife Antigo',
    text: 'Patrícia deixa o emprego numa companhia aérea e abre a Vento Leste com um computador e uma lista de 12 pousadas que ela mesma tinha visitado.',
    photo: { src: '/fotos/lugares/recife-mar.webp', width: 1600, height: 400, alt: 'Mar azul e quebra-mar no Recife' },
  },
  {
    year: '2016',
    title: 'O primeiro roteiro montado do zero',
    text: 'Fernando de Noronha vira o primeiro pacote próprio: voo, pousada, mergulho e taxa de preservação num preço só, sem surpresa na chegada.',
    photo: { src: '/fotos/viagens/fernando-de-noronha.webp', width: 1600, height: 900, alt: 'Morro Dois Irmãos, em Fernando de Noronha' },
  },
  {
    year: '2019',
    title: 'Dez mil viajantes num ano',
    text: 'A equipe chega a 20 pessoas e abre o escritório de São Paulo. Os Lençóis Maranhenses passam a ser o destino mais pedido.',
    photo: { src: '/fotos/viagens/lencois-maranhenses.webp', width: 1600, height: 900, alt: 'Lagoa entre as dunas dos Lençóis Maranhenses' },
  },
  {
    year: '2021',
    title: 'Recomeçar perto de casa',
    text: 'Depois de um ano quase parado, nascem os roteiros de carro para lugares a poucas horas das capitais, como a Chapada dos Veadeiros.',
    photo: { src: '/fotos/viagens/chapada-dos-veadeiros.webp', width: 1600, height: 900, alt: 'Cachoeira na Chapada dos Veadeiros' },
  },
  {
    year: '2025',
    title: 'Turismo que fica na região',
    text: 'Bonito vira o modelo da casa: todos os passeios com guias da cidade, e 8 de cada 10 reais de um pacote ficam com negócios locais.',
    photo: { src: '/fotos/viagens/bonito.webp', width: 1600, height: 900, alt: 'Rio de água cristalina em Bonito' },
  },
]

/** The company's story in chapters that move on by themselves, like stories, with pause, previous, next and the arrow keys. */
export function AboutChapters() {
  const base = useId()
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const { ref, index, setIndex, progress, running, reduce } = useAutoplay<HTMLDivElement>(chapters.length, { interval: 6000, paused: paused || hover || focusIn })
  const full = useMotionValue(1)
  const empty = useMotionValue(0)
  const chapter = chapters[index]
  const last = chapters.length - 1

  const prev = () => setIndex(index === 0 ? last : index - 1)
  const next = () => setIndex(index === last ? 0 : index + 1)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') prev()
    else if (e.key === 'ArrowRight') next()
    else if (e.key === 'Home') setIndex(0)
    else if (e.key === 'End') setIndex(last)
    else return
    e.preventDefault()
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Nossa história"
          title="Doze anos de estrada, em cinco capítulos"
          description="Da sala emprestada no Recife aos roteiros com guias de cada cidade. Os capítulos avançam sozinhos; pause quando quiser ler com calma."
        />

        <div
          ref={ref}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Capítulos da história da Vento Leste"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={(e) => e.target.matches(':focus-visible') && setFocusIn(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocusIn(false)}
          className="overflow-hidden rounded-xl border border-border bg-surface shadow-highlight outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <div className="grid @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="relative aspect-video overflow-hidden bg-muted @4xl:aspect-auto @4xl:min-h-[440px]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={chapter.photo.src}
                  src={chapter.photo.src}
                  width={chapter.photo.width}
                  height={chapter.photo.height}
                  alt={chapter.photo.alt}
                  loading="lazy"
                  decoding="async"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease }}
                  className="absolute inset-0 size-full object-cover"
                />
              </AnimatePresence>
            </div>

            <div className="flex min-w-0 flex-col gap-6 p-5 @md:p-6 @4xl:p-8">
              <ol aria-label="Capítulos" className="grid grid-cols-5 gap-1.5">
                {chapters.map((c, i) => (
                  <li key={c.year} className="flex">
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-current={i === index ? 'step' : undefined}
                      aria-label={`${c.year}: ${c.title}`}
                      className="group flex w-full flex-col gap-2 rounded-md pt-2 pb-1 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <ProgressLine progress={i < index ? full : i > index ? empty : reduce ? full : progress} className="w-full" />
                      <span className={cx('font-mono text-2xs tabular-nums transition-colors', i === index ? 'text-fg' : 'text-fg-subtle group-hover:text-fg-muted')}>{c.year}</span>
                    </button>
                  </li>
                ))}
              </ol>

              <div aria-live={running ? 'off' : 'polite'} aria-atomic="true" className="min-h-56 @4xl:min-h-0 @4xl:flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={chapter.year}
                    role="group"
                    aria-roledescription="capítulo"
                    aria-label={`${index + 1} de ${chapters.length}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reduce ? 0 : 0.22, ease }}
                    className="flex flex-col gap-3"
                  >
                    <span className="text-4xl font-semibold tracking-tight text-primary-emphasis tabular-nums">{chapter.year}</span>
                    <h3 className="text-xl font-semibold tracking-tight text-balance">{chapter.title}</h3>
                    <p className="text-base text-fg-muted">{chapter.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-4">
                <span className="text-xs text-fg-subtle tabular-nums">
                  Capítulo {index + 1} de {chapters.length}
                </span>
                <span className="ml-auto flex items-center gap-1">
                  <Tooltip content="Capítulo anterior">
                    <Button size="icon-sm" variant="secondary" aria-label="Capítulo anterior" onClick={prev}>
                      <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
                    </Button>
                  </Tooltip>
                  <Tooltip content="Próximo capítulo">
                    <Button size="icon-sm" variant="secondary" aria-label="Próximo capítulo" onClick={next}>
                      <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
                    </Button>
                  </Tooltip>
                  <PauseButton paused={paused} onPausedChange={setPaused} />
                </span>
                <p className="hidden w-full text-xs text-fg-subtle pointer-fine:block">
                  Com o foco no quadro, <Kbd size="sm">←</Kbd> e <Kbd size="sm">→</Kbd> trocam o capítulo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * About-the-company sections in three variations: the founder's words with
 * numbered values that open an everyday example, the brand line surrounded by
 * portraits of the team, and the company's story in chapters that move on by
 * themselves.
 */
export default function AboutSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'valores', label: 'Missão e valores', description: 'Fala da fundadora ao lado de cinco valores numerados; cada valor abre um exemplo de como ele aparece no dia a dia.', Component: AboutValues },
        { id: 'colagem', label: 'Colagem da equipe', description: 'Frase da marca no centro e retratos da equipe ao redor; passar o mouse, focar ou tocar num retrato mostra quem é.', Component: AboutCollage },
        { id: 'capitulos', label: 'Capítulos', description: 'A história em cinco capítulos que avançam sozinhos, com barras de tempo, pausa, anterior e próximo e as setas do teclado.', Component: AboutChapters },
      ]}
    />
  )
}
