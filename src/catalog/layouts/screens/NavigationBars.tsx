import { useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  BookOpen01Icon,
  Briefcase01Icon,
  Building03Icon,
  Calculator01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ChartLineData01Icon,
  DeliveryTruck01Icon,
  Folder01Icon,
  HelpCircleIcon,
  Home01Icon,
  Image01Icon,
  Invoice01Icon,
  Message01Icon,
  MoreHorizontalIcon,
  Mortarboard01Icon,
  News01Icon,
  Package01Icon,
  Restaurant01Icon,
  Search01Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  SparklesIcon,
  Store01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Avatar } from '../../components/avatar/Avatar'
import { Button, buttonClasses } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Input } from '../../components/input/Input'
import { NavigationMenu, type NavItem } from '../../components/navigation-menu/NavigationMenu'
import { Popover } from '../../components/popover/Popover'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Switch } from '../../components/switch/Switch'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { BrandMark, SectionVariants, brl, cx, scrollParent, scrollToElement, useScrollSpy } from '../sections'

/* Dados de exemplo (fictícios). O "hoje" da demo é fixo: sábado, 21/11/2026. */

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]

/* ---------------------------------------------------------------------- */
/* 1. Mega menu: the catalogue's NavigationMenu over a sample page          */
/* ---------------------------------------------------------------------- */

const glyph = (icon: IconSvgElement) => <HugeiconsIcon icon={icon} aria-hidden />

const megaItems: NavItem[] = [
  {
    id: 'produto',
    label: 'Produto',
    columns: [
      {
        title: 'Vender',
        links: [
          { label: 'Frente de caixa', href: '#frente-de-caixa', description: 'Venda no balcão com leitor de código e Pix.', icon: glyph(Store01Icon) },
          { label: 'Loja virtual', href: '#loja-virtual', description: 'O seu catálogo na internet, com o frete calculado.', icon: glyph(ShoppingBag01Icon) },
          { label: 'Pedidos e entregas', href: '#pedidos', description: 'Cada pedido acompanhado até a porta do cliente.', icon: glyph(DeliveryTruck01Icon) },
        ],
      },
      {
        title: 'Controlar',
        links: [
          { label: 'Estoque', href: '#estoque', description: 'Saiba o que está acabando antes de faltar.', icon: glyph(Package01Icon) },
          { label: 'Fluxo de caixa', href: '#fluxo-de-caixa', description: 'Entradas, saídas e o saldo de cada dia.', icon: glyph(ChartLineData01Icon) },
          { label: 'Notas fiscais', href: '#notas-fiscais', description: 'Emitidas sozinhas a cada venda.', icon: glyph(Invoice01Icon), badge: 'Novo' },
        ],
      },
    ],
    featured: {
      eyebrow: 'Novidade',
      title: 'Conciliação automática',
      description: 'O extrato do banco confere as vendas do dia sem você digitar nada.',
      cta: 'Ver como funciona',
      href: '#conciliacao',
      icon: glyph(SparklesIcon),
    },
  },
  {
    id: 'solucoes',
    label: 'Soluções',
    columns: [
      {
        title: 'Por segmento',
        links: [
          { label: 'Restaurantes e lanchonetes', href: '#restaurantes', description: 'Comandas, cardápio digital e taxa de entrega.', icon: glyph(Restaurant01Icon) },
          { label: 'Varejo', href: '#varejo', description: 'Loja física e virtual no mesmo estoque.', icon: glyph(Store01Icon) },
          { label: 'Serviços', href: '#servicos', description: 'Agenda, orçamentos e cobrança todo mês.', icon: glyph(Briefcase01Icon) },
        ],
      },
      {
        title: 'Por tamanho',
        links: [
          { label: 'Microempreendedor (MEI)', href: '#mei', description: 'O essencial para começar, sem mensalidade.', icon: glyph(UserIcon) },
          { label: 'Pequenas empresas', href: '#pequenas-empresas', description: 'Várias lojas, permissões e relatórios por unidade.', icon: glyph(Building03Icon) },
        ],
      },
    ],
    featured: {
      eyebrow: 'Caso de cliente',
      title: 'Cafeteria Grão de Ouro',
      description: 'Passou a fechar o caixa em 10 minutos depois de juntar balcão e entregas.',
      cta: 'Ler a história',
      href: '#caso-grao-de-ouro',
      // Decorative: the card text already names the café.
      image: { src: '/fotos/cafe/cafe-coado.webp', alt: '', width: 1200, height: 900 },
    },
  },
  {
    id: 'recursos',
    label: 'Recursos',
    columns: [
      {
        title: 'Aprender',
        links: [
          { label: 'Central de ajuda', href: '#ajuda', description: 'Respostas passo a passo para as dúvidas comuns.', icon: glyph(HelpCircleIcon) },
          { label: 'Blog', href: '#blog', description: 'Gestão, impostos e vendas em linguagem simples.', icon: glyph(News01Icon) },
          { label: 'Cursos gratuitos', href: '#cursos', description: 'Aulas curtas para pôr a loja em ordem.', icon: glyph(Mortarboard01Icon) },
        ],
      },
      {
        title: 'Comunidade',
        links: [
          { label: 'Eventos', href: '#eventos', description: 'Encontros com outros donos de negócio.', icon: glyph(Calendar03Icon) },
          { label: 'Contadores parceiros', href: '#contadores', description: 'Escritórios que já atendem pelo Jacarandá.', icon: glyph(Calculator01Icon) },
        ],
      },
    ],
    featured: {
      eyebrow: 'Guia gratuito',
      title: 'Fechamento do mês sem susto',
      description: 'Um roteiro de 12 passos para conferir caixa, estoque e impostos.',
      cta: 'Baixar o guia',
      href: '#guia-fechamento',
      icon: glyph(BookOpen01Icon),
    },
  },
  { id: 'precos', label: 'Preços', href: '#precos' },
]

