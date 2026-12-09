import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MinusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Accordion } from '../../components/accordion/Accordion'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Billing = 'monthly' | 'yearly'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    blurb: 'Para quem trabalha sozinho em projetos pessoais.',
    monthly: 0,
    yearly: 0,
    cta: 'Começar grátis',
    features: ['3 projetos', '1 usuário', 'Suporte da comunidade', 'Prévia de cada publicação'],
  },
  {
    id: 'studio',
    name: 'Studio',
    blurb: 'Para equipes pequenas que publicam toda semana.',
    monthly: 24,
    yearly: 20,
    cta: 'Testar grátis por 14 dias',
    featured: true,
    features: ['Projetos ilimitados', '10 usuários', 'Suporte por e-mail · 1 dia útil', 'Análises e registro de auditoria', 'SSO com Google'],
  },
  {
    id: 'scale',
    name: 'Scale',
    blurb: 'Para organizações com exigências de conformidade.',
    monthly: 79,
    yearly: 66,
    cta: 'Falar com vendas',
    features: ['Tudo do Studio', 'Usuários ilimitados', 'SSO via SAML e SCIM', 'SLA de 99,9% de disponibilidade', 'Suporte dedicado'],
  },
]

const compare: Array<{ feature: string; values: Array<string | boolean> }> = [
  { feature: 'Projetos', values: ['3', 'Ilimitados', 'Ilimitados'] },
  { feature: 'Usuários', values: ['1', '10', 'Ilimitados'] },
  { feature: 'Registro de auditoria', values: [false, true, true] },
  { feature: 'SSO via SAML', values: [false, false, true] },
  { feature: 'SLA de disponibilidade', values: [false, false, '99,9%'] },
]

const faq = [
  { id: 'switch', title: 'Posso trocar de plano depois?', content: 'Sim. Ao subir de plano, a mudança vale na hora e você paga só a diferença proporcional; ao descer, a mudança vale no fim do período de cobrança.' },
  { id: 'yearly', title: 'Como funciona a cobrança anual?', content: 'Você paga doze meses adiantados pelo valor mensal mais baixo (cerca de dois meses grátis) e pode cancelar a renovação quando quiser.' },
  { id: 'trial', title: 'Preciso de cartão para o teste grátis?', content: 'Não. O teste do Studio dura 14 dias sem cartão, e avisamos você três dias antes de terminar.' },
  { id: 'seats', title: 'O que conta como usuário?', content: 'Qualquer pessoa que possa entrar no espaço de trabalho. Quem só vê por links compartilhados não conta.' },
]

/**
 * Pricing: monthly/yearly switch that updates every price, three plans with
 * one featured, a comparison table that scrolls inside its own box on narrow
 * frames, and an FAQ.
 */
export default function PricingLayout() {
  const [billing, setBilling] = useState<Billing>('yearly')
  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-5xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] flex-col gap-10 p-4 @3xl:p-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Preços</span>
          <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-balance @3xl:text-3xl">Um plano para cada fase da equipe</h1>
          <p className="max-w-lg text-sm text-fg-muted">Comece grátis e mude de plano quando a equipe crescer. Preços em reais por usuário, sem impostos.</p>
          <div className="flex flex-col items-center gap-1.5">
            <SegmentedControl<Billing>
              label="Período de cobrança"
              value={billing}
              onValueChange={setBilling}
              options={[
                { value: 'monthly', label: 'Mensal' },
                { value: 'yearly', label: 'Anual' },
              ]}
            />
            <span className="text-xs text-success">{billing === 'yearly' ? 'Você economiza cerca de 2 meses' : 'Mude para o anual e economize cerca de 17%'}</span>
          </div>
        </header>

        <ul className="grid gap-4 @3xl:grid-cols-3 @3xl:items-stretch">
          {plans.map((p) => {
            const price = billing === 'yearly' ? p.yearly : p.monthly
            return (
              <li
                key={p.id}
                className={cx(
                  'relative flex flex-col gap-5 rounded-2xl border bg-surface p-6',
                  p.featured ? 'border-primary shadow-[0_0_0_1px_var(--color-primary)] @3xl:-my-2 @3xl:py-8' : 'border-border',
                )}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-2xs font-medium text-primary-fg">Mais popular</span>
                )}
                <div className="flex flex-col gap-1">
                  <h2 className="text-md font-semibold">{p.name}</h2>
                  <p className="text-sm text-fg-muted">{p.blurb}</p>
                </div>
                <p className="flex items-baseline gap-1" aria-live="polite">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">R$ {price}</span>
                  <span className="text-sm text-fg-subtle">{price === 0 ? 'para sempre' : `por usuário/mês${billing === 'yearly' ? ', cobrado anualmente' : ''}`}</span>
                </p>
                <Button variant={p.featured ? 'primary' : 'secondary'} fullWidth>
                  {p.cta}
                </Button>
                <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>

        <section aria-labelledby="compare-h" className="flex flex-col gap-3">
          <h2 id="compare-h" className="text-md font-semibold tracking-tight">Compare os planos</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">Recursos por plano</caption>
              <thead>
                <tr className="border-b border-border bg-background-subtle">
                  <th scope="col" className="px-4 py-3 text-left font-mono text-2xs font-medium tracking-inscription text-fg-subtle uppercase">
                    Recurso
                  </th>
                  {plans.map((p) => (
                    <th key={p.id} scope="col" className={cx('px-4 py-3 text-center font-medium', p.featured && 'text-primary-emphasis')}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compare.map((row) => (
                  <tr key={row.feature} className="border-t border-border">
                    <th scope="row" className="px-4 py-2.5 text-left font-normal">
                      {row.feature}
                    </th>
                    {row.values.map((v, i) => (
                      <td key={i} className="px-4 py-2.5 text-center">
                        {v === true ? (
                          <HugeiconsIcon icon={Tick02Icon} className="mx-auto size-4 text-success" aria-label="Incluído" />
                        ) : v === false ? (
                          <HugeiconsIcon icon={MinusSignIcon} className="mx-auto size-4 text-fg-subtle" aria-label="Não incluído" />
                        ) : (
                          v
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="faq-h" className="mx-auto flex w-full max-w-2xl flex-col gap-3">
          <h2 id="faq-h" className="text-md font-semibold tracking-tight">Perguntas frequentes</h2>
          <Accordion items={faq} variant="separated" />
        </section>
      </div>
    </div>
  )
}
