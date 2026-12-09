import { useId, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Location01Icon, QuoteDownIcon, StarIcon } from '@hugeicons/core-free-icons'
import { Avatar } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Segment = 'comercio' | 'servicos' | 'saude'
type Filter = 'all' | Segment

interface Testimonial {
  name: string
  role: string
  company: string
  city: string
  segment: Segment
  rating: number
  quote: string
  /** Photo URL (public/fotos/pessoas). */
  photo?: string
}

const testimonials: Testimonial[] = [
  {
    name: 'Juliana Costa',
    photo: '/fotos/pessoas/eduarda.webp',
    role: 'Dona',
    company: 'Padaria Trigo Bom',
    city: 'Belo Horizonte, MG',
    segment: 'comercio',
    rating: 5,
    quote: 'Eu fechava o caixa no domingo à noite, com caderno e calculadora. Agora o extrato bate sozinho e eu só confiro.',
  },
  {
    name: 'Marcos Oliveira',
    photo: '/fotos/pessoas/marcos.webp',
    role: 'Sócio',
    company: 'Oficina Dois Irmãos',
    city: 'Curitiba, PR',
    segment: 'servicos',
    rating: 5,
    quote: 'Os lembretes de vencimento acabaram com o atraso dos clientes de frota. Ninguém mais esquece o boleto.',
  },
  {
    name: 'Beatriz Santos',
    photo: '/fotos/pessoas/beatriz.webp',
    role: 'Gestora',
    company: 'Clínica Bem Viver',
    city: 'Recife, PE',
    segment: 'saude',
    rating: 4,
    quote: 'Emitir a nota junto com a cobrança poupa umas três horas por semana da recepção. Só sinto falta de um relatório por convênio.',
  },
  {
    name: 'Thiago Almeida',
    photo: '/fotos/pessoas/thiago.webp',
    role: 'Fundador',
    company: 'Café Serra Azul',
    city: 'Vitória, ES',
    segment: 'comercio',
    rating: 5,
    quote: 'Testei três sistemas. Foi o único que a minha sócia aprendeu a usar sem me ligar.',
  },
  {
    name: 'Fernanda Rocha',
    photo: '/fotos/pessoas/fernanda.webp',
    role: 'Fisioterapeuta',
    company: 'Consultório próprio',
    city: 'Porto Alegre, RS',
    segment: 'saude',
    rating: 5,
    quote: 'Mando o link do Pix pelo celular no fim da sessão. O paciente paga ali mesmo e eu não preciso cobrar ninguém depois.',
  },
  {
    name: 'Patrícia Gomes',
    photo: '/fotos/pessoas/patricia.webp',
    role: 'Diretora',
    company: 'Estúdio Maré',
    city: 'Salvador, BA',
    segment: 'servicos',
    rating: 5,
    quote: 'O fluxo de caixa previsto mudou como decidimos contratar. Sabemos com dois meses de antecedência se vai sobrar dinheiro.',
  },
  {
    name: 'Lucas Pereira',
    photo: '/fotos/pessoas/lucas.webp',
    role: 'Gerente',
    company: 'Ótica Visão Clara',
    city: 'Goiânia, GO',
    segment: 'comercio',
    rating: 4,
    quote: 'A conciliação acerta quase tudo. Quando erra, corrigir leva dois cliques.',
  },
  {
    name: 'Camila Ribeiro',
    photo: '/fotos/pessoas/camila.webp',
    role: 'Contadora',
    company: 'Ribeiro Contabilidade',
    city: 'São Paulo, SP',
    segment: 'servicos',
    rating: 5,
    quote: 'Os clientes que usam o Northwind me mandam tudo organizado no dia 1º. Recomendo para todo pequeno negócio que atendo.',
  },
  {
    name: 'Rafael Lima',
    photo: '/fotos/pessoas/rafael.webp',
    role: 'Dentista',
    company: 'Sorriso Lima Odontologia',
    city: 'Fortaleza, CE',
    segment: 'saude',
    rating: 5,
    quote: 'Os pacientes parcelam no boleto e o sistema acompanha cada parcela. Acabou a planilha de controle.',
  },
]

const PAGE = 6

function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  return (
    <span role="img" aria-label={`Nota ${value} de 5`} className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <HugeiconsIcon icon={StarIcon}
          key={i}
          aria-hidden
          className={cx(size === 'md' ? 'size-4' : 'size-3.5', i < value ? 'fill-current text-warning' : 'text-border-strong')}
        />
      ))}
    </span>
  )
}

/**
 * Testimonials wall: an overall rating, a highlighted customer case with
 * results and a "read more" toggle, a segment filter with counts and a
 * masonry wall of quotes that shows six at a time.
 */
