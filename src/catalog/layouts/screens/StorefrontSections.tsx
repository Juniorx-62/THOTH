import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  GiftIcon,
  Notification03Icon,
  ShoppingBag01Icon,
  Tag01Icon,
  Tick02Icon,
  TruckIcon,
  UndoIcon,
} from '@hugeicons/core-free-icons'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, Input } from '../../components/input/Input'
import { NumberField } from '../../components/number-field/NumberField'
import { Popover } from '../../components/popover/Popover'
import { Progress } from '../../components/progress/Progress'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Select } from '../../components/select/Select'
import { Switch } from '../../components/switch/Switch'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { BrandMark, RollingNumber, SectionHeading, SectionVariants, brl, cx } from '../sections'

/* Dados de exemplo (fictícios): a loja Maré, os produtos e os estoques. */
const BRAND = 'Maré'
const FREE_SHIPPING = 299
const SHIPPING = 24.9
const COUPON = 'BEMVINDO10'
const RESTOCK = '05/12/2026'

const SIZES = ['PP', 'P', 'M', 'G', 'GG'] as const
type Size = (typeof SIZES)[number]
type Category = 'roupas' | 'acessorios' | 'casa'

interface Product {
  id: string
  name: string
  category: Category
  price: number
  image: string
  width: number
  height: number
  /** Small square photo for the bag. */
  thumb: string
  alt: string
  /** Clothes: units per size. */
  sizes?: Record<Size, number>
  /** Everything else: units in stock. */
  stock?: number
  isNew?: boolean
}

const P = '/fotos/produtos/'
const products: Product[] = [
  { id: 'camiseta-azul', name: 'Camiseta Essencial Azul-anil', category: 'roupas', price: 129.9, image: `${P}camiseta-azul-anil-frente.webp`, width: 1000, height: 1000, thumb: `${P}camiseta-azul-anil-frente-p.webp`, alt: 'Camiseta azul-anil estendida, vista de frente', sizes: { PP: 0, P: 4, M: 9, G: 2, GG: 3 } },
  { id: 'camiseta-areia', name: 'Camiseta Essencial Areia', category: 'roupas', price: 129.9, image: `${P}camiseta-areia-frente.webp`, width: 1000, height: 1000, thumb: `${P}camiseta-areia-frente-p.webp`, alt: 'Camiseta cor de areia estendida, vista de frente', sizes: { PP: 2, P: 5, M: 0, G: 6, GG: 1 } },
  { id: 'mochila', name: 'Mochila Trilha 25 L', category: 'acessorios', price: 289.9, image: `${P}mochila.webp`, width: 600, height: 450, thumb: `${P}mochila-p.webp`, alt: 'Mochila verde-escura com bolso frontal', stock: 6 },
  { id: 'camiseta-cinza', name: 'Camiseta Essencial Cinza mescla', category: 'roupas', price: 119.9, image: `${P}camiseta-cinza-frente.webp`, width: 1000, height: 1000, thumb: `${P}camiseta-cinza-frente-p.webp`, alt: 'Camiseta cinza mescla estendida, vista de frente', sizes: { PP: 3, P: 8, M: 12, G: 7, GG: 0 } },
  { id: 'oculos', name: 'Óculos de sol Horizonte', category: 'acessorios', price: 199.9, image: `${P}oculos-de-sol.webp`, width: 600, height: 450, thumb: `${P}oculos-de-sol-p.webp`, alt: 'Óculos de sol redondos de armação dourada', stock: 11 },
  { id: 'camiseta-ampla', name: 'Camiseta Ampla Azul-anil', category: 'roupas', price: 149.9, image: `${P}camiseta-azul-anil-no-corpo.webp`, width: 1000, height: 1000, thumb: `${P}camiseta-azul-anil-no-corpo-p.webp`, alt: 'Homem vestindo a camiseta ampla azul-anil', sizes: { PP: 0, P: 3, M: 5, G: 4, GG: 2 }, isNew: true },
  { id: 'caneca', name: 'Caneca de cerâmica 350 ml', category: 'casa', price: 59.9, image: `${P}caneca.webp`, width: 600, height: 450, thumb: `${P}caneca-p.webp`, alt: 'Caneca de cerâmica sobre uma mesa de madeira', stock: 0 },
  { id: 'relogio', name: 'Relógio Clássico', category: 'acessorios', price: 349.9, image: `${P}relogio.webp`, width: 600, height: 450, thumb: `${P}relogio-p.webp`, alt: 'Relógio de mostrador branco e pulseira de couro', stock: 0 },
  { id: 'camiseta-verde', name: 'Camiseta Essencial Verde-claro', category: 'roupas', price: 129.9, image: `${P}camiseta-verde-dobrada.webp`, width: 1000, height: 1000, thumb: `${P}camiseta-verde-dobrada-p.webp`, alt: 'Camiseta verde-clara dobrada', sizes: { PP: 0, P: 0, M: 0, G: 0, GG: 0 } },
  { id: 'coador', name: 'Coador de cerâmica', category: 'casa', price: 89.9, image: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, thumb: '/fotos/cafe/cafe-coado.webp', alt: 'Café passando no coador de cerâmica', stock: 0 },
]

