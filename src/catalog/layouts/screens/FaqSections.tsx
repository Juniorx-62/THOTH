import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Mail01Icon, Message01Icon, Search01Icon, SentIcon } from '@hugeicons/core-free-icons'
import { useReducedMotionConfig } from 'motion/react'
import { Accordion } from '../../components/accordion/Accordion'
import { Avatar } from '../../components/avatar/Avatar'
import { Button, buttonClasses } from '../../components/button/Button'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { Field, Input } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Spinner } from '../../components/spinner/Spinner'
import { Tooltip } from '../../components/tooltip/Tooltip'
import { SectionHeading, SectionVariants, cx } from '../sections'

/* Dados de exemplo (fictícios). */

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Wraps every accent- and case-insensitive match of `term` in a <mark>. */
function highlight(text: string, term: string): ReactNode {
  const q = fold(term.trim())
  if (!q) return text
  // Folding keeps one character per character for Portuguese text, so indices line up.
  const f = Array.from(text).map((c) => fold(c).charAt(0) || c).join('')
  const out: ReactNode[] = []
  let at = 0
  for (let i = f.indexOf(q); i >= 0; i = f.indexOf(q, i + q.length)) {
    if (i > at) out.push(text.slice(at, i))
    out.push(<mark key={i} className="rounded-sm bg-accent/25 text-fg">{text.slice(i, i + q.length)}</mark>)
    at = i + q.length
  }
  out.push(text.slice(at))
  return out
}

/* 1. Search with topics */

type Topic = 'conta' | 'pagamentos' | 'entregas' | 'seguranca'
const topicLabels: Record<Topic, string> = { conta: 'Conta', pagamentos: 'Pagamentos', entregas: 'Entregas', seguranca: 'Segurança' }
const faqs: Array<{ id: string; topic: Topic; q: string; a: string }> = [
  { id: 'criar', topic: 'conta', q: 'Como crio uma conta?', a: 'Clique em Entrar, no topo da página, e escolha Criar conta. Você só precisa de um e-mail e de uma senha com pelo menos 8 caracteres.' },
  { id: 'senha', topic: 'conta', q: 'Esqueci a minha senha. E agora?', a: 'Na tela de entrada, clique em Esqueci a senha. Enviamos um link para o seu e-mail que vale por 30 minutos.' },
  { id: 'dados', topic: 'conta', q: 'Como mudo o e-mail ou o telefone da conta?', a: 'Em Minha conta, abra Dados pessoais e clique em Editar. Por segurança, mandamos um código para o contato antigo antes de trocar.' },
  { id: 'formas', topic: 'pagamentos', q: 'Quais formas de pagamento vocês aceitam?', a: 'Pix, boleto e cartão de crédito em até 6 vezes sem juros. No Pix, o pedido é aprovado na hora e ganha 5% de desconto.' },
  { id: 'boleto', topic: 'pagamentos', q: 'Quando o boleto é compensado?', a: 'Em até 2 dias úteis depois do pagamento. O prazo de entrega começa a contar a partir da compensação.' },
  { id: 'reembolso', topic: 'pagamentos', q: 'Como peço o reembolso?', a: 'Depois que recebemos o produto de volta, o reembolso sai em até 5 dias úteis, na mesma forma de pagamento da compra.' },
  { id: 'prazo', topic: 'entregas', q: 'Qual é o prazo de entrega?', a: 'Capitais do Sudeste recebem em 2 a 4 dias úteis; as demais regiões, em 4 a 9 dias úteis. O prazo exato aparece no carrinho, depois do CEP.' },
  { id: 'acompanhar', topic: 'entregas', q: 'Como acompanho o meu pedido?', a: 'Em Meus pedidos, clique no pedido para ver cada etapa. Também mandamos um e-mail sempre que ele muda de etapa.' },
  { id: 'frete', topic: 'entregas', q: 'A entrega é grátis?', a: 'Para compras acima de R$ 199 em todo o Brasil. Abaixo disso, o frete é calculado pelo CEP no carrinho.' },
  { id: 'cartao', topic: 'seguranca', q: 'Meus dados de cartão ficam guardados?', a: 'Não guardamos o número do cartão. Ele vai direto para a operadora de pagamento, com os dados embaralhados por criptografia.' },
  { id: 'golpe', topic: 'seguranca', q: 'Como sei que um e-mail é mesmo de vocês?', a: 'Nossos e-mails vêm sempre de @lojamare.com.br e nunca pedem senha ou código. Na dúvida, abra o site digitando o endereço.' },
  { id: 'duas-etapas', topic: 'seguranca', q: 'Posso ativar a verificação em duas etapas?', a: 'Pode, e recomendamos. Em Minha conta, abra Segurança e ative o código por aplicativo ou por mensagem.' },
]

