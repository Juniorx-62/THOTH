import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Cancel01Icon, CheckmarkCircle02Icon, Search01Icon, ThumbsDownIcon, ThumbsUpIcon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useMotionValue, type Variants } from 'motion/react'
import { Breadcrumbs } from '../../components/breadcrumbs/Breadcrumbs'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, Input, Textarea } from '../../components/input/Input'
import { Pagination } from '../../components/pagination/Pagination'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { TableOfContents, type TocItem } from '../../components/table-of-contents/TableOfContents'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { SectionHeading, SectionVariants, cx, scrollParent, scrollToElement } from '../sections'

/* Dados de exemplo (fictícios): o blog da Caderneta, um aplicativo de gestão para pequenos negócios. */

type ThemeId = 'financas' | 'vendas' | 'gestao' | 'impostos'
const themeLabel: Record<ThemeId, string> = { financas: 'Finanças', vendas: 'Vendas', gestao: 'Gestão', impostos: 'Impostos' }
const themeIds: ThemeId[] = ['financas', 'vendas', 'gestao', 'impostos']

const authors = {
  juliana: { name: 'Juliana Castro', role: 'Consultora financeira', photo: '/fotos/pessoas/juliana.webp' },
  rafael: { name: 'Rafael Lima', role: 'Consultor de vendas', photo: '/fotos/pessoas/rafael.webp' },
  ana: { name: 'Ana Souza', role: 'Contadora', photo: '/fotos/pessoas/ana.webp' },
  pedro: { name: 'Pedro Almeida', role: 'Consultor de gestão', photo: '/fotos/pessoas/pedro.webp' },
  mariana: { name: 'Mariana Rocha', role: 'Editora do blog', photo: '/fotos/pessoas/mariana.webp' },
} as const
type AuthorId = keyof typeof authors

interface Img {
  src: string
  width: number
  height: number
}
interface Photo extends Img {
  alt: string
  /** Smaller file for thumbnails, when there is one. */
  thumb?: Img
}