/** Every destination in the menu, to say in plain words what was chosen. */
const megaLinks = new Map<string, { label: string; group?: string }>()
for (const item of megaItems) {
  if (item.href) megaLinks.set(item.href, { label: item.label })
  for (const col of item.columns ?? []) for (const link of col.links) megaLinks.set(link.href, { label: link.label, group: item.label })
  if (item.featured) megaLinks.set(item.featured.href, { label: item.featured.title, group: item.label })
}

const storeStats = [
  { label: 'Vendas de hoje', value: brl(3482.9), detail: '47 vendas até as 16h' },
  { label: 'Pedidos para entregar', value: '14', detail: '5 saem antes das 18h' },
  { label: 'Itens com estoque baixo', value: '6', detail: 'Reposição sugerida para segunda' },
]

/** The catalogue's mega menu (NavigationMenu) with rich panels, opening over a sample page. */
export function NavMegaMenu() {
  const base = useId()
  const [trigger, setTrigger] = useState<'hover' | 'click'>('hover')
  const [current, setCurrent] = useState<string | undefined>(undefined)
  const [note, setNote] = useState<string | null>(null)

  const navigate = (href: string, e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setCurrent(href)
    const link = megaLinks.get(href)
    if (link) setNote(link.group ? `Você escolheu ${link.label}, no menu ${link.group}.` : `Você escolheu ${link.label}.`)
  }
  const action = (label: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setNote(`Você clicou em ${label}.`)
  }

  const hint =
    trigger === 'hover'
      ? 'Passe o mouse em Produto, Soluções ou Recursos. Pelo teclado, use Tab e a seta para baixo.'
      : 'Clique em Produto, Soluções ou Recursos para abrir o painel. Esc fecha.'

  return (
    <div className="@container flex flex-col">
      <header className="relative z-20 border-b border-border bg-background">
        <NavigationMenu
          items={megaItems}
          trigger={trigger}
          current={current}
          onNavigate={navigate}
          className="mx-auto max-w-6xl"
          brand={
            <a
              href="#"
              aria-label="Jacarandá, página inicial"
              onClick={(e) => {
                e.preventDefault()
                setCurrent(undefined)
                setNote('Você voltou para a página inicial.')
              }}
              className="rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <BrandMark name="Jacarandá" />
            </a>
          }
          actions={
            <>
              <a href="#entrar" onClick={action('Entrar')} className={buttonClasses('ghost', 'sm')}>
                Entrar
              </a>
              <a href="#comecar" onClick={action('Começar grátis')} className={buttonClasses('primary', 'sm')}>
                Começar grátis
              </a>
            </>
          }
        />
      </header>

      <section aria-labelledby={`${base}-title`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-3 pt-12 pb-14 @3xl:px-5 @3xl:pt-16">
          <div className="flex max-w-2xl flex-col items-start gap-4">
            <span className="inscription text-fg-subtle">Gestão para pequenos negócios</span>
            <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight text-balance">
              Vendas, estoque e caixa da sua loja num lugar só
            </h2>
            <p className="text-base text-fg-muted">
              Do balcão à loja virtual, cada venda baixa o estoque e entra no caixa na mesma hora. No fim do dia, você confere tudo numa tela só.
            </p>
          </div>

          <dl className="grid gap-3 @xl:grid-cols-3">
            {storeStats.map((s) => (
              <div key={s.label} className="flex flex-col gap-1 rounded-xl border border-border bg-surface p-4">
                <dt className="text-xs text-fg-muted">{s.label}</dt>
                <dd className="text-xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
                <dd className="text-xs text-fg-subtle">{s.detail}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border-strong p-4 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-6">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="inscription text-fg-subtle">Demonstração</span>
              <p aria-live="polite" className="text-sm text-fg-muted">
                {note ? (
                  `${note} Nesta demonstração, os links não saem da página.`
                ) : (
                  <>
                    <span className="@3xl:hidden">Toque em Menu para ver os grupos em sanfona e os botões de entrar.</span>
                    <span className="hidden @3xl:inline">{hint}</span>
                  </>
                )}
              </p>
            </div>
            <div className="hidden shrink-0 items-center gap-2 @3xl:flex">
              <span aria-hidden className="text-xs text-fg-subtle">
                Abrir os painéis
              </span>
              <SegmentedControl
                label="Abrir os painéis"
                size="sm"
                value={trigger}
                onValueChange={setTrigger}
                options={[
                  { value: 'hover', label: 'Ao passar o mouse' },
                  { value: 'click', label: 'Só ao clicar' },
                ]}
                className="self-start"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Condensing bar: a full-width bar that becomes a floating pill         */
/* ---------------------------------------------------------------------- */

const chapters = [
  {
    key: 'visao-geral',
    label: 'Visão geral',
    title: 'O custo de cada prato, atualizado a cada compra',
    body: [
      'O Tempero junta as notas dos fornecedores e as fichas técnicas da cozinha. Quando o preço do tomate sobe, você vê na hora quanto passou a custar a moqueca.',
      'Restaurante pequeno costuma descobrir o prejuízo só no fim do mês. Aqui, a margem de cada prato fica à vista no mesmo dia em que muda.',
    ],
  },
  {
    key: 'recursos',
    label: 'Recursos',
    title: 'Fichas técnicas que a cozinha consegue seguir',
    body: [
      'Cada receita tem ingredientes, quantidades, foto do prato montado e rendimento. A equipe consulta no tablet da cozinha, sem papel engordurado na parede.',
      'O estoque baixa sozinho a cada prato vendido, e a lista de compras da semana sai pronta, já separada por fornecedor.',
    ],
  },
  {
    key: 'precos',
    label: 'Preços',
    title: 'Um plano por restaurante, sem taxa por usuário',
    body: [
      `O plano Cozinha custa ${brl(89)} por mês e inclui fichas técnicas sem limite, estoque e lista de compras. A equipe inteira usa sem pagar a mais.`,
      'O teste é grátis por 30 dias e não pede cartão de crédito. Se não fizer sentido para você, é só não continuar: nada é cobrado.',
    ],
  },
  {
    key: 'clientes',
    label: 'Clientes',
    title: 'Quem já calcula o prato antes de pôr no cardápio',
    body: [
      'O Bistrô Maré Cheia, em Salvador, descobriu que três pratos davam prejuízo e ajustou as porções sem mexer no preço. A margem subiu 9 pontos em dois meses.',
      'A Lanchonete Pé de Serra, em Caruaru, usa as fichas para treinar quem chega: um cozinheiro novo faz o cardápio inteiro já na primeira semana.',
    ],
  },
  {
    key: 'perguntas',
    label: 'Perguntas',
    title: 'Dúvidas de quem está começando',
    body: [
      'Preciso digitar as notas? Não: tire uma foto da nota ou encaminhe o arquivo do fornecedor, e os preços entram sozinhos.',
      'Funciona sem internet? A cozinha continua consultando as fichas, e o que mudar é sincronizado quando a conexão voltar.',
    ],
  },
]

/** A sample page whose bar shrinks into a centred pill after the top, marking the section being read. */
export function NavCondensing() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLSpanElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [condensed, setCondensed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const ids = useMemo(() => chapters.map((c) => `${base}-${c.key}`), [base])
  const [active, setActive] = useScrollSpy(ids)
  const activeChapter = chapters[Math.max(0, ids.indexOf(active))]
  const menuId = `${base}-menu`

  // The mark at the top of the page: once it scrolls out of the box, the bar condenses.
  useEffect(() => {
    const mark = markRef.current
    if (!mark) return
    const io = new IntersectionObserver(([entry]) => setCondensed(!entry.isIntersecting), { root: scrollParent(mark) })
    io.observe(mark)
    return () => io.disconnect()
  }, [])

  // The section menu closes when the bar changes shape and on a press outside it.
  useEffect(() => setMenuOpen(false), [condensed])
  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!menuRef.current?.contains(target) && !toggleRef.current?.contains(target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [menuOpen])

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setActive(id)
    setMenuOpen(false)
    const section = document.getElementById(id)
    scrollToElement(section)
    // Like a real anchor: focus lands on the section, so Tab continues from there.
    section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Escape' || !menuOpen) return
    e.stopPropagation()
    setMenuOpen(false)
    toggleRef.current?.focus()
  }
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null
    if (menuOpen && next && !e.currentTarget.contains(next)) setMenuOpen(false)
  }

  const layout = reduce ? false : 'position'

  return (
    <div ref={rootRef} className="@container relative flex flex-col">
      <span ref={markRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" />

      <div className={cx('sticky z-30 flex justify-center', condensed ? 'pointer-events-none top-3 mb-3 h-11 px-3' : 'top-0 h-14')}>
        <motion.nav
          layout={!reduce}
          transition={{ duration: 0.32, ease }}
          aria-label="Seções da página"
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          style={{ borderRadius: condensed ? 22 : 0 }}
          className={cx(
            'pointer-events-auto relative flex min-w-0 items-center',
            condensed
              ? 'h-11 max-w-full gap-2 border border-border-strong bg-surface-overlay pr-1.5 pl-3 shadow-lg'
              : 'h-14 w-full gap-3 border-b border-border bg-background px-4 @2xl:gap-5 @3xl:px-8',
          )}
        >
          <motion.a
            layout={layout}
            href="#"
            aria-label="Tempero, voltar ao início"
            onClick={(e) => {
              e.preventDefault()
              setMenuOpen(false)
              scrollToElement(rootRef.current, 0)
            }}
            className="flex shrink-0 items-center gap-2 rounded-md text-sm font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span aria-hidden className="size-5 rounded-md bg-primary" />
            <span className="hidden @md:inline">Tempero</span>
          </motion.a>

          <motion.ul layout={layout} className="relative isolate hidden items-center gap-0.5 @2xl:flex">
            {chapters.map((c, i) => {
              const id = ids[i]
              const on = active === id
              return (
                <li key={c.key}>
                  <a
                    href={`#${id}`}
                    aria-current={on ? 'true' : undefined}
                    onClick={go(id)}
                    className={cx(
                      'relative inline-flex h-control-md items-center rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150',
                      'focus-visible:outline-2 focus-visible:outline-ring',
                      on ? 'text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {on && (
                      <motion.span
                        layoutId={`${base}-spy`}
                        aria-hidden
                        transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.35 }}
                        className="absolute inset-0 -z-10 rounded-full bg-muted"
                      />
                    )}
                    {c.label}
                  </a>
                </li>
              )
            })}
          </motion.ul>

          {/* Narrow layouts: the links move into a menu inside the bar. */}
          <motion.button
            layout={layout}
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? menuId : undefined}
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-control-md min-w-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-fg transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring @2xl:hidden"
          >
            <span className="sr-only">Seções da página. Atual:</span>
            <span className="truncate">{activeChapter.label}</span>
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              aria-hidden
              className={cx('size-3.5 shrink-0 text-fg-subtle transition-transform duration-200 motion-reduce:transition-none', menuOpen && 'rotate-180')}
            />
          </motion.button>

          <motion.div layout={layout} className={cx('shrink-0', !condensed && 'ml-auto')}>
            <Button
              size="sm"
              onClick={() => {
                setActive(ids[2])
                setMenuOpen(false)
                scrollToElement(document.getElementById(ids[2]))
              }}
            >
              Testar grátis
            </Button>
          </motion.div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                key="menu"
                ref={menuRef}
                id={menuId}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: reduce ? 0 : 0.16 }}
                className={cx('surface-overlay absolute top-full mt-2 rounded-xl p-1 @2xl:hidden', condensed ? 'inset-x-0' : 'inset-x-3')}
              >
                <ul className="flex flex-col">
                  {chapters.map((c, i) => {
                    const on = active === ids[i]
                    return (
                      <li key={c.key}>
                        <a
                          href={`#${ids[i]}`}
                          aria-current={on ? 'true' : undefined}
                          onClick={go(ids[i])}
                          className={cx(
                            'flex h-10 items-center justify-between gap-2 rounded-lg px-3 text-sm transition-colors hover:bg-muted hover:text-fg',
                            'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                            on ? 'font-medium text-fg' : 'text-fg-muted',
                          )}
                        >
                          {c.label}
                          {on && <span aria-hidden className="size-1.5 rounded-full bg-primary" />}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </div>

      <div>
        {chapters.map((c, i) => (
          <section key={c.key} id={ids[i]} aria-labelledby={`${ids[i]}-title`} className={cx('border-b border-border last:border-b-0', i % 2 === 1 && 'bg-background-subtle')}>
            <div className="mx-auto flex min-h-96 max-w-3xl flex-col justify-center gap-4 px-4 py-16 @3xl:px-8">
              <span className="inscription text-fg-subtle">
                {String(i + 1).padStart(2, '0')} · {c.label}
              </span>
              <h2 id={`${ids[i]}-title`} tabIndex={-1} className="text-2xl font-semibold tracking-tight text-balance focus:outline-none">
                {c.title}
              </h2>
              {c.body.map((p) => (
                <p key={p.slice(0, 24)} className="text-base text-fg-muted">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <footer className="border-t border-border px-4 pt-12 pb-40 text-center text-xs text-fg-subtle">© 2026 Tempero. Feito em Belo Horizonte (MG).</footer>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Dock: app icons that grow near the pointer, over a sample desktop     */
/* ---------------------------------------------------------------------- */

type AppId = 'inicio' | 'busca' | 'mensagens' | 'agenda' | 'arquivos' | 'fotos' | 'ajustes'
interface DockApp {
  id: AppId
  label: string
  icon: IconSvgElement
}

const dockApps: DockApp[] = [
  { id: 'inicio', label: 'Início', icon: Home01Icon },
  { id: 'busca', label: 'Busca', icon: Search01Icon },
  { id: 'mensagens', label: 'Mensagens', icon: Message01Icon },
  { id: 'agenda', label: 'Agenda', icon: Calendar03Icon },
  { id: 'arquivos', label: 'Arquivos', icon: Folder01Icon },
  { id: 'fotos', label: 'Fotos', icon: Image01Icon },
  { id: 'ajustes', label: 'Ajustes', icon: Settings01Icon },
]
/** Apps that fit in the phone bar; the rest go under "Mais". */
const BAR_ITEMS = 4
const DOCK_REST = 40
const DOCK_MAX = 64
const DOCK_RANGE = 140
const DOCK_SPRING = { mass: 0.1, stiffness: 170, damping: 14 }

/** Toolbar keys (WAI-ARIA): ← → move between the items, Home and End jump to the ends. */
function rove(e: KeyboardEvent<HTMLElement>, onMove: (index: number) => void) {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-dock-item]')]
  const i = items.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  const last = items.length - 1
  const next =
    e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
  if (next < 0) return
  e.preventDefault()
  onMove(next)
  items[next].focus()
}

function DockIcon({
  app,
  mouseX,
  open,
  tabStop,
  onOpen,
  onFocus,
}: {
  app: DockApp
  mouseX: MotionValue<number>
  open: boolean
  tabStop: boolean
  onOpen: () => void
  onFocus: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  /** Distance from the pointer to the centre of this icon; Infinity while the pointer is away. */
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect()
    return r && Number.isFinite(x) ? x - (r.left + r.width / 2) : Infinity
  })
  const target = useTransform(distance, [-DOCK_RANGE, 0, DOCK_RANGE], [DOCK_REST, DOCK_MAX, DOCK_REST])
  const size = useSpring(target, DOCK_SPRING)

  return (
    <motion.div ref={ref} style={{ width: size, height: size }} className="relative shrink-0">
      <Tooltip content={app.label}>
        <button
          type="button"
          data-dock-item
          data-app={app.id}
          aria-label={app.label}
          aria-current={open ? 'true' : undefined}
          tabIndex={tabStop ? 0 : -1}
          onClick={onOpen}
          onFocus={onFocus}
          className="grid size-full place-items-center rounded-[28%] border border-border-strong bg-surface-elevated text-fg shadow-sm transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={app.icon} className="size-[46%]" aria-hidden />
        </button>
      </Tooltip>
      {open && <span aria-hidden className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-fg" />}
    </motion.div>
  )
}

const messages = [
  { name: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', text: 'Mandei a planilha do orçamento revisada.', time: '09:12' },
  { name: 'Camila Rocha', photo: '/fotos/pessoas/camila.webp', text: 'Consegue revisar a apresentação até segunda?', time: '08:47' },
  { name: 'Lucas Martins', photo: '/fotos/pessoas/lucas.webp', text: 'Fechado: almoço na terça, às 12:30.', time: 'Ontem' },
]
const todayEvents = [
  { time: '10:00', title: 'Reunião com a contadora', place: 'Por videochamada' },
  { time: '14:30', title: 'Entrega das encomendas de Natal', place: 'Rua das Flores, 120' },
  { time: '19:00', title: 'Jantar de aniversário da Beatriz', place: 'Restaurante Sabor da Terra' },
]
const recentFiles = [
  { name: 'Orçamento de dezembro.xlsx', size: '48 KB', date: '20/11/2026' },
  { name: 'Contrato da Padaria Trigo Bom.pdf', size: '1,2 MB', date: '18/11/2026' },
  { name: 'Logo nova.png', size: '320 KB', date: '17/11/2026' },
  { name: 'Fotos do evento.zip', size: '86 MB', date: '14/11/2026' },
]
const albumPhotos = [
  { src: '/fotos/viagens/lencois-maranhenses-p.webp', width: 640, height: 360, alt: 'Lagoa entre as dunas dos Lençóis Maranhenses' },
  { src: '/fotos/lugares/recife-mar.webp', width: 1600, height: 400, alt: 'Mar e quebra-mar em Recife' },
  { src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta de pães franceses' },
  { src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passado no coador' },
]
const searchable = [
  { kind: 'Arquivo', label: 'Orçamento de dezembro.xlsx' },
  { kind: 'Arquivo', label: 'Contrato da Padaria Trigo Bom.pdf' },
  { kind: 'Contato', label: 'Rafael Lima' },
  { kind: 'Contato', label: 'Camila Rocha' },
  { kind: 'Compromisso', label: 'Reunião com a contadora, hoje às 10:00' },
  { kind: 'Foto', label: 'Lençóis Maranhenses' },
]
const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function SearchApp() {
  const [query, setQuery] = useState('')
  const q = plain(query.trim())
  const results = searchable.filter((i) => plain(i.label).includes(q) || plain(i.kind).includes(q))
  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        aria-label="Buscar no computador"
        placeholder="Arquivos, contatos, compromissos…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
      />
      <p aria-live="polite" className="text-xs text-fg-subtle">
        {results.length ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}` : ''}
      </p>
      {results.length ? (
        <ul className="flex flex-col divide-y divide-border">
          {results.map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 truncate">{r.label}</span>
              <span className="shrink-0 text-xs text-fg-subtle">{r.kind}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          variant="inline"
          title="Nada encontrado."
          description={`Confira a grafia de “${query.trim()}” ou busque outra palavra.`}
          actions={
            <Button size="sm" variant="ghost" onClick={() => setQuery('')}>
              Limpar a busca
            </Button>
          }
        />
      )}
    </div>
  )
}

function MessagesApp() {
  const [unread, setUnread] = useState(2)
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border">
        {messages.map((m, i) => (
          <li key={m.name} className="flex items-center gap-3 py-2.5">
            <Avatar name={m.name} src={m.photo} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 text-sm font-medium">
                {m.name}
                {i < unread && (
                  <>
                    <span aria-hidden className="size-1.5 rounded-full bg-primary" />
                    <span className="sr-only">(não lida)</span>
                  </>
                )}
              </span>
              <span className="truncate text-xs text-fg-muted">{m.text}</span>
            </span>
            <span className="shrink-0 text-2xs text-fg-subtle tabular-nums">{m.time}</span>
          </li>
        ))}
      </ul>
      <Button size="sm" variant="secondary" className="self-start" disabledReason={unread ? undefined : 'Não há mensagens novas.'} onClick={() => setUnread(0)}>
        Marcar todas como lidas
      </Button>
    </div>
  )
}

function SettingsApp({ magnify, onMagnify, reduce }: { magnify: boolean; onMagnify: (on: boolean) => void; reduce: boolean }) {
  const [quiet, setQuiet] = useState(false)
  return (
    <div className="flex flex-col gap-4">
      <Switch
        label="Ampliar os ícones perto do ponteiro"
        description={reduce ? 'Desligado porque o movimento reduzido está ativo.' : 'Com o mouse sobre a doca, os ícones vizinhos crescem.'}
        checked={magnify && !reduce}
        disabled={reduce}
        onCheckedChange={onMagnify}
      />
      <Switch
        label="Não perturbe"
        description={quiet ? 'Notificações silenciadas até as 18:00.' : 'Silencia as notificações até o fim da tarde.'}
        checked={quiet}
        onCheckedChange={setQuiet}
      />
    </div>
  )
}

function AppContent({
  id,
  onOpen,
  magnify,
  onMagnify,
  reduce,
}: {
  id: AppId
  onOpen: (id: AppId) => void
  magnify: boolean
  onMagnify: (on: boolean) => void
  reduce: boolean
}) {
  switch (id) {
    case 'inicio':
      return (
        <div className="flex flex-col gap-3">
          <p className="text-base font-medium">Bom dia, Ana.</p>
          <p className="text-sm text-fg-muted">Sábado, 21/11/2026. Os atalhos do dia:</p>
          <ul className="grid gap-2 @sm:grid-cols-3">
            {(
              [
                { app: 'mensagens', label: '2 mensagens novas', icon: Message01Icon },
                { app: 'agenda', label: '3 compromissos hoje', icon: Calendar03Icon },
                { app: 'arquivos', label: '4 arquivos recentes', icon: Folder01Icon },
              ] as const
            ).map((s) => (
              <li key={s.app}>
                <button
                  type="button"
                  onClick={() => onOpen(s.app)}
                  className="flex w-full flex-col items-start gap-2 rounded-lg border border-border bg-surface p-3 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon icon={s.icon} className="size-4 text-fg-muted" aria-hidden />
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'busca':
      return <SearchApp />
    case 'mensagens':
      return <MessagesApp />
    case 'agenda':
      return (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-fg-muted">Sábado, 21/11/2026</p>
          <ol className="flex flex-col gap-2">
            {todayEvents.map((ev) => (
              <li key={ev.time} className="flex gap-3 rounded-lg border border-border bg-surface p-2.5">
                <span className="w-11 shrink-0 text-sm font-medium tabular-nums">{ev.time}</span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm">{ev.title}</span>
                  <span className="text-xs text-fg-subtle">{ev.place}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )
    case 'arquivos':
      return (
        <ul className="flex flex-col divide-y divide-border">
          {recentFiles.map((f) => (
            <li key={f.name} className="flex items-center gap-3 py-2 text-sm">
              <HugeiconsIcon icon={Folder01Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="shrink-0 text-xs text-fg-subtle tabular-nums">
                {f.size} · {f.date}
              </span>
            </li>
          ))}
        </ul>
      )
    case 'fotos':
      return (
        <ul className="grid grid-cols-2 gap-2">
          {albumPhotos.map((p) => (
            <li key={p.src}>
              <img src={p.src} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" className="aspect-video w-full rounded-md bg-muted object-cover" />
            </li>
          ))}
        </ul>
      )
    case 'ajustes':
      return <SettingsApp magnify={magnify} onMagnify={onMagnify} reduce={reduce} />
  }
}

/** A sample desktop with a dock whose icons grow near the pointer; each opens a small window. A bottom bar on phones. */
export function NavDock() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(Infinity)
  const [openId, setOpenId] = useState<AppId | null>('inicio')
  const [magnify, setMagnify] = useState(true)
  const [dockStop, setDockStop] = useState(0)
  const [barStop, setBarStop] = useState(0)
  const [moreOpen, setMoreOpen] = useState(false)
  const zoom = magnify && !reduce
  const openApp = dockApps.find((a) => a.id === openId) ?? null
  const hiddenOpen = !!openApp && dockApps.indexOf(openApp) >= BAR_ITEMS

  useEffect(() => {
    if (!zoom) mouseX.set(Infinity)
  }, [zoom, mouseX])

  const close = () => {
    const id = openId
    setOpenId(null)
    // Focus goes back to that app in whichever bar is on screen (or to "Mais" on phones).
    requestAnimationFrame(() => {
      const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-app]') ?? [])].filter((el) => el.offsetParent !== null)
      ;(items.find((el) => el.dataset.app === id) ?? items.find((el) => el.dataset.app === 'mais'))?.focus()
    })
  }

  const barButton = (on: boolean) =>
    cx(
      'relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-2xs font-medium transition-colors',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
      on ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted hover:text-fg',
    )

  return (
    <div ref={rootRef} className="@container flex flex-col">
      <div className="relative isolate flex h-[560px] flex-col overflow-hidden bg-background">
        <img
          src="/fotos/viagens/lencois-maranhenses.webp"
          width={1600}
          height={900}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <span aria-hidden className="absolute inset-0 -z-10 bg-background/35" />
        <h2 className="sr-only">Área de trabalho de exemplo</h2>

        <div className="flex h-8 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/85 px-3 text-xs text-fg-muted">
          <span className="truncate font-medium text-fg">{openApp?.label ?? 'Área de trabalho'}</span>
          <span className="shrink-0 tabular-nums">sáb., 21/11/2026 · 09:41</span>
        </div>

        <div className="relative flex min-h-0 flex-1 items-start justify-center p-3 @3xl:items-center @3xl:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {openApp ? (
              <motion.section
                key={openApp.id}
                aria-labelledby={`${base}-${openApp.id}`}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 4 }}
                transition={{ duration: reduce ? 0 : 0.18, ease }}
                onKeyDown={(e) => {
                  if (e.key !== 'Escape') return
                  e.stopPropagation()
                  close()
                }}
                className="@container flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-xl border border-border-strong bg-surface-overlay shadow-xl"
              >
                <header className="flex h-10 shrink-0 items-center gap-2 border-b border-border pr-1.5 pl-3">
                  <HugeiconsIcon icon={openApp.icon} className="size-4 text-fg-muted" aria-hidden />
                  <h3 id={`${base}-${openApp.id}`} className="text-sm font-semibold">
                    {openApp.label}
                  </h3>
                  <Tooltip content={`Fechar ${openApp.label}`}>
                    <Button size="icon-sm" variant="ghost" aria-label={`Fechar ${openApp.label}`} onClick={close} className="ml-auto">
                      <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                    </Button>
                  </Tooltip>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto p-4">
                  <AppContent id={openApp.id} onOpen={setOpenId} magnify={magnify} onMagnify={setMagnify} reduce={reduce} />
                </div>
              </motion.section>
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.18 }}
                className="self-center rounded-full border border-border bg-surface-overlay px-4 py-2 text-sm text-fg-muted shadow-sm"
              >
                Nenhum aplicativo aberto. Escolha um na doca.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 justify-center @3xl:pb-4">
          {/* Wide layouts: the dock. */}
          <div
            role="toolbar"
            aria-label="Aplicativos"
            onPointerMove={(e) => {
              if (zoom && e.pointerType === 'mouse') mouseX.set(e.clientX)
            }}
            onPointerLeave={() => mouseX.set(Infinity)}
            onKeyDown={(e) => rove(e, setDockStop)}
            className="hidden h-[62px] items-end gap-2 rounded-2xl border border-border-strong bg-surface-overlay px-2.5 pb-2.5 shadow-lg @3xl:flex"
          >
            {dockApps.map((app, i) => (
              <DockIcon
                key={app.id}
                app={app}
                mouseX={mouseX}
                open={openId === app.id}
                tabStop={dockStop === i}
                onOpen={() => setOpenId(app.id)}
                onFocus={() => setDockStop(i)}
              />
            ))}
          </div>

          {/* Narrow layouts: a bottom bar with four apps and "Mais". */}
          <div
            role="toolbar"
            aria-label="Aplicativos"
            onKeyDown={(e) => rove(e, setBarStop)}
            className="flex w-full items-stretch gap-0.5 border-t border-border-strong bg-surface-overlay px-1.5 pt-1.5 pb-2 @3xl:hidden"
          >
            {dockApps.slice(0, BAR_ITEMS).map((app, i) => {
              const on = openId === app.id
              return (
                <button
                  key={app.id}
                  type="button"
                  data-dock-item
                  data-app={app.id}
                  aria-current={on ? 'true' : undefined}
                  tabIndex={barStop === i ? 0 : -1}
                  onFocus={() => setBarStop(i)}
                  onClick={() => setOpenId(app.id)}
                  className={barButton(on)}
                >
                  <HugeiconsIcon icon={app.icon} className="size-5" aria-hidden />
                  <span className="max-w-full truncate">{app.label}</span>
                </button>
              )
            })}
            <Popover
              label="Mais aplicativos"
              side="top"
              align="end"
              open={moreOpen}
              onOpenChange={setMoreOpen}
              className="w-64"
              content={(closeMore) => (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium text-fg-muted">Mais aplicativos</p>
                  <ul className="grid grid-cols-3 gap-1.5">
                    {dockApps.slice(BAR_ITEMS).map((app) => {
                      const on = openId === app.id
                      return (
                        <li key={app.id}>
                          <button
                            type="button"
                            aria-current={on ? 'true' : undefined}
                            onClick={() => {
                              setOpenId(app.id)
                              closeMore()
                            }}
                            className={cx(
                              'flex w-full flex-col items-center gap-1.5 rounded-lg px-1 py-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                              on ? 'bg-muted font-medium text-fg' : 'text-fg-muted hover:bg-muted hover:text-fg',
                            )}
                          >
                            <HugeiconsIcon icon={app.icon} className="size-5" aria-hidden />
                            {app.label}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            >
              <button
                type="button"
                data-dock-item
                data-app="mais"
                tabIndex={barStop === BAR_ITEMS ? 0 : -1}
                onFocus={() => setBarStop(BAR_ITEMS)}
                className={barButton(hiddenOpen)}
              >
                <HugeiconsIcon icon={MoreHorizontalIcon} className="size-5" aria-hidden />
                <span>Mais</span>
                {hiddenOpen && <span className="sr-only">, {openApp?.label} aberto</span>}
              </button>
            </Popover>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Navigation bars: the catalogue's mega menu over a sample page, a bar that
 * condenses into a floating pill and follows the section being read, and a
 * dock of app icons that grow near the pointer.
 */
export default function NavigationBarsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'menu-amplo', label: 'Menu amplo', description: 'Menu do catálogo com painéis de links, ícones e destaque, que abrem ao passar o mouse ou ao clicar por cima da página.', Component: NavMegaMenu },
        { id: 'pilula', label: 'Barra em pílula', description: 'Ao rolar a página de exemplo, a barra encolhe para uma pílula flutuante que marca a seção lida e leva até cada seção.', Component: NavCondensing },
        { id: 'doca', label: 'Doca com ampliação', description: 'Doca de aplicativos cujos ícones crescem perto do ponteiro; cada um abre uma janela. No celular, barra inferior com Mais.', Component: NavDock },
      ]}
    />
  )
}
