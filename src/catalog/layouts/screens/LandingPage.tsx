import { useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  BankIcon,
  BellRingIcon,
  Calculator01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Coffee03Icon,
  CroissantIcon,
  File02Icon,
  GlassesIcon,
  Menu01Icon,
  PlayIcon,
  QrCodeIcon,
  ScissorIcon,
  StethoscopeIcon,
  Tick02Icon,
  TrendingUpIcon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons'
import { Accordion } from '../../components/accordion/Accordion'
import { Button } from '../../components/button/Button'
import { Field, Input } from '../../components/input/Input'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Section = 'recursos' | 'como-funciona' | 'clientes' | 'duvidas' | 'comecar'

const navItems: Array<{ id: Section; label: string }> = [
  { id: 'recursos', label: 'Recursos' },
  { id: 'como-funciona', label: 'Como funciona' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'duvidas', label: 'Dúvidas' },
]

const customers = [
  { name: 'Padaria Trigo Bom', icon: CroissantIcon },
  { name: 'Ótica Visão Clara', icon: GlassesIcon },
  { name: 'Café Serra Azul', icon: Coffee03Icon },
  { name: 'Oficina Dois Irmãos', icon: Wrench01Icon },
  { name: 'Clínica Bem Viver', icon: StethoscopeIcon },
  { name: 'Salão Estilo Próprio', icon: ScissorIcon },
]

const features = [
  { icon: QrCodeIcon, title: 'Cobranças por Pix e boleto', text: 'Crie a cobrança em segundos e mande o link pelo celular. O pagamento aparece aqui assim que cai na conta.' },
  { icon: BankIcon, title: 'Conciliação automática', text: 'Conecte o banco e deixe o Northwind ligar cada entrada do extrato à cobrança certa.' },
  { icon: File02Icon, title: 'Nota fiscal em um clique', text: 'Emita a nota de serviço junto com a cobrança, sem digitar de novo os dados do cliente.' },
  { icon: TrendingUpIcon, title: 'Fluxo de caixa previsto', text: 'Saiba hoje quanto vai sobrar no fim do mês, já contando as contas a pagar e a receber.' },
  { icon: BellRingIcon, title: 'Lembretes que cobram por você', text: 'Avisos gentis antes e depois do vencimento, por e-mail e SMS, no horário que você escolher.' },
  { icon: Calculator01Icon, title: 'Relatórios para o contador', text: 'Tudo separado por categoria no fim do mês, sem planilha e sem retrabalho.' },
]

const steps = [
  { title: 'Crie a sua conta', text: 'Leva dois minutos. Você testa tudo por 14 dias, sem cartão de crédito.' },
  { title: 'Conecte o banco', text: 'Autorize a leitura do extrato pelo Open Finance. Só leitura: ninguém movimenta o seu dinheiro.' },
  { title: 'Emita a primeira cobrança', text: 'Escolha o cliente, o valor e o vencimento. O lembrete e a baixa do pagamento ficam com a gente.' },
]

const faq = [
  { id: 'instalar', title: 'Preciso instalar alguma coisa?', content: 'Não. O Northwind funciona no navegador do computador e do celular. Basta criar a conta e entrar.' },
  { id: 'preco', title: 'Quanto custa depois do teste grátis?', content: 'Os planos começam em R$ 49,90 por mês, com até 100 cobranças. Você só escolhe um plano no fim dos 14 dias, se quiser continuar.' },
  { id: 'seguranca', title: 'Os dados da minha empresa ficam seguros?', content: 'Sim. A conexão com o banco é só de leitura, os dados ficam criptografados e você pode apagar tudo quando quiser.' },
  { id: 'nota', title: 'Consigo emitir nota fiscal de serviço?', content: 'Sim, nas cidades que aceitam emissão automática. Ao criar a conta, mostramos se a sua cidade já está na lista.' },
  { id: 'cancelar', title: 'Posso cancelar quando quiser?', content: 'Pode. Não há fidelidade nem multa, e o acesso continua até o fim do período já pago.' },
]

const charges = [
  { who: 'Padaria Trigo Bom', how: 'Pix', value: 'R$ 1.250,00', paid: true },
  { who: 'Estúdio Maré', how: 'Boleto', value: 'R$ 3.400,00', paid: false },
  { who: 'Ótica Visão Clara', how: 'Pix', value: 'R$ 890,00', paid: true },
]
const bars = [38, 52, 45, 61, 58, 72, 66, 84]

/**
 * Scrolls the nearest scrolling box (the page, or the preview frame in the
 * gallery) so the section starts below the sticky header. On a real page,
 * anchor links with scroll-margin-top do the same job.
 */
function scrollToSection(el: HTMLElement | null) {
  if (!el) return
  let box = el.parentElement
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement
  const target = box ?? document.scrollingElement
  if (!target) return
  const scale = box ? box.getBoundingClientRect().height / box.offsetHeight || 1 : 1
  const top = (el.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0)) / scale + target.scrollTop - 64
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!el.closest('[data-motion="reduce"]')
  target.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
}