export function FaqSearch() {
  const base = useId()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<'todos' | Topic>('todos')
  const input = useRef<HTMLInputElement>(null)
  const q = fold(query.trim())
  const matching = useMemo(() => faqs.filter((f) => !q || fold(f.q).includes(q) || fold(f.a).includes(q)), [q])
  const shown = topic === 'todos' ? matching : matching.filter((f) => f.topic === topic)
  const count = (t: Topic) => matching.filter((f) => f.topic === t).length
  const clear = () => {
    setQuery('')
    setTopic('todos')
    input.current?.focus()
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12 @3xl:px-8 @3xl:py-16">
        <SectionHeading id={`${base}-title`} eyebrow="Ajuda da Loja Maré" title="Perguntas frequentes" description="Busque pelo assunto ou escolha um tema." />
        <Field label="Buscar nas perguntas">
          {(f) => (
            <Input
              {...f}
              ref={input}
              inputMode="search"
              enterKeyHint="search"
              inputSize="lg"
              placeholder="Ex.: boleto, prazo, senha"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && query && (e.preventDefault(), setQuery(''))}
              leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              trailing={
                query ? (
                  <Tooltip content="Limpar busca">
                    <Button size="icon-sm" variant="ghost" aria-label="Limpar busca" onClick={clear}>
                      <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                    </Button>
                  </Tooltip>
                ) : undefined
              }
            />
          )}
        </Field>
        <SegmentedControl<'todos' | Topic>
          label="Tema"
          value={topic}
          onValueChange={setTopic}
          options={[{ value: 'todos', label: 'Todos', count: matching.length }, ...(Object.keys(topicLabels) as Topic[]).map((t) => ({ value: t, label: topicLabels[t], count: count(t) }))]}
        />
        <p aria-live="polite" className="text-sm text-fg-muted tabular-nums">
          {shown.length === 0 ? 'Nenhuma pergunta encontrada' : `${shown.length} ${shown.length === 1 ? 'pergunta encontrada' : 'perguntas encontradas'}`}
        </p>
        {shown.length ? (
          <Accordion
            key={`${q}|${topic}`}
            defaultOpen={q.length >= 2 ? shown.filter((f) => fold(f.a).includes(q)).map((f) => f.id) : []}
            items={shown.map((f) => ({ id: f.id, title: highlight(f.q, query), content: highlight(f.a, query) }))}
          />
        ) : (
          <EmptyState
            variant="dashed"
            icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            title="Nenhuma resposta para essa busca"
            description={topic !== 'todos' && matching.length ? `Há ${matching.length} em outros temas. Busque em todos ou fale com a gente.` : 'Tente outra palavra ou fale com o suporte, que responde em minutos.'}
            actions={
              <>
                <Button variant="secondary" onClick={clear}>Limpar busca</Button>
                <a href="#" onClick={(e) => e.preventDefault()} className={buttonClasses('primary', 'md')}>Falar com o suporte</a>
              </>
            }
          />
        )}
      </div>
    </section>
  )
}

/* 2. Sticky title */

