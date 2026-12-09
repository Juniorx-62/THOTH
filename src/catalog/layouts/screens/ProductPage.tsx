import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  FavouriteIcon,
  PackageIcon,
  RulerIcon,
  SecurityCheckIcon,
  ShoppingBag01Icon,
  StarIcon,
  ThumbsUpIcon,
  TruckIcon,
  UndoIcon,
} from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Field, Input } from '../../components/input/Input'
import { NumberField } from '../../components/number-field/NumberField'
import { RadioGroup } from '../../components/radio-group/RadioGroup'
import { TabPanel, Tabs } from '../../components/tabs/Tabs'
import { shopFlow } from './_shop-flow'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const PRICE = 129.9
const LIST_PRICE = 159.9
const FREE_SHIPPING = 299

type ColorId = 'azul' | 'areia' | 'verde' | 'cinza'
type Size = 'PP' | 'P' | 'M' | 'G' | 'GG'

/** One gallery photo: the large image, its square thumbnail, the caption and the alt text. */
interface Photo {
  src: string
  thumb: string
  label: string
  alt: string
}

const P = '/fotos/produtos/camiseta-'
const photo = (name: string, label: string, alt: string): Photo => ({ src: `${P}${name}.webp`, thumb: `${P}${name}-p.webp`, label, alt })

/* Each colour has its own photos (public/fotos/produtos, credits in public/fotos/CREDITOS.md); `hex` paints the swatch. */
const colors: Array<{ id: ColorId; label: string; hex: string; photos: Photo[] }> = [
  {
    id: 'azul',
    label: 'Azul-anil',
    hex: '#1a2240',
    photos: [
      photo('azul-anil-frente', 'Frente', 'Camiseta azul-anil pendurada num cabide de madeira, vista de frente'),
      photo('azul-anil-no-corpo', 'No corpo', 'Mulher vestindo a camiseta azul-anil com bolso, de frente'),
      photo('azul-anil-manga', 'Detalhe da manga', 'Close da manga azul-anil com a barra costurada'),
    ],
  },
  {
    id: 'areia',
    label: 'Areia',
    hex: '#f0d3bf',
    photos: [
      photo('areia-frente', 'Frente', 'Camiseta cor de areia estendida sobre fundo branco, vista de frente'),
      photo('areia-no-corpo', 'No corpo', 'Homem vestindo a camiseta cor de areia, de frente e de corpo inteiro'),
      photo('areia-barra', 'Barra arredondada', 'Close da barra arredondada da camiseta cor de areia'),
    ],
  },
  {
    id: 'verde',
    label: 'Verde',
    hex: '#d3e0cf',
    photos: [
      photo('verde-dobrada', 'Dobrada', 'Camiseta verde-clara dobrada, com ramos de algodão ao lado'),
      photo('verde-no-corpo', 'No corpo', 'Homem vestindo a camiseta verde-clara, de braços cruzados'),
      photo('verde-algodao', 'Algodão orgânico', 'Ramo de algodão sobre a camiseta verde-clara'),
    ],
  },
  {
    id: 'cinza',
    label: 'Cinza',
    hex: '#9a8f8e',
    photos: [
      photo('cinza-frente', 'Frente', 'Camiseta cinza mescla estendida sobre fundo branco, vista de frente'),
      photo('cinza-no-corpo', 'No corpo', 'Homem vestindo a camiseta cinza, com a mão na cabeça'),
      photo('cinza-costas', 'Costas', 'Camiseta cinza mescla estendida sobre fundo branco, vista de costas'),
      photo('cinza-tecido', 'Detalhe do tecido', 'Close do tecido cinza mescla'),
    ],
  },
]
const sizes: Size[] = ['PP', 'P', 'M', 'G', 'GG']
const stock: Record<ColorId, Record<Size, number>> = {
  azul: { PP: 0, P: 8, M: 12, G: 2, GG: 5 },
  areia: { PP: 3, P: 6, M: 0, G: 9, GG: 4 },
  verde: { PP: 0, P: 0, M: 7, G: 5, GG: 1 },
  cinza: { PP: 4, P: 10, M: 15, G: 11, GG: 6 },
}

const measures: Array<[Size, number, number, number]> = [
  ['PP', 92, 66, 40],
  ['P', 98, 69, 42],
  ['M', 104, 72, 44],
  ['G', 110, 75, 46],
  ['GG', 118, 78, 48],
]

/** Sugestão simples de tamanho por altura e peso (dados de exemplo, não uma tabela real de loja). */
function suggestSize(heightCm: number, weightKg: number): Size | null {
  if (!(heightCm >= 140 && heightCm <= 215 && weightKg >= 35 && weightKg <= 160)) return null
  const byWeight = weightKg < 58 ? 0 : weightKg < 68 ? 1 : weightKg < 80 ? 2 : weightKg < 92 ? 3 : 4
  const taller = heightCm >= 185 ? 1 : heightCm < 155 ? -1 : 0
  return sizes[Math.max(0, Math.min(sizes.length - 1, byWeight + taller))]
}

