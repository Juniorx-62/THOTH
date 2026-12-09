import { useMemo, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, CheckmarkCircle02Icon, CreditCardIcon, SquareLock01Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'
import { shopFlow, useFlowBag } from './_shop-flow'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

const planItems = [
  { name: 'Plano Studio', detail: 'Anual · 10 usuários', price: 1440 },
  { name: 'Armazenamento extra', detail: '500 GB', price: 120 },
]
const COUPON = 'THOTH20'

/** Brand from the first digits — shown as the card is typed. */
function brandOf(digits: string) {
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  return null
}

const groupCard = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
const groupExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

type Field = 'email' | 'name' | 'card' | 'expiry' | 'cvc' | 'zip'

/**
 * Checkout: a short form beside the order summary. The summary collapses to a
 * toggle on narrow frames, the card brand appears while typing, errors are
 * shown on submit next to each field and focus jumps to the first one.
 */
export default function CheckoutLayout() {
  const [values, setValues] = useState<Record<Field, string>>({ email: '', name: '', card: '', expiry: '', cvc: '', zip: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState(false)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [paying, setPaying] = useState(false)
  const [paid, setPaid] = useState(false)
  // Com itens na sacola (vindos da página de produto) o pagamento é deles; sem itens, o plano de exemplo.
  const bag = useFlowBag()
  const items = bag.length ? bag.map((i) => ({ name: i.name, detail: `${i.detail} · ${i.qty} ${i.qty === 1 ? 'unidade' : 'unidades'}`, price: i.price * i.qty })) : planItems
  const formRef = useRef<HTMLFormElement>(null)

  const subtotal = items.reduce((s, i) => s + i.price, 0)
  const discount = applied ? Math.round(subtotal * 0.2) : 0
  const tax = Math.round((subtotal - discount) * 0.08)
  const total = subtotal - discount + tax
  const money = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`
  const brand = useMemo(() => brandOf(values.card.replace(/\D/g, '')), [values.card])

  const set = (k: Field, v: string) => {
    setValues((s) => ({ ...s, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const validate = () => {
    const e: Partial<Record<Field, string>> = {}
    if (!/\S+@\S+\.\S+/.test(values.email)) e.email = 'Informe um e-mail para receber o recibo.'
    if (!values.name.trim()) e.name = 'Informe o nome impresso no cartão.'
    if (values.card.replace(/\D/g, '').length < 15) e.card = 'Informe o número completo do cartão.'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.expiry)) e.expiry = 'Use o formato MM/AA.'
    if (!/^\d{3,4}$/.test(values.cvc)) e.cvc = 'Informe os 3 ou 4 dígitos do verso do cartão.'
    if (!values.zip.trim()) e.zip = 'Informe o seu CEP.'
    return e
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setPaying(true)
    const paidBag = bag
    const cardText = `Cartão ${brand ?? ''} final ${values.card.replace(/\D/g, '').slice(-4)}`.replace('  ', ' ')
    setTimeout(() => {
      setPaying(false)
      setPaid(true)
      if (paidBag.length) {
        shopFlow.placeOrder({ id: String(48300 + Math.floor(Math.random() * 600)), date: new Date().toLocaleDateString('pt-BR'), items: paidBag, payment: cardText })
      }
    }, 1200)
  }

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === COUPON) {
      setApplied(true)
      setCouponError(null)
    } else setCouponError(`“${coupon}” não é um cupom válido. Tente ${COUPON}.`)
  }

  const summary = (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {items.map((i) => (
          <li key={i.name} className="flex items-start justify-between gap-3 text-sm">
            <span className="flex flex-col">
              <span className="font-medium">{i.name}</span>
              <span className="text-xs text-fg-subtle">{i.detail}</span>
            </span>
            <span className="tabular-nums">{money(i.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="co-coupon">
            Cupom de desconto
          </label>
          <input
            id="co-coupon"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            disabled={applied}
            placeholder="Cupom de desconto"
            aria-invalid={!!couponError || undefined}
            aria-describedby={couponError ? 'co-coupon-err' : undefined}
            className="h-control-md min-w-0 flex-1 rounded-md border border-border-strong bg-background px-3 text-sm uppercase outline-none pointer-coarse:text-base placeholder:normal-case placeholder:text-fg-subtle focus:border-ring disabled:opacity-60"
          />
          <Button variant="secondary" onClick={applyCoupon} disabled={applied || !coupon.trim()}>
            Aplicar
          </Button>
        </div>
        {couponError && (
          <p id="co-coupon-err" className="text-xs text-error">
            {couponError}
          </p>
        )}
        {applied && (
          <p className="flex items-center gap-1.5 text-xs text-success">
            <HugeiconsIcon icon={Tag01Icon} className="size-3" aria-hidden /> {COUPON} aplicado: 20% de desconto
          </p>
        )}
      </div>
      <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-fg-muted">Subtotal</dt>
          <dd className="tabular-nums">{money(subtotal)}</dd>
        </div>
        {applied && (
          <div className="flex justify-between text-success">
            <dt>Desconto</dt>
            <dd className="tabular-nums">−{money(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-fg-muted">Impostos (8%)</dt>
          <dd className="tabular-nums">{money(tax)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-md font-semibold">
          <dt>Total a pagar hoje</dt>
          <dd className="tabular-nums">{money(total)}</dd>
        </div>
      </dl>
    </div>
  )

  if (paid) {
    return (
      <div className="@container grid min-h-[640px] place-items-center bg-background p-6 text-fg">
        <div role="status" className="flex max-w-sm flex-col items-center gap-3 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-success/14 text-success">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-6" aria-hidden />
          </span>
          <h1 className="text-xl font-semibold tracking-tight">Pagamento recebido</h1>
          <p className="text-sm text-fg-muted">
            {money(total)} cobrados no {brand ?? 'cartão'} com final {values.card.replace(/\D/g, '').slice(-4)}. O recibo foi enviado para {values.email}.
          </p>
          <Button variant="secondary" onClick={() => setPaid(false)}>
            Voltar para a demonstração
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      {/* Full screen on a tall screen: the form sits in the middle, a little wider on big screens. */}
      <div className="mx-auto my-auto grid w-full max-w-5xl gap-6 @[100rem]:max-w-6xl p-4 @3xl:grid-cols-[minmax(0,1fr)_340px] @3xl:gap-10 @3xl:p-8">
        {/* Narrow frames: the summary folds into a toggle above the form. */}
        <section aria-label="Resumo do pedido" className="rounded-xl border border-border bg-surface @3xl:order-2 @3xl:self-start">
          <button
            type="button"
            onClick={() => setSummaryOpen((o) => !o)}
            aria-expanded={summaryOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm @3xl:hidden"
          >
            <span className="flex items-center gap-1.5 font-medium">
              {summaryOpen ? 'Ocultar' : 'Mostrar'} resumo do pedido
              <HugeiconsIcon icon={ArrowDown01Icon} className={cx('size-4 transition-transform', summaryOpen && 'rotate-180')} aria-hidden />
            </span>
            <span className="font-semibold tabular-nums">{money(total)}</span>
          </button>
          <h2 className="hidden px-5 pt-5 text-sm font-medium @3xl:block">Resumo do pedido</h2>
          <div className={cx('border-t border-border p-4 @3xl:border-t-0 @3xl:p-5', !summaryOpen && 'hidden @3xl:block')}>{summary}</div>
        </section>

        <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-6 @3xl:order-1">
          <header className="flex flex-col gap-1">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="size-5 rounded-md bg-primary" /> Northwind
            </span>
            <h1 className="text-xl font-semibold tracking-tight">Finalizar compra</h1>
          </header>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">Contato</legend>
            <TextField label="E-mail para o recibo" name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} error={errors.email} required />
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 flex items-center gap-2 text-sm font-medium">
              Pagamento <HugeiconsIcon icon={SquareLock01Icon} className="size-3 text-fg-subtle" aria-label="Criptografado" />
            </legend>
            <TextField label="Nome impresso no cartão" name="name" autoComplete="cc-name" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} required />
            <div className="relative">
              <TextField
                label="Número do cartão"
                name="card"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 1234 1234 1234"
                value={values.card}
                onChange={(e) => set('card', groupCard(e.target.value))}
                error={errors.card}
                hint={brand ? `Bandeira ${brand} identificada` : 'Para testar, use 4242 4242 4242 4242'}
                required
              />
              <HugeiconsIcon icon={CreditCardIcon} className={cx('pointer-events-none absolute top-[34px] right-3 size-4', brand ? 'text-primary-emphasis' : 'text-fg-subtle')} aria-hidden />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Validade" name="expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={values.expiry} onChange={(e) => set('expiry', groupExpiry(e.target.value))} error={errors.expiry} required />
              <TextField label="CVV" name="cvc" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={values.cvc} onChange={(e) => set('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))} error={errors.cvc} required />
            </div>
            <TextField label="CEP" name="zip" autoComplete="postal-code" value={values.zip} onChange={(e) => set('zip', e.target.value)} error={errors.zip} required />
          </fieldset>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" loading={paying} fullWidth>
              Pagar {money(total)}
            </Button>
            <p className="text-center text-xs text-fg-subtle">Apenas uma demonstração: nada é cobrado e nenhum dado sai desta página.</p>
          </div>
        </form>
      </div>
    </div>
  )
}
