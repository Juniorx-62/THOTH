import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Baby01Icon,
  BirthdayCakeIcon,
  BulbIcon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DentalToothIcon,
  Dumbbell01Icon,
  Home01Icon,
  Location01Icon,
  Mail01Icon,
  Mortarboard01Icon,
  Restaurant01Icon,
  StethoscopeIcon,
  Sun03Icon,
  Tick02Icon,
  UserGroupIcon,
  Video01Icon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { AvatarStack } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { Dialog } from '../../components/dialog/Dialog'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, Textarea, TextField } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Select } from '../../components/select/Select'
import { TabPanel, Tabs } from '../../components/tabs/Tabs'
import { RollingNumber, SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios): a Cardume é um sistema para restaurantes inventado para a demo. Valores de 2026. */

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1]
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
/** R$ 1.250 (no cents) */
const reais = (n: number) => money.format(n)
const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)
const isLink = (v: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v)
const photo = (id: string) => `/fotos/pessoas/${id}.webp`

/* ---------------------------------------------------------------------- */
/* 1. Open roles: tabs by area, a place filter, rows that open, a form       */
/* ---------------------------------------------------------------------- */

type RoleArea = 'engenharia' | 'design' | 'produto' | 'comercial'
type Place = 'remoto' | 'sao-paulo' | 'recife'

const areaLabel: Record<RoleArea, string> = { engenharia: 'Engenharia', design: 'Design', produto: 'Produto', comercial: 'Comercial' }
const placeLabel: Record<Place, string> = { remoto: 'Remoto', 'sao-paulo': 'São Paulo', recife: 'Recife' }

interface Role {
  id: string
  title: string
  area: RoleArea
  place: Place
  /** How the work happens, shown under the title. */
  model: string
  salary: [number, number]
  isNew?: boolean
  tasks: string[]
  needs: string[]
}