const reviews = [
  { id: 'r1', name: 'Carla Mendes', city: 'São Paulo, SP', date: '12/11/2026', rating: 5, title: 'Tecido encorpado e macio', text: 'Comprei a M e veste certinho. Depois de três lavagens não desbotou nem encolheu.', bought: 'M, Azul-anil', helpful: 12 },
  { id: 'r2', name: 'Diego Martins', city: 'Curitiba, PR', date: '08/11/2026', rating: 4, title: 'Boa, mas um pouco comprida', text: 'Qualidade ótima. Para o meu gosto ficou um pouco comprida; da próxima vez pego a P.', bought: 'G, Cinza', helpful: 7 },
  { id: 'r3', name: 'Juliana Costa', city: 'Belo Horizonte, MG', date: '02/11/2026', rating: 5, title: 'Já é a terceira que compro', text: 'A cor areia é linda pessoalmente. Chegou antes do prazo.', bought: 'P, Areia', helpful: 5 },
  { id: 'r4', name: 'Rafael Lima', city: 'Fortaleza, CE', date: '28/10/2026', rating: 5, title: 'Fresca para o calor', text: 'Uso no dia a dia no calor de Fortaleza e ela não esquenta.', bought: 'GG, Verde', helpful: 3 },
  { id: 'r5', name: 'Beatriz Santos', city: 'Recife, PE', date: '21/10/2026', rating: 4, title: 'Gola firme', text: 'A gola não deforma, o que é raro. Só achei o verde mais escuro do que na foto.', bought: 'M, Verde', helpful: 2 },
  { id: 'r6', name: 'Thiago Almeida', city: 'Vitória, ES', date: '15/10/2026', rating: 3, title: 'Encolheu um pouco', text: 'Lavei em água quente sem querer e encolheu meio número. Siga a etiqueta!', bought: 'G, Azul-anil', helpful: 4 },
]
const distribution: Array<[number, number]> = [
  [5, 74],
  [4, 18],
  [3, 5],
  [2, 2],
  [1, 1],
]

const related = [
  { id: 'caneca', name: 'Caneca de cerâmica 350 ml', price: 59.9, image: '/fotos/produtos/caneca.webp', thumb: '/fotos/produtos/caneca-p.webp', alt: 'Caneca de cerâmica cinza sobre uma mesa de madeira' },
  { id: 'mochila', name: 'Mochila Trilha 25 L', price: 289.9, image: '/fotos/produtos/mochila.webp', thumb: '/fotos/produtos/mochila-p.webp', alt: 'Mochila verde-escura com bolso frontal' },
  { id: 'oculos', name: 'Óculos de sol Horizonte', price: 199.9, image: '/fotos/produtos/oculos-de-sol.webp', thumb: '/fotos/produtos/oculos-de-sol-p.webp', alt: 'Óculos de sol redondos de armação dourada' },
  { id: 'relogio', name: 'Relógio Clássico', price: 349.9, image: '/fotos/produtos/relogio.webp', thumb: '/fotos/produtos/relogio-p.webp', alt: 'Relógio de mostrador branco e pulseira de couro na mão' },
]

interface CartItem {
  key: string
  name: string
  detail: string
  qty: number
  price: number
  /** Small square photo shown in the bag. */
  thumb: string
}

interface ShippingQuote {
  cep: string
  region: string
  options: Array<{ id: string; label: string; days: string; price: number }>
}

const REGIONS = [
  'Grande São Paulo',
  'interior e litoral de São Paulo',
  'Rio de Janeiro e Espírito Santo',
  'Minas Gerais',
  'Bahia e Sergipe',
  'Pernambuco, Alagoas, Paraíba e Rio Grande do Norte',
  'Norte e parte do Nordeste',
  'Centro-Oeste, Tocantins e Rondônia',
  'Paraná e Santa Catarina',
  'Rio Grande do Sul',
]
/** Distance index from the warehouse in São Paulo, by the first digit of the CEP. */
const DISTANCE = [0, 1, 2, 2, 3, 4, 5, 3, 2, 3]

const maskCep = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

/** A pretend shipping quote: the first digit of the CEP picks the region and the distance. */
function quote(digits: string, subtotal: number): ShippingQuote {
  const first = Number(digits[0])
  const d = DISTANCE[first]
  const options = [
    { id: 'economica', label: 'Econômica', days: `${3 + d} a ${5 + d * 2} dias úteis`, price: subtotal >= FREE_SHIPPING ? 0 : 12.9 + d * 4.5 },
    { id: 'expressa', label: 'Expressa', days: d === 0 ? 'Amanhã' : `${1 + Math.ceil(d / 2)} a ${2 + d} dias úteis`, price: 24.9 + d * 7 },
  ]
  if (first === 0) options.push({ id: 'retirada', label: 'Retirar na loja Paulista (São Paulo, SP)', days: 'Pronto amanhã, a partir das 10h', price: 0 })
  return { cep: maskCep(digits), region: REGIONS[first], options }
}

