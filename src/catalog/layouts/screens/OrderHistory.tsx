import { useEffect, useId, useRef, useState } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  CreditCardIcon,
  File02Icon,
  Location01Icon,
  PackageSearchIcon,
  QrCodeIcon,
  ReceiptDollarIcon,
  Search01Icon,
  ShoppingBag01Icon,
  StarIcon,
  Tick02Icon,
  Undo03Icon,
  UndoIcon,
} from '@hugeicons/core-free-icons'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { Input } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Timeline, type TimelineEvent } from '../../components/timeline/Timeline'
import { useFlowOrders, type FlowOrder } from './_shop-flow'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

type Status = 'awaiting' | 'shipped' | 'delivered' | 'cancelled'
type Group = 'all' | 'active' | 'delivered' | 'cancelled'

const statusInfo: Record<Status, { label: string; tone: BadgeTone; group: Exclude<Group, 'all'> }> = {
  awaiting: { label: 'Aguardando pagamento', tone: 'warning', group: 'active' },
  shipped: { label: 'A caminho', tone: 'primary', group: 'active' },
  delivered: { label: 'Entregue', tone: 'success', group: 'delivered' },
  cancelled: { label: 'Cancelado', tone: 'neutral', group: 'cancelled' },
}

interface OrderItem {
  name: string
  detail?: string
  qty: number
  price: number
  /** Square product photo (thumbnail). */
  photo: string
}

interface Order {
  id: string
  date: string
  status: Status
  /** One line under the header: arrival, deadline or refund. */
  headline: string
  items: OrderItem[]
  shipping: number
  discount?: { label: string; value: number }
  payment: { icon: IconSvgElement; text: string }
  address: string
  tracking?: { code: string; carrier: string; events: TimelineEvent[] }
  invoice?: { number: string; issued: string; key: string }
  boleto?: string
  returnUntil?: string
}

/* Product photos from public/fotos/produtos (credits in public/fotos/CREDITOS.md). */
const shirt = (detail: string, photo: string, qty = 1): OrderItem => ({ name: 'Camiseta Essencial', detail, qty, price: 129.9, photo })
const mug = (qty = 1): OrderItem => ({ name: 'Caneca de cerâmica 350 ml', qty, price: 59.9, photo: '/fotos/produtos/caneca-p.webp' })
const ADDRESS = 'Rua das Laranjeiras, 120, ap. 32 · Pinheiros, São Paulo, SP · 05422-000'