const roles: Role[] = [
  {
    id: 'back-end',
    title: 'Pessoa desenvolvedora back-end sênior',
    area: 'engenharia',
    place: 'remoto',
    model: 'Remoto, de qualquer cidade do Brasil',
    salary: [14000, 18000],
    isNew: true,
    tasks: ['Construir a parte do sistema que recebe os pedidos de 9 mil restaurantes', 'Fazer o cardápio carregar rápido mesmo no horário do almoço', 'Revisar o código da equipe e ajudar quem está chegando'],
    needs: ['5 anos ou mais criando sistemas usados por muita gente', 'Experiência com bancos de dados e filas de mensagens', 'Facilidade para explicar decisões técnicas por escrito'],
  },
  {
    id: 'front-end',
    title: 'Pessoa desenvolvedora front-end plena',
    area: 'engenharia',
    place: 'sao-paulo',
    model: 'Híbrido em São Paulo, 2 dias no escritório',
    salary: [9000, 12000],
    tasks: ['Criar as telas que o restaurante usa no caixa e na cozinha', 'Garantir que tudo funcione bem no celular e no tablet', 'Trabalhar junto com o design desde o rascunho'],
    needs: ['3 anos ou mais criando interfaces para a web', 'Cuidado com acessibilidade e com telas pequenas', 'Vontade de conversar com quem usa o produto'],
  },
  {
    id: 'aplicativos',
    title: 'Pessoa desenvolvedora de aplicativos sênior',
    area: 'engenharia',
    place: 'recife',
    model: 'Híbrido no Recife, 2 dias no escritório',
    salary: [13000, 16500],
    tasks: ['Cuidar do aplicativo que os garçons usam para lançar pedidos', 'Fazer o aplicativo funcionar mesmo quando a internet cai', 'Planejar com o produto o que entra em cada versão'],
    needs: ['5 anos ou mais criando aplicativos para celular', 'Experiência com aplicativos que funcionam sem internet', 'Inglês para ler documentação'],
  },
  {
    id: 'design-produto',
    title: 'Designer de produto pleno',
    area: 'design',
    place: 'remoto',
    model: 'Remoto, de qualquer cidade do Brasil',
    salary: [8500, 11000],
    isNew: true,
    tasks: ['Desenhar o novo fluxo de entregas, do pedido à porta do cliente', 'Visitar restaurantes para ver o produto em uso', 'Manter a biblioteca de componentes junto com a engenharia'],
    needs: ['Portfólio com projetos de produto digital', '3 anos ou mais desenhando para web ou celular', 'Facilidade para testar ideias cedo e com pouca gente'],
  },
  {
    id: 'design-conteudo',
    title: 'Designer de conteúdo',
    area: 'design',
    place: 'sao-paulo',
    model: 'Híbrido em São Paulo, 2 dias no escritório',
    salary: [7000, 9500],
    tasks: ['Escrever os textos das telas, dos avisos e das mensagens de erro', 'Criar um guia de escrita para toda a empresa', 'Revisar com o atendimento as dúvidas mais comuns'],
    needs: ['Portfólio com textos de interface', 'Escrita clara para quem não é da área', 'Experiência com pesquisa com usuários é um diferencial'],
  },
  {
    id: 'gerente-produto',
    title: 'Gerente de produto sênior',
    area: 'produto',
    place: 'sao-paulo',
    model: 'Híbrido em São Paulo, 2 dias no escritório',
    salary: [15000, 19000],
    tasks: ['Decidir o que a equipe de pagamentos constrói a cada trimestre', 'Acompanhar os números de uso e de satisfação', 'Conversar todo mês com pelo menos dez donos de restaurante'],
    needs: ['5 anos ou mais em produto digital', 'Experiência com pagamentos ou finanças', 'Gosto por decidir com dados e com conversas'],
  },
  {
    id: 'dados-produto',
    title: 'Analista de dados de produto',
    area: 'produto',
    place: 'recife',
    model: 'Híbrido no Recife, 2 dias no escritório',
    salary: [7500, 10000],
    tasks: ['Responder perguntas como “por que os pedidos caem às terças?”', 'Montar painéis que as equipes usam toda semana', 'Desenhar testes para comparar duas versões de uma tela'],
    needs: ['2 anos ou mais analisando dados', 'Saber consultar bancos de dados', 'Clareza para contar o que os números mostram'],
  },
  {
    id: 'vendas',
    title: 'Executiva ou executivo de vendas',
    area: 'comercial',
    place: 'recife',
    model: 'Híbrido no Recife, com visitas a restaurantes',
    salary: [5500, 7000],
    tasks: ['Apresentar a Cardume a restaurantes do Nordeste', 'Acompanhar os primeiros 30 dias de cada cliente novo', 'Trazer para o produto o que os clientes pedem'],
    needs: ['2 anos ou mais em vendas para empresas', 'Carteira de motorista', 'Experiência com restaurantes é um diferencial'],
  },
  {
    id: 'sucesso',
    title: 'Analista de sucesso do cliente',
    area: 'comercial',
    place: 'remoto',
    model: 'Remoto, de qualquer cidade do Brasil',
    salary: [5000, 6500],
    tasks: ['Ajudar restaurantes a tirar mais proveito do sistema', 'Organizar treinamentos por vídeo para equipes de salão', 'Avisar cedo quando um cliente está insatisfeito'],
    needs: ['1 ano ou mais em atendimento ou sucesso do cliente', 'Paciência para ensinar quem não é da área', 'Boa escrita'],
  },
]

type AreaTab = 'todas' | RoleArea
type PlaceFilter = 'todos' | Place

interface Application {
  name: string
  email: string
  link: string
  message: string
}
const blank: Application = { name: '', email: '', link: '', message: '' }