const accountFaqs = [
  ['Quanto custa a conta do Ipê?', 'Abrir é grátis e não há mensalidade no primeiro ano. Depois, o plano completo custa R$ 149 por mês.'],
  ['Preciso de contador para abrir?', 'Não. Mas, se você já tem um, pode convidá-lo para ver o extrato e os relatórios sem movimentar a conta.'],
  ['Em quanto tempo a conta fica pronta?', 'Em até 1 dia útil depois de enviar os documentos. Avisamos por e-mail a cada etapa.'],
  ['Posso usar o Pix com o CNPJ?', 'Pode. A chave pode ser o CNPJ, um e-mail da empresa ou uma chave aleatória.'],
  ['Há tarifa para emitir boletos?', 'Os primeiros 100 boletos do mês são grátis. Depois disso, cada boleto pago custa R$ 1,90.'],
  ['Como funciona o cartão da empresa?', 'Cada pessoa da equipe pode ter um cartão virtual, com o limite que você define e muda quando quiser.'],
  ['Meu dinheiro está seguro?', 'O saldo fica guardado em instituição autorizada pelo Banco Central, e todo acesso novo pede confirmação no celular.'],
  ['Posso cancelar quando quiser?', 'Pode, sem multa. Transfira o saldo e peça o encerramento pelo aplicativo; levamos até 2 dias úteis.'],
]

function ContactCard({ className }: { className?: string }) {
  const id = useId()
  const stay = (e: { preventDefault: () => void }) => e.preventDefault()
  return (
    <aside aria-labelledby={id} className={cx('flex flex-col gap-4 rounded-xl border border-border bg-surface p-5', className)}>
      <div className="flex items-center gap-3">
        <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" size="lg" status="online" />
        <span className="flex flex-col">
          <span id={id} className="text-base font-medium">Fale com a Ana do suporte</span>
          <span className="text-xs text-fg-subtle">Responde em média em 3 minutos</span>
        </span>
      </div>
      <p className="text-sm text-fg-muted">De segunda a sábado, das 8h às 20h. Fora desse horário, responde no dia seguinte.</p>
      <div className="flex flex-wrap gap-2">
        <a href="#" onClick={stay} className={buttonClasses('primary', 'md')}><HugeiconsIcon icon={Message01Icon} aria-hidden />Abrir chat</a>
        <a href="#" onClick={stay} className={buttonClasses('secondary', 'md')}><HugeiconsIcon icon={Mail01Icon} aria-hidden />Mandar e-mail</a>
      </div>
    </aside>
  )
}

export function FaqSticky() {
  const base = useId()
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-12 @3xl:px-8 @3xl:py-16 @4xl:grid-cols-[20rem_minmax(0,1fr)] @4xl:gap-12">
        <div className="flex flex-col gap-6 @4xl:sticky @4xl:top-6 @4xl:self-start">
          <SectionHeading id={`${base}-title`} eyebrow="Conta PJ do Ipê" title="Dúvidas de quem está abrindo a conta" description="As oito perguntas que mais recebemos. Abra quantas quiser." />
          <ContactCard className="hidden @4xl:flex" />
        </div>
        <Accordion icon="plus" multiple items={accountFaqs.map(([q, a], i) => ({ id: `p${i}`, title: q, content: a }))} />
        <ContactCard className="@4xl:hidden" />
      </div>
    </section>
  )
}

/* 3. Chat */