const seed: Order[] = [
  {
    id: '48231',
    date: '12/11/2026',
    status: 'shipped',
    headline: 'Chega hoje, até as 18h',
    items: [shirt('Azul-anil, M', '/fotos/produtos/camiseta-azul-anil-frente-p.webp', 2), mug()],
    shipping: 0,
    payment: { icon: CreditCardIcon, text: 'Cartão Visa final 4242 em 3x de R$ 106,57' },
    address: ADDRESS,
    tracking: {
      code: 'NW482310BR',
      carrier: 'Transportadora Ligeira',
      events: [
        { id: 'a', title: 'Pedido confirmado', time: '12/11, 14:02', state: 'done' },
        { id: 'b', title: 'Pagamento aprovado', time: '12/11, 14:05', state: 'done' },
        { id: 'c', title: 'Separado e embalado', time: '13/11, 09:30', state: 'done' },
        { id: 'd', title: 'Enviado', description: 'Saiu do centro de distribuição em Barueri, SP.', time: '13/11, 17:48', state: 'done' },
        { id: 'e', title: 'Saiu para entrega', description: 'Previsão: hoje até as 18h.', time: '15/11, 08:12', state: 'current' },
        { id: 'f', title: 'Entregue', state: 'upcoming' },
      ],
    },
    invoice: { number: '000.482.310', issued: '12/11/2026 às 14:06', key: '3526 1112 3456 7800 0190 5500 1000 4823 1010 0004 8231' },
  },
  {
    id: '48190',
    date: '10/11/2026',
    status: 'awaiting',
    headline: 'Pague o boleto até 16/11 para garantir o pedido',
    items: [{ name: 'Mochila Trilha 25 L', detail: 'Verde-musgo', qty: 1, price: 289.9, photo: '/fotos/produtos/mochila-p.webp' }],
    shipping: 18.9,
    payment: { icon: ReceiptDollarIcon, text: 'Boleto bancário, vence em 16/11/2026' },
    address: ADDRESS,
    boleto: '34191.79001 01043.510047 91020.150008 1 91070000030880',
    tracking: {
      code: '',
      carrier: '',
      events: [
        { id: 'a', title: 'Pedido feito', time: '10/11, 20:41', state: 'done' },
        { id: 'b', title: 'Aguardando o pagamento', description: 'Separamos o pedido assim que o banco confirmar o boleto (até 2 dias úteis).', state: 'current' },
        { id: 'c', title: 'Enviado', state: 'upcoming' },
        { id: 'd', title: 'Entregue', state: 'upcoming' },
      ],
    },
  },
  {
    id: '47952',
    date: '28/10/2026',
    status: 'delivered',
    headline: 'Entregue em 02/11/2026',
    items: [{ name: 'Óculos de sol Horizonte', qty: 1, price: 199.9, photo: '/fotos/produtos/oculos-de-sol-p.webp' }, shirt('Areia, P', '/fotos/produtos/camiseta-areia-frente-p.webp')],
    shipping: 0,
    discount: { label: 'Cupom PRIMEIRACOMPRA', value: 33 },
    payment: { icon: QrCodeIcon, text: 'Pix, pago em 28/10/2026' },
    address: ADDRESS,
    invoice: { number: '000.479.520', issued: '28/10/2026 às 10:12', key: '3526 1012 3456 7800 0190 5500 1000 4795 2010 0004 7952' },
    returnUntil: '02/12/2026',
  },
  {
    id: '47610',
    date: '15/10/2026',
    status: 'delivered',
    headline: 'Entregue em 19/10/2026',
    items: [{ name: 'Relógio Clássico', detail: 'Pulseira de couro', qty: 1, price: 349.9, photo: '/fotos/produtos/relogio-p.webp' }],
    shipping: 0,
    payment: { icon: CreditCardIcon, text: 'Cartão Mastercard final 5454 em 10x de R$ 34,99' },
    address: ADDRESS,
    invoice: { number: '000.476.100', issued: '15/10/2026 às 16:40', key: '3526 1012 3456 7800 0190 5500 1000 4761 0010 0004 7610' },
  },
  {
    id: '47233',
    date: '22/09/2026',
    status: 'cancelled',
    headline: 'Cancelado a seu pedido. O reembolso de R$ 132,70 caiu no Pix em 23/09.',
    items: [mug(2)],
    shipping: 12.9,
    payment: { icon: QrCodeIcon, text: 'Pix, reembolsado em 23/09/2026' },
    address: ADDRESS,
  },
]

const subtotalOf = (o: Order) => o.items.reduce((s, i) => s + i.qty * i.price, 0)
const totalOf = (o: Order) => subtotalOf(o) + o.shipping - (o.discount?.value ?? 0)
const countItems = (o: Order) => o.items.reduce((s, i) => s + i.qty, 0)

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(null), 2200)
    return () => clearTimeout(t)
  }, [copied])
  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setFailed(false)
      setCopied(key)
    } catch {
      setFailed(true)
    }
  }
  return { copied, failed, copy }
}

type Panel = 'invoice' | 'rate' | 'return' | 'cancel' | null