/** Application form in a dialog: checks the fields on send, shows the wait and confirms in place. */
function ApplyDialog({ open, onOpenChange, role }: { open: boolean; onOpenChange: (open: boolean) => void; role: Role | null }) {
  const formId = useId()
  const [form, setForm] = useState<Application>(blank)
  const [errors, setErrors] = useState<Partial<Record<keyof Application, string>>>({})
  const [status, setStatus] = useState<'editing' | 'sending' | 'sent'>('editing')
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const linkRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const set = (key: keyof Application, value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const close = (next: boolean) => {
    if (next) return
    onOpenChange(false)
    // Start over the next time the dialog opens.
    setTimeout(() => {
      setForm(blank)
      setErrors({})
      setStatus('editing')
    }, 300)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    const link = form.link.trim()
    const found: Partial<Record<keyof Application, string>> = {}
    if (!name) found.name = 'Informe o seu nome completo.'
    if (!email) found.email = 'Informe o seu e-mail para receber a resposta.'
    else if (!isEmail(email)) found.email = 'Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).'
    if (!link) found.link = 'Cole o link do seu portfólio ou do seu LinkedIn.'
    else if (!isLink(link)) found.link = 'Confira o link: ele deve ser um endereço como https://seusite.com.br.'
    setErrors(found)
    const first = found.name ? nameRef : found.email ? emailRef : found.link ? linkRef : null
    if (first) {
      first.current?.focus()
      return
    }
    setStatus('sending')
    timer.current = setTimeout(() => setStatus('sent'), 900)
  }

  const title = status === 'sent' ? 'Candidatura enviada' : role ? `Candidatar-se: ${role.title}` : 'Cadastrar currículo'
  const description =
    status === 'sent' ? undefined : role ? `${areaLabel[role.area]} · ${role.model}. Leva uns 2 minutos.` : 'Guardamos os seus dados e avisamos quando abrir uma vaga parecida com o seu perfil.'

  return (
    <Dialog
      open={open}
      onOpenChange={close}
      title={title}
      description={description}
      busy={status === 'sending'}
      dismissible={status !== 'editing' || (!form.name && !form.email && !form.link && !form.message)}
      footer={
        status === 'sent' ? (
          <Button onClick={() => close(false)}>Fechar</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => close(false)} disabled={status === 'sending'}>
              Cancelar
            </Button>
            <Button type="submit" form={formId} loading={status === 'sending'}>
              {role ? 'Enviar candidatura' : 'Cadastrar currículo'}
            </Button>
          </>
        )
      }
    >
      {status === 'sent' ? (
        <div role="status" className="flex flex-col items-start gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-success/14 text-success">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5" aria-hidden />
          </span>
          <p className="text-sm text-fg-muted">
            {role ? (
              <>
                Recebemos a sua candidatura para <strong className="font-medium text-fg">{role.title}</strong>.
              </>
            ) : (
              'Recebemos o seu currículo.'
            )}{' '}
            A Larissa, do recrutamento, responde em até 5 dias úteis em <strong className="font-medium break-all text-fg">{form.email.trim()}</strong>.
          </p>
          <p className="text-xs text-fg-subtle">Enquanto isso, você pode acompanhar as etapas da seleção na página de carreiras.</p>
        </div>
      ) : (
        <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-4">
          <TextField ref={nameRef} label="Nome completo" autoComplete="name" required value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
          <TextField
            ref={emailRef}
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com.br"
            required
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            error={errors.email}
          />
          <TextField
            ref={linkRef}
            label="Portfólio ou LinkedIn"
            type="url"
            inputMode="url"
            placeholder="https://"
            required
            value={form.link}
            onChange={(e) => set('link', e.target.value)}
            error={errors.link}
            hint="Um link basta: portfólio, perfil profissional ou repositório de código."
          />
          <Field label="Mensagem (opcional)" hint="Conte por que esta vaga combina com você." aside={`${form.message.length} / 500`}>
            {(f) => <Textarea {...f} rows={3} maxLength={500} value={form.message} onChange={(e) => set('message', e.target.value)} />}
          </Field>
        </form>
      )}
    </Dialog>
  )
}