/** Product preview in the hero: a browser window with a small dashboard. */
function ProductMockup() {
  return (
    <figure className="relative m-0">
      <div
        role="img"
        aria-label="Prévia do painel do Northwind: saldo previsto, gráfico do mês e cobranças recentes"
        className="overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-lg"
      >
        <div aria-hidden className="flex items-center gap-1.5 border-b border-border bg-background-subtle px-3 py-2">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="mx-auto truncate rounded-md bg-muted px-3 py-0.5 font-mono text-2xs text-fg-subtle">app.northwind.example</span>
        </div>
        <div aria-hidden className="grid gap-3 p-3 @xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @xl:p-4">
          <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-3">
            <span className="text-2xs text-fg-subtle">Saldo previsto em 30/11</span>
            <span className="text-xl font-semibold tracking-tight tabular-nums">R$ 48.920,00</span>
            <span className="text-xs text-success">+12% sobre outubro</span>
            <div className="mt-3 flex h-24 items-end gap-1.5">
              {bars.map((h, i) => (
                <span key={i} className={cx('flex-1 rounded-t-sm', i === bars.length - 1 ? 'bg-primary' : 'bg-primary/25')} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3">
            <span className="text-2xs text-fg-subtle">Cobranças recentes</span>
            <ul className="flex flex-col divide-y divide-border">
              {charges.map((c) => (
                <li key={c.who} className="flex items-center gap-2 py-2 text-xs">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{c.who}</span>
                    <span className="text-fg-subtle">{c.how}</span>
                  </span>
                  <span className="flex flex-col items-end gap-0.5">
                    <span className="tabular-nums">{c.value}</span>
                    <span className={cx('rounded-sm px-1 text-2xs', c.paid ? 'bg-success/14 text-success' : 'bg-warning/14 text-warning')}>
                      {c.paid ? 'Pago' : 'Pendente'}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="absolute -bottom-5 left-4 hidden items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-3 py-2 shadow-lg @md:flex"
      >
        <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden className="size-4 text-success" />
        <span className="text-xs">
          <span className="font-medium">Pix recebido</span> · R$ 1.250,00
        </span>
      </div>
    </figure>
  )
}

/**
 * Landing page: sticky header with in-page navigation (a menu on narrow
 * frames), hero with a product preview, customer logos, features, numbered
 * steps, a sign-up band with validation, FAQ and footer.
 */
export default function LandingPageLayout() {
  const base = useId()
  const sid = (s: Section) => `${base}-${s}`
  const [menuOpen, setMenuOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const go = (s: Section) => (e?: MouseEvent) => {
    e?.preventDefault()
    setMenuOpen(false)
    scrollToSection(document.getElementById(sid(s)))
  }
  const start = () => {
    setMenuOpen(false)
    scrollToSection(document.getElementById(sid('comecar')))
    emailRef.current?.focus({ preventScroll: true })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) setError('Informe o seu e-mail para criar a conta.')
    else if (!/^\S+@\S+\.\S+$/.test(value)) setError('Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).')
    else {
      setError(null)
      setSentTo(value)
      return
    }
    emailRef.current?.focus()
  }

  const brand = (
    <span className="flex items-center gap-2 text-sm font-semibold">
      <span aria-hidden className="size-5 rounded-md bg-primary" />
      Northwind
    </span>
  )

  return (
    <div className="@container min-h-full bg-background text-fg">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] items-center gap-3 px-4 @3xl:px-8">
          {brand}
          <nav aria-label="Seções da página" className="ml-6 hidden items-center gap-1 @3xl:flex">
            {navItems.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={go(n.id)}
                className="rounded-md px-2.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <Button size="sm" onClick={start}>
              Começar grátis
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              className="@3xl:hidden"
              aria-label={menuOpen ? 'Fechar o menu' : 'Abrir o menu'}
              aria-expanded={menuOpen}
              aria-controls={`${base}-menu`}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <HugeiconsIcon icon={Cancel01Icon} aria-hidden /> : <HugeiconsIcon icon={Menu01Icon} aria-hidden />}
            </Button>
          </div>
        </div>
        <nav id={`${base}-menu`} aria-label="Seções da página" hidden={!menuOpen} className="border-t border-border px-4 py-2 @3xl:hidden">
          <ul className="flex flex-col">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={go(n.id)} className="flex h-10 items-center rounded-md px-2 text-sm hover:bg-muted">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <section aria-labelledby={`${base}-title`} className="overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] gap-12 px-4 pt-10 pb-14 @3xl:px-8 @3xl:pt-14 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @5xl:items-center @5xl:py-20">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-xs text-fg-muted">
                <span className="rounded-full bg-primary/14 px-2 py-0.5 text-2xs font-medium text-primary-emphasis">Novo</span>
                Conciliação automática com 12 bancos
              </span>
              <h1 id={`${base}-title`} className="text-3xl font-semibold tracking-tight text-balance @5xl:text-4xl">
                O financeiro da sua empresa em dia, sem planilhas
              </h1>
              <p className="max-w-lg text-base text-fg-muted">
                Cobre por Pix e boleto, concilie o extrato sem esforço e saiba hoje quanto vai sobrar no fim do mês.
              </p>
              <div className="flex w-full flex-col gap-2 @md:w-auto @md:flex-row">
                <Button size="lg" rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />} onClick={start}>
                  Começar grátis
                </Button>
                <Button size="lg" variant="secondary" leftIcon={<HugeiconsIcon icon={PlayIcon} aria-hidden />} onClick={go('como-funciona')}>
                  Ver como funciona
                </Button>
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-subtle">
                {['14 dias grátis', 'Sem cartão de crédito', 'Cancele quando quiser'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <HugeiconsIcon icon={Tick02Icon} className="size-3.5 text-success" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <ProductMockup />
          </div>
        </section>

        <section id={sid('clientes')} aria-labelledby={`${base}-clientes-h`} className="border-b border-border bg-background-subtle">
          <div className="mx-auto flex max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] flex-col gap-6 px-4 py-10 @3xl:px-8">
            <h2 id={`${base}-clientes-h`} className="text-center text-sm text-fg-muted">
              Mais de 4.000 pequenas empresas já organizam o caixa com o Northwind
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 @xl:grid-cols-3 @5xl:grid-cols-6">
              {customers.map((c) => (
                <li key={c.name} className="flex min-w-0 items-center justify-center gap-2 text-sm font-semibold tracking-tight text-fg-muted">
                  <HugeiconsIcon icon={c.icon} className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{c.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id={sid('recursos')} aria-labelledby={`${base}-recursos-h`} className="mx-auto max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] px-4 py-14 @3xl:px-8 @3xl:py-20">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Recursos</span>
            <h2 id={`${base}-recursos-h`} className="text-2xl font-semibold tracking-tight text-balance">
              Tudo o que o financeiro pede, sem precisar de uma equipe
            </h2>
            <p className="text-sm text-fg-muted">Seis ferramentas que conversam entre si. Você digita cada dado uma vez só.</p>
          </div>
          <ul className="mt-10 grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
            {features.map((f) => (
              <li key={f.title} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-primary/12 text-primary-emphasis">
                  <HugeiconsIcon icon={f.icon} className="size-4" aria-hidden />
                </span>
                <h3 className="text-md font-semibold tracking-tight">{f.title}</h3>
                <p className="text-sm text-fg-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id={sid('como-funciona')} aria-labelledby={`${base}-passos-h`} className="border-y border-border bg-background-subtle">
          <div className="mx-auto max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] px-4 py-14 @3xl:px-8 @3xl:py-20">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Como funciona</span>
              <h2 id={`${base}-passos-h`} className="text-2xl font-semibold tracking-tight text-balance">
                Comece a cobrar hoje, em três passos
              </h2>
            </div>
            <ol className="mt-10 grid gap-8 @3xl:grid-cols-3 @3xl:gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 @3xl:flex-col">
                  {i < steps.length - 1 && (
                    <span aria-hidden className="absolute top-5 left-14 -right-4 hidden border-t border-dashed border-border-strong @3xl:block" />
                  )}
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-primary/40 bg-primary/12 font-mono text-sm font-semibold text-primary-emphasis">
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-md font-semibold tracking-tight">{s.title}</h3>
                    <p className="text-sm text-fg-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id={sid('comecar')} aria-labelledby={`${base}-cta-h`} className="mx-auto max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] px-4 py-14 @3xl:px-8 @3xl:py-20">
          <div className="flex flex-col gap-6 rounded-2xl border border-primary/30 bg-primary/8 p-6 @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:p-10">
            <div className="flex max-w-md flex-col gap-2">
              <h2 id={`${base}-cta-h`} className="text-xl font-semibold tracking-tight text-balance @3xl:text-2xl">
                Organize o caixa de dezembro ainda hoje
              </h2>
              <p className="text-sm text-fg-muted">Crie a conta com o seu e-mail. O teste de 14 dias começa quando você emitir a primeira cobrança.</p>
            </div>
            {sentTo ? (
              <div role="status" className="flex w-full max-w-sm flex-col items-start gap-2 rounded-xl border border-success/30 bg-surface p-4">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 text-success" aria-hidden />
                  Conta criada
                </span>
                <p className="text-sm text-fg-muted">
                  Enviamos o link de acesso para <strong className="font-medium break-all text-fg">{sentTo}</strong>. Confira também a caixa de spam.
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSentTo(null)
                    setEmail('')
                  }}
                >
                  Usar outro e-mail
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="flex w-full flex-col gap-2 @4xl:max-w-md">
                <Field label="E-mail de trabalho" error={error ?? undefined}>
                  {(f) => (
                    <div className="flex flex-col gap-2 @md:flex-row">
                      <Input
                        {...f}
                        ref={emailRef}
                        type="email"
                        autoComplete="email"
                        placeholder="voce@suaempresa.com.br"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (error) setError(null)
                        }}
                        className="flex-1"
                      />
                      <Button type="submit">Criar conta grátis</Button>
                    </div>
                  )}
                </Field>
                <p className="text-xs text-fg-subtle">Ao criar a conta, você aceita os termos de uso e a política de privacidade.</p>
              </form>
            )}
          </div>
        </section>

        <section id={sid('duvidas')} aria-labelledby={`${base}-faq-h`} className="border-t border-border">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-14 @3xl:py-20">
            <h2 id={`${base}-faq-h`} className="text-center text-2xl font-semibold tracking-tight">
              Perguntas frequentes
            </h2>
            <Accordion items={faq} variant="separated" defaultOpen={['instalar']} />
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background-subtle">
        <div className="mx-auto grid max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] gap-8 px-4 py-10 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] @3xl:px-8">
          <div className="flex flex-col gap-2">
            {brand}
            <p className="max-w-xs text-sm text-fg-muted">O financeiro das pequenas empresas, do Pix à nota fiscal.</p>
          </div>
          <nav aria-labelledby={`${base}-footer-produto`} className="flex flex-col gap-2">
            <h2 id={`${base}-footer-produto`} className="text-xs font-medium text-fg">
              Produto
            </h2>
            <ul className="flex flex-col gap-1.5 text-sm">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-2">
            <h2 className="text-xs font-medium text-fg">Fale com a gente</h2>
            <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
              <li>ola@northwind.example</li>
              <li>(11) 4000-1234</li>
              <li>Seg. a sex., das 8h às 18h</li>
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] border-t border-border px-4 py-4 text-xs text-fg-subtle @3xl:px-8">
          © 2026 Northwind. Página de exemplo, com empresas e números fictícios.
        </p>
      </footer>
    </div>
  )
}
