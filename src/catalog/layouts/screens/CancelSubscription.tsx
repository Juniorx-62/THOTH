import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  CalendarClockIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CreditCardIcon,
  Download01Icon,
  GiftIcon,
  LifebuoyIcon,
  PauseCircleIcon,
  PiggyBankIcon,
  SparklesIcon,
  Tick02Icon,
  UndoIcon,
} from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { ChoiceCards } from '../../components/choice-cards/ChoiceCards'
import { Field, Textarea } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Stepper } from '../../components/stepper/Stepper'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Stage = 'overview' | 'reason' | 'offer' | 'confirm' | 'cancelled' | 'kept'
type Reason = 'price' | 'usage' | 'features' | 'technical' | 'switch' | 'other'

const RENEWAL = '02/12/2026'
const EMAIL = 'ana.souza@exemplo.com.br'

const reasons: Array<{ value: Reason; label: string }> = [
  { value: 'price', label: 'Está caro para mim agora' },
  { value: 'usage', label: 'Não estou usando o suficiente' },
  { value: 'features', label: 'Falta um recurso de que preciso' },
  { value: 'technical', label: 'Tive problemas técnicos' },
  { value: 'switch', label: 'Vou usar outro serviço' },
  { value: 'other', label: 'Outro motivo' },
]

const pauseUntil = { '1': '02/01/2027', '2': '02/02/2027', '3': '02/03/2027' } as const
type PauseMonths = keyof typeof pauseUntil

interface Offer {
  icon: ReactNode
  title: string
  text: string
  cta: (months: PauseMonths) => string
  result: (months: PauseMonths) => string
}

const offers: Record<'discount' | 'pause' | 'downgrade' | 'support' | 'free', Offer> = {
  discount: {
    icon: <HugeiconsIcon icon={PiggyBankIcon} aria-hidden />,
    title: 'Fique com 50% de desconto por 3 meses',
    text: 'A mensalidade cai de R$ 49,90 para R$ 24,95 até fevereiro. Depois volta ao valor normal, e você continua podendo cancelar quando quiser.',
    cta: () => 'Quero o desconto',
    result: () => 'Desconto aplicado: as próximas 3 faturas serão de R$ 24,95.',
  },
  pause: {
    icon: <HugeiconsIcon icon={PauseCircleIcon} aria-hidden />,
    title: 'Pause em vez de cancelar',
    text: 'Fique até 3 meses sem pagar nada. Os projetos e a equipe ficam guardados, e tudo volta ao normal no fim da pausa.',
    cta: (m) => `Pausar por ${m} ${m === '1' ? 'mês' : 'meses'}`,
    result: (m) => `Assinatura pausada até ${pauseUntil[m]}. Nada será cobrado nesse período.`,
  },
  downgrade: {
    icon: <HugeiconsIcon icon={SparklesIcon} aria-hidden />,
    title: 'Que tal o plano Essencial?',
    text: 'Por R$ 19,90 por mês, você mantém os projetos e a equipe, sem os relatórios avançados. E a equipe de produto fica sabendo do recurso que faz falta.',
    cta: () => 'Mudar para o Essencial',
    result: () => `Plano alterado para Essencial a partir de ${RENEWAL}: R$ 19,90 por mês.`,
  },
  support: {
    icon: <HugeiconsIcon icon={LifebuoyIcon} aria-hidden />,
    title: 'Deixe a gente resolver primeiro',
    text: 'Uma pessoa do suporte técnico liga para você em até 1 dia útil. Se o problema continuar, o próximo mês fica por nossa conta.',
    cta: () => 'Pedir uma ligação do suporte',
    result: () => 'Pedido recebido. O suporte liga para (11) 9••••-4321 em até 1 dia útil.',
  },
  free: {
    icon: <HugeiconsIcon icon={GiftIcon} aria-hidden />,
    title: 'Fique mais 2 meses sem pagar',
    text: 'Use o Studio de graça em dezembro e janeiro e decida com calma. Se ainda quiser sair, é só cancelar antes de fevereiro.',
    cta: () => 'Aceitar os 2 meses grátis',
    result: () => 'Pronto! Dezembro e janeiro ficam por nossa conta.',
  },
}
const offerFor: Record<Reason, keyof typeof offers> = {
  price: 'discount',
  usage: 'pause',
  features: 'downgrade',
  technical: 'support',
  switch: 'free',
  other: 'discount',
}

const losses = [
  'Os 12 projetos ficam somente para leitura',
  'Carla Mendes, Diego Martins e Rafael Lima perdem o acesso',
  'Os relatórios avançados deixam de ser atualizados',
  'O endereço estudio.northwind.example sai do ar',
]
const keeps = [
  `Você usa tudo normalmente até ${RENEWAL}`,
  'Seus dados ficam guardados por 90 dias, caso queira voltar',
  'Dá para exportar tudo a qualquer momento',
]