const inStock = (p: Product) => (p.sizes ? SIZES.some((s) => p.sizes![s] > 0) : (p.stock ?? 0) > 0)

const demoLink = { href: '#', onClick: (e: { preventDefault: () => void }) => e.preventDefault() }

/** One timer per variation, cleared when it unmounts. */
function useLater() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (ms: number, fn: () => void) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
}

/** Order number of the demo purchase: fixed, so the server and the browser agree. */
const ORDER = '#48213'

/* ---------------------------------------------------------------------- */
/* 1. Catalogue                                                             */
/* ---------------------------------------------------------------------- */

interface BagLine {
  key: string
  name: string
  detail?: string
  price: number
  qty: number
  thumb: string
}

type CategoryFilter = 'todos' | Category
const categoryLabel: Record<CategoryFilter, string> = { todos: 'Todos', roupas: 'Roupas', acessorios: 'Acessórios', casa: 'Casa' }
type Sort = 'relevancia' | 'menor' | 'maior'

/** The bag that opens from the header: what was added, the subtotal and a way to empty it. */
function BagPanel({ lines, onClear, close }: { lines: BagLine[]; onClear: () => void; close: () => void }) {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  if (!lines.length) return <p className="text-sm text-fg-muted">A sacola está vazia. Toque em Adicionar ou escolha um tamanho num produto.</p>
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">Na sacola</p>
      <ul className="flex max-h-60 flex-col divide-y divide-border overflow-y-auto">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-3 py-2 text-sm">
            <img src={l.thumb} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-md bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{l.name}</span>
              <span className="text-xs text-fg-subtle">
                {l.detail ? `${l.detail} · ` : ''}
                {l.qty} × {brl(l.price)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-border pt-3 text-sm font-semibold">
        <span>Subtotal</span>
        <span className="tabular-nums">{brl(total)}</span>
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" className="flex-1" onClick={close}>
          Continuar comprando
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            onClear()
            close()
          }}
        >
          Esvaziar
        </Button>
      </div>
    </div>
  )
}