/** Scrolls the nearest scrolling box (the page, or the preview frame here) to the element. */
function scrollToElement(el: HTMLElement | null) {
  if (!el) return
  let box = el.parentElement
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement
  const target = box ?? document.scrollingElement
  if (!target) return
  const scale = box ? box.getBoundingClientRect().height / box.offsetHeight || 1 : 1
  const top = (el.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0)) / scale + target.scrollTop - 72
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!el.closest('[data-motion="reduce"]')
  target.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
}

function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  const icon = size === 'md' ? 'size-4' : 'size-3.5'
  return (
    <span role="img" aria-label={`Nota ${value.toLocaleString('pt-BR')} de 5`} className="relative inline-flex shrink-0">
      <span aria-hidden className="flex gap-0.5 text-border-strong">
        {Array.from({ length: 5 }, (_, i) => (
          <HugeiconsIcon icon={StarIcon} aria-hidden key={i} className={icon} />
        ))}
      </span>
      <span aria-hidden className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden text-warning" style={{ width: `${(value / 5) * 100}%` }}>
        {Array.from({ length: 5 }, (_, i) => (
          <HugeiconsIcon icon={StarIcon} aria-hidden key={i} className={cx(icon, 'shrink-0 fill-current')} />
        ))}
      </span>
    </span>
  )
}

/**
 * Product page: gallery with thumbnails, price with installments and Pix
 * discount, colour and size (sold-out sizes disabled), quantity, a working
 * pretend shipping quote by CEP, a bag in the header, details in tabs,
 * reviews and related items.
 */