const steps = [{ title: 'Motivo' }, { title: 'Oferta' }, { title: 'Confirmação' }]
const stepIndex: Partial<Record<Stage, number>> = { reason: 0, offer: 1, confirm: 2 }

/**
 * Cancel subscription flow: a reason survey, a retention offer that depends
 * on the reason, a confirmation of what will be lost (with a required
 * checkbox) and the final state, from where the subscription can be
 * reactivated. It opens on the survey; Back leads to the subscription
 * overview, and every step can be revisited through the stepper or Back.
 */
export default function CancelSubscriptionLayout() {
  const base = useId()
  const [stage, setStage] = useState<Stage>('reason')
  const [active, setActive] = useState(true)
  const [reason, setReason] = useState<Reason | ''>('')
  const [detail, setDetail] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [months, setMonths] = useState<PauseMonths>('1')
  const [understood, setUnderstood] = useState(false)
  const [ackError, setAckError] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [exported, setExported] = useState(false)
  const [kept, setKept] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const reasonGroup = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLTextAreaElement>(null)
  const ackBox = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    heading.current?.focus()
  }, [stage])

  const go = (next: Stage) => {
    moved.current = true
    setStage(next)
  }

  const offer = reason ? offers[offerFor[reason]] : offers.discount
  const reasonLabel = reasons.find((r) => r.value === reason)?.label

  const submitReason = (e: FormEvent) => {
    e.preventDefault()
    if (!reason) {
      setReasonError('Escolha um motivo para continuar.')
      reasonGroup.current?.querySelector<HTMLInputElement>('input')?.focus()
      return
    }
    if (reason === 'other' && !detail.trim()) {
      setDetailError('Conte em poucas palavras o motivo do cancelamento.')
      detailRef.current?.focus()
      return
    }
    go('offer')
  }

  const acceptOffer = () => {
    setKept(offer.result(months))
    go('kept')
  }

  const confirmCancel = (e: FormEvent) => {
    e.preventDefault()
    if (!understood) {
      setAckError(true)
      ackBox.current?.querySelector('input')?.focus()
      return
    }
    setCancelling(true)
    timer.current = setTimeout(() => {
      setCancelling(false)
      setActive(false)
      go('cancelled')
    }, 900)
  }

  const restart = () => {
    setReason('')
    setDetail('')
    setReasonError(null)
    setDetailError(null)
    setUnderstood(false)
    setAckError(false)
    setExported(false)
    setMonths('1')
  }

  const headingClass = 'text-lg font-semibold tracking-tight text-balance outline-none'
  const inFlow = stepIndex[stage] !== undefined

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      {/* Full screen on a tall screen: the form sits in the middle, a little wider on big screens. */}
      <div className="mx-auto my-auto flex w-full max-w-5xl flex-col gap-6 p-4 @3xl:p-8 @[100rem]:max-w-6xl">
        <header className="flex flex-col gap-1">
          <p className="text-xs text-fg-subtle">Conta · Assinatura</p>
          <h1 className="text-xl font-semibold tracking-tight">Assinatura</h1>
        </header>

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_280px] @4xl:items-start">
          <div className="flex min-w-0 flex-col gap-6">
            {inFlow && (
              <Stepper
                label="Etapas do cancelamento"
                steps={steps}
                current={stepIndex[stage]!}
                onStepClick={(i) => go((['reason', 'offer', 'confirm'] as const)[i])}
              />
            )}

            <section aria-labelledby={`${base}-h`} className="rounded-2xl border border-border bg-surface p-5 @3xl:p-6">
              {stage === 'overview' && (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                        Plano Studio
                      </h2>
                      <p className="text-sm text-fg-muted">R$ 49,90 por mês · assinante desde março de 2024</p>
                    </div>
                    <span
                      className={cx(
                        'inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-xs font-medium',
                        active ? 'bg-success/14 text-success' : 'bg-warning/14 text-warning',
                      )}
                    >
                      <span aria-hidden className={cx('size-1.5 rounded-full', active ? 'bg-success' : 'bg-warning')} />
                      {active ? 'Ativa' : `Cancelada, acesso até ${RENEWAL}`}
                    </span>
                  </div>
                  {notice && (
                    <p role="status" className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {notice}
                    </p>
                  )}
                  <dl className="grid grid-cols-3 gap-2 @xl:gap-3">
                    {[
                      ['Projetos', '12'],
                      ['Pessoas', '4'],
                      ['Arquivos', '2,4 GB'],
                    ].map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-0.5 rounded-xl border border-border bg-background p-3">
                        <dt className="text-xs text-fg-subtle">{k}</dt>
                        <dd className="text-lg font-semibold tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-medium">Incluído no plano</h3>
                    <ul className="grid gap-1.5 text-sm text-fg-muted @xl:grid-cols-2">
                      {['Projetos ilimitados', 'Até 5 pessoas na equipe', 'Relatórios avançados', 'Endereço próprio para o portal'].map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <HugeiconsIcon icon={Tick02Icon} className="size-4 shrink-0 text-success" aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm text-fg-muted">
                    <li className="flex items-center gap-2">
                      <HugeiconsIcon icon={CalendarClockIcon} className="size-4 shrink-0" aria-hidden />
                      {active ? `Renova em ${RENEWAL}, no cartão final 4242` : `Não será renovada. Depois de ${RENEWAL}, a conta passa para o plano gratuito.`}
                    </li>
                    <li className="flex items-center gap-2">
                      <HugeiconsIcon icon={CreditCardIcon} className="size-4 shrink-0" aria-hidden />
                      Última cobrança: R$ 49,90 em 02/11/2026
                    </li>
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    {active ? (
                      <Button
                        variant="destructive"
                        onClick={() => {
                          restart()
                          setNotice(null)
                          go('reason')
                        }}
                      >
                        Cancelar assinatura
                      </Button>
                    ) : (
                      <Button
                        leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
                        onClick={() => {
                          setActive(true)
                          setNotice(`Assinatura reativada. A próxima cobrança será em ${RENEWAL}.`)
                        }}
                      >
                        Reativar assinatura
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {stage === 'reason' && (
                <form noValidate onSubmit={submitReason} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Por que você quer cancelar?
                    </h2>
                    <p className="text-sm text-fg-muted">Sua resposta ajuda a melhorar o produto. Ela não muda nada no cancelamento.</p>
                  </div>
                  <div ref={reasonGroup} className="flex flex-col gap-2">
                    <ChoiceCards<Reason>
                      label="Motivo do cancelamento"
                      hideLabel
                      columns={2}
                      value={reason as Reason}
                      onValueChange={(v) => {
                        setReason(v)
                        setReasonError(null)
                        setDetailError(null)
                      }}
                      options={reasons.map((r) => ({ value: r.value, title: r.label }))}
                    />
                    {reasonError && (
                      <p role="alert" className="text-xs text-error">
                        {reasonError}
                      </p>
                    )}
                  </div>
                  {(reason === 'other' || reason === 'features' || reason === 'switch') && (
                    <Field
                      label={reason === 'features' ? 'Qual recurso faz falta?' : reason === 'switch' ? 'Para qual serviço você vai?' : 'Conte o motivo'}
                      hint={reason === 'other' ? undefined : 'Opcional.'}
                      error={detailError ?? undefined}
                      required={reason === 'other'}
                    >
                      {(f) => (
                        <Textarea
                          {...f}
                          ref={detailRef}
                          rows={3}
                          value={detail}
                          onChange={(e) => {
                            setDetail(e.target.value)
                            if (detailError) setDetailError(null)
                          }}
                        />
                      )}
                    </Field>
                  )}
                  <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
                    <Button variant="ghost" leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} onClick={() => go('overview')}>
                      Voltar
                    </Button>
                    <Button type="submit">Continuar</Button>
                  </div>
                </form>
              )}

              {stage === 'offer' && (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-fg-subtle">Você respondeu: {reasonLabel}</p>
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Antes de ir, uma proposta
                    </h2>
                  </div>
                  <div className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-primary/6 p-5">
                    <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-primary/14 text-primary-emphasis [&_svg]:size-5">
                      {offer.icon}
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-md font-semibold tracking-tight">{offer.title}</h3>
                      <p className="text-sm text-fg-muted">{offer.text}</p>
                    </div>
                    {reason === 'usage' && (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium">Por quanto tempo?</span>
                        <SegmentedControl<PauseMonths>
                          label="Tempo de pausa"
                          value={months}
                          onValueChange={setMonths}
                          options={[
                            { value: '1', label: '1 mês' },
                            { value: '2', label: '2 meses' },
                            { value: '3', label: '3 meses' },
                          ]}
                        />
                        <span className="text-xs text-fg-subtle">A assinatura volta sozinha em {pauseUntil[months]}.</span>
                      </div>
                    )}
                    <Button className="self-start" onClick={acceptOffer}>
                      {offer.cta(months)}
                    </Button>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
                    <Button variant="ghost" leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />} onClick={() => go('reason')}>
                      Voltar
                    </Button>
                    <Button variant="secondary" onClick={() => go('confirm')}>
                      Não, quero cancelar
                    </Button>
                  </div>
                </div>
              )}

              {stage === 'confirm' && (
                <form noValidate onSubmit={confirmCancel} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                      Confira o que muda
                    </h2>
                    <p className="text-sm text-fg-muted">O cancelamento vale no fim do período já pago, em {RENEWAL}.</p>
                  </div>
                  <div className="grid gap-4 @2xl:grid-cols-2">
                    <div className="flex flex-col gap-2 rounded-xl border border-error/25 bg-error/6 p-4">
                      <h3 className="text-sm font-semibold">O que você perde</h3>
                      <ul className="flex flex-col gap-2 text-sm">
                        {losses.map((l) => (
                          <li key={l} className="flex items-start gap-2">
                            <HugeiconsIcon icon={Cancel01Icon} className="mt-0.5 size-4 shrink-0 text-error" aria-hidden />
                            {l}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4">
                      <h3 className="text-sm font-semibold">O que continua</h3>
                      <ul className="flex flex-col gap-2 text-sm">
                        {keeps.map((k) => (
                          <li key={k} className="flex items-start gap-2">
                            <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                            {k}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="secondary" leftIcon={exported ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Download01Icon} aria-hidden />} disabled={exported} onClick={() => setExported(true)}>
                      {exported ? 'Exportação pedida' : 'Exportar meus dados'}
                    </Button>
                    <p role="status" className="text-xs text-fg-muted">
                      {exported ? `Preparando o arquivo. O link chega em ${EMAIL} em alguns minutos.` : 'Um arquivo .zip com projetos, relatórios e anexos.'}
                    </p>
                  </div>
                  <div ref={ackBox}>
                    <Checkbox
                      checked={understood}
                      onCheckedChange={(v) => {
                        setUnderstood(v)
                        if (v) setAckError(false)
                      }}
                      invalid={ackError}
                      label={`Entendi que a equipe perde o acesso a esses recursos em ${RENEWAL}.`}
                      description={ackError ? <span className="text-error">Marque esta caixa para confirmar o cancelamento.</span> : undefined}
                    />
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setKept('Sua assinatura continua ativa, sem nenhuma mudança.')
                        go('kept')
                      }}
                    >
                      Manter minha assinatura
                    </Button>
                    <Button type="submit" variant="destructive" loading={cancelling}>
                      Cancelar assinatura
                    </Button>
                  </div>
                </form>
              )}

              {(stage === 'cancelled' || stage === 'kept') && (
                <div className="flex flex-col items-center gap-4 py-6 text-center">
                  <span
                    aria-hidden
                    className={cx('grid size-12 place-items-center rounded-full', stage === 'kept' ? 'bg-success/14 text-success' : 'bg-muted text-fg-muted')}
                  >
                    {stage === 'kept' ? <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden className="size-6" /> : <HugeiconsIcon icon={CalendarClockIcon} aria-hidden className="size-6" />}
                  </span>
                  <h2 id={`${base}-h`} ref={heading} tabIndex={-1} className={headingClass}>
                    {stage === 'kept' ? 'Que bom que você vai ficar!' : 'Assinatura cancelada'}
                  </h2>
                  <p className="max-w-md text-sm text-fg-muted">
                    {stage === 'kept'
                      ? kept
                      : `Seu acesso ao plano Studio continua até ${RENEWAL}. Enviamos a confirmação para ${EMAIL} (protocolo 2026-1115-0042).`}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {stage === 'cancelled' && (
                      <Button
                        leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
                        onClick={() => {
                          setActive(true)
                          setNotice(`Assinatura reativada. A próxima cobrança será em ${RENEWAL}.`)
                          go('overview')
                        }}
                      >
                        Reativar assinatura
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setNotice(stage === 'kept' ? kept : null)
                        go('overview')
                      }}
                    >
                      Voltar para a assinatura
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside aria-label="Resumo" className="flex flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4">
            <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Resumo</span>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Plano</dt>
                <dd className="font-medium">Studio</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Valor</dt>
                <dd className="font-medium tabular-nums">R$ 49,90/mês</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">{active ? 'Próxima cobrança' : 'Acesso até'}</dt>
                <dd className="font-medium tabular-nums">{RENEWAL}</dd>
              </div>
              {reasonLabel && inFlow && (
                <div className="flex flex-col gap-0.5 border-t border-border pt-2">
                  <dt className="text-fg-muted">Motivo</dt>
                  <dd className="font-medium">{reasonLabel}</dd>
                </div>
              )}
            </dl>
            <p className="border-t border-border pt-3 text-xs text-fg-subtle">Nada é cobrado nesta demonstração.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}