const photos = {
  cafe: { src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passado no coador' },
  padaria: { src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta de pães franceses' },
  caneca: {
    src: '/fotos/produtos/caneca.webp',
    width: 600,
    height: 450,
    alt: 'Caneca de cerâmica numa mesa de madeira',
    thumb: { src: '/fotos/produtos/caneca-p.webp', width: 160, height: 160 },
  },
  mochila: { src: '/fotos/produtos/mochila.webp', width: 600, height: 450, alt: 'Mochila verde-escura', thumb: { src: '/fotos/produtos/mochila-p.webp', width: 160, height: 160 } },
  oculos: {
    src: '/fotos/produtos/oculos-de-sol.webp',
    width: 600,
    height: 450,
    alt: 'Óculos de sol com armação dourada',
    thumb: { src: '/fotos/produtos/oculos-de-sol-p.webp', width: 160, height: 160 },
  },
  relogio: {
    src: '/fotos/produtos/relogio.webp',
    width: 600,
    height: 450,
    alt: 'Relógio com pulseira de couro',
    thumb: { src: '/fotos/produtos/relogio-p.webp', width: 160, height: 160 },
  },
  camisetaAzul: {
    src: '/fotos/produtos/camiseta-azul-anil-no-corpo.webp',
    width: 1000,
    height: 1000,
    alt: 'Pessoa vestindo uma camiseta azul-anil',
    thumb: { src: '/fotos/produtos/camiseta-azul-anil-no-corpo-p.webp', width: 240, height: 240 },
  },
  camisetaAreia: {
    src: '/fotos/produtos/camiseta-areia-frente.webp',
    width: 1000,
    height: 1000,
    alt: 'Camiseta cor de areia vista de frente',
    thumb: { src: '/fotos/produtos/camiseta-areia-frente-p.webp', width: 240, height: 240 },
  },
  equipe: { src: '/fotos/lugares/equipe-reuniao.webp', width: 960, height: 1080, alt: 'Equipe conversando em volta de uma mesa' },
  gramado: { src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em Gramado' },
  noronha: { src: '/fotos/viagens/fernando-de-noronha.webp', width: 1600, height: 900, alt: 'Morro Dois Irmãos, em Fernando de Noronha' },
  recife: { src: '/fotos/lugares/recife-mar.webp', width: 1600, height: 400, alt: 'Mar e quebra-mar em Recife' },
  bonito: { src: '/fotos/viagens/bonito.webp', width: 1600, height: 900, alt: 'Rio de água cristalina em Bonito' },
  chapada: { src: '/fotos/viagens/chapada-dos-veadeiros.webp', width: 1600, height: 900, alt: 'Cachoeira na Chapada dos Veadeiros' },
  lencois: {
    src: '/fotos/viagens/lencois-maranhenses.webp',
    width: 1600,
    height: 900,
    alt: 'Lagoa entre as dunas dos Lençóis Maranhenses',
    thumb: { src: '/fotos/viagens/lencois-maranhenses-p.webp', width: 640, height: 360 },
  },
} satisfies Record<string, Photo>

interface Article {
  id: string
  title: string
  summary: string
  theme: ThemeId
  author: AuthorId
  /** dd/mm/aaaa */
  date: string
  minutes: number
  photo: Photo
}

/** Newest first. The first one is the featured article; the paged grid shows all 24. */
const articles: Article[] = [
  { id: 'fluxo-de-caixa', title: 'Fluxo de caixa sem planilha complicada', summary: 'Quatro hábitos simples para saber, toda semana, quanto entra, quanto sai e quanto sobra no caixa.', theme: 'financas', author: 'juliana', date: '19/11/2026', minutes: 8, photo: photos.cafe },
  { id: 'natal-sem-desconto', title: 'Cinco ideias para vender mais no Natal sem dar desconto', summary: 'Kits de presente, encomenda antecipada e horário estendido rendem mais do que baixar o preço.', theme: 'vendas', author: 'rafael', date: '17/11/2026', minutes: 6, photo: photos.caneca },
  { id: 'mei-ou-simples', title: 'MEI ou Simples Nacional: o que muda quando a confecção cresce', summary: 'Faturamento, funcionários e atividade decidem o enquadramento. Veja as contas de uma confecção de Caruaru.', theme: 'impostos', author: 'ana', date: '14/11/2026', minutes: 9, photo: photos.camisetaAzul },
  { id: 'estoque-parado', title: 'Estoque parado é dinheiro parado: como encontrar o seu', summary: 'Uma lista dos produtos que não saem há 60 dias mostra onde o dinheiro ficou preso.', theme: 'gestao', author: 'pedro', date: '12/11/2026', minutes: 7, photo: photos.mochila },
  { id: 'fotos-de-produto', title: 'Fotos de produto com o celular: o básico que funciona', summary: 'Luz de janela, fundo liso e três ângulos já deixam a loja virtual com cara profissional.', theme: 'vendas', author: 'mariana', date: '10/11/2026', minutes: 5, photo: photos.oculos },
  { id: 'preco-de-venda', title: 'Preço de venda: a conta que inclui o seu salário', summary: 'Custo, impostos, taxa do cartão e a sua retirada: o que precisa entrar no preço do pão francês.', theme: 'financas', author: 'juliana', date: '06/11/2026', minutes: 8, photo: photos.padaria },
  { id: 'das-atrasado', title: 'DAS atrasado: como regularizar sem pagar multa maior', summary: 'Quanto mais cedo você parcela, menor a multa. O passo a passo leva dez minutos.', theme: 'impostos', author: 'ana', date: '04/11/2026', minutes: 5, photo: photos.relogio },
  { id: 'reuniao-curta', title: 'Reunião de 15 minutos: o ritual que organiza a semana', summary: 'Três perguntas na segunda-feira de manhã evitam retrabalho e recados perdidos.', theme: 'gestao', author: 'pedro', date: '30/10/2026', minutes: 4, photo: photos.equipe },
  { id: 'baixa-temporada', title: 'Pousada na baixa temporada: pacotes que enchem os quartos', summary: 'Diárias para o meio da semana e parcerias com restaurantes da cidade seguram o movimento.', theme: 'vendas', author: 'rafael', date: '28/10/2026', minutes: 6, photo: photos.gramado },
  { id: 'contas-separadas', title: 'Como separar as contas da empresa das contas de casa', summary: 'Uma conta para cada coisa e uma retirada fixa por mês acabam com a confusão.', theme: 'financas', author: 'juliana', date: '23/10/2026', minutes: 5, photo: photos.camisetaAreia },
  { id: 'primeira-nota', title: 'Nota fiscal de serviço: como emitir a primeira', summary: 'Do cadastro na prefeitura ao envio para o cliente, com o exemplo de um quiosque em Recife.', theme: 'impostos', author: 'ana', date: '20/10/2026', minutes: 6, photo: photos.recife },
  { id: 'escala-de-verao', title: 'Temporada alta: como montar a escala da equipe', summary: 'Uma agência de passeios em Fernando de Noronha conta como divide turnos e folgas no verão.', theme: 'gestao', author: 'pedro', date: '16/10/2026', minutes: 6, photo: photos.noronha },
  { id: 'sinal-de-reserva', title: 'Sinal de reserva: quanto cobrar e quando devolver', summary: 'Regras claras de sinal e cancelamento protegem o caixa de quem vende passeios em Bonito.', theme: 'financas', author: 'mariana', date: '13/10/2026', minutes: 5, photo: photos.bonito },
  { id: 'pedir-avaliacao', title: 'Avaliações na internet: como pedir sem parecer insistente', summary: 'O momento certo e uma mensagem curta fazem os hóspedes da Chapada dos Veadeiros avaliarem.', theme: 'vendas', author: 'rafael', date: '09/10/2026', minutes: 4, photo: photos.chapada },
  { id: 'fornecedor-atrasou', title: 'Fornecedor atrasou: um plano B para não parar', summary: 'Fornecedores reserva, estoque mínimo e um combinado por escrito, na prática de uma pousada em Barreirinhas.', theme: 'gestao', author: 'pedro', date: '05/10/2026', minutes: 6, photo: photos.lencois },
  { id: 'cardapio-que-vende', title: 'Cardápio que vende: a ordem dos itens faz diferença', summary: 'O primeiro e o último item de cada lista são os mais pedidos. Use isso a favor da margem.', theme: 'vendas', author: 'rafael', date: '01/10/2026', minutes: 5, photo: photos.cafe },
  { id: 'encomendas-de-fim-de-ano', title: 'Encomendas de fim de ano: como não aceitar mais do que dá conta', summary: 'Um limite diário de produção e um sinal no pedido evitam noites viradas e clientes bravos.', theme: 'gestao', author: 'pedro', date: '28/09/2026', minutes: 6, photo: photos.padaria },
  { id: 'vender-para-outro-estado', title: 'Vender para outro estado: o que muda no imposto', summary: 'Diferença de alíquota, nota fiscal e frete: o que a loja precisa conferir antes de enviar.', theme: 'impostos', author: 'ana', date: '24/09/2026', minutes: 7, photo: photos.caneca },
  { id: 'antecipar-recebiveis', title: 'Antecipar as vendas no cartão: quando vale a pena', summary: 'A taxa de antecipação parece pequena, mas vira juros altos quando é usada todo mês.', theme: 'financas', author: 'juliana', date: '19/09/2026', minutes: 6, photo: photos.mochila },
  { id: 'atendimento-com-horario', title: 'Atendimento com horário marcado: menos fila, mais venda', summary: 'Uma ótica de Curitiba trocou a fila por horários e passou a atender mais gente por dia.', theme: 'gestao', author: 'pedro', date: '15/09/2026', minutes: 5, photo: photos.oculos },
  { id: 'parcelar-sem-juros', title: 'Parcelar sem juros: quanto isso custa para a loja', summary: 'Em dez vezes, a taxa do cartão come boa parte da margem. Veja como fazer a conta.', theme: 'vendas', author: 'rafael', date: '11/09/2026', minutes: 6, photo: photos.relogio },
  { id: 'primeiro-funcionario', title: 'Primeiro funcionário: os custos que pouca gente conta', summary: 'Férias, 13º salário, FGTS e vale-transporte quase dobram o valor do salário.', theme: 'impostos', author: 'ana', date: '08/09/2026', minutes: 9, photo: photos.equipe },
  { id: 'reserva-sazonal', title: 'Reserva de emergência para negócio que depende da estação', summary: 'Quanto guardar nos meses cheios para atravessar os vazios sem empréstimo.', theme: 'financas', author: 'juliana', date: '03/09/2026', minutes: 7, photo: photos.gramado },
  { id: 'fidelidade-simples', title: 'Clientes que voltam: um programa de fidelidade simples', summary: 'Um cartão de carimbos digital e um mimo na quinta compra já mudam a frequência.', theme: 'vendas', author: 'mariana', date: '29/08/2026', minutes: 5, photo: photos.camisetaAzul },
]

const featured = articles[0]
const indexArticles = articles.slice(1, 15)

/** "19/11/2026" → "2026-11-19", for <time dateTime>. */
const isoDate = (d: string) => d.split('/').reverse().join('-')
/** Lowercase and without accents, so "gestao" finds "Gestão". */
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Demo links go nowhere. */
const stay = (e: { preventDefault: () => void }) => e.preventDefault()

/** The author's photo beside a name that is already written: decorative, alt="". */
function AuthorPhoto({ id, size = 24 }: { id: AuthorId; size?: 24 | 40 }) {
  return (
    <img
      src={authors[id].photo}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      decoding="async"
      className={cx('shrink-0 rounded-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10', size === 40 ? 'size-10' : 'size-6')}
    />
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Featured article above an index with search, themes and Load more     */
/* ---------------------------------------------------------------------- */

const PAGE = 6
type ThemeFilter = 'todos' | ThemeId

/** Blog front page: the newest article on top, then the index with search, themes and Load more. */
export function BlogIndex() {
  const base = useId()
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<ThemeFilter>('todos')
  const [shown, setShown] = useState(PAGE)
  const [loading, setLoading] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const focusFrom = useRef<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const q = fold(query.trim())
  const byQuery = q ? indexArticles.filter((a) => fold(`${a.title} ${a.summary} ${authors[a.author].name} ${themeLabel[a.theme]}`).includes(q)) : indexArticles
  const count = (t: ThemeFilter) => (t === 'todos' ? byQuery.length : byQuery.filter((a) => a.theme === t).length)
  const results = theme === 'todos' ? byQuery : byQuery.filter((a) => a.theme === theme)
  const visible = results.slice(0, shown)
  const remaining = results.length - visible.length
  const next = Math.min(PAGE, remaining)

  // After "Load more", keyboard users continue from the first new article.
  useEffect(() => {
    if (focusFrom.current === null) return
    const link = listRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-title]')[focusFrom.current]
    focusFrom.current = null
    link?.focus()
  }, [shown])

  const filterBy = (t: ThemeFilter) => {
    setTheme(t)
    setShown(PAGE)
  }
  const search = (value: string) => {
    setQuery(value)
    setShown(PAGE)
  }
  const clear = () => {
    setQuery('')
    setTheme('todos')
    setShown(PAGE)
    searchRef.current?.focus()
  }
  const loadMore = () => {
    setLoading(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      focusFrom.current = shown
      setShown((s) => s + PAGE)
      setLoading(false)
    }, 450)
  }

  const summary = [
    plural(results.length, 'artigo', 'artigos'),
    theme !== 'todos' && `em ${themeLabel[theme]}`,
    q && `para “${query.trim()}”`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Blog da Caderneta"
          title="Ideias para cuidar do seu negócio"
          description="Finanças, vendas, gestão e impostos explicados sem complicação, por quem atende pequenos negócios todos os dias."
        />

        <article
          aria-labelledby={`${base}-featured`}
          className="group relative grid overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
        >
          <div className="overflow-hidden">
            <img
              src={featured.photo.src}
              width={featured.photo.width}
              height={featured.photo.height}
              alt={featured.photo.alt}
              loading="lazy"
              decoding="async"
              className="aspect-video size-full object-cover outline outline-1 -outline-offset-1 outline-fg/10 transition-transform duration-300 ease-standard group-hover:scale-[1.02] @3xl:aspect-auto"
            />
          </div>
          <div className="flex flex-col gap-4 p-5 @3xl:p-8">
            <span className="inscription text-fg-subtle">Em destaque · {themeLabel[featured.theme]}</span>
            <h3 id={`${base}-featured`} className="text-xl font-semibold tracking-tight text-balance">
              <a href="#" onClick={stay} data-title className="after:absolute after:inset-0 focus-visible:outline-none">
                {featured.title}
              </a>
            </h3>
            <p className="text-base text-fg-muted">{featured.summary}</p>
            <div className="mt-auto flex items-center gap-3 pt-2">
              <AuthorPhoto id={featured.author} size={40} />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">{authors[featured.author].name}</span>
                <span className="text-xs text-fg-subtle tabular-nums">
                  <time dateTime={isoDate(featured.date)}>{featured.date}</time> · {featured.minutes} min de leitura
                </span>
              </span>
            </div>
            <span aria-hidden className="flex items-center gap-1.5 text-sm font-medium text-primary-emphasis">
              Ler o artigo
              <HugeiconsIcon icon={ArrowRight02Icon} className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </span>
          </div>
        </article>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
            <SegmentedControl<ThemeFilter>
              label="Temas"
              size="sm"
              value={theme}
              onValueChange={filterBy}
              options={[{ value: 'todos' as ThemeFilter, label: 'Todos', count: count('todos') }, ...themeIds.map((t) => ({ value: t, label: themeLabel[t], count: count(t) }))]}
              className="self-start"
            />
            <form role="search" onSubmit={stay} className="w-full @3xl:w-72">
              <Input
                ref={searchRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label="Buscar artigos"
                placeholder="Buscar por título, tema ou autora"
                value={query}
                onChange={(e) => search(e.target.value)}
                leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
                trailing={
                  query ? (
                    <Tooltip content="Limpar a busca">
                      <button
                        type="button"
                        aria-label="Limpar a busca"
                        onClick={() => {
                          search('')
                          searchRef.current?.focus()
                        }}
                        className="grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
                      </button>
                    </Tooltip>
                  ) : undefined
                }
              />
            </form>
          </div>

          <p aria-live="polite" className="text-sm text-fg-muted">
            {summary}
          </p>

          {results.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              title="Nenhum artigo encontrado"
              description={`Nada sobre “${query.trim()}”${theme !== 'todos' ? ` em ${themeLabel[theme]}` : ''}. Tente outra palavra ou veja todos os temas.`}
              actions={
                <Button variant="secondary" onClick={clear}>
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            <>
              <ul ref={listRef} aria-label="Artigos" className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
                {visible.map((a, i) => {
                  const thumb = a.photo.thumb ?? a.photo
                  return (
                    <li key={a.id} className={cx('flex', i >= PAGE && 'animate-fade-up')}>
                      <article className="group relative flex w-full gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
                        <img
                          src={thumb.src}
                          width={thumb.width}
                          height={thumb.height}
                          alt={a.photo.alt}
                          loading="lazy"
                          decoding="async"
                          className="size-20 shrink-0 rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10"
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <span className="inscription text-fg-subtle">{themeLabel[a.theme]}</span>
                          <h3 className="text-base font-semibold tracking-tight">
                            <a href="#" onClick={stay} data-title className="after:absolute after:inset-0 focus-visible:outline-none">
                              {a.title}
                            </a>
                          </h3>
                          <p className="line-clamp-2 text-sm text-fg-muted">{a.summary}</p>
                          <p className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-1 text-xs text-fg-subtle tabular-nums">
                            <AuthorPhoto id={a.author} />
                            <span className="text-fg-muted">{authors[a.author].name}</span>
                            <span aria-hidden>·</span>
                            <time dateTime={isoDate(a.date)}>{a.date}</time>
                            <span aria-hidden>·</span>
                            <span>{a.minutes} min</span>
                          </p>
                        </div>
                      </article>
                    </li>
                  )
                })}
              </ul>

              <div className="flex flex-col items-center gap-2 pt-2">
                {remaining > 0 ? (
                  <>
                    <Button variant="secondary" loading={loading} onClick={loadMore}>
                      Carregar mais {next}
                    </Button>
                    <p className="text-xs text-fg-subtle tabular-nums">
                      Mostrando {visible.length} de {results.length} · {remaining === 1 ? 'falta 1' : `faltam ${remaining}`}
                    </p>
                  </>
                ) : (
                  results.length > PAGE && <p className="text-xs text-fg-subtle">Você chegou ao fim: {plural(results.length, 'artigo', 'artigos')} à vista.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Article: reading progress, a table of contents that follows, feedback */
/* ---------------------------------------------------------------------- */

const articleLink = 'https://caderneta.example/blog/fluxo-de-caixa'

/** Paragraphs are strings; a list is an array of strings. */
const articleSections: Array<{ key: string; title: string; body: Array<string | string[]> }> = [
  {
    key: 'lucro',
    title: 'Lucro não é dinheiro no caixa',
    body: [
      'Uma empresa pode ter lucro e, mesmo assim, não ter dinheiro para pagar o aluguel. Acontece quando as vendas entram no cartão em 30 dias e o fornecedor cobra à vista. No papel, o mês fechou no azul; na conta do banco, faltou.',
      'O fluxo de caixa mostra justamente isso: as datas em que o dinheiro entra e sai de verdade. Com ele, dá para ver o aperto com semanas de antecedência, e não no dia do boleto.',
    ],
  },
  {
    key: 'separar',
    title: 'Separe o dinheiro da empresa do seu',
    body: [
      'O primeiro passo é ter uma conta só para o negócio. Misturar as contas é o jeito mais rápido de perder a noção do que a empresa ganha. O almoço de domingo pago com o cartão da loja parece pouco, mas some no meio de outros cem gastos.',
      'Defina um valor fixo de retirada, como um salário, e transfira para a sua conta pessoal sempre no mesmo dia. Se o mês for bom, a sobra fica na empresa e vira reserva.',
    ],
  },
  {
    key: 'registrar',
    title: 'Registre tudo no mesmo dia',
    body: [
      'Anotar as vendas e as despesas no fim do expediente leva cinco minutos. Deixar para o fim do mês leva uma tarde inteira, e sempre falta alguma coisa. Use o que for mais fácil, um caderno, uma planilha ou um aplicativo, desde que seja todo dia.',
      ['As vendas do dia, separadas por forma de pagamento.', 'As despesas pagas, com a data e o fornecedor.', 'As contas que vencem nos próximos sete dias.'],
      'Camila Rocha, dona de uma cafeteria em Belo Horizonte, faz isso enquanto a última fornada de pão de queijo esfria. Em três meses, ela descobriu que o delivery dava menos lucro do que o balcão.',
    ],
  },
  {
    key: 'semanas',
    title: 'Olhe as próximas quatro semanas',
    body: [
      'Toda segunda-feira, olhe o que vai entrar e sair nas próximas quatro semanas. Os recebimentos do cartão, os boletos dos fornecedores, o aluguel e os salários já têm data marcada. Some tudo semana a semana.',
      'Se uma semana fechar no vermelho, ainda há tempo de agir: negociar um prazo maior com o fornecedor, adiar uma compra ou fazer uma promoção para vender à vista.',
    ],
  },
  {
    key: 'reserva',
    title: 'Monte uma reserva para os meses fracos',
    body: [
      'Quase todo negócio tem meses fracos. Para uma cafeteria, costuma ser janeiro; para uma loja de presentes, março. Guardar um pouco nos meses bons evita empréstimo caro nos ruins.',
      'Comece pequeno: 5% do que entra em cada semana já faz diferença em um ano. O ideal é chegar a três meses de despesas fixas guardados, numa aplicação que permita sacar no mesmo dia.',
      'Nenhum desses hábitos toma mais do que meia hora por semana. O resultado é dormir sabendo como vai estar o caixa daqui a um mês.',
    ],
  },
]

function ArticleFeedback() {
  const id = useId()
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null)
  const [comment, setComment] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const message = useRef<HTMLParagraphElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // The buttons disappear after an answer: focus moves to the reply instead of the page.
  useEffect(() => {
    if (answer && status !== 'sending') message.current?.focus()
  }, [answer, status])

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return setStatus('done')
    setStatus('sending')
    timer.current = setTimeout(() => setStatus('done'), 600)
  }

  const thanks =
    answer === 'yes'
      ? 'Obrigado! Que bom que o artigo ajudou.'
      : comment.trim()
        ? 'Comentário enviado. Obrigado por ajudar a melhorar o artigo.'
        : 'Tudo bem. Obrigado por avisar.'

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <h2 id={`${id}-title`} className="text-md font-semibold tracking-tight">
        Este artigo ajudou?
      </h2>
      {answer === null ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" leftIcon={<HugeiconsIcon icon={ThumbsUpIcon} aria-hidden />} onClick={() => setAnswer('yes')}>
            Sim
          </Button>
          <Button variant="secondary" leftIcon={<HugeiconsIcon icon={ThumbsDownIcon} aria-hidden />} onClick={() => setAnswer('no')}>
            Não
          </Button>
        </div>
      ) : answer === 'yes' || status === 'done' ? (
        <p ref={message} tabIndex={-1} role="status" className="flex items-start gap-2 text-sm text-fg-muted">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          {thanks}
        </p>
      ) : (
        <form noValidate onSubmit={send} className="flex flex-col gap-3">
          <p ref={message} tabIndex={-1} className="text-sm text-fg-muted">
            Obrigado por avisar. Se quiser, conte o que faltou: a autora lê todos os comentários.
          </p>
          <Field label="O que faltou no artigo?" hint="Opcional. Você não precisa se identificar.">
            {(f) => <Textarea {...f} rows={3} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />}
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={status === 'sending'}>
              Enviar comentário
            </Button>
            <Button type="button" variant="ghost" onClick={() => setStatus('done')} disabled={status === 'sending'}>
              Agora não
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

/** Article page: a reading bar on top, sections with a table of contents that marks the one being read. */
export function BlogArticle() {
  const base = useId()
  const root = useRef<HTMLDivElement>(null)
  const article = useRef<HTMLElement>(null)
  const progress = useMotionValue(0)
  // The box that scrolls: the preview frame in THOTH, the page itself elsewhere (null).
  const [box, setBox] = useState<HTMLElement | null>(null)
  const container = useMemo(() => ({ current: box }), [box])
  const toc: TocItem[] = articleSections.map((s) => ({ id: `${base}-${s.key}`, label: s.title }))

  useEffect(() => {
    const scroller = scrollParent(root.current)
    setBox(scroller)
    const target: HTMLElement | Window = scroller ?? window
    let frame = 0
    const measure = () => {
      frame = 0
      const el = article.current
      if (!el) return
      // 0 with the article's top at the top of the view, 1 with its end at the bottom. Screen
      // pixels on both sides, so the ratio holds even when the preview frame is scaled down.
      const r = el.getBoundingClientRect()
      const view = scroller ? scroller.getBoundingClientRect() : { top: 0, height: window.innerHeight }
      const total = r.height - view.height
      progress.set(total > 0 ? Math.min(1, Math.max(0, (view.top - r.top) / total)) : 1)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    target.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [progress])

  const crumbLink = (c: { label: string }, className: string) => (
    <a href="#" onClick={stay} className={className}>
      {c.label}
    </a>
  )

  return (
    <div ref={root} className="@container flex flex-col">
      <div aria-hidden className="sticky top-0 z-20 h-1 bg-muted">
        <motion.div className="h-full origin-left bg-primary" style={{ scaleX: progress }} />
      </div>

      <article ref={article} aria-labelledby={`${base}-title`} className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 @3xl:px-8 @5xl:pt-12">
        <div className="grid gap-10 @5xl:grid-cols-[minmax(0,672px)_220px] @5xl:justify-center @5xl:gap-16">
          <div className="flex min-w-0 flex-col gap-8">
            <header className="flex flex-col gap-5">
              <Breadcrumbs
                separator="slash"
                renderLink={crumbLink}
                items={[{ label: 'Blog', href: '#' }, { label: themeLabel.financas, href: '#' }, { label: featured.title }]}
              />
              <h1 id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
                {featured.title}
              </h1>
              <p className="text-md text-fg-muted">
                Saber quanto vai sobrar no fim do mês não exige fórmula nem programa caro. Exige quatro hábitos, e meia hora por semana.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <AuthorPhoto id={featured.author} size={40} />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium">{authors[featured.author].name}</span>
                    <span className="text-xs text-fg-subtle tabular-nums">
                      {authors[featured.author].role} · <time dateTime={isoDate(featured.date)}>{featured.date}</time> · {featured.minutes} min de leitura
                    </span>
                  </span>
                </div>
                <CopyButton value={articleLink} label="Copiar o link" showLabel size="sm" variant="secondary" className="@5xl:hidden" />
              </div>
            </header>

            <figure className="m-0 flex flex-col gap-2">
              <img
                src={featured.photo.src}
                width={featured.photo.width}
                height={featured.photo.height}
                alt={featured.photo.alt}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full rounded-xl bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10"
              />
              <figcaption className="text-xs text-fg-subtle">Na cafeteria da Camila, o caixa é conferido todo dia antes de fechar.</figcaption>
            </figure>

            <TableOfContents items={toc} container={container} offset={72} title="Neste artigo" collapsible className="sticky top-3 z-10 shadow-sm @5xl:hidden" />

            <div className="flex flex-col gap-10">
              {articleSections.map((s) => (
                <section key={s.key} aria-labelledby={`${base}-${s.key}`} className="flex flex-col gap-4">
                  <h2 id={`${base}-${s.key}`} className="text-xl font-semibold tracking-tight text-balance">
                    {s.title}
                  </h2>
                  {s.body.map((block, i) =>
                    Array.isArray(block) ? (
                      <ul key={i} className="flex flex-col gap-2 pl-1">
                        {block.map((item) => (
                          <li key={item} className="flex gap-3 text-base leading-relaxed text-fg-muted">
                            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p key={i} className="text-base leading-relaxed text-fg-muted">
                        {block}
                      </p>
                    ),
                  )}
                </section>
              ))}
            </div>

            <ArticleFeedback />
          </div>

          <aside aria-label="Sumário e compartilhamento" className="hidden @5xl:block">
            <div className="sticky top-10 flex flex-col gap-6">
              <TableOfContents items={toc} container={container} offset={32} title="Neste artigo" />
              <div className="flex flex-col items-start gap-2 border-t border-border pt-5">
                <span className="text-xs text-fg-subtle">Gostou? Mande para quem precisa.</span>
                <CopyButton value={articleLink} label="Copiar o link" showLabel size="sm" variant="secondary" />
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Paged grid: the new page slides in from the side it comes from        */
/* ---------------------------------------------------------------------- */

const PER_PAGE = 6
const pageCount = Math.ceil(articles.length / PER_PAGE)

const slide: Variants = {
  enter: (dir: number) => ({ x: dir * 48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -48, opacity: 0 }),
}

/** Every article in a grid of cards, four pages of six with numbered pages. */
export function BlogPaged() {
  const base = useId()
  const [page, setPage] = useState(1)
  const [dir, setDir] = useState(1)
  const title = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const first = (page - 1) * PER_PAGE
  const items = articles.slice(first, first + PER_PAGE)

  const go = (p: number) => {
    if (p === page) return
    setDir(p > page ? 1 : -1)
    setPage(p)
    moved.current = true
  }

  // A new page: focus goes to the grid's title, and the title comes into view if it had scrolled away.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const h = title.current
    if (!h) return
    h.focus({ preventScroll: true })
    const box = scrollParent(h)
    const top = box ? box.getBoundingClientRect().top : 0
    if (h.getBoundingClientRect().top < top + 8) scrollToElement(h, 24)
  }, [page])

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <div className="flex flex-col gap-3">
          <span className="inscription text-fg-subtle">Arquivo do blog</span>
          <h2 ref={title} id={`${base}-title`} tabIndex={-1} className="text-2xl font-semibold tracking-tight text-balance">
            Todos os artigos
          </h2>
          <p className="max-w-2xl text-base text-fg-muted">
            {articles.length} artigos sobre finanças, vendas, gestão e impostos para pequenos negócios, do mais novo ao mais antigo.
          </p>
        </div>

        <div className="relative -mx-2 overflow-x-clip px-2 py-1">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.ul
              key={page}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              aria-label={`Artigos da página ${page}`}
              className="grid gap-5 @2xl:grid-cols-2 @4xl:grid-cols-3"
            >
              {items.map((a) => (
                <li key={a.id} className="flex">
                  <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
                    <div className="overflow-hidden">
                      <img
                        src={a.photo.src}
                        width={a.photo.width}
                        height={a.photo.height}
                        alt={a.photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10 transition-transform duration-300 ease-standard group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inscription text-fg-subtle">{themeLabel[a.theme]}</span>
                        <span className="text-xs text-fg-subtle tabular-nums">{a.minutes} min de leitura</span>
                      </div>
                      <h3 className="text-base font-semibold tracking-tight">
                        <a href="#" onClick={stay} className="after:absolute after:inset-0 focus-visible:outline-none">
                          {a.title}
                        </a>
                      </h3>
                      <p className="line-clamp-2 text-sm text-fg-muted">{a.summary}</p>
                      <p className="mt-auto flex items-center gap-2 pt-3 text-xs text-fg-subtle tabular-nums">
                        <AuthorPhoto id={a.author} />
                        <span className="min-w-0 truncate text-fg-muted">{authors[a.author].name}</span>
                        <span aria-hidden>·</span>
                        <time dateTime={isoDate(a.date)}>{a.date}</time>
                      </p>
                    </div>
                  </article>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-border pt-6 @xl:flex-row @xl:justify-between">
          <p aria-live="polite" className="text-sm text-fg-muted tabular-nums">
            Página {page} de {pageCount}
            <span className="text-fg-subtle">
              {' '}
              · artigos {first + 1} a {first + items.length} de {articles.length}
            </span>
          </p>
          <Pagination page={page} pageCount={pageCount} onPageChange={go} />
        </div>
      </div>
    </section>
  )
}

/**
 * Blog sections in three variations: the front page with a featured article
 * and a searchable index, an article page with reading progress and a table of
 * contents that follows, and a paged grid that slides between pages.
 */
export default function BlogSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'indice', label: 'Destaque e índice', description: 'Artigo em destaque acima do índice, com busca, temas com contagem e Carregar mais.', Component: BlogIndex },
        { id: 'artigo', label: 'Artigo', description: 'Artigo com barra de progresso de leitura, sumário que marca a seção lida, cópia do link e uma pergunta sobre a utilidade.', Component: BlogArticle },
        { id: 'paginas', label: 'Grade paginada', description: 'Grade de artigos em quatro páginas: a página nova entra pelo lado de onde veio e o foco volta ao título.', Component: BlogPaged },
      ]}
    />
  )
}