/** Store front: categories with counts, sorting, an in-stock switch, quick buy with sizes and a bag counter that speaks. */
export function StoreCatalog() {
  const base = useId()
  const [category, setCategory] = useState<CategoryFilter>('todos')
  const [sort, setSort] = useState<Sort>('relevancia')
  const [onlyStock, setOnlyStock] = useState(false)
  const [bag, setBag] = useState<BagLine[]>([])
  const [picking, setPicking] = useState<string | null>(null)
  const [added, setAdded] = useState<string | null>(null)
  const [notify, setNotify] = useState<string[]>([])
  const [news, setNews] = useState('')
  const buyButtons = useRef<Record<string, HTMLButtonElement | null>>({})
  const pickerBox = useRef<HTMLFieldSetElement>(null)
  const later = useLater()

  const stockFiltered = onlyStock ? products.filter(inStock) : products
  const count = (c: CategoryFilter) => (c === 'todos' ? stockFiltered.length : stockFiltered.filter((p) => p.category === c).length)
  const shown = useMemo(() => {
    const list = stockFiltered.filter((p) => category === 'todos' || p.category === category)
    if (sort === 'menor') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'maior') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [stockFiltered, category, sort])
  const items = bag.reduce((s, l) => s + l.qty, 0)

  const add = (p: Product, size?: Size) => {
    const key = size ? `${p.id}-${size}` : p.id
    const next = items + 1
    setBag((list) => (list.some((l) => l.key === key) ? list.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...list, { key, name: p.name, detail: size ? `Tamanho ${size}` : undefined, price: p.price, qty: 1, thumb: p.thumb }]))
    setNews(`${p.name}${size ? `, tamanho ${size},` : ''} na sacola. ${next} ${next === 1 ? 'item' : 'itens'} na sacola.`)
    setAdded(p.id)
    later(1800, () => setAdded(null))
  }

  const openPicker = (id: string) => {
    setPicking(id)
    requestAnimationFrame(() => pickerBox.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus())
  }
  const closePicker = (id: string) => {
    setPicking(null)
    requestAnimationFrame(() => buyButtons.current[id]?.focus())
  }

  const clearFilters = () => {
    setCategory('todos')
    setOnlyStock(false)
  }

  return (
    <div className="@container flex flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 @3xl:px-8">
          <BrandMark name={BRAND} />
          <span className="hidden text-sm text-fg-subtle @3xl:inline">Roupas, acessórios e casa</span>
          <div className="ml-auto">
            <Popover label="Sacola" align="end" content={(close) => <BagPanel lines={bag} onClear={() => setBag([])} close={close} />}>
              <Button variant="secondary" size="sm" leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />}>
                Sacola
                <span className={cx('min-w-5 rounded-full px-1.5 text-2xs leading-5 tabular-nums', items ? 'bg-primary text-primary-fg' : 'bg-muted text-fg-muted')}>
                  {items}
                  <span className="sr-only"> {items === 1 ? 'item' : 'itens'}</span>
                </span>
              </Button>
            </Popover>
          </div>
          <p className="sr-only" aria-live="polite">
            {news}
          </p>
        </div>
      </header>

      <section aria-labelledby={`${base}-title`} className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 @3xl:px-8">
        <div className="flex flex-col gap-1.5">
          <h2 id={`${base}-title`} className="text-2xl font-semibold tracking-tight">
            Novidades da semana
          </h2>
          <p className="text-base text-fg-muted">Peças de algodão orgânico, acessórios para o dia a dia e itens para a casa. Frete grátis a partir de {brl(FREE_SHIPPING)}.</p>
        </div>

        <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center @4xl:justify-between">
          <SegmentedControl<CategoryFilter>
            label="Categoria"
            size="sm"
            value={category}
            onValueChange={setCategory}
            className="self-start"
            options={(Object.keys(categoryLabel) as CategoryFilter[]).map((c) => ({ value: c, label: categoryLabel[c], count: count(c) }))}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Switch label="Só com estoque" checked={onlyStock} onCheckedChange={setOnlyStock} />
            <div className="flex items-center gap-2">
              <label htmlFor={`${base}-sort`} className="text-sm whitespace-nowrap text-fg-muted">
                Ordenar por
              </label>
              <Select
                id={`${base}-sort`}
                className="w-40"
                value={sort}
                onValueChange={(v) => setSort(v as Sort)}
                options={[
                  { value: 'relevancia', label: 'Relevância' },
                  { value: 'menor', label: 'Menor preço' },
                  { value: 'maior', label: 'Maior preço' },
                ]}
              />
            </div>
          </div>
        </div>
        <p className="-mt-2 text-sm text-fg-muted tabular-nums" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'produto' : 'produtos'}
          {category !== 'todos' ? ` em ${categoryLabel[category]}` : ''}
          {onlyStock ? ', só os que têm estoque' : ''}
        </p>

        {shown.length ? (
          <ul className="grid grid-cols-2 gap-3 @3xl:grid-cols-3 @3xl:gap-5 @5xl:grid-cols-4">
            {shown.map((p) => {
              const available = inStock(p)
              const isPicking = picking === p.id
              return (
                <li key={p.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="relative">
                    <img
                      src={p.image}
                      alt={p.alt}
                      width={p.width}
                      height={p.height}
                      loading="lazy"
                      decoding="async"
                      className={cx('aspect-square w-full bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10', !available && 'opacity-60 grayscale')}
                    />
                    {!available ? (
                      <StatusBadge appearance="solid" className="absolute top-2 left-2">
                        Esgotado
                      </StatusBadge>
                    ) : (
                      p.isNew && (
                        <StatusBadge tone="primary" appearance="solid" className="absolute top-2 left-2">
                          Novo
                        </StatusBadge>
                      )
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3 @3xl:p-4">
                    <h3 className="text-sm font-medium text-balance">{p.name}</h3>
                    <p className="text-sm font-semibold tabular-nums">{brl(p.price)}</p>
                    <p className="text-xs text-fg-subtle tabular-nums">{available ? `ou 3x de ${brl(p.price / 3)}` : `Volta em ${RESTOCK}`}</p>
                    <div className="mt-auto pt-2">
                      {!available ? (
                        notify.includes(p.id) ? (
                          <p className="flex min-h-control-sm items-center gap-1.5 text-xs text-success">
                            <HugeiconsIcon icon={Tick02Icon} className="size-3.5 shrink-0" aria-hidden />
                            Vamos avisar quando chegar
                          </p>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            fullWidth
                            leftIcon={<HugeiconsIcon icon={Notification03Icon} aria-hidden />}
                            aria-label={`Avise-me quando ${p.name} chegar`}
                            onClick={() => {
                              setNotify((n) => [...n, p.id])
                              setNews(`Vamos avisar por e-mail quando ${p.name} voltar ao estoque.`)
                            }}
                          >
                            Avise-me
                          </Button>
                        )
                      ) : isPicking && p.sizes ? (
                        <fieldset ref={pickerBox} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
                          <div className="flex items-center justify-between gap-2">
                            <legend className="text-xs font-medium">Escolha o tamanho</legend>
                            <Tooltip content="Cancelar">
                              <Button size="icon-sm" variant="ghost" aria-label={`Cancelar a escolha de tamanho de ${p.name}`} onClick={() => closePicker(p.id)}>
                                <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                              </Button>
                            </Tooltip>
                          </div>
                          <div
                            className="flex flex-wrap gap-1"
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') closePicker(p.id)
                            }}
                          >
                            {SIZES.map((s) => {
                              const left = p.sizes![s]
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  disabled={!left}
                                  aria-label={`Tamanho ${s}${left ? '' : ', esgotado'}`}
                                  onClick={() => {
                                    add(p, s)
                                    closePicker(p.id)
                                  }}
                                  className={cx(
                                    'grid h-control-sm min-w-9 place-items-center rounded-md border px-1.5 text-xs font-medium transition-colors',
                                    'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                                    left ? 'border-border-strong hover:border-primary hover:bg-primary/8' : 'cursor-not-allowed border-dashed border-border text-fg-subtle line-through',
                                  )}
                                >
                                  {s}
                                </button>
                              )
                            })}
                          </div>
                        </fieldset>
                      ) : (
                        <Button
                          ref={(el) => {
                            buyButtons.current[p.id] = el
                          }}
                          size="sm"
                          variant={added === p.id ? 'secondary' : 'outline'}
                          fullWidth
                          aria-label={`${p.sizes ? 'Escolher tamanho de' : 'Adicionar à sacola:'} ${p.name}`}
                          leftIcon={<HugeiconsIcon icon={added === p.id ? Tick02Icon : Add01Icon} aria-hidden />}
                          onClick={() => (p.sizes ? openPicker(p.id) : add(p))}
                        >
                          {added === p.id ? 'Na sacola' : p.sizes ? 'Tamanho' : 'Adicionar'}
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            variant="dashed"
            icon={<HugeiconsIcon icon={Tag01Icon} aria-hidden />}
            title={`Nada em estoque em ${categoryLabel[category]}`}
            description={`Os itens de ${categoryLabel[category]} voltam em ${RESTOCK}. Limpe os filtros para ver todos os produtos, inclusive os esgotados.`}
            actions={
              <Button size="sm" variant="secondary" onClick={clearFilters}>
                Limpar filtros
              </Button>
            }
          />
        )}
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Bag                                                                   */
/* ---------------------------------------------------------------------- */

const startBag: Array<BagLine & { photoWidth: number; photoHeight: number }> = [
  { key: 'camiseta-areia-P', name: 'Camiseta Essencial Areia', detail: 'Tamanho P', price: 129.9, qty: 1, thumb: `${P}camiseta-areia-frente-p.webp`, photoWidth: 240, photoHeight: 240 },
  { key: 'caneca', name: 'Caneca de cerâmica 350 ml', detail: 'Cor grafite', price: 59.9, qty: 1, thumb: `${P}caneca-p.webp`, photoWidth: 160, photoHeight: 160 },
  { key: 'coador', name: 'Coador de cerâmica', detail: 'Para 2 a 4 xícaras', price: 89.9, qty: 1, thumb: '/fotos/cafe/cafe-coado.webp', photoWidth: 1200, photoHeight: 900 },
]
type StartLine = (typeof startBag)[number]

/** The bag: quantities, remove with undo, a coupon, how much is left for free shipping and the totals; checking out confirms in place. */
export function StoreCart() {
  const base = useId()
  const [lines, setLines] = useState<StartLine[]>(startBag)
  const [removed, setRemoved] = useState<{ line: StartLine; index: number } | null>(null)
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState<string | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'paying' | 'paid'>('idle')
  const [paid, setPaid] = useState<{ total: number; items: number } | null>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const undoRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const later = useLater()

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const discount = coupon ? Math.round(subtotal * 0.1 * 100) / 100 : 0
  const goods = subtotal - discount
  const free = goods >= FREE_SHIPPING
  const shipping = free || !lines.length ? 0 : SHIPPING
  const total = goods + shipping
  const items = lines.reduce((s, l) => s + l.qty, 0)

  const setQty = (key: string, qty: number) => setLines((list) => list.map((l) => (l.key === key ? { ...l, qty } : l)))
  const remove = (index: number) => {
    const line = lines[index]
    setLines((list) => list.filter((_, i) => i !== index))
    setRemoved({ line, index })
    requestAnimationFrame(() => undoRef.current?.focus())
  }
  const undo = () => {
    if (!removed) return
    setLines((list) => {
      const next = [...list]
      next.splice(Math.min(removed.index, next.length), 0, removed.line)
      return next
    })
    setRemoved(null)
  }

  const apply = (e: FormEvent) => {
    e.preventDefault()
    const value = code.trim().toUpperCase()
    if (!value) {
      setCouponError('Digite o código do cupom.')
      codeRef.current?.focus()
      return
    }
    if (value !== COUPON) {
      setCouponError(`O cupom “${code.trim()}” não existe ou expirou. Confira as letras e os números.`)
      codeRef.current?.focus()
      return
    }
    setCouponError(null)
    setCoupon(value)
    setCode('')
  }

  const checkout = () => {
    if (status !== 'idle') return
    setStatus('paying')
    later(1300, () => {
      setPaid({ total, items })
      setStatus('paid')
      requestAnimationFrame(() => headingRef.current?.focus())
    })
  }

  const restart = () => {
    setLines(startBag)
    setRemoved(null)
    setCoupon(null)
    setCode('')
    setCouponError(null)
    setStatus('idle')
    setPaid(null)
  }

  if (status === 'paid' && paid) {
    return (
      <section aria-labelledby={`${base}-title`} className="@container grid min-h-[560px] place-items-center px-4 py-12">
        <div role="status" className="flex max-w-md flex-col items-center gap-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-success/14 text-success">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-6" aria-hidden />
          </span>
          <h2 ref={headingRef} id={`${base}-title`} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
            Pedido {ORDER} recebido
          </h2>
          <p className="text-base text-fg-muted">
            {paid.items} {paid.items === 1 ? 'item' : 'itens'} por {brl(paid.total)}. Enviamos o resumo e o código de rastreio para o seu e-mail; a entrega leva de 3 a 6 dias
            úteis.
          </p>
          <Button variant="secondary" onClick={restart}>
            Fazer outra compra
          </Button>
          <p className="text-xs text-fg-subtle">Na demonstração, nada é cobrado.</p>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-10 @3xl:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 ref={headingRef} id={`${base}-title`} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
            Sua sacola
          </h2>
          {lines.length > 0 && (
            <span className="text-sm text-fg-muted tabular-nums">
              {items} {items === 1 ? 'item' : 'itens'}
            </span>
          )}
        </div>

        <div aria-live="polite">
          {removed && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background-subtle px-3 py-2 text-sm">
              <span>{removed.line.name} saiu da sacola.</span>
              <Button ref={undoRef} size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />} onClick={undo}>
                Desfazer
              </Button>
            </div>
          )}
        </div>

        {!lines.length ? (
          <EmptyState
            variant="dashed"
            icon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />}
            title="Sua sacola está vazia"
            description="Os produtos que você escolher aparecem aqui, com o frete e o total."
            actions={<Button onClick={restart}>Voltar a ver os produtos</Button>}
          />
        ) : (
          <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:items-start">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                <Progress value={Math.min(goods, FREE_SHIPPING)} max={FREE_SHIPPING} tone={free ? 'success' : 'primary'} label={free ? 'Você ganhou frete grátis' : `Faltam ${brl(FREE_SHIPPING - goods)} para o frete grátis`} />
                <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
                  <HugeiconsIcon icon={TruckIcon} className="size-3.5 shrink-0" aria-hidden />
                  Frete grátis em compras a partir de {brl(FREE_SHIPPING)} em produtos, já com o desconto.
                </p>
              </div>

              <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
                {lines.map((l, i) => (
                  <li key={l.key} className="flex flex-col gap-3 p-4 @xl:flex-row @xl:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <img src={l.thumb} alt="" width={l.photoWidth} height={l.photoHeight} loading="lazy" decoding="async" className="size-16 shrink-0 rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <h3 className="text-sm font-medium">{l.name}</h3>
                        <p className="text-xs text-fg-subtle">{l.detail}</p>
                        <p className="text-xs text-fg-muted tabular-nums">{brl(l.price)} cada</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 @xl:justify-end">
                      <NumberField label={`Quantidade de ${l.name}`} className="w-32 [&>label]:sr-only" value={l.qty} min={1} max={10} onValueChange={(v) => setQty(l.key, v)} />
                      <span className="w-24 text-right text-sm font-semibold tabular-nums">{brl(l.price * l.qty)}</span>
                      <Tooltip content="Remover">
                        <Button size="icon" variant="ghost" aria-label={`Remover ${l.name} da sacola`} onClick={() => remove(i)}>
                          <HugeiconsIcon icon={Delete02Icon} aria-hidden />
                        </Button>
                      </Tooltip>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside aria-labelledby={`${base}-summary`} className="flex flex-col gap-4 rounded-xl border border-border-strong bg-surface-elevated p-5 shadow-sm @4xl:sticky @4xl:top-4">
              <h3 id={`${base}-summary`} className="text-md font-semibold">
                Resumo do pedido
              </h3>
              {coupon ? (
                <p className="flex items-center justify-between gap-2 rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm">
                  <span className="flex items-center gap-1.5">
                    <HugeiconsIcon icon={Tag01Icon} className="size-4 shrink-0 text-success" aria-hidden />
                    {coupon}: 10% de desconto
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => setCoupon(null)}>
                    Remover
                  </Button>
                </p>
              ) : (
                <form noValidate onSubmit={apply}>
                  <Field label="Cupom de desconto" error={couponError ?? undefined} hint={`Primeira compra? Use ${COUPON}.`}>
                    {(f) => (
                      <div className="flex gap-2">
                        <Input
                          {...f}
                          ref={codeRef}
                          value={code}
                          autoComplete="off"
                          autoCapitalize="characters"
                          spellCheck={false}
                          onChange={(e) => {
                            setCode(e.target.value)
                            if (couponError) setCouponError(null)
                          }}
                          className="flex-1 uppercase placeholder:normal-case"
                        />
                        <Button type="submit" variant="secondary">
                          Aplicar
                        </Button>
                      </div>
                    )}
                  </Field>
                </form>
              )}
              <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">Subtotal</dt>
                  <dd className="tabular-nums">{brl(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between gap-3 text-success">
                    <dt>Desconto do cupom</dt>
                    <dd className="tabular-nums">−{brl(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">Frete</dt>
                  <dd className={cx('tabular-nums', free && 'text-success')}>{free ? 'Grátis' : brl(shipping)}</dd>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-3">
                  <dt className="font-medium">Total</dt>
                  <dd className="text-2xl font-semibold tracking-tight">
                    <RollingNumber value={total} format={brl} />
                  </dd>
                </div>
              </dl>
              <p className="-mt-2 text-right text-xs text-fg-subtle tabular-nums">ou 3x de {brl(total / 3)} sem juros</p>
              <Button size="lg" fullWidth loading={status === 'paying'} onClick={checkout}>
                {status === 'paying' ? 'Finalizando…' : 'Finalizar compra'}
              </Button>
              <p className="sr-only" aria-live="polite">
                {status === 'paying' ? 'Finalizando a compra…' : ''}
              </p>
              <a {...demoLink} className="text-center text-sm font-medium text-primary-emphasis underline-offset-4 hover:underline">
                Continuar comprando
              </a>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Build a kit                                                           */
/* ---------------------------------------------------------------------- */

const KIT_OFF = 0.15
const kitProducts = [
  { id: 'caneca', name: 'Caneca de cerâmica 350 ml', price: 59.9, thumb: `${P}caneca-p.webp`, width: 160, height: 160, alt: 'Caneca de cerâmica sobre a mesa' },
  { id: 'coador', name: 'Coador de cerâmica', price: 89.9, thumb: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café passando no coador de cerâmica' },
  { id: 'camiseta', name: 'Camiseta Essencial Areia, M', price: 129.9, thumb: `${P}camiseta-areia-frente-p.webp`, width: 240, height: 240, alt: 'Camiseta cor de areia dobrada' },
  { id: 'oculos', name: 'Óculos de sol Horizonte', price: 199.9, thumb: `${P}oculos-de-sol-p.webp`, width: 160, height: 160, alt: 'Óculos de sol de armação dourada' },
  { id: 'mochila', name: 'Mochila Trilha 25 L', price: 289.9, thumb: `${P}mochila-p.webp`, width: 160, height: 160, alt: 'Mochila verde-escura com bolso frontal' },
  { id: 'relogio', name: 'Relógio Clássico', price: 349.9, thumb: `${P}relogio-p.webp`, width: 160, height: 160, alt: 'Relógio de pulseira de couro' },
]
const kitById = (id: string) => kitProducts.find((k) => k.id === id)!

/** A three-slot gift kit: fill the slots from the list, the 15% discount comes in when it is complete. */
export function StoreBundle() {
  const base = useId()
  const [slots, setSlots] = useState<Array<string | null>>([null, null, null])
  const [news, setNews] = useState('')
  const [status, setStatus] = useState<'idle' | 'adding' | 'added'>('idle')
  const [summary, setSummary] = useState<{ total: number; saved: number } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const later = useLater()

  const chosen = slots.filter((s): s is string => !!s)
  const missing = slots.length - chosen.length
  const complete = missing === 0
  const sum = chosen.reduce((s, id) => s + kitById(id).price, 0)
  const saved = complete ? Math.round(sum * KIT_OFF * 100) / 100 : 0
  const total = sum - saved

  const add = (id: string) => {
    const at = slots.indexOf(null)
    if (at < 0) return
    const next = [...slots]
    next[at] = id
    setSlots(next)
    setStatus('idle')
    const left = next.filter((s) => !s).length
    setNews(`${kitById(id).name} no espaço ${at + 1}. ${left ? `Escolha mais ${left} ${left === 1 ? 'produto' : 'produtos'}.` : 'Kit completo: 15% de desconto.'}`)
  }
  const takeOut = (index: number) => {
    const id = slots[index]
    if (!id) return
    setSlots((s) => s.map((x, i) => (i === index ? null : x)))
    setStatus('idle')
    setNews(`${kitById(id).name} saiu do kit.`)
  }
  const focusList = () => listRef.current?.querySelector<HTMLButtonElement>('button:not([aria-disabled="true"])')?.focus()

  const addKit = () => {
    if (!complete || status === 'adding') return
    setStatus('adding')
    later(1000, () => {
      setSummary({ total, saved })
      setStatus('added')
    })
  }
  const restart = () => {
    setSlots([null, null, null])
    setStatus('idle')
    setSummary(null)
    setNews('O kit foi esvaziado.')
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container px-4 py-10 @3xl:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Kit presente"
          title="Monte um kit com 3 produtos e ganhe 15% de desconto"
          description="Escolha três itens da lista. Embrulhamos tudo junto, com um cartão escrito à mão."
        />
        <p className="sr-only" aria-live="polite">
          {news}
        </p>

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:items-start">
          <div className="flex flex-col gap-6">
            <section aria-labelledby={`${base}-kit`} className="flex flex-col gap-3">
              <h3 id={`${base}-kit`} className="text-md font-semibold">
                Seu kit <span className="font-normal text-fg-muted tabular-nums">({chosen.length} de 3)</span>
              </h3>
              <ol className="grid grid-cols-3 gap-2 @xl:gap-3">
                {slots.map((id, i) => {
                  const item = id ? kitById(id) : null
                  return (
                    <li key={i} className="min-w-0">
                      {item ? (
                        <div className="relative flex h-full flex-col gap-2 rounded-xl border border-primary/40 bg-surface p-2 @xl:p-3">
                          <img src={item.thumb} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" className="aspect-square w-full rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                          <span className="line-clamp-2 text-xs font-medium @xl:text-sm">{item.name}</span>
                          <span className="text-xs text-fg-muted tabular-nums">{brl(item.price)}</span>
                          <span className="absolute top-1 right-1 @xl:top-2 @xl:right-2">
                            <Tooltip content="Tirar do kit">
                              <Button size="icon-sm" variant="secondary" aria-label={`Tirar ${item.name} do kit (espaço ${i + 1})`} onClick={() => takeOut(i)}>
                                <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                              </Button>
                            </Tooltip>
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={focusList}
                          className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong p-2 text-center text-xs text-fg-subtle transition-colors hover:border-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <HugeiconsIcon icon={GiftIcon} className="size-5" aria-hidden />
                          <span>
                            Espaço {i + 1}
                            <span className="sr-only">, vazio. Escolher um produto da lista</span>
                          </span>
                        </button>
                      )}
                    </li>
                  )
                })}
              </ol>
            </section>

            <section aria-labelledby={`${base}-list`} className="flex flex-col gap-3">
              <h3 id={`${base}-list`} className="text-md font-semibold">
                Escolha os produtos
              </h3>
              <ul ref={listRef} className="grid gap-3 @xl:grid-cols-2 @5xl:grid-cols-3">
                {kitProducts.map((k) => {
                  const slot = slots.indexOf(k.id)
                  const inKit = slot >= 0
                  return (
                    <li key={k.id} className={cx('flex items-center gap-3 rounded-xl border bg-surface p-3', inKit ? 'border-primary/40' : 'border-border')}>
                      <img src={k.thumb} alt="" width={k.width} height={k.height} loading="lazy" decoding="async" className="size-14 shrink-0 rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-sm font-medium">{k.name}</span>
                        <span className="text-sm text-fg-muted tabular-nums">{brl(k.price)}</span>
                        {inKit ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="-ml-2.5 self-start"
                            aria-label={`Tirar ${k.name} do kit`}
                            leftIcon={<HugeiconsIcon icon={Tick02Icon} aria-hidden />}
                            onClick={() => takeOut(slot)}
                          >
                            No kit · tirar
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="self-start"
                            aria-label={`Adicionar ${k.name} ao kit`}
                            leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}
                            disabledReason={complete ? 'O kit já tem 3 produtos. Tire um para trocar.' : undefined}
                            onClick={() => add(k.id)}
                          >
                            Adicionar ao kit
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          </div>

          <aside aria-labelledby={`${base}-summary`} className="flex flex-col gap-4 rounded-xl border border-border-strong bg-surface-elevated p-5 shadow-sm @4xl:sticky @4xl:top-4">
            <h3 id={`${base}-summary`} className="text-md font-semibold">
              Valor do kit
            </h3>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Sem desconto</dt>
                <dd className={cx('tabular-nums', complete && 'text-fg-subtle line-through')}>{brl(sum)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-success">
                <dt>Desconto do kit (15%)</dt>
                <dd className="tabular-nums">{complete ? `−${brl(saved)}` : 'ao completar'}</dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="font-medium">Com desconto</dt>
                <dd className="text-2xl font-semibold tracking-tight">
                  <RollingNumber value={total} format={brl} />
                </dd>
              </div>
            </dl>
            <p className={cx('text-sm', complete ? 'text-success' : 'text-fg-muted')}>
              {complete
                ? `Kit completo: você economiza ${brl(saved)}.`
                : `Escolha mais ${missing} ${missing === 1 ? 'produto' : 'produtos'} e os ${chosen.length ? 'itens' : 'três itens'} saem 15% mais baratos.`}
            </p>
            <Button
              size="lg"
              fullWidth
              leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />}
              loading={status === 'adding'}
              disabledReason={!complete ? `Escolha mais ${missing} ${missing === 1 ? 'produto' : 'produtos'}` : status === 'added' ? 'O kit já está na sacola.' : undefined}
              onClick={addKit}
            >
              {status === 'adding' ? 'Adicionando…' : 'Adicionar o kit à sacola'}
            </Button>
            <div aria-live="polite">
              {status === 'added' && summary && (
                <div className="flex flex-col gap-2 rounded-lg border border-success/30 bg-success/8 p-3 text-sm">
                  <p className="flex items-start gap-1.5">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    Kit na sacola: 3 produtos por {brl(summary.total)}, com {brl(summary.saved)} de desconto.
                  </p>
                  <Button size="sm" variant="ghost" className="self-start" onClick={restart}>
                    Montar outro kit
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

/**
 * Parts of an online store in three variations: a catalogue with categories,
 * sorting, an in-stock switch and quick buy with sizes; a bag with undo, a
 * coupon and the free-shipping bar; and a three-slot kit with a discount.
 */
export default function StorefrontSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'catalogo', label: 'Catálogo', description: 'Catálogo com categorias e contagem, ordenação, só com estoque, compra rápida com escolha de tamanho e a sacola no cabeçalho.', Component: StoreCatalog },
        { id: 'sacola', label: 'Sacola', description: 'Sacola com quantidade, remover e desfazer, cupom BEMVINDO10, quanto falta para o frete grátis e o total; finalizar confirma no lugar.', Component: StoreCart },
        { id: 'kit', label: 'Monte seu kit', description: 'Três espaços para preencher com produtos da lista; o desconto de 15% entra quando o kit fica completo.', Component: StoreBundle },
      ]}
    />
  )
}