export default function TestimonialsLayout() {
  const base = useId()
  const [filter, setFilter] = useState<Filter>('all')
  const [showAll, setShowAll] = useState(false)
  const [caseOpen, setCaseOpen] = useState(false)

  const filtered = testimonials.filter((t) => filter === 'all' || t.segment === filter)
  const visible = showAll ? filtered : filtered.slice(0, PAGE)
  const hidden = filtered.length - visible.length
  const count = (s: Segment) => testimonials.filter((t) => t.segment === s).length

  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] flex-col gap-10 p-4 @3xl:p-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Depoimentos</span>
          <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-balance @3xl:text-3xl">Quem usa no dia a dia recomenda</h1>
          <p className="max-w-lg text-sm text-fg-muted">Donos de padaria, clínicas e oficinas contam como organizaram o financeiro.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <Stars value={5} size="md" />
            <span className="text-sm">
              <strong className="font-semibold">4,8 de 5</strong> <span className="text-fg-muted">em 1.240 avaliações de clientes (exemplo)</span>
            </span>
          </div>
        </header>

        <section aria-labelledby={`${base}-case`} className="grid overflow-hidden rounded-2xl border border-border bg-surface @4xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5 p-6 @3xl:p-8">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/14 px-2.5 py-0.5 text-2xs font-medium text-primary-emphasis">
              Caso em destaque
            </span>
            <h2 id={`${base}-case`} className="text-xl font-semibold tracking-tight text-balance">
              Salão Estilo Próprio reduziu a inadimplência de 18% para 4% em três meses
            </h2>
            <figure className="m-0 flex flex-col gap-4">
              <blockquote className="relative m-0 pl-7 text-base text-fg">
                <HugeiconsIcon icon={QuoteDownIcon} aria-hidden className="absolute top-0.5 left-0 size-4 text-fg-subtle" />
                Eu passava o sábado conferindo extrato e mandando mensagem para cliente atrasado. Hoje os lembretes fazem isso, e o sábado voltou a ser
                dia de atender.
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" size="md" />
                <span className="flex flex-col">
                  <span className="text-sm font-medium">Ana Souza</span>
                  <span className="text-xs text-fg-subtle">Dona do Salão Estilo Próprio · Campinas, SP</span>
                </span>
              </figcaption>
            </figure>
            <div id={`${base}-case-more`} hidden={!caseOpen} className="flex flex-col gap-3 border-t border-border pt-4 text-sm text-fg-muted">
              <p>
                O salão atende cerca de 600 clientes por mês, metade com pacotes pagos em parcelas. Antes, cada parcela era anotada em uma planilha e
                cobrada por mensagem, uma a uma.
              </p>
              <p>
                Com as cobranças recorrentes por Pix e os lembretes automáticos, a equipe deixou de cobrar manualmente. A conciliação passou a ser
                conferida uma vez por semana, em vez de todos os dias.
              </p>
            </div>
            <Button
              variant="link"
              className="w-fit"
              aria-expanded={caseOpen}
              aria-controls={`${base}-case-more`}
              rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('transition-transform duration-200', caseOpen && 'rotate-180')} />}
              onClick={() => setCaseOpen((o) => !o)}
            >
              {caseOpen ? 'Mostrar menos' : 'Ler o caso completo'}
            </Button>
          </div>
          <dl className="grid grid-cols-1 divide-y divide-border border-t border-border bg-background-subtle @xl:grid-cols-3 @xl:divide-x @xl:divide-y-0 @4xl:grid-cols-1 @4xl:divide-x-0 @4xl:divide-y @4xl:border-t-0 @4xl:border-l">
            {[
              ['De 18% para 4%', 'clientes com pagamento atrasado'],
              ['6 horas', 'a menos por semana conferindo extrato'],
              ['2 dias', 'para fechar o mês, antes eram 9'],
            ].map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse justify-center gap-1 p-5 @3xl:p-6">
                <dt className="text-sm text-fg-muted">{label}</dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby={`${base}-wall`} className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
            <h2 id={`${base}-wall`} className="text-md font-semibold tracking-tight">
              O que dizem os clientes
            </h2>
            <SegmentedControl<Filter>
              label="Filtrar por tipo de negócio"
              size="sm"
              value={filter}
              onValueChange={(v) => {
                setFilter(v)
                setShowAll(false)
              }}
              options={[
                { value: 'all', label: 'Todos', count: testimonials.length },
                { value: 'comercio', label: 'Comércio', count: count('comercio') },
                { value: 'servicos', label: 'Serviços', count: count('servicos') },
                { value: 'saude', label: 'Saúde', count: count('saude') },
              ]}
            />
          </div>

          <p role="status" className="sr-only">
            Mostrando {visible.length} de {filtered.length} depoimentos
          </p>
          <ul className="columns-1 gap-4 @2xl:columns-2 @5xl:columns-3">
            {visible.map((t) => (
              <li key={t.name} className="mb-4 break-inside-avoid">
                <figure className="m-0 flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
                  <Stars value={t.rating} />
                  <blockquote className="m-0 text-sm leading-relaxed text-fg">“{t.quote}”</blockquote>
                  <figcaption className="flex items-center gap-3 border-t border-border pt-4">
                    <Avatar name={t.name} src={t.photo} size="sm" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">{t.name}</span>
                      <span className="text-xs text-fg-muted">
                        {t.role} · {t.company}
                      </span>
                      <span className="flex items-center gap-1 text-2xs text-fg-subtle">
                        <HugeiconsIcon icon={Location01Icon} className="size-3 shrink-0" aria-hidden />
                        {t.city}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>

          {hidden > 0 && (
            <Button variant="secondary" className="self-center" onClick={() => setShowAll(true)}>
              Mostrar mais {hidden} {hidden === 1 ? 'depoimento' : 'depoimentos'}
            </Button>
          )}
        </section>

        <p className="text-center text-xs text-fg-subtle">Pessoas, empresas e números desta página são fictícios.</p>
      </div>
    </div>
  )
}
