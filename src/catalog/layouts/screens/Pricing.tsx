import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { Accordion } from '../../components/accordion/Accordion'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Billing = 'monthly' | 'yearly'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    blurb: 'For one person shipping side projects.',
    monthly: 0,
    yearly: 0,
    cta: 'Start free',
    features: ['3 projects', '1 seat', 'Community support', 'Preview deployments'],
  },
  {
    id: 'studio',
    name: 'Studio',
    blurb: 'For small teams that ship every week.',
    monthly: 24,
    yearly: 20,
    cta: 'Start 14-day trial',
    featured: true,
    features: ['Unlimited projects', '10 seats', 'Email support · 1 business day', 'Analytics and audit log', 'SSO with Google'],
  },
  {
    id: 'scale',
    name: 'Scale',
    blurb: 'For organisations with compliance needs.',
    monthly: 79,
    yearly: 66,
    cta: 'Talk to sales',
    features: ['Everything in Studio', 'Unlimited seats', 'SAML SSO and SCIM', '99.9% uptime SLA', 'Dedicated support'],
  },
]

const compare: Array<{ feature: string; values: Array<string | boolean> }> = [
  { feature: 'Projects', values: ['3', 'Unlimited', 'Unlimited'] },
  { feature: 'Seats', values: ['1', '10', 'Unlimited'] },
  { feature: 'Audit log', values: [false, true, true] },
  { feature: 'SAML SSO', values: [false, false, true] },
  { feature: 'Uptime SLA', values: [false, false, '99.9%'] },
]

const faq = [
  { id: 'switch', title: 'Can I switch plans later?', content: 'Yes. Upgrades apply immediately and are prorated; downgrades take effect at the end of the billing period.' },
  { id: 'yearly', title: 'How does yearly billing work?', content: 'You pay for twelve months up front at the lower monthly rate — about two months free — and can cancel renewal any time.' },
  { id: 'trial', title: 'Do I need a card for the trial?', content: 'No. The Studio trial runs for 14 days without a card; we remind you three days before it ends.' },
  { id: 'seats', title: 'What counts as a seat?', content: 'Anyone who can sign in to the workspace. Viewers on shared links don’t count.' },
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
      <div className="mx-auto flex max-w-5xl flex-col gap-10 p-4 @3xl:p-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Pricing</span>
          <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-balance @3xl:text-3xl">A plan for every stage of the team</h1>
          <p className="max-w-lg text-sm text-fg-muted">Start free, upgrade when you add teammates. Prices in USD per seat, excluding tax.</p>
          <div className="flex flex-col items-center gap-1.5">
            <SegmentedControl<Billing>
              label="Billing period"
              value={billing}
              onValueChange={setBilling}
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'yearly', label: 'Yearly' },
              ]}
            />
            <span className="text-xs text-success">{billing === 'yearly' ? 'You save about 2 months' : 'Switch to yearly to save ~17%'}</span>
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
                  <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-2xs font-medium text-primary-fg">Most popular</span>
                )}
                <div className="flex flex-col gap-1">
                  <h2 className="text-md font-semibold">{p.name}</h2>
                  <p className="text-sm text-fg-muted">{p.blurb}</p>
                </div>
                <p className="flex items-baseline gap-1" aria-live="polite">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">${price}</span>
                  <span className="text-sm text-fg-subtle">{price === 0 ? 'forever' : `per seat / month${billing === 'yearly' ? ', billed yearly' : ''}`}</span>
                </p>
                <Button variant={p.featured ? 'primary' : 'secondary'} fullWidth>
                  {p.cta}
                </Button>
                <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>

        <section aria-labelledby="compare-h" className="flex flex-col gap-3">
          <h2 id="compare-h" className="text-md font-semibold tracking-tight">Compare plans</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">Features by plan</caption>
              <thead>
                <tr className="border-b border-border bg-background-subtle">
                  <th scope="col" className="px-4 py-3 text-left font-mono text-2xs font-medium tracking-inscription text-fg-subtle uppercase">
                    Feature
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
                          <Check className="mx-auto size-4 text-success" aria-label="Included" />
                        ) : v === false ? (
                          <Minus className="mx-auto size-4 text-fg-subtle" aria-label="Not included" />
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
          <h2 id="faq-h" className="text-md font-semibold tracking-tight">Questions</h2>
          <Accordion items={faq} variant="separated" />
        </section>
      </div>
    </div>
  )
}