export default function ProductPageLayout() {
  const base = useId()
  const [view, setView] = useState(0)
  const [colorId, setColorId] = useState<ColorId>('azul')
  const [size, setSize] = useState<Size | null>(null)
  const [sizeError, setSizeError] = useState(false)
  const [sizeNote, setSizeNote] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [favorite, setFavorite] = useState(false)
  const [cart, setCart] = useState<CartItem[]>(() => shopFlow.getBag())
  const [cartOpen, setCartOpen] = useState(false)
  const [added, setAdded] = useState<string | null>(null)
  const [cep, setCep] = useState('')
  const [cepError, setCepError] = useState<string | null>(null)
  const [quoting, setQuoting] = useState(false)
  const [quotedCep, setQuotedCep] = useState<string | null>(null)
  const [shipOption, setShipOption] = useState('economica')
  const [tab, setTab] = useState('descricao')
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [helpful, setHelpful] = useState<string[]>([])
  const sizeGroup = useRef<HTMLFieldSetElement>(null)
  const buyButton = useRef<HTMLButtonElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const cartButton = useRef<HTMLButtonElement>(null)
  const [zoom, setZoom] = useState(false)
  const [zoomAt, setZoomAt] = useState({ x: 50, y: 50 })
  const [fitHeight, setFitHeight] = useState('')
  const [fitWeight, setFitWeight] = useState('')
  const fit = suggestSize(Number(fitHeight), Number(fitWeight))
  // Barra de compra fixa (só em tela estreita): aparece quando o botão principal sai da tela.
  const [buyVisible, setBuyVisible] = useState(true)
  useEffect(() => {
    const el = buyButton.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setBuyVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const cepInput = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  // A sacola segue para o pagamento (`Checkout`) e o pedido pago para o histórico (`OrderHistory`).
  useEffect(() => shopFlow.setBag(cart), [cart])
  useEffect(() => setZoom(false), [view])

  const color = colors.find((c) => c.id === colorId)!
  const photos = color.photos
  // Every colour has its own photos: keep the same position when there is one, else the last.
  const shown = Math.min(view, photos.length - 1)
  const current = photos[shown]
  const left = size ? stock[colorId][size] : null
  const maxQty = left ? Math.min(10, left) : 10
  const subtotal = PRICE * qty
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.price, 0)
  // Recomputed on every render, so free shipping follows the quantity.
  const shipping = quotedCep ? quote(quotedCep, subtotal) : null
  const chosenShipping = shipping?.options.find((o) => o.id === shipOption) ?? shipping?.options[0]

  const chooseColor = (id: ColorId) => {
    setColorId(id)
    setZoom(false)
    const label = colors.find((c) => c.id === id)!.label
    if (size && stock[id][size] === 0) {
      setSizeNote(`O tamanho ${size} está esgotado na cor ${label}. Escolha outro tamanho.`)
      setSize(null)
    } else {
      setSizeNote(null)
      if (size) setQty((q) => Math.min(q, Math.min(10, stock[id][size])))
    }
  }

  const chooseSize = (s: Size) => {
    setSize(s)
    setSizeError(false)
    setSizeNote(null)
    setQty((q) => Math.min(q, Math.min(10, stock[colorId][s])))
  }

  const addItem = (item: CartItem) => {
    setCart((list) => {
      const found = list.find((i) => i.key === item.key)
      return found ? list.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i)) : [...list, item]
    })
    setAdded(`${item.qty} × ${item.name}${item.detail ? ` (${item.detail})` : ''} na sacola.`)
  }

  /** A miniatura sai do botão, voa até o ícone da sacola e o ícone dá um salto. Sem movimento com movimento reduzido. */
  const fly = (src: string) => {
    const host = root.current
    const from = buyButton.current
    const to = cartButton.current
    if (!host || !from || !to || !buyVisible || typeof host.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const h = host.getBoundingClientRect()
    const a = from.getBoundingClientRect()
    const b = to.getBoundingClientRect()
    const img = document.createElement('img')
    img.src = src
    img.alt = ''
    img.setAttribute('aria-hidden', 'true')
    Object.assign(img.style, {
      position: 'absolute',
      left: `${a.left - h.left + a.width / 2 - 24}px`,
      top: `${a.top - h.top + a.height / 2 - 24}px`,
      width: '48px',
      height: '48px',
      borderRadius: '12px',
      objectFit: 'cover',
      zIndex: '40',
      pointerEvents: 'none',
      boxShadow: '0 6px 18px rgb(0 0 0 / .35)',
    })
    host.appendChild(img)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    const flight = img.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.5 },
      ],
      { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' },
    )
    const done = () => img.remove()
    flight.onfinish = done
    flight.oncancel = done
    // Rede de segurança: numa aba escondida a animação não termina sozinha.
    window.setTimeout(done, 1000)
    to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 320, delay: 560 })
  }

  const addToBag = () => {
    if (!size) {
      setSizeError(true)
      sizeGroup.current?.querySelector<HTMLInputElement>('input:not(:disabled)')?.focus()
      return
    }
    fly(color.photos[0].thumb)
    addItem({ key: `camiseta-${colorId}-${size}`, name: 'Camiseta Essencial', detail: `${color.label}, ${size}`, qty, price: PRICE, thumb: color.photos[0].thumb })
  }

  const calculate = (e: FormEvent) => {
    e.preventDefault()
    const digits = cep.replace(/\D/g, '')
    if (digits.length !== 8) {
      setCepError(digits.length === 0 ? 'Digite o seu CEP para calcular o frete.' : 'O CEP tem 8 números. Confira o que falta.')
      cepInput.current?.focus()
      return
    }
    setCepError(null)
    setQuoting(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setQuotedCep(digits)
      setShipOption('economica')
      setQuoting(false)
    }, 700)
  }

  const openMeasures = () => {
    setTab('medidas')
    requestAnimationFrame(() => scrollToElement(document.getElementById(`${base}-detalhes`)))
  }

  const shownReviews = showAllReviews ? reviews : reviews.slice(0, 3)

  return (
    <div ref={root} className="@container relative min-h-full overflow-x-clip bg-background text-fg">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="relative mx-auto flex h-14 max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] items-center gap-3 px-4 @3xl:px-8">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden className="size-5 rounded-md bg-primary" />
            Northwind
          </span>
          <span className="hidden text-sm text-fg-subtle @3xl:inline">Roupas e acessórios</span>
          <Button
            ref={cartButton}
            variant="ghost"
            size="sm"
            className="ml-auto"
            leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />}
            aria-expanded={cartOpen}
            aria-controls={`${base}-cart`}
            onClick={() => setCartOpen((o) => !o)}
          >
            Sacola
            <span className={cx('min-w-5 rounded-full px-1.5 text-2xs leading-5 tabular-nums', cartCount ? 'bg-primary text-primary-fg' : 'bg-muted text-fg-muted')}>
              {cartCount}
              <span className="sr-only"> {cartCount === 1 ? 'item' : 'itens'}</span>
            </span>
          </Button>
          {cartOpen && (
            <div
              id={`${base}-cart`}
              role="region"
              aria-label="Sacola"
              onKeyDown={(e) => e.key === 'Escape' && setCartOpen(false)}
              className="absolute top-full right-4 z-30 mt-2 flex w-80 max-w-[calc(100cqw-2rem)] flex-col gap-3 rounded-xl border border-border-strong bg-surface-elevated p-4 shadow-lg @3xl:right-8"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Sua sacola</h2>
                <Button size="icon-sm" variant="ghost" aria-label="Fechar a sacola" onClick={() => setCartOpen(false)}>
                  <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                </Button>
              </div>
              {cart.length === 0 ? (
                <p className="text-sm text-fg-muted">Sua sacola está vazia. Escolha a cor e o tamanho e toque em Adicionar à sacola.</p>
              ) : (
                <>
                  <ul className="flex flex-col divide-y divide-border">
                    {cart.map((i) => (
                      <li key={i.key} className="flex items-start gap-3 py-2 text-sm">
                        <img src={i.thumb} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-md bg-muted object-cover" />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-medium">{i.name}</span>
                          <span className="text-xs text-fg-subtle">
                            {i.detail ? `${i.detail} · ` : ''}
                            {i.qty} × {money(i.price)}
                          </span>
                        </span>
                        <span className="shrink-0 tabular-nums">{money(i.qty * i.price)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-semibold">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{money(cartTotal)}</span>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setCart([])}>
                    Esvaziar a sacola
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] flex-col gap-12 px-4 py-6 @3xl:px-8">
        <div className="flex flex-col gap-4">
          <nav aria-label="Trilha" className="text-xs text-fg-subtle">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>Início</li>
              <li aria-hidden>›</li>
              <li>Roupas</li>
              <li aria-hidden>›</li>
              <li>Camisetas</li>
              <li aria-hidden>›</li>
              <li aria-current="page" className="text-fg-muted">
                Camiseta Essencial
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 @2xl:grid-cols-2 @5xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @5xl:gap-12">
            {/* Gallery */}
            <section aria-label="Fotos do produto" className="flex flex-col gap-3 @2xl:sticky @2xl:top-18 @2xl:self-start">
              <div className="relative isolate">
                <span aria-hidden className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] opacity-25 blur-2xl transition-colors duration-500 motion-reduce:transition-none" style={{ backgroundColor: color.hex }} />
                {/* Ver de perto: clique ou Enter amplia; o mouse (ou o dedo) escolhe a parte que fica em foco. */}
                <button
                  type="button"
                  aria-pressed={zoom}
                  aria-label={zoom ? 'Voltar ao tamanho normal' : 'Ampliar a foto'}
                  onClick={() => setZoom((z) => !z)}
                  onPointerMove={(e) => {
                    if (!zoom) return
                    const r = e.currentTarget.getBoundingClientRect()
                    setZoomAt({ x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) })
                  }}
                  className={cx('block w-full touch-pan-y overflow-hidden rounded-2xl border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', zoom ? 'cursor-zoom-out' : 'cursor-zoom-in')}
                >
                <img
                  key={current.src}
                  src={current.src}
                  alt={`${current.alt} (foto ${shown + 1} de ${photos.length})`}
                  width={1000}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full animate-fade-in border-0 bg-muted object-cover transition-transform duration-200 ease-out motion-reduce:transition-none"
                  style={{ transform: zoom ? 'scale(2)' : undefined, transformOrigin: `${zoomAt.x}% ${zoomAt.y}%` }}
                  draggable={false}
                />
                </button>
                <span aria-hidden className="absolute bottom-3 left-3 rounded-md bg-surface/90 px-2 py-1 text-xs text-fg-muted">
                  {shown + 1} de {photos.length} · {current.label}
                </span>
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label="Foto anterior"
                    className="rounded-full"
                    onClick={() => setView((shown + photos.length - 1) % photos.length)}
                  >
                    <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
                  </Button>
                </div>
                <div className="absolute inset-y-0 right-3 flex items-center">
                  <Button size="icon" variant="secondary" aria-label="Próxima foto" className="rounded-full" onClick={() => setView((shown + 1) % photos.length)}>
                    <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
                  </Button>
                </div>
              </div>
              <ul className="grid grid-cols-4 gap-2">
                {photos.map((p, i) => (
                  <li key={p.src}>
                    <button
                      type="button"
                      aria-label={`Ver foto ${i + 1} de ${photos.length}: ${p.label}`}
                      aria-current={i === shown || undefined}
                      onClick={() => setView(i)}
                      className={cx(
                        'block w-full overflow-hidden rounded-lg border-2 transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                        i === shown ? 'border-primary' : 'border-transparent hover:border-border-strong',
                      )}
                    >
                      <img src={p.thumb} alt="" width={240} height={240} loading="lazy" decoding="async" className="block aspect-square w-full bg-muted object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Buy box */}
            <section aria-labelledby={`${base}-name`} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs text-fg-subtle">Northwind Básicos · Cód. 48210</span>
                <div className="flex items-start gap-3">
                  <h1 id={`${base}-name`} className="min-w-0 flex-1 text-2xl font-semibold tracking-tight text-balance">
                    Camiseta Essencial de algodão orgânico
                  </h1>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-pressed={favorite}
                    aria-label={favorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                    onClick={() => setFavorite((f) => !f)}
                  >
                    <HugeiconsIcon icon={FavouriteIcon} aria-hidden className={cx(favorite && 'fill-current text-error')} />
                  </Button>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToElement(document.getElementById(`${base}-avaliacoes`))}
                  className="flex w-fit items-center gap-2 rounded-md text-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Stars value={4.6} />
                  <span className="font-medium">4,6</span>
                  <span className="text-fg-muted underline underline-offset-4">128 avaliações</span>
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-fg-subtle line-through">{money(LIST_PRICE)}</span>
                  <span className="rounded-md bg-success/14 px-1.5 text-xs font-medium text-success">
                    {Math.round((1 - PRICE / LIST_PRICE) * 100)}% de desconto
                  </span>
                </div>
                <span className="text-3xl font-semibold tracking-tight tabular-nums">{money(PRICE)}</span>
                <span className="text-sm">
                  em até <strong className="font-semibold">10x de {money(PRICE / 10)}</strong> sem juros
                </span>
                <span className="text-sm text-success">ou {money(PRICE * 0.9)} no Pix (10% de desconto)</span>
              </div>

              <fieldset className="flex flex-col">
                <legend className="mb-2 text-sm">
                  Cor: <span className="font-medium">{color.label}</span>
                </legend>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <label
                      key={c.id}
                      className={cx(
                        'grid size-10 cursor-pointer place-items-center rounded-full border-2 transition-colors',
                        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                        c.id === colorId ? 'border-fg' : 'border-transparent hover:border-border-strong',
                      )}
                    >
                      <input type="radio" name={`${base}-cor`} value={c.id} checked={c.id === colorId} onChange={() => chooseColor(c.id)} className="sr-only" />
                      <span aria-hidden className="size-7 rounded-full ring-1 ring-fg/15 ring-inset" style={{ backgroundColor: c.hex }} />
                      <span className="sr-only">{c.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span id={`${base}-size-label`} className="text-sm">
                    Tamanho{size ? ': ' : ''}
                    {size && <span className="font-medium">{size}</span>}
                  </span>
                  <Button variant="link" size="sm" leftIcon={<HugeiconsIcon icon={RulerIcon} aria-hidden />} onClick={openMeasures}>
                    Tabela de medidas
                  </Button>
                </div>
                <fieldset
                  ref={sizeGroup}
                  aria-labelledby={`${base}-size-label`}
                  aria-describedby={sizeError ? `${base}-size-error` : undefined}
                  className="flex flex-col"
                >
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => {
                      const out = stock[colorId][s] === 0
                      const checked = size === s
                      return (
                        <label
                          key={s}
                          className={cx(
                            'grid h-10 min-w-12 place-items-center rounded-md border px-3 text-sm font-medium transition-colors',
                            'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                            out
                              ? 'cursor-not-allowed border-dashed border-border text-fg-subtle line-through'
                              : checked
                                ? 'cursor-pointer border-primary bg-primary/8'
                                : cx('cursor-pointer hover:border-fg-subtle', sizeError ? 'border-error' : 'border-border-strong'),
                          )}
                        >
                          <input type="radio" name={`${base}-tamanho`} value={s} checked={checked} disabled={out} onChange={() => chooseSize(s)} className="sr-only" />
                          {s}
                          {out && <span className="sr-only"> (esgotado nesta cor)</span>}
                        </label>
                      )
                    })}
                  </div>
                  {sizeError ? (
                    <p id={`${base}-size-error`} className="mt-2 text-xs text-error">
                      Escolha um tamanho para adicionar à sacola.
                    </p>
                  ) : sizeNote ? (
                    <p className="mt-2 text-xs text-warning">{sizeNote}</p>
                  ) : left !== null ? (
                    <p className={cx('mt-2 text-xs', left <= 3 ? 'text-warning' : 'text-success')}>
                      {left <= 3 ? `Restam só ${left} ${left === 1 ? 'unidade' : 'unidades'} nesse tamanho.` : 'Em estoque, pronto para envio.'}
                    </p>
                  ) : null}
                </fieldset>

                <details className="rounded-lg border border-border px-3 py-2 text-sm">
                  <summary className="cursor-pointer text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">Não sabe o seu tamanho?</summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="flex flex-wrap gap-3">
                      <Field label="Altura (cm)">
                        {(f) => <Input {...f} inputMode="numeric" placeholder="170" value={fitHeight} onChange={(e) => setFitHeight(e.target.value.replace(/\D/g, '').slice(0, 3))} className="w-28" />}
                      </Field>
                      <Field label="Peso (kg)">
                        {(f) => <Input {...f} inputMode="numeric" placeholder="68" value={fitWeight} onChange={(e) => setFitWeight(e.target.value.replace(/\D/g, '').slice(0, 3))} className="w-28" />}
                      </Field>
                    </div>
                    <p aria-live="polite" className="text-xs text-fg-muted">
                      {fit ? `Pela altura e pelo peso, o ${fit} deve servir. Confira a tabela de medidas.` : 'Informe altura (140 a 215 cm) e peso (35 a 160 kg) para ver uma sugestão.'}
                    </p>
                    {fit && (
                      <Button size="sm" variant="secondary" className="self-start" onClick={() => chooseSize(fit)} disabled={stock[colorId][fit] === 0}>
                        {stock[colorId][fit] === 0 ? `${fit} esgotado nesta cor` : `Escolher ${fit}`}
                      </Button>
                    )}
                  </div>
                </details>
              </div>

              <div className="flex flex-col gap-3 @md:flex-row @md:items-end">
                <NumberField label="Quantidade" value={qty} onValueChange={setQty} min={1} max={maxQty} className="@md:w-32" />
                <Button ref={buyButton} size="lg" leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />} onClick={addToBag} className="@md:flex-1">
                  Adicionar à sacola
                </Button>
              </div>
              {added && (
                <div role="status" className="-mt-3 flex items-center justify-between gap-2 rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-success" aria-hidden />
                    {added}
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => setCartOpen(true)}>
                    Ver sacola
                  </Button>
                </div>
              )}

              <section aria-labelledby={`${base}-frete`} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
                <h2 id={`${base}-frete`} className="flex items-center gap-2 text-sm font-medium">
                  <HugeiconsIcon icon={TruckIcon} className="size-4 text-fg-muted" aria-hidden />
                  Frete e prazo
                </h2>
                <form noValidate onSubmit={calculate}>
                  <Field label="CEP" error={cepError ?? undefined}>
                    {(f) => (
                      <div className="flex gap-2">
                        <Input
                          {...f}
                          ref={cepInput}
                          inputMode="numeric"
                          autoComplete="postal-code"
                          placeholder="00000-000"
                          value={cep}
                          onChange={(e) => {
                            setCep(maskCep(e.target.value))
                            if (cepError) setCepError(null)
                          }}
                          className="w-36"
                        />
                        <Button type="submit" variant="secondary" loading={quoting}>
                          Calcular
                        </Button>
                      </div>
                    )}
                  </Field>
                </form>
                <p className="text-xs text-fg-subtle">
                  {subtotal >= FREE_SHIPPING
                    ? 'Frete grátis na entrega econômica para esta compra.'
                    : `Faltam ${money(FREE_SHIPPING - subtotal)} para o frete grátis na entrega econômica.`}
                </p>
                <div aria-live="polite">
                  {shipping && !quoting && (
                    <div className="flex flex-col gap-3 border-t border-border pt-3">
                      <p className="text-xs text-fg-muted">
                        Entrega para o CEP {shipping.cep} (região: {shipping.region})
                      </p>
                      <RadioGroup
                        label="Opções de entrega"
                        hideLabel
                        value={chosenShipping?.id ?? 'economica'}
                        onValueChange={setShipOption}
                        options={shipping.options.map((o) => ({ value: o.id, label: o.label, description: o.days, meta: o.price === 0 ? 'Grátis' : money(o.price) }))}
                      />
                      {chosenShipping && (
                        <p className="flex justify-between text-sm">
                          <span className="text-fg-muted">Total com frete</span>
                          <strong className="font-semibold tabular-nums">{money(subtotal + chosenShipping.price)}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </section>

              <ul className="flex flex-col gap-2 text-sm text-fg-muted">
                <li className="flex items-center gap-2">
                  <HugeiconsIcon icon={UndoIcon} className="size-4 shrink-0" aria-hidden /> Troca grátis em até 30 dias
                </li>
                <li className="flex items-center gap-2">
                  <HugeiconsIcon icon={SecurityCheckIcon} className="size-4 shrink-0" aria-hidden /> Pagamento seguro por Pix, boleto ou cartão
                </li>
                <li className="flex items-center gap-2">
                  <HugeiconsIcon icon={PackageIcon} className="size-4 shrink-0" aria-hidden /> Embalagem sem plástico
                </li>
              </ul>
            </section>
          </div>
        </div>

        <section id={`${base}-detalhes`} aria-label="Detalhes do produto" className="flex flex-col gap-4">
          <Tabs
            aria-label="Detalhes do produto"
            idBase={`${base}-tabs`}
            value={tab}
            onValueChange={setTab}
            items={[
              { id: 'descricao', label: 'Descrição' },
              { id: 'medidas', label: 'Medidas' },
              { id: 'cuidados', label: 'Composição e cuidados' },
            ]}
          />
          <TabPanel idBase={`${base}-tabs`} tabId="descricao" active={tab === 'descricao'} className="flex max-w-2xl flex-col gap-3 text-sm text-fg-muted">
            <p>
              A camiseta do dia a dia, com caimento reto e gola canelada que não deforma. O algodão orgânico é cultivado sem agrotóxicos e tingido com
              corantes de baixo impacto.
            </p>
            <ul className="list-disc pl-5">
              <li>Malha de 160 g/m², encorpada e macia</li>
              <li>Costura dupla na barra e nas mangas</li>
              <li>Modelo unissex; a modelo veste M e tem 1,68 m</li>
            </ul>
          </TabPanel>
          <TabPanel idBase={`${base}-tabs`} tabId="medidas" active={tab === 'medidas'} className="flex flex-col gap-2">
            <div className="relative max-w-xl overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[420px] text-sm">
                <caption className="sr-only">Medidas da peça por tamanho, em centímetros</caption>
                <thead className="bg-background-subtle">
                  <tr>
                    {['Tamanho', 'Tórax (cm)', 'Comprimento (cm)', 'Ombro (cm)'].map((h) => (
                      <th key={h} scope="col" className="px-3 py-2 text-left text-xs font-medium text-fg-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {measures.map(([s, chest, length, shoulder]) => (
                    <tr key={s} className={cx('border-t border-border', s === size && 'bg-primary/8')}>
                      <th scope="row" className="px-3 py-2 text-left font-medium">
                        {s}
                      </th>
                      <td className="px-3 py-2 tabular-nums">{chest}</td>
                      <td className="px-3 py-2 tabular-nums">{length}</td>
                      <td className="px-3 py-2 tabular-nums">{shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-fg-subtle">Medidas da peça estendida. Entre dois tamanhos, prefira o maior.</p>
          </TabPanel>
          <TabPanel idBase={`${base}-tabs`} tabId="cuidados" active={tab === 'cuidados'} className="flex max-w-2xl flex-col gap-3 text-sm text-fg-muted">
            <p>100% algodão orgânico certificado. Fabricada em Blumenau, SC.</p>
            <ul className="list-disc pl-5">
              <li>Lave à máquina em água fria, do avesso</li>
              <li>Não use alvejante</li>
              <li>Seque à sombra e passe em temperatura baixa</li>
            </ul>
          </TabPanel>
        </section>

        <section id={`${base}-avaliacoes`} aria-labelledby={`${base}-avaliacoes-h`} className="flex flex-col gap-6 border-t border-border pt-10">
          <h2 id={`${base}-avaliacoes-h`} className="text-lg font-semibold tracking-tight">
            Avaliações
          </h2>
          <div className="grid gap-8 @3xl:grid-cols-[240px_minmax(0,1fr)]">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">4,6</span>
                <span className="flex flex-col gap-1">
                  <Stars value={4.6} size="md" />
                  <span className="text-xs text-fg-subtle">128 avaliações</span>
                </span>
              </div>
              <ul className="flex flex-col gap-1.5">
                {distribution.map(([stars, pct]) => (
                  <li key={stars} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs whitespace-nowrap text-fg-muted">
                    <span>
                      {stars} {stars === 1 ? 'estrela' : 'estrelas'}
                    </span>
                    <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-warning" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="text-right tabular-nums">{pct}%</span>
                  </li>
                ))}
              </ul>
              <p className="rounded-lg bg-background-subtle p-3 text-xs text-fg-muted">
                <strong className="font-medium text-fg">82%</strong> dizem que o tamanho veste como o esperado.
              </p>
            </div>
            <div className="flex flex-col gap-5">
              <ul className="flex flex-col divide-y divide-border">
                {shownReviews.map((r) => {
                  const marked = helpful.includes(r.id)
                  return (
                    <li key={r.id} className="flex flex-col gap-2 py-5 first:pt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Stars value={r.rating} />
                        <h3 className="text-sm font-medium">{r.title}</h3>
                      </div>
                      <p className="text-sm text-fg-muted">{r.text}</p>
                      <p className="text-xs text-fg-subtle">
                        {r.name} · {r.city} · {r.date} · Comprou {r.bought}
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="-ml-2.5 w-fit"
                        aria-pressed={marked}
                        leftIcon={<HugeiconsIcon icon={ThumbsUpIcon} aria-hidden className={cx(marked && 'fill-current')} />}
                        onClick={() => setHelpful((h) => (marked ? h.filter((x) => x !== r.id) : [...h, r.id]))}
                      >
                        Útil ({r.helpful + (marked ? 1 : 0)})
                      </Button>
                    </li>
                  )
                })}
              </ul>
              {!showAllReviews && (
                <Button variant="secondary" className="self-start" onClick={() => setShowAllReviews(true)}>
                  Mostrar mais {reviews.length - 3} avaliações
                </Button>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby={`${base}-relacionados`} className="flex flex-col gap-4 border-t border-border pt-10 pb-4">
          <h2 id={`${base}-relacionados`} className="text-lg font-semibold tracking-tight">
            Combina com
          </h2>
          <ul className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 @3xl:mx-0 @3xl:grid @3xl:grid-cols-4 @3xl:overflow-visible @3xl:px-0">
            {related.map((p) => (
              <li key={p.id} className="flex w-48 shrink-0 snap-start flex-col gap-3 rounded-xl border border-border bg-surface p-3 @3xl:w-auto">
                <img src={p.image} alt={p.alt} width={600} height={450} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg bg-muted object-cover" />
                <div className="flex flex-1 flex-col gap-0.5">
                  <h3 className="text-sm font-medium">{p.name}</h3>
                  <span className="text-sm font-semibold tabular-nums">{money(p.price)}</span>
                  <span className="text-xs text-fg-subtle">10x de {money(p.price / 10)} sem juros</span>
                </div>
                <Button size="sm" variant="secondary" aria-label={`Adicionar ${p.name} à sacola`} onClick={() => addItem({ key: p.id, name: p.name, detail: '', qty: 1, price: p.price, thumb: p.thumb })}>
                  Adicionar
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </main>
      {!buyVisible && (
        <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur @3xl:hidden">
          <div className="mx-auto flex max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-semibold tabular-nums">{money(PRICE)}</span>
              <span className="truncate text-xs text-fg-subtle">{size ? `${color.label}, ${size}` : `${color.label} · escolha o tamanho`}</span>
            </div>
            <Button size="md" leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />} onClick={addToBag}>
              Adicionar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