/** Job openings: tabs by area with counts, a place filter, rows that open with the details and an application dialog. */
export function CareersRoles() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [area, setArea] = useState<AreaTab>('todas')
  const [place, setPlace] = useState<PlaceFilter>('todos')
  const [open, setOpen] = useState<string[]>([])
  const [applyFor, setApplyFor] = useState<Role | null>(null)
  const [dialog, setDialog] = useState(false)

  const inPlace = place === 'todos' ? roles : roles.filter((r) => r.place === place)
  const shown = area === 'todas' ? inPlace : inPlace.filter((r) => r.area === area)
  const tabs = [
    { id: 'todas', label: 'Todas', badge: inPlace.length },
    ...(Object.keys(areaLabel) as RoleArea[]).map((a) => ({ id: a, label: areaLabel[a], badge: inPlace.filter((r) => r.area === a).length })),
  ]
  const apply = (role: Role | null) => {
    setApplyFor(role)
    setDialog(true)
  }
  const toggle = (id: string) => setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Carreiras na Cardume"
          title="Venha fazer o sistema que roda 9 mil restaurantes"
          description="Todas as vagas mostram a faixa salarial. Escolha a área e o local, abra uma vaga para ver o dia a dia e se candidate em 2 minutos."
        />

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
            <Tabs aria-label="Área" idBase={`${base}-area`} items={tabs} value={area} onValueChange={(id) => setArea(id as AreaTab)} className="min-w-0" />
            <Field label="Local" className="@3xl:w-56">
              {(f) => (
                <Select
                  id={f.id}
                  aria-describedby={f['aria-describedby']}
                  value={place}
                  onValueChange={(v) => setPlace(v as PlaceFilter)}
                  options={[
                    { value: 'todos', label: 'Todos os locais' },
                    { value: 'remoto', label: 'Remoto' },
                    { value: 'sao-paulo', label: 'São Paulo' },
                    { value: 'recife', label: 'Recife' },
                  ]}
                />
              )}
            </Field>
          </div>

          <TabPanel idBase={`${base}-area`} tabId={area} active className="flex flex-col gap-3 rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {shown.length === 0
                ? 'Nenhuma vaga com esses filtros.'
                : `${shown.length} ${shown.length === 1 ? 'vaga aberta' : 'vagas abertas'}${area === 'todas' ? '' : ` em ${areaLabel[area]}`}${place === 'todos' ? '' : `, ${placeLabel[place]}`}`}
            </p>
            {shown.length === 0 ? (
              <EmptyState
                variant="dashed"
                icon={<HugeiconsIcon icon={UserGroupIcon} />}
                title={`Nenhuma vaga ${area === 'todas' ? '' : `de ${areaLabel[area]} `}${place === 'todos' ? 'agora' : place === 'remoto' ? 'remota agora' : `em ${placeLabel[place]} agora`}`}
                description="Abrimos vagas novas todo mês. Veja as outras vagas ou deixe o seu currículo, e avisamos quando abrir uma parecida."
                actions={
                  <>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setArea('todas')
                        setPlace('todos')
                      }}
                    >
                      Ver todas as vagas
                    </Button>
                    <Button onClick={() => apply(null)}>Cadastrar currículo</Button>
                  </>
                }
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {shown.map((r) => {
                  const isOpen = open.includes(r.id)
                  return (
                    <li key={r.id} className={cx('rounded-xl border bg-surface shadow-highlight transition-colors duration-200', isOpen ? 'border-border-strong' : 'border-border hover:border-border-strong')}>
                      <h3>
                        <button
                          type="button"
                          id={`${base}-role-${r.id}`}
                          aria-expanded={isOpen}
                          aria-controls={`${base}-details-${r.id}`}
                          onClick={() => toggle(r.id)}
                          className="flex w-full items-start gap-4 rounded-xl p-4 text-left outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring @md:items-center @md:p-5"
                        >
                          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-semibold tracking-tight">{r.title}</span>
                              {r.isNew && (
                                <StatusBadge tone="primary" size="sm">
                                  Nova
                                </StatusBadge>
                              )}
                            </span>
                            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
                              <span>{areaLabel[r.area]}</span>
                              <span className="flex items-center gap-1">
                                <HugeiconsIcon icon={Location01Icon} className="size-3.5 text-fg-subtle" aria-hidden />
                                {r.model}
                              </span>
                              <span className="tabular-nums">
                                {reais(r.salary[0])} a {reais(r.salary[1])}
                              </span>
                            </span>
                          </span>
                          <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('mt-1 size-4 shrink-0 text-fg-subtle transition-transform duration-200 @md:mt-0', isOpen && 'rotate-180')} />
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="details"
                            id={`${base}-details-${r.id}`}
                            role="region"
                            aria-labelledby={`${base}-role-${r.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.24, ease }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-5 border-t border-border p-4 @md:p-5">
                              <div className="grid gap-5 @2xl:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                  <h4 className="text-sm font-semibold">O que você vai fazer</h4>
                                  <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
                                    {r.tasks.map((t) => (
                                      <li key={t} className="flex gap-2">
                                        <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-fg-subtle" />
                                        {t}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="flex flex-col gap-2">
                                  <h4 className="text-sm font-semibold">O que pedimos</h4>
                                  <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
                                    {r.needs.map((t) => (
                                      <li key={t} className="flex gap-2">
                                        <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                                        {t}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              <div className="flex flex-col gap-3 rounded-lg bg-background-subtle p-3 @md:flex-row @md:items-center @md:justify-between">
                                <p className="flex flex-col gap-0.5">
                                  <span className="text-xs text-fg-subtle">Faixa salarial (CLT, por mês)</span>
                                  <span className="text-base font-semibold tabular-nums">
                                    {reais(r.salary[0])} a {reais(r.salary[1])}
                                  </span>
                                </p>
                                <Button onClick={() => apply(r)} rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />}>
                                  Candidatar-se
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  )
                })}
              </ul>
            )}
          </TabPanel>
        </div>
      </div>
      <ApplyDialog open={dialog} onOpenChange={setDialog} role={applyFor} />
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Benefits: real values, per month or per year, beside a photo           */
/* ---------------------------------------------------------------------- */

type Period = 'mes' | 'ano'

const moneyBenefits = [
  { title: 'Vale-refeição ou alimentação', detail: 'Você divide o valor entre os dois cartões como preferir.', monthly: 1250, icon: Restaurant01Icon },
  { title: 'Plano de saúde nacional', detail: '100% pago para você e seus dependentes, sem coparticipação.', monthly: 1180, note: 'Custo médio que a Cardume paga por pessoa.', icon: StethoscopeIcon },
  { title: 'Plano odontológico', detail: 'Também para os seus dependentes.', monthly: 48, icon: DentalToothIcon },
  { title: 'Auxílio home office', detail: 'Para internet, energia e uma cadeira confortável.', monthly: 200, icon: Home01Icon },
  { title: 'Educação', detail: 'Cursos, livros, idiomas e eventos da sua escolha.', yearly: 3000, icon: Mortarboard01Icon },
  { title: 'Bem-estar', detail: 'Academia, terapia, esporte ou o que fizer bem para você.', monthly: 150, icon: Dumbbell01Icon },
]

const timeBenefits = [
  { title: 'Folga no aniversário', detail: 'O dia é seu, e a equipe já sabe.', icon: BirthdayCakeIcon },
  { title: 'Licença parental de 6 meses', detail: 'Para mães, pais e adoções, com salário integral.', icon: Baby01Icon },
  { title: 'Recesso no fim do ano', detail: 'Do Natal ao Ano-Novo, sem descontar das férias.', icon: Sun03Icon },
  { title: 'Horário flexível', detail: 'Só as reuniões entre 10 h e 16 h têm hora marcada.', icon: Clock01Icon },
]

const perPeriod = (b: { monthly?: number; yearly?: number }, period: Period) => {
  const yearly = b.yearly ?? (b.monthly ?? 0) * 12
  return period === 'ano' ? yearly : yearly / 12
}

/** Benefits with real values that switch between per month and per year, beside a photo of the team, with the yearly total in focus. */
export function CareersBenefits() {
  const base = useId()
  const [period, setPeriod] = useState<Period>('mes')
  const total = moneyBenefits.reduce((sum, b) => sum + perPeriod(b, period), 0)
  const unit = period === 'mes' ? 'por mês' : 'por ano'

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Benefícios"
          title="O que vem junto com o salário"
          description="Valores de 2026, iguais para todas as pessoas, do estágio à diretoria. Veja quanto cada um vale por mês ou por ano."
        />
        <div className="grid gap-10 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:items-start @4xl:gap-12">
          <div className="flex flex-col gap-4 @4xl:sticky @4xl:top-6">
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
              <img
                src="/fotos/lugares/equipe-reuniao.webp"
                width={960}
                height={1080}
                alt="Pessoas da equipe conversando ao redor de uma mesa de madeira"
                loading="lazy"
                decoding="async"
                className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-fg/10 object-[center_60%] @4xl:aspect-[8/9]"
              />
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-primary/30 bg-primary/8 p-5">
              <span className="text-sm text-fg-muted">Total em benefícios, além do salário</span>
              <span className="flex flex-wrap items-baseline gap-x-2">
                <RollingNumber value={total} format={reais} className="text-3xl font-semibold tracking-tight" />
                <span className="text-sm text-fg-muted">{unit}</span>
              </span>
              <span className="text-xs text-fg-subtle">Para uma pessoa sem dependentes. Os planos de saúde e odontológico valem para a família toda.</span>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold">Em dinheiro</h3>
                <SegmentedControl<Period>
                  label="Mostrar valores"
                  size="sm"
                  value={period}
                  onValueChange={setPeriod}
                  options={[
                    { value: 'mes', label: 'Por mês' },
                    { value: 'ano', label: 'Por ano' },
                  ]}
                />
              </div>
              <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface shadow-highlight">
                {moneyBenefits.map((b) => {
                  const converted = (period === 'mes' && b.yearly) || (period === 'ano' && b.monthly)
                  return (
                    <li key={b.title} className="flex items-start gap-3 p-4">
                      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
                        <HugeiconsIcon icon={b.icon} className="size-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-medium">{b.title}</span>
                        <span className="text-xs text-fg-muted">{b.detail}</span>
                        {(b.note || converted) && (
                          <span className="text-2xs text-fg-subtle">
                            {b.note ?? (period === 'mes' ? `Pago uma vez por ano: ${reais(b.yearly ?? 0)}.` : `12 × ${reais(b.monthly ?? 0)}.`)}
                          </span>
                        )}
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                        <RollingNumber value={perPeriod(b, period)} format={reais} className="text-sm font-semibold" />
                        <span className="text-2xs whitespace-nowrap text-fg-subtle">{unit}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-base font-semibold">Em tempo e cuidado</h3>
              <ul className="grid gap-3 @xl:grid-cols-2">
                {timeBenefits.map((b) => (
                  <li key={b.title} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-highlight">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
                      <HugeiconsIcon icon={b.icon} className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-medium">{b.title}</span>
                      <span className="text-xs text-fg-muted">{b.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Hiring steps: one step at a time, the recruiter and a call to book    */
/* ---------------------------------------------------------------------- */

const team = {
  larissa: { name: 'Larissa Melo', role: 'Recrutadora', src: photo('larissa') },
  rafael: { name: 'Rafael Lima', role: 'Engenheiro sênior', src: photo('rafael') },
  camila: { name: 'Camila Rocha', role: 'Designer de produto', src: photo('camila') },
  thiago: { name: 'Thiago Alves', role: 'Gestor da equipe', src: photo('thiago') },
  juliana: { name: 'Juliana Costa', role: 'Diretora de produto', src: photo('juliana') },
}

const steps = [
  {
    title: 'Inscrição',
    duration: '5 minutos',
    where: 'Pelo site',
    people: [team.larissa],
    evaluated: ['Sua experiência com o que a vaga pede', 'Portfólio, projetos ou exemplos de trabalho'],
    tip: 'Conte em duas ou três linhas por que esta vaga combina com você. Ajuda mais do que uma carta longa.',
  },
  {
    title: 'Conversa inicial',
    duration: '30 minutos',
    where: 'Por vídeo',
    people: [team.larissa],
    evaluated: ['O que você procura no próximo trabalho', 'Faixa salarial e data para começar', 'Dúvidas sobre a vaga e a equipe'],
    tip: 'Pergunte o que quiser. É uma conversa para os dois lados se conhecerem, não uma prova.',
  },
  {
    title: 'Desafio prático',
    duration: 'Até 3 horas, em 5 dias',
    where: 'No seu tempo, de casa',
    people: [team.rafael, team.camila],
    evaluated: ['Como você entende e organiza o problema', 'Clareza ao explicar as escolhas', 'Cuidado com quem vai usar'],
    tip: 'Conte também o que você deixou de fora e por quê. Escolhas conscientes contam mais do que fazer tudo.',
  },
  {
    title: 'Entrevista com a equipe',
    duration: '1 hora',
    where: 'Por vídeo',
    people: [team.rafael, team.camila, team.thiago],
    evaluated: ['Como você trabalha em grupo', 'Como lida com opiniões diferentes', 'O que você ensinaria para a equipe'],
    tip: 'Traga um exemplo real de um projeto que deu errado e do que você aprendeu com ele.',
  },
  {
    title: 'Conversa final e proposta',
    duration: '45 minutos',
    where: 'Por vídeo ou no escritório',
    people: [team.juliana, team.larissa],
    evaluated: ['Se os combinados fazem sentido para os dois lados', 'Proposta, benefícios e data de início'],
    tip: 'Tire todas as dúvidas sobre salário, benefícios e plano de carreira antes de responder.',
  },
]

const days = [
  { id: '23-11', label: 'seg., 23/11', long: 'segunda-feira, 23/11' },
  { id: '24-11', label: 'ter., 24/11', long: 'terça-feira, 24/11' },
  { id: '25-11', label: 'qua., 25/11', long: 'quarta-feira, 25/11' },
]
const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00']
const busy: Record<string, string[]> = {
  '23-11': ['09:00', '10:30', '14:30', '15:00'],
  '24-11': ['09:30', '11:00', '16:00'],
  '25-11': ['09:00', '09:30', '10:00', '14:00', '15:30'],
}

/** Booking a short call with the recruiter: a day, a free time, a confirmation. */
function BookCall() {
  const base = useId()
  const [step, setStep] = useState<'closed' | 'picking' | 'sending' | 'booked'>('closed')
  const [day, setDay] = useState(days[0].id)
  const [slot, setSlot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLFieldSetElement>(null)
  const dayInfo = days.find((d) => d.id === day) ?? days[0]

  /** The control that was clicked goes away: move the focus to what replaces it. */
  const go = (next: typeof step, focus: string) => {
    setStep(next)
    requestAnimationFrame(() => boxRef.current?.querySelector<HTMLElement>(focus)?.focus())
  }

  const confirm = () => {
    if (!slot) {
      setError('Escolha um horário livre para a conversa.')
      groupRef.current?.querySelector<HTMLInputElement>('input:not(:disabled)')?.focus()
      return
    }
    setError(null)
    setStep('sending')
    setTimeout(() => go('booked', '[data-booked]'), 800)
  }

  return (
    <div ref={boxRef}>
      {step === 'closed' ? (
        <Button fullWidth data-open leftIcon={<HugeiconsIcon icon={Calendar03Icon} aria-hidden />} onClick={() => go('picking', '[role="radio"][aria-checked="true"]')}>
          Agendar uma conversa
        </Button>
      ) : step === 'booked' ? (
        <div role="status" data-booked tabIndex={-1} className="flex flex-col gap-3 rounded-lg border border-success/30 bg-success/8 p-3 outline-none">
          <p className="flex items-start gap-2 text-sm">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            <span>
              Conversa marcada para <strong className="font-medium">{dayInfo.long}, às {slot}</strong>, por vídeo. O link chega no e-mail da sua inscrição.
            </span>
          </p>
          <Button variant="ghost" size="sm" className="self-start" onClick={() => go('picking', 'input:checked')}>
            Remarcar
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <SegmentedControl
            label="Dia da conversa"
            size="sm"
            fullWidth
            value={day}
            onValueChange={(d) => {
              setDay(d)
              setSlot(null)
            }}
            options={days.map((d) => ({ value: d.id, label: d.label }))}
          />
          <fieldset ref={groupRef} className="m-0 min-w-0 border-0 p-0" aria-describedby={error ? `${base}-error` : undefined}>
            <legend className="mb-2 text-sm font-medium">Horários de {dayInfo.long}</legend>
            <div className="grid grid-cols-3 gap-1.5 @md:grid-cols-5 @4xl:grid-cols-3">
              {times.map((t) => {
                const taken = busy[day]?.includes(t) ?? false
                return (
                  <label
                    key={t}
                    className={cx(
                      'relative flex h-control-md items-center justify-center rounded-md border text-sm tabular-nums transition-colors duration-150',
                      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                      taken
                        ? 'cursor-not-allowed border-dashed border-border text-fg-disabled line-through'
                        : slot === t
                          ? 'cursor-pointer border-primary bg-primary text-primary-fg'
                          : 'cursor-pointer border-border-strong bg-surface hover:border-fg-subtle',
                    )}
                  >
                    <input
                      type="radio"
                      name={`${base}-slot`}
                      value={t}
                      checked={slot === t}
                      disabled={taken}
                      onChange={() => {
                        setSlot(t)
                        setError(null)
                      }}
                      className="sr-only"
                    />
                    {t}
                    {taken && <span className="sr-only"> (ocupado)</span>}
                  </label>
                )
              })}
            </div>
          </fieldset>
          {error && (
            <p id={`${base}-error`} role="alert" className="flex items-center gap-1.5 text-xs text-error">
              <HugeiconsIcon icon={Alert02Icon} className="size-3.5 shrink-0" aria-hidden />
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={confirm} loading={step === 'sending'}>
              {slot ? `Confirmar às ${slot}` : 'Confirmar horário'}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setError(null)
                go('closed', '[data-open]')
              }}
            >
              Cancelar
            </Button>
          </div>
          <p className="text-xs text-fg-subtle">Riscados: horários já ocupados. Conversas de 30 minutos, por vídeo, no horário de Brasília.</p>
        </div>
      )}
    </div>
  )
}

/** The hiring steps in a row: the chosen one says how long it takes, who you meet and what counts; the recruiter books a call. */
export function CareersProcess() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [sel, setSel] = useState(0)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const list = useRef<HTMLDivElement>(null)
  const step = steps[sel]
  const last = steps.length - 1

  const choose = (i: number, focus = false) => {
    setSel(i)
    const tab = tabs.current[i]
    const row = list.current
    if (focus) tab?.focus({ preventScroll: true })
    if (!tab || !row || row.scrollWidth <= row.clientWidth) return
    // Bring the step into the row's own view (the row scrolls sideways on phones).
    const left = tab.offsetLeft - row.offsetLeft
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollTo({ left: left - (row.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (next < 0) return
    e.preventDefault()
    choose(next, true)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Processo seletivo"
          title="Cinco etapas, cerca de três semanas"
          description="Você sabe desde o começo quanto tempo cada etapa leva, quem vai conhecer e o que vamos observar. Ninguém fica sem resposta."
        />

        <div ref={list} role="tablist" aria-label="Etapas da seleção" className="relative -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 scrollbar-none @3xl:mx-0 @3xl:px-0">
          {steps.map((s, i) => {
            const selected = i === sel
            return (
              <button
                key={s.title}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${i}`}
                aria-selected={selected}
                aria-controls={`${base}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cx(
                  'relative flex min-w-32 flex-1 snap-start flex-col gap-2 rounded-xl border p-3 text-left transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                  selected ? 'border-primary bg-primary/8' : 'border-border bg-surface hover:border-border-strong',
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cx('grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs tabular-nums', selected ? 'bg-primary text-primary-fg' : i < sel ? 'bg-success/14 text-success' : 'bg-muted text-fg-muted')}
                  >
                    {i < sel ? <HugeiconsIcon icon={Tick02Icon} className="size-3.5" /> : i + 1}
                  </span>
                  <span className="truncate text-2xs text-fg-subtle">{s.duration}</span>
                </span>
                <span className="text-sm font-medium">
                  <span className="sr-only">Etapa {i + 1}: </span>
                  {s.title}
                </span>
              </button>
            )
          })}
        </div>

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px] @4xl:items-start">
          <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${sel}`} className="rounded-xl border border-border bg-surface p-5 shadow-highlight @md:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={sel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.2, ease }}
                className="flex flex-col gap-6"
              >
                <div className="flex flex-col gap-2">
                  <span className="inscription text-fg-subtle">
                    Etapa {sel + 1} de {steps.length}
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
                    <span className="flex items-center gap-1.5">
                      <HugeiconsIcon icon={Clock01Icon} className="size-4 text-fg-subtle" aria-hidden />
                      {step.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <HugeiconsIcon icon={Video01Icon} className="size-4 text-fg-subtle" aria-hidden />
                      {step.where}
                    </span>
                  </p>
                </div>
                <div className="grid gap-6 @2xl:grid-cols-2">
                  <div className="flex flex-col gap-3">
                    <h4 className="text-sm font-semibold">Quem participa</h4>
                    <AvatarStack people={step.people} size="md" />
                    <ul className="flex flex-col gap-1 text-sm">
                      {step.people.map((p) => (
                        <li key={p.name}>
                          {p.name} <span className="text-fg-muted">· {p.role}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-3">
                    <h4 className="text-sm font-semibold">O que observamos</h4>
                    <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
                      {step.evaluated.map((t) => (
                        <li key={t} className="flex gap-2">
                          <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="flex gap-3 rounded-lg border border-border bg-background-subtle p-3 text-sm text-fg-muted">
                  <HugeiconsIcon icon={BulbIcon} className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                  <span>
                    <strong className="font-semibold text-fg">Dica:</strong> {step.tip}
                  </span>
                </p>
                {sel < last && (
                  <Button variant="ghost" size="sm" className="self-start" rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => choose(sel + 1)}>
                    Próxima etapa: {steps[sel + 1].title}
                  </Button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside aria-labelledby={`${base}-recruiter`} className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-highlight">
            <div className="flex items-center gap-3">
              {/* Beside the name: decorative. */}
              <img src={team.larissa.src} width={160} height={160} alt="" loading="lazy" decoding="async" className="size-16 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <h3 id={`${base}-recruiter`} className="text-base font-semibold">
                  {team.larissa.name}
                </h3>
                <span className="text-sm text-fg-muted">Recrutadora, acompanha você em todas as etapas</span>
              </span>
            </div>
            <span className="flex min-w-0 items-center gap-1 rounded-md border border-border bg-background-subtle py-0.5 pr-0.5 pl-2.5 text-sm">
              <HugeiconsIcon icon={Mail01Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
              <span className="min-w-0 flex-1 truncate">larissa.melo@cardume.com.br</span>
              <CopyButton value="larissa.melo@cardume.com.br" size="sm" label="Copiar o e-mail da Larissa" />
            </span>
            <BookCall />
          </aside>
        </div>
      </div>
    </section>
  )
}

/**
 * Careers sections in three variations: open roles by area and place with
 * rows that open and an application form, benefits with real values per
 * month or per year, and the hiring steps with a call to book.
 */
export default function CareersSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'vagas', label: 'Vagas abertas', description: 'Abas por área com contagem, filtro de local, vagas que se abrem com o dia a dia e a faixa salarial, e candidatura numa janela.', Component: CareersRoles },
        { id: 'beneficios', label: 'Benefícios', description: 'Benefícios com valores de verdade, por mês ou por ano, ao lado de uma foto da equipe e com o total anual em destaque.', Component: CareersBenefits },
        { id: 'etapas', label: 'Etapas da seleção', description: 'As cinco etapas em linha; cada uma diz quanto dura, quem participa e o que se observa. A recrutadora agenda uma conversa.', Component: CareersProcess },
      ]}
    />
  )
}
