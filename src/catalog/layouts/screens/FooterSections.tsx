import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { ArrowUp02Icon, CheckmarkCircle02Icon, InstagramIcon, Linkedin01Icon, YoutubeIcon } from '@hugeicons/core-free-icons'
import { motion, useInView, useReducedMotionConfig } from 'motion/react'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button, buttonClasses } from '../../components/button/Button'
import { Field, Input } from '../../components/input/Input'
import { Select } from '../../components/select/Select'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { BrandMark, SectionVariants, cx, scrollToElement } from '../sections'

/* Dados de exemplo (fictícios): empresas, links e perfis de redes sociais são de demonstração. */

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
/** Demo links stay on the page. */
const stay = (e: MouseEvent<HTMLAnchorElement>) => e.preventDefault()

const footerLink =
  'inline-flex min-h-6 items-center rounded-sm text-sm text-fg-muted transition-colors duration-150 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

const socials: Array<{ id: string; label: string; icon: IconSvgElement }> = [
  { id: 'instagram', label: 'Instagram', icon: InstagramIcon },
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin01Icon },
  { id: 'youtube', label: 'YouTube', icon: YoutubeIcon },
]

function SocialLinks({ owner, connector = 'de' }: { owner: string; connector?: string }) {
  return (
    <ul className="flex items-center gap-1">
      {socials.map((s) => (
        <li key={s.id}>
          <Tooltip content={s.label}>
            <a href="#" onClick={stay} aria-label={`${s.label} ${connector} ${owner}`} className={buttonClasses('ghost', 'icon')}>
              <HugeiconsIcon icon={s.icon} aria-hidden />
            </a>
          </Tooltip>
        </li>
      ))}
    </ul>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. Sitemap: columns, newsletter, system status and language             */
/* ---------------------------------------------------------------------- */

type Lang = 'pt' | 'en' | 'es'
const langTag: Record<Lang, string> = { pt: 'pt-BR', en: 'en', es: 'es' }
const languages = [
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
]

interface FooterCopy {
  heading: string
  sitemap: string
  tagline: string
  columns: Array<{ title: string; links: string[] }>
  newsletter: { label: string; hint: string; button: string; empty: string; invalid: string; done: (email: string) => string; again: string }
  status: string
  language: string
  backToTop: string
  rights: string
  legalLabel: string
  legal: string[]
}

const footerCopy: Record<Lang, FooterCopy> = {
  pt: {
    heading: 'Rodapé',
    sitemap: 'Mapa do site',
    tagline: 'O financeiro da sua empresa em dia, sem planilha.',
    columns: [
      { title: 'Produto', links: ['Contas a pagar', 'Contas a receber', 'Fluxo de caixa', 'Notas fiscais', 'Preços'] },
      { title: 'Empresa', links: ['Sobre nós', 'Carreiras', 'Imprensa', 'Contato'] },
      { title: 'Recursos', links: ['Blog', 'Guias gratuitos', 'Calculadora de impostos', 'Aulas ao vivo'] },
      { title: 'Ajuda', links: ['Central de ajuda', 'Falar com o suporte', 'Situação dos sistemas', 'Segurança'] },
    ],
    newsletter: {
      label: 'Receba as novidades uma vez por mês',
      hint: 'Sem propaganda. Para sair, é um clique.',
      button: 'Assinar',
      empty: 'Informe o seu e-mail.',
      invalid: 'Confira o e-mail: parece faltar o @ ou o domínio.',
      done: (email) => `Pronto! Confirme a inscrição no e-mail que enviamos para ${email}.`,
      again: 'Usar outro e-mail',
    },
    status: 'Todos os sistemas funcionando',
    language: 'Idioma',
    backToTop: 'Voltar ao topo',
    rights: '© 2026 Pitanga Tecnologia Ltda. Todos os direitos reservados.',
    legalLabel: 'Informações legais',
    legal: ['Privacidade', 'Termos de uso', 'Cookies'],
  },
  en: {
    heading: 'Footer',
    sitemap: 'Site map',
    tagline: "Your company's finances up to date, no spreadsheets.",
    columns: [
      { title: 'Product', links: ['Bills to pay', 'Receivables', 'Cash flow', 'Invoices', 'Pricing'] },
      { title: 'Company', links: ['About us', 'Careers', 'Press', 'Contact'] },
      { title: 'Resources', links: ['Blog', 'Free guides', 'Tax calculator', 'Live classes'] },
      { title: 'Help', links: ['Help center', 'Contact support', 'System status', 'Security'] },
    ],
    newsletter: {
      label: 'Get our news once a month',
      hint: 'No ads. One click to leave.',
      button: 'Subscribe',
      empty: 'Enter your email.',
      invalid: 'Check the email: the @ or the domain seems to be missing.',
      done: (email) => `Done! Confirm your subscription in the email we sent to ${email}.`,
      again: 'Use another email',
    },
    status: 'All systems operational',
    language: 'Language',
    backToTop: 'Back to top',
    rights: '© 2026 Pitanga Tecnologia Ltda. All rights reserved.',
    legalLabel: 'Legal information',
    legal: ['Privacy', 'Terms of use', 'Cookies'],
  },
  es: {
    heading: 'Pie de página',
    sitemap: 'Mapa del sitio',
    tagline: 'Las finanzas de tu empresa al día, sin planillas.',
    columns: [
      { title: 'Producto', links: ['Cuentas por pagar', 'Cuentas por cobrar', 'Flujo de caja', 'Facturas', 'Precios'] },
      { title: 'Empresa', links: ['Sobre nosotros', 'Empleos', 'Prensa', 'Contacto'] },
      { title: 'Recursos', links: ['Blog', 'Guías gratuitas', 'Calculadora de impuestos', 'Clases en vivo'] },
      { title: 'Ayuda', links: ['Centro de ayuda', 'Hablar con soporte', 'Estado de los sistemas', 'Seguridad'] },
    ],
    newsletter: {
      label: 'Recibe las novedades una vez al mes',
      hint: 'Sin publicidad. Para salir, un clic.',
      button: 'Suscribirme',
      empty: 'Escribe tu correo.',
      invalid: 'Revisa el correo: parece faltar la @ o el dominio.',
      done: (email) => `¡Listo! Confirma la suscripción en el correo que enviamos a ${email}.`,
      again: 'Usar otro correo',
    },
    status: 'Todos los sistemas funcionando',
    language: 'Idioma',
    backToTop: 'Volver arriba',
    rights: '© 2026 Pitanga Tecnologia Ltda. Todos los derechos reservados.',
    legalLabel: 'Información legal',
    legal: ['Privacidad', 'Términos de uso', 'Cookies'],
  },
}

/** The live dot pulses for a few seconds once it is seen, then stays still (nothing moves for more than 5 s). */
function useBriefPulse<T extends Element>(ms = 4000) {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { once: true })
  const [pulsing, setPulsing] = useState(true)
  useEffect(() => {
    if (!inView) return
    const t = setTimeout(() => setPulsing(false), ms)
    return () => clearTimeout(t)
  }, [inView, ms])
  return [ref, pulsing] as const
}

/** A full sitemap footer: link columns, a newsletter, system status, a language switch and "back to top". */
export function FooterSitemap() {
  const base = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLHeadingElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const [lang, setLang] = useState<Lang>('pt')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<'empty' | 'invalid' | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [pulseRef, pulsing] = useBriefPulse<HTMLSpanElement>()
  const t = footerCopy[lang]

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = email.trim()
    const problem = !v ? 'empty' : !isEmail(v) ? 'invalid' : null
    setError(problem)
    if (problem) return emailRef.current?.focus()
    setDone(v)
  }

  return (
    <div ref={rootRef} className="@container flex flex-col">
      <section aria-labelledby={`${base}-page`} className="mx-auto w-full max-w-6xl px-4 py-14 @3xl:px-8">
        <span className="inscription text-fg-subtle">Pitanga para pequenas empresas</span>
        <h2 ref={topRef} id={`${base}-page`} tabIndex={-1} className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-balance focus:outline-none">
          Comece o mês sabendo quanto vai entrar e sair
        </h2>
        <p className="mt-3 max-w-2xl text-base text-fg-muted">
          Contas a pagar e a receber, notas fiscais e conciliação bancária num painel só. Teste grátis por 30 dias, sem cartão de crédito.
        </p>
      </section>

      <footer lang={langTag[lang]} aria-labelledby={`${base}-footer`} className="border-t border-border bg-background-subtle">
        <h2 id={`${base}-footer`} className="sr-only">
          {t.heading}
        </h2>
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 @3xl:px-8">
          <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] @4xl:gap-12">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <BrandMark name="Pitanga" />
                <p className="max-w-xs text-sm text-fg-muted">{t.tagline}</p>
              </div>
              <span ref={pulseRef} className="inline-flex">
                <StatusBadge tone="success" dot={pulsing ? 'pulse' : true}>
                  {t.status}
                </StatusBadge>
              </span>

              {done ? (
                <div ref={doneRef} tabIndex={-1} role="status" className="flex max-w-sm flex-col items-start gap-2 rounded-xl border border-success/30 bg-surface p-4">
                  <p className="flex items-start gap-2 text-sm">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span className="min-w-0 break-words">{t.newsletter.done(done)}</span>
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setDone(null)
                      setEmail('')
                    }}
                  >
                    {t.newsletter.again}
                  </Button>
                </div>
              ) : (
                <form noValidate onSubmit={submit} className="flex max-w-sm flex-col">
                  <Field label={t.newsletter.label} hint={t.newsletter.hint} error={error ? t.newsletter[error] : undefined}>
                    {(f) => (
                      <div className="flex flex-col gap-2 @md:flex-row">
                        <Input
                          {...f}
                          ref={emailRef}
                          type="email"
                          autoComplete="email"
                          placeholder="voce@empresa.com.br"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            if (error) setError(null)
                          }}
                          className="@md:flex-1"
                        />
                        <Button type="submit" variant="secondary">
                          {t.newsletter.button}
                        </Button>
                      </div>
                    )}
                  </Field>
                </form>
              )}
            </div>

            <nav aria-label={t.sitemap} className="grid grid-cols-2 gap-x-6 gap-y-8 @3xl:grid-cols-4">
              {t.columns.map((col) => (
                <div key={col.title} className="flex min-w-0 flex-col gap-3">
                  <h3 className="text-sm font-semibold text-fg">{col.title}</h3>
                  <ul className="flex flex-col gap-1.5">
                    {col.links.map((l) => (
                      <li key={l}>
                        <a href="#" onClick={stay} className={footerLink}>
                          {l}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 @4xl:flex-row @4xl:items-center @4xl:justify-between">
            <div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:gap-6">
              <p className="text-xs text-fg-subtle">{t.rights}</p>
              <nav aria-label={t.legalLabel}>
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {t.legal.map((l) => (
                    <li key={l}>
                      <a href="#" onClick={stay} className={cx(footerLink, 'text-xs')}>
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor={`${base}-lang`} className="text-xs text-fg-muted">
                  {t.language}
                </label>
                <div className="w-36">
                  <Select id={`${base}-lang`} size="sm" options={languages} value={lang} onValueChange={(v) => setLang(v as Lang)} />
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<HugeiconsIcon icon={ArrowUp02Icon} aria-hidden />}
                onClick={() => {
                  scrollToElement(rootRef.current, 0)
                  topRef.current?.focus({ preventScroll: true })
                }}
              >
                {t.backToTop}
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. One row: links with a highlight that slides under the pointer        */
/* ---------------------------------------------------------------------- */

const studioPages = [
  { id: 'inicio', label: 'Início', title: 'Estúdio Baobá', text: 'Identidade visual, embalagens e sites para negócios de Salvador e do Recôncavo.' },
  { id: 'projetos', label: 'Projetos', title: 'Projetos recentes', text: 'Marcas e embalagens que fizemos em 2026, da Padaria Trigo Bom ao Café Serra Azul.' },
  { id: 'servicos', label: 'Serviços', title: 'O que fazemos', text: 'Identidade visual a partir de R$ 4.800,00, sites a partir de R$ 6.500,00 e embalagens sob orçamento.' },
  { id: 'sobre', label: 'Sobre', title: 'Sobre o estúdio', text: 'Somos quatro designers no Rio Vermelho, em Salvador, trabalhando juntos desde 2019.' },
  { id: 'diario', label: 'Diário', title: 'Diário', text: 'Bastidores dos projetos, rascunhos e escolhas de cor. Um texto novo por mês.' },
  { id: 'contato', label: 'Contato', title: 'Fale com a gente', text: 'Escreva para ola@baoba.example ou passe no estúdio, de segunda a sexta, das 9h às 18h.' },
]

/** A single-row footer: brand, links with a sliding highlight, social links and copyright. Wraps and centres on narrow screens. */
export function FooterOneRow() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [current, setCurrent] = useState('projetos')
  const [pointer, setPointer] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  // The highlight follows the pointer, then the focus; with neither, it rests on the current page.
  const shown = pointer ?? focused ?? current
  const page = studioPages.find((p) => p.id === current) ?? studioPages[0]

  return (
    <div className="@container flex flex-1 flex-col">
      <section aria-labelledby={`${base}-page`} className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16 @3xl:px-8">
        <span className="inscription text-fg-subtle">Página atual: {page.label}</span>
        <h2 id={`${base}-page`} className="mt-3 text-2xl font-semibold tracking-tight text-balance">
          {page.title}
        </h2>
        <p className="mt-3 max-w-xl text-base text-fg-muted">{page.text}</p>
        <p className="mt-6 text-xs text-fg-subtle">Os links do rodapé trocam esta página de exemplo.</p>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 py-6 text-center @3xl:px-8 @5xl:flex-nowrap @5xl:justify-between">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              setCurrent('inicio')
            }}
            aria-label="Estúdio Baobá, página inicial"
            className="shrink-0 rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <BrandMark name="Estúdio Baobá" />
          </a>
          <nav aria-label="Rodapé">
            <ul
              className="relative isolate flex flex-wrap justify-center gap-0.5"
              onPointerLeave={() => setPointer(null)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(null)
              }}
            >
              {studioPages.map((l) => (
                <li key={l.id}>
                  <a
                    href="#"
                    aria-current={current === l.id ? 'page' : undefined}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setPointer(l.id)}
                    onFocus={() => setFocused(l.id)}
                    onClick={(e) => {
                      e.preventDefault()
                      setCurrent(l.id)
                    }}
                    className={cx(
                      'relative inline-flex h-control-md items-center rounded-md px-3 text-sm transition-colors duration-150',
                      'focus-visible:outline-2 focus-visible:outline-ring',
                      current === l.id ? 'font-medium text-fg' : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {shown === l.id && (
                      <motion.span
                        layoutId={`${base}-highlight`}
                        aria-hidden
                        transition={reduce ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.3 }}
                        className="absolute inset-0 -z-10 rounded-md bg-muted"
                      />
                    )}
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <SocialLinks owner="Estúdio Baobá" connector="do" />
            <p className="text-xs whitespace-nowrap text-fg-subtle">© 2026 Estúdio Baobá</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Call to action and a full-width wordmark                             */
/* ---------------------------------------------------------------------- */

const aroeiraColumns = [
  { title: 'Produto', links: ['Contas a pagar', 'Contas a receber', 'Conciliação bancária', 'Relatórios', 'Preços'] },
  { title: 'Para quem', links: ['Microempreendedor (MEI)', 'Comércio', 'Prestadores de serviço', 'Contadores'] },
  { title: 'Empresa', links: ['Sobre a Aroeira', 'Carreiras', 'Imprensa', 'Contato'] },
  { title: 'Ajuda', links: ['Central de ajuda', 'Situação dos sistemas', 'Segurança', 'Falar com o suporte'] },
]

/** A footer that opens with a call to action, then link columns and the brand drawn across the whole width. */
export function FooterCtaWordmark() {
  const base = useId()
  return (
    <footer className="@container overflow-hidden bg-background">
      <div className="mx-auto flex max-w-6xl flex-col px-4 pt-10 @3xl:px-8 @3xl:pt-14">
        <section aria-labelledby={`${base}-cta`} className="relative isolate overflow-hidden rounded-2xl border border-border-strong bg-surface p-6 @3xl:p-10">
          <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-construction opacity-70 [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_65%)]" />
          <div className="flex flex-col gap-6 @4xl:flex-row @4xl:items-end @4xl:justify-between">
            <div className="flex max-w-xl flex-col gap-3">
              <h2 id={`${base}-cta`} className="text-2xl font-semibold tracking-tight text-balance">
                Pronto para organizar o caixa de dezembro?
              </h2>
              <p className="text-base text-fg-muted">13º, férias e estoque de fim de ano no mesmo painel. Teste grátis por 30 dias, sem cartão de crédito.</p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 @md:flex-row">
              <a href="#" onClick={stay} className={buttonClasses('primary', 'lg')}>
                Começar grátis
              </a>
              <a href="#" onClick={stay} className={buttonClasses('secondary', 'lg')}>
                Falar com um especialista
              </a>
            </div>
          </div>
        </section>

        <h2 id={`${base}-map`} className="sr-only">
          Mapa do site
        </h2>
        <nav aria-labelledby={`${base}-map`} className="grid grid-cols-2 gap-x-6 gap-y-8 py-12 @3xl:grid-cols-4">
          {aroeiraColumns.map((col) => (
            <div key={col.title} className="flex min-w-0 flex-col gap-3">
              <h3 className="text-sm font-semibold text-fg">{col.title}</h3>
              <ul className="flex flex-col gap-1.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" onClick={stay} className={footerLink}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* The brand as a drawing: stretched to the full width by textLength, read by no one. */}
        <svg aria-hidden viewBox="0 0 1000 232" className="block h-auto w-full select-none">
          <text x="4" y="216" textLength="992" lengthAdjust="spacingAndGlyphs" fontSize="284" fontWeight="600" className="fill-fg/10">
            Aroeira
          </text>
        </svg>

        <div className="flex flex-col gap-4 border-t border-border py-6 @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <p className="text-xs text-fg-subtle">© 2026 Aroeira Tecnologia Ltda. Todos os direitos reservados.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <nav aria-label="Informações legais">
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {['Privacidade', 'Termos de uso', 'Cookies'].map((l) => (
                  <li key={l}>
                    <a href="#" onClick={stay} className={cx(footerLink, 'text-xs')}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <SocialLinks owner="Aroeira" connector="da" />
          </div>
        </div>
      </div>
    </footer>
  )
}

/**
 * Footers: a full sitemap with newsletter, status and language, a single row
 * with a sliding highlight, and a call to action above a full-width wordmark.
 */
export default function FooterSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'mapa', label: 'Mapa do site', description: 'Quatro colunas de links, newsletter com validação, situação dos sistemas, troca de idioma e Voltar ao topo.', Component: FooterSitemap },
        { id: 'linha', label: 'Uma linha', description: 'Marca, links com um destaque que desliza para o link sob o mouse ou com foco, redes sociais e direitos autorais.', Component: FooterOneRow },
        { id: 'chamada', label: 'Chamada e marca', description: 'Faixa de chamada com duas ações, colunas de links e a marca desenhada na largura toda.', Component: FooterCtaWordmark },
      ]}
    />
  )
}