const answers = [
  { id: 'horario', q: 'Que horas são o check-in e o check-out?', a: 'O check-in é a partir das 14h e o check-out até as 12h. Se chegar antes, guardamos as malas sem custo.', keys: ['check', 'entrada', 'saida', 'horario', 'chegar'] },
  { id: 'cafe', q: 'O café da manhã está incluído?', a: 'Está, sim. O café colonial é servido das 7h30 às 10h30, com pães da casa, frutas e bolos.', keys: ['cafe', 'manha', 'refeicao'] },
  { id: 'pet', q: 'Posso levar o meu cachorro?', a: 'Pode! Aceitamos pets de até 15 kg em 4 suítes térreas, com taxa de R$ 60 por noite. Avise na reserva.', keys: ['cachorro', 'pet', 'gato', 'animal'] },
  { id: 'estacionamento', q: 'Tem estacionamento?', a: 'Temos estacionamento coberto e gratuito para hóspedes, com uma vaga por suíte.', keys: ['estacionamento', 'carro', 'vaga'] },
  { id: 'cancelar', q: 'Como funciona o cancelamento?', a: 'Cancelando até 7 dias antes da entrada, devolvemos 100% do valor. Depois disso, devolvemos 50%.', keys: ['cancel', 'reembolso', 'devol'] },
  { id: 'centro', q: 'A pousada fica longe do centro?', a: 'Ficamos a 5 minutos de carro do centro de Gramado, ou 15 minutos a pé pela beira do lago.', keys: ['centro', 'longe', 'perto', 'distancia'] },
]
const extra = [
  { a: 'O Wi-Fi é gratuito em todas as suítes e áreas comuns. A senha vem no cartão da chave.', keys: ['wi-fi', 'wifi', 'internet'] },
  { a: 'As diárias começam em R$ 590 para duas pessoas, com café da manhã. O valor exato aparece ao escolher as datas.', keys: ['preco', 'valor', 'diaria', 'quanto'] },
]
type Msg = { id: number; from: 'me' | 'bot' | 'staff' | 'system'; text: string; handoff?: boolean }
const greeting: Msg = { id: 0, from: 'bot', text: 'Olá! Sou a assistente da Pousada Lago Azul. Escolha uma pergunta abaixo ou escreva a sua.' }