function OrderCard({
  order,
  defaultOpen,
  onBuyAgain,
  onCancel,
}: {
  order: Order
  defaultOpen?: boolean
  onBuyAgain: (o: Order) => void
  onCancel: (id: string) => void
}) {
  const base = useId()
  const [open, setOpen] = useState(!!defaultOpen)
  const [panel, setPanel] = useState<Panel>(null)
  const [rating, setRating] = useState(0)
  const [rated, setRated] = useState(false)
  const [ratingError, setRatingError] = useState(false)
  const [returnAsked, setReturnAsked] = useState(false)
  const { copied, failed, copy } = useCopy()
  const info = statusInfo[order.status]
  const first = order.items[0]
  const more = order.items.length - 1
  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p))

  return (
    <article aria-labelledby={`${base}-title`} className="overflow-hidden rounded-xl border border-border bg-surface">
      <header className="flex flex-col gap-3 border-b border-border bg-background-subtle px-4 py-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <dl className="grid grid-cols-3 gap-4 text-xs @xl:flex @xl:gap-8">
          <div className="flex flex-col gap-0.5">
            <dt className="text-fg-subtle">Pedido</dt>
            <dd id={`${base}-title`} className="font-medium text-fg">
              #{order.id}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-fg-subtle">Feito em</dt>
            <dd className="text-fg tabular-nums">{order.date}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-fg-subtle">Total</dt>
            <dd className="font-medium text-fg tabular-nums">{money(totalOf(order))}</dd>
          </div>
        </dl>
        <StatusBadge tone={info.tone} dot={order.status === 'shipped' ? 'pulse' : true} className="self-start @xl:self-auto">
          {info.label}
        </StatusBadge>
      </header>

      <div className="flex flex-col gap-4 p-4">
        <p className={cx('text-sm font-medium', order.status === 'awaiting' && 'text-warning', order.status === 'cancelled' && 'text-fg-muted')}>{order.headline}</p>

        <div className="flex items-center gap-3">
          <ul aria-label="Produtos" className="flex -space-x-2">
            {order.items.map((i) => (
              <li key={i.name} className="relative size-12 overflow-hidden rounded-lg border-2 border-surface bg-muted">
                <img src={i.photo} alt="" width={48} height={48} loading="lazy" decoding="async" className="size-full object-cover" />
                <span className="sr-only">
                  {i.qty} × {i.name}
                </span>
              </li>
            ))}
          </ul>
          <p className="min-w-0 text-sm">
            <span className="font-medium">{first.name}</span>
            {more > 0 && <span className="text-fg-muted"> e mais {more === 1 ? '1 produto' : `${more} produtos`}</span>}
            <span className="block text-xs text-fg-subtle">
              {countItems(order)} {countItems(order) === 1 ? 'item' : 'itens'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {order.status === 'awaiting' && order.boleto && (
            <Button size="sm" leftIcon={copied === 'boleto' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={() => copy(order.boleto!.replace(/\D/g, ''), 'boleto')}>
              {copied === 'boleto' ? 'Código copiado' : 'Copiar código do boleto'}
            </Button>
          )}
          {order.status !== 'awaiting' && (
            <Button size="sm" variant={order.status === 'delivered' || order.status === 'cancelled' ? 'primary' : 'secondary'} leftIcon={<HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />} onClick={() => onBuyAgain(order)}>
              Comprar de novo
            </Button>
          )}
          {order.invoice && order.status !== 'cancelled' && (
            <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={File02Icon} aria-hidden />} aria-expanded={panel === 'invoice'} aria-controls={`${base}-panel`} onClick={() => toggle('invoice')}>
              Ver nota fiscal
            </Button>
          )}
          {order.status === 'delivered' && !rated && (
            <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={StarIcon} aria-hidden />} aria-expanded={panel === 'rate'} aria-controls={`${base}-panel`} onClick={() => toggle('rate')}>
              Avaliar a compra
            </Button>
          )}
          {order.status === 'delivered' && order.returnUntil && !returnAsked && (
            <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />} aria-expanded={panel === 'return'} aria-controls={`${base}-panel`} onClick={() => toggle('return')}>
              Pedir troca
            </Button>
          )}
          {order.status === 'awaiting' && (
            <Button size="sm" variant="ghost" aria-expanded={panel === 'cancel'} aria-controls={`${base}-panel`} onClick={() => toggle('cancel')}>
              Cancelar pedido
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            aria-expanded={open}
            aria-controls={`${base}-details`}
            rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('transition-transform duration-200', open && 'rotate-180')} />}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Ocultar detalhes' : order.tracking?.code ? 'Rastrear e ver detalhes' : 'Ver detalhes'}
          </Button>
        </div>

        {failed && <p className="text-xs text-error">Não foi possível copiar. O navegador bloqueou a área de transferência; copie o texto manualmente.</p>}
        <p role="status" className="sr-only">
          {copied ? 'Copiado para a área de transferência.' : ''}
        </p>

        <div id={`${base}-panel`} hidden={!panel && !rated && !returnAsked}>
          {panel === 'invoice' && order.invoice && (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-sm font-semibold">Nota fiscal eletrônica nº {order.invoice.number}</h3>
                  <p className="text-xs text-fg-subtle">Série 1 · emitida em {order.invoice.issued} · valor {money(totalOf(order))}</p>
                </div>
                <Button size="icon-sm" variant="ghost" aria-label="Fechar a nota fiscal" onClick={() => setPanel(null)}>
                  <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                </Button>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-fg-subtle">Chave de acesso (fictícia)</span>
                <code className="rounded-md bg-muted px-2 py-1.5 font-mono text-xs break-all text-fg">{order.invoice.key}</code>
              </div>
              <Button size="sm" variant="secondary" className="self-start" leftIcon={copied === 'nfe' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={() => copy(order.invoice!.key.replace(/\s/g, ''), 'nfe')}>
                {copied === 'nfe' ? 'Chave copiada' : 'Copiar a chave de acesso'}
              </Button>
            </div>
          )}

          {panel === 'rate' && !rated && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                if (!rating) return setRatingError(true)
                setRated(true)
                setPanel(null)
              }}
              className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4"
            >
              <fieldset aria-describedby={ratingError ? `${base}-rating-error` : undefined}>
                <legend className="mb-2 text-sm font-medium">Que nota você dá para esta compra?</legend>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} className="cursor-pointer rounded-md p-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
                      <input
                        type="radio"
                        name={`${base}-rating`}
                        value={n}
                        checked={rating === n}
                        onChange={() => {
                          setRating(n)
                          setRatingError(false)
                        }}
                        className="sr-only"
                      />
                      <HugeiconsIcon icon={StarIcon} aria-hidden className={cx('size-6 transition-colors', n <= rating ? 'fill-current text-warning' : 'text-border-strong')} />
                      <span className="sr-only">
                        {n} {n === 1 ? 'estrela' : 'estrelas'}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {ratingError && (
                <p id={`${base}-rating-error`} className="text-xs text-error">
                  Escolha de 1 a 5 estrelas antes de enviar.
                </p>
              )}
              <div className="flex gap-2">
                <Button size="sm" type="submit">
                  Enviar avaliação
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>
                  Agora não
                </Button>
              </div>
            </form>
          )}

          {panel === 'return' && !returnAsked && (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
              <h3 className="text-sm font-semibold">Trocar ou devolver</h3>
              <p className="text-sm text-fg-muted">
                Você tem até {order.returnUntil} para pedir a troca, sem custo. Enviamos uma etiqueta de postagem para o seu e-mail; é só levar o pacote a
                uma agência dos Correios.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setReturnAsked(true)
                    setPanel(null)
                  }}
                >
                  Pedir a etiqueta de troca
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {panel === 'cancel' && (
            <section aria-labelledby={`${base}-cancel-h`} className="flex flex-col gap-3 rounded-lg border border-error/30 bg-error/6 p-4">
              <h3 id={`${base}-cancel-h`} className="text-sm font-semibold">
                Cancelar o pedido #{order.id}?
              </h3>
              <p className="text-sm text-fg-muted">O boleto deixa de valer e nada é cobrado. Se mudar de ideia depois, será preciso fazer um pedido novo.</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="destructive" onClick={() => onCancel(order.id)}>
                  Sim, cancelar o pedido
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setPanel(null)}>
                  Manter o pedido
                </Button>
              </div>
            </section>
          )}

          {rated && !panel && (
            <p role="status" className="flex items-center gap-2 text-sm text-success">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" aria-hidden /> Obrigado! Você avaliou esta compra com {rating} {rating === 1 ? 'estrela' : 'estrelas'}.
            </p>
          )}
          {returnAsked && !panel && (
            <div role="status" className="flex flex-wrap items-center gap-2 text-sm">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden /> Troca solicitada. A etiqueta de postagem chega no seu e-mail em alguns minutos.
              <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Undo03Icon} aria-hidden />} onClick={() => setReturnAsked(false)}>
                Desfazer
              </Button>
            </div>
          )}
        </div>

        <div id={`${base}-details`} hidden={!open} className="grid gap-6 border-t border-border pt-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {order.tracking ? (
            <section aria-labelledby={`${base}-track`} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id={`${base}-track`} className="text-sm font-semibold">
                  Acompanhe a entrega
                </h3>
                {order.tracking.code && (
                  <Button size="sm" variant="ghost" leftIcon={copied === 'track' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={() => copy(order.tracking!.code, 'track')}>
                    {copied === 'track' ? 'Copiado' : `Rastreio ${order.tracking.code}`}
                  </Button>
                )}
              </div>
              {order.tracking.carrier && <p className="text-xs text-fg-subtle">Entrega feita pela {order.tracking.carrier}</p>}
              <Timeline label={`Andamento do pedido ${order.id}`} variant="progress" events={order.tracking.events} />
            </section>
          ) : (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Situação</h3>
              <p className="flex items-start gap-2 text-sm text-fg-muted">
                <HugeiconsIcon icon={PackageSearchIcon} className="mt-0.5 size-4 shrink-0" aria-hidden />
                {order.status === 'cancelled' ? 'Este pedido foi cancelado e não será entregue.' : 'O pedido já foi entregue no endereço abaixo.'}
              </p>
            </section>
          )}

          <div className="flex flex-col gap-5">
            <section aria-labelledby={`${base}-items`} className="flex flex-col gap-2">
              <h3 id={`${base}-items`} className="text-sm font-semibold">
                Produtos
              </h3>
              <ul className="flex flex-col divide-y divide-border">
                {order.items.map((i) => (
                  <li key={i.name} className="flex items-center gap-3 py-2 text-sm">
                    <img src={i.photo} alt="" width={36} height={36} loading="lazy" decoding="async" className="size-9 shrink-0 rounded-md bg-muted object-cover" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{i.name}</span>
                      <span className="text-xs text-fg-subtle">
                        {i.detail ? `${i.detail} · ` : ''}
                        {i.qty} × {money(i.price)}
                      </span>
                    </span>
                    <span className="tabular-nums">{money(i.qty * i.price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="flex flex-col gap-1 border-t border-border pt-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-fg-muted">Subtotal</dt>
                  <dd className="tabular-nums">{money(subtotalOf(order))}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-fg-muted">Frete</dt>
                  <dd className="tabular-nums">{order.shipping ? money(order.shipping) : 'Grátis'}</dd>
                </div>
                {order.discount && (
                  <div className="flex justify-between text-success">
                    <dt>{order.discount.label}</dt>
                    <dd className="tabular-nums">−{money(order.discount.value)}</dd>
                  </div>
                )}
                <div className="flex justify-between font-semibold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{money(totalOf(order))}</dd>
                </div>
              </dl>
            </section>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex gap-2">
                <dt className="sr-only">Pagamento</dt>
                <HugeiconsIcon icon={order.payment.icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
                <dd className="text-fg-muted">{order.payment.text}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="sr-only">Endereço de entrega</dt>
                <HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
                <dd className="text-fg-muted">{order.address}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </article>
  )
}

/**
 * Order history: filter by status, search by product or number, and one
 * card per order with its status, the next useful action (copy the boleto,
 * buy again, see the invoice, rate, ask for an exchange, cancel) and details
 * that open with the delivery timeline, items, payment and address.
 */
/** Um pedido fechado no pagamento (`Checkout`) vira o primeiro da lista, aguardando o envio. */
function fromFlow(o: FlowOrder): Order {
  return {
    id: o.id,
    date: o.date,
    status: 'awaiting',
    headline: 'Pagamento aprovado · separando o pedido',
    items: o.items.map((i) => ({ name: i.name, detail: i.detail, qty: i.qty, price: i.price, photo: i.thumb })),
    shipping: 0,
    payment: { icon: CreditCardIcon, text: o.payment },
    address: ADDRESS,
  }
}

export default function OrderHistoryLayout() {
  const [orders, setOrders] = useState(seed)
  const flow = useFlowOrders()
  const seen = useRef(0)
  useEffect(() => {
    if (flow.length <= seen.current) return
    const fresh = flow.slice(0, flow.length - seen.current)
    seen.current = flow.length
    setOrders((list) => [...fresh.map(fromFlow), ...list])
  }, [flow])
  const [group, setGroup] = useState<Group>('all')
  const [query, setQuery] = useState('')
  const [bag, setBag] = useState(0)
  const [lastAdded, setLastAdded] = useState<{ order: string; count: number } | null>(null)

  const q = query.trim().toLowerCase()
  const visible = orders.filter(
    (o) => (group === 'all' || statusInfo[o.status].group === group) && (!q || `${o.id} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase().includes(q)),
  )

  const buyAgain = (o: Order) => {
    const count = countItems(o)
    setBag((b) => b + count)
    setLastAdded({ order: o.id, count })
  }

  const cancel = (id: string) =>
    setOrders((list) =>
      list.map((o): Order =>
        o.id === id
          ? {
              ...o,
              status: 'cancelled',
              headline: 'Cancelado a seu pedido em 15/11. Nada foi cobrado.',
              boleto: undefined,
              tracking: undefined,
              payment: { icon: ReceiptDollarIcon, text: 'Boleto cancelado, sem cobrança' },
            }
          : o,
      ),
    )

  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 @3xl:p-8 @[90rem]:max-w-[80rem] @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem]">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Meus pedidos</h1>
            <p className="text-sm text-fg-muted">
              {orders.length} pedidos nos últimos 3 meses. Acompanhe entregas, veja notas fiscais e compre de novo.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-fg-muted">
            <HugeiconsIcon icon={ShoppingBag01Icon} className="size-3.5" aria-hidden />
            Sacola: <span className="font-medium text-fg tabular-nums">{bag}</span> {bag === 1 ? 'item' : 'itens'}
          </span>
        </header>

        <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <SegmentedControl<Group>
            label="Situação dos pedidos"
            size="sm"
            value={group}
            onValueChange={setGroup}
            options={[
              { value: 'all', label: 'Todos' },
              { value: 'active', label: 'Em andamento' },
              { value: 'delivered', label: 'Entregues' },
              { value: 'cancelled', label: 'Cancelados' },
            ]}
          />
          <Input
            leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            aria-label="Buscar pedidos"
            placeholder="Produto ou número do pedido"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="@3xl:w-72"
          />
        </div>

        <p role="status" className={cx(lastAdded ? 'flex' : 'sr-only', 'flex-wrap items-center gap-2 rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm')}>
          {lastAdded && (
            <>
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden />
              {lastAdded.count} {lastAdded.count === 1 ? 'item do pedido' : 'itens do pedido'} #{lastAdded.order} {lastAdded.count === 1 ? 'foi' : 'foram'} para a sacola.
              <Button
                size="sm"
                variant="ghost"
                className="ml-auto"
                leftIcon={<HugeiconsIcon icon={Undo03Icon} aria-hidden />}
                onClick={() => {
                  setBag((b) => b - lastAdded.count)
                  setLastAdded(null)
                }}
              >
                Desfazer
              </Button>
            </>
          )}
        </p>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-12 text-center">
            <HugeiconsIcon icon={PackageSearchIcon} className="size-6 text-fg-subtle" aria-hidden />
            <p className="text-sm font-medium">Nenhum pedido encontrado</p>
            <p className="text-xs text-fg-muted">Confira o número do pedido ou escolha outra situação.</p>
            <Button
              size="sm"
              variant="secondary"
              className="mt-2"
              onClick={() => {
                setQuery('')
                setGroup('all')
              }}
            >
              Ver todos os pedidos
            </Button>
          </div>
        ) : (
          // Wide screens: two orders side by side, so a big screen shows twice as many without scrolling.
          <ol className="grid gap-4 @[90rem]:grid-cols-2 @[90rem]:items-start">
            {visible.map((o, i) => (
              <li key={o.id}>
                <OrderCard order={o} defaultOpen={i === 0 && o.status === 'shipped'} onBuyAgain={buyAgain} onCancel={cancel} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