export function FaqChat() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const [msgs, setMsgs] = useState<Msg[]>([greeting])
  const [asked, setAsked] = useState<string[]>([])
  const [pending, setPending] = useState(0)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [undo, setUndo] = useState<{ msgs: Msg[]; asked: string[] } | null>(null)
  const [called, setCalled] = useState(false)
  const nextId = useRef(1)
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([])
  const log = useRef<HTMLDivElement>(null)
  const suggestRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Scroll the conversation box itself to the end (never the page).
  useEffect(() => {
    const box = log.current
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [msgs, pending, reduce])

  const push = (m: Omit<Msg, 'id'>) => setMsgs((l) => [...l, { ...m, id: nextId.current++ }])
  const reply = (answer: Omit<Msg, 'id'>) => {
    setPending((p) => p + 1)
    timers.current.push(
      setTimeout(() => {
        setPending((p) => p - 1)
        push(answer)
      }, 700),
    )
  }
  const ask = (q: string, a: string, id?: string) => {
    setUndo(null)
    push({ from: 'me', text: q })
    if (id) setAsked((l) => [...l, id])
    reply({ from: 'bot', text: a })
  }

  const remaining = answers.filter((x) => !asked.includes(x.id))
  const pick = (i: number) => {
    const x = remaining[i]
    ask(x.q, x.a, x.id)
    // The clicked button disappears: keep the focus on the next suggestion, or the field.
    requestAnimationFrame(() => {
      const buttons = suggestRef.current?.querySelectorAll('button')
      const next = buttons?.[Math.min(i, buttons.length - 1)]
      ;(next ?? inputRef.current)?.focus()
    })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) {
      setError('Escreva uma pergunta antes de enviar.')
      inputRef.current?.focus()
      return
    }
    setError(null)
    setText('')
    const f = fold(value)
    const hit = [...answers, ...extra].find((x) => x.keys.some((k) => f.includes(k)))
    if (hit) ask(value, hit.a, 'id' in hit ? (hit as { id: string }).id : undefined)
    else {
      setUndo(null)
      push({ from: 'me', text: value })
      reply({ from: 'bot', text: 'Não achei uma resposta para isso. Quer falar com uma pessoa da recepção?', handoff: true })
    }
  }

  const callPerson = () => {
    setCalled(true)
    push({ from: 'system', text: 'Camila, da recepção, entrou na conversa' })
    reply({ from: 'staff', text: 'Oi! Sou a Camila. Me conta o que você precisa que eu resolvo por aqui.' })
  }

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPending(0)
    setUndo({ msgs, asked })
    setMsgs([greeting])
    setAsked([])
    setCalled(false)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-12 @3xl:py-16">
        <SectionHeading id={`${base}-title`} align="center" eyebrow="Pousada Lago Azul" title="Pergunte como se fosse para a recepção" description="As respostas mais comuns chegam na hora. Se não souber, chamamos uma pessoa." />
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
            <span className="text-sm font-medium">Conversa</span>
            <Button size="sm" variant="ghost" onClick={clear} disabled={msgs.length === 1}>Limpar conversa</Button>
          </div>
          <div ref={log} role="log" aria-live="polite" aria-label="Conversa com a pousada" className="flex h-80 flex-col gap-3 overflow-y-auto overscroll-contain p-4 @3xl:h-96">
            {msgs.map((m) =>
              m.from === 'system' ? (
                <p key={m.id} className="self-center text-xs text-fg-subtle">{m.text}</p>
              ) : (
                <div key={m.id} className={cx('flex max-w-[85%] items-end gap-2', m.from === 'me' ? 'self-end' : 'self-start')}>
                  {m.from === 'staff' && <Avatar name="Camila Rocha" src="/fotos/pessoas/camila.webp" size="xs" />}
                  <div className={cx('flex flex-col gap-2 rounded-xl px-3 py-2 text-sm', m.from === 'me' ? 'rounded-br-sm bg-primary text-primary-fg' : 'rounded-bl-sm border border-border bg-background')}>
                    <span className="sr-only">{m.from === 'me' ? 'Você:' : m.from === 'staff' ? 'Camila:' : 'Pousada:'}</span>
                    {m.text}
                    {m.handoff && !called && (
                      <Button size="sm" variant="secondary" onClick={callPerson} className="self-start">Falar com uma pessoa</Button>
                    )}
                  </div>
                </div>
              ),
            )}
            {pending > 0 && (
              <div className="self-start rounded-xl border border-border bg-background px-3 py-2">
                <Spinner variant="dots" size="sm" tone="muted" label="Digitando" />
              </div>
            )}
          </div>
          {undo && (
            <p className="flex items-center justify-between gap-2 border-t border-border px-4 py-2 text-xs text-fg-muted">
              Conversa limpa.
              <Button size="sm" variant="ghost" onClick={() => { setMsgs(undo.msgs); setAsked(undo.asked); setUndo(null) }}>Desfazer</Button>
            </p>
          )}
          <div className="flex flex-col gap-2 border-t border-border p-4">
            <span className="text-xs font-medium text-fg-muted">Perguntas sugeridas</span>
            <div ref={suggestRef} className="flex flex-wrap gap-2">
              {remaining.map((x, i) => (
                <button key={x.id} type="button" onClick={() => pick(i)} className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg">
                  {x.q}
                </button>
              ))}
              {remaining.length === 0 && <p className="text-xs text-fg-subtle">Você já viu todas as sugestões. Escreva a sua pergunta abaixo.</p>}
            </div>
            <form noValidate onSubmit={submit} className="mt-2">
              <Field label="Escreva a sua pergunta" error={error ?? undefined}>
                {(f) => (
                  <div className="flex gap-2">
                    <Input {...f} ref={inputRef} value={text} placeholder="Ex.: tem Wi-Fi?" onChange={(e) => { setText(e.target.value); if (error) setError(null) }} className="flex-1" />
                    <Button type="submit" leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />}>Enviar</Button>
                  </div>
                )}
              </Field>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

/** FAQ sections: search with topics, a sticky title with a contact card, and the answers as a conversation. */
export default function FaqSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'busca', label: 'Busca com temas', description: 'Busca que marca o termo nas perguntas, temas com contagem e estado vazio que leva ao suporte.', Component: FaqSearch },
        { id: 'fixo', label: 'Título fixo', description: 'Título e contato parados ao lado enquanto as oito perguntas rolam; várias podem ficar abertas.', Component: FaqSticky },
        { id: 'conversa', label: 'Conversa', description: 'Perguntas sugeridas ou digitadas viram balões, com indicador de digitação antes da resposta.', Component: FaqChat },
      ]}
    />
  )
}
