import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  BubbleChatIcon,
  Call02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  InboxIcon,
  Mail01Icon,
  MailOpen02Icon,
  PanelLeftIcon,
  Search01Icon,
  SentIcon,
  ShoppingBag01Icon,
  Tag01Icon,
  TickDouble02Icon,
  UndoIcon,
  UserCheck01Icon,
  UserRemove01Icon,
  UserRoundIcon,
} from '@hugeicons/core-free-icons'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { Input, Textarea } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Status = 'open' | 'pending' | 'resolved'
type Channel = 'email' | 'chat' | 'phone'
type TagId = 'troca' | 'entrega' | 'cobranca' | 'duvida'
type Folder = 'inbox' | 'mine' | 'unassigned' | 'pending' | 'resolved'
type View = Folder | `tag:${TagId}`
type Pane = 'folders' | 'list' | 'conversation'

interface Message {
  id: string
  kind: 'customer' | 'agent' | 'note'
  author: string
  text: string
  time: string
}

interface Conversation {
  id: string
  customer: string
  /** Customer photo URL; without one the avatar shows initials. */
  photo?: string
  contact: string
  subject: string
  channel: Channel
  tag: TagId
  status: Status
  assignee: string | null
  unread: boolean
  time: string
  order?: string
  messages: Message[]
}

const ME = 'Ana Souza'

const seed: Conversation[] = [
  {
    id: 'c1',
    customer: 'Juliana Costa',
    photo: '/fotos/pessoas/juliana.webp',
    contact: 'juliana.costa@exemplo.com.br',
    subject: 'Pedido #48213 chegou com a caixa amassada',
    channel: 'email',
    tag: 'troca',
    status: 'open',
    assignee: null,
    unread: true,
    time: '09:41',
    order: 'Pedido #48213 · R$ 389,70',
    messages: [
      {
        id: 'c1m1',
        kind: 'customer',
        author: 'Juliana Costa',
        time: 'Hoje, 09:41',
        text: 'Bom dia! O pedido chegou hoje, mas a caixa estava amassada e uma das canecas veio trincada. Consigo trocar só a caneca? Tirei fotos.',
      },
    ],
  },
  {
    id: 'c2',
    customer: 'Marcos Oliveira',
    photo: '/fotos/pessoas/marcos.webp',
    contact: 'Chat do site',
    subject: 'Como emitir a segunda via do boleto?',
    channel: 'chat',
    tag: 'cobranca',
    status: 'open',
    assignee: ME,
    unread: true,
    time: '09:12',
    order: 'Pedido #48190 · R$ 159,90',
    messages: [{ id: 'c2m1', kind: 'customer', author: 'Marcos Oliveira', time: 'Hoje, 09:12', text: 'Oi! O boleto do meu pedido venceu ontem. Dá para gerar outro?' }],
  },
  {
    id: 'c3',
    customer: 'Beatriz Santos',
    photo: '/fotos/pessoas/beatriz.webp',
    contact: 'beatriz.santos@exemplo.com.br',
    subject: 'Trocar o tênis 38 por 39',
    channel: 'email',
    tag: 'troca',
    status: 'open',
    assignee: ME,
    unread: false,
    time: '08:30',
    order: 'Pedido #47952 · R$ 249,80',
    messages: [
      { id: 'c3m1', kind: 'customer', author: 'Beatriz Santos', time: 'Ontem, 18:02', text: 'Olá! O tênis ficou apertado. Vocês têm o mesmo modelo no 39?' },
      { id: 'c3m2', kind: 'agent', author: ME, time: 'Ontem, 18:40', text: 'Oi, Beatriz! Temos sim, na cor areia. Posso gerar a etiqueta de troca para você?' },
      { id: 'c3m3', kind: 'note', author: ME, time: 'Ontem, 18:41', text: 'Estoque confirmado: 2 pares no 39. Deixei um reservado.' },
      { id: 'c3m4', kind: 'customer', author: 'Beatriz Santos', time: 'Hoje, 08:30', text: 'Pode sim, obrigada! Prefiro deixar numa agência dos Correios.' },
    ],
  },
  {
    id: 'c4',
    customer: 'Thiago Almeida',
    photo: '/fotos/pessoas/thiago.webp',
    contact: 'Chat do site',
    subject: 'O código de rastreio não atualiza',
    channel: 'chat',
    tag: 'entrega',
    status: 'pending',
    assignee: 'Rafael Lima',
    unread: false,
    time: 'Ontem',
    order: 'Pedido #48002 · R$ 512,40',
    messages: [
      { id: 'c4m1', kind: 'customer', author: 'Thiago Almeida', time: 'Ontem, 10:15', text: 'Comprei há 5 dias e o rastreio continua em “objeto postado”.' },
      { id: 'c4m2', kind: 'agent', author: 'Rafael Lima', time: 'Ontem, 10:32', text: 'Abrimos um chamado com a transportadora. Avisamos assim que tivermos resposta, combinado?' },
    ],
  },
  {
    id: 'c5',
    customer: 'Fernanda Rocha',
    photo: '/fotos/pessoas/fernanda.webp',
    contact: 'fernanda.rocha@exemplo.com.br',
    subject: 'Nota fiscal com o CPF errado',
    channel: 'email',
    tag: 'cobranca',
    status: 'pending',
    assignee: ME,
    unread: false,
    time: 'Ontem',
    messages: [
      { id: 'c5m1', kind: 'customer', author: 'Fernanda Rocha', time: 'Ontem, 15:20', text: 'A nota fiscal saiu com o CPF de outra pessoa. Podem corrigir?' },
      { id: 'c5m2', kind: 'agent', author: ME, time: 'Ontem, 15:47', text: 'Claro! Pode confirmar o CPF correto por aqui? Assim que chegar, emitimos a nota de novo.' },
    ],
  },
  {
    id: 'c6',
    customer: 'Patrícia Gomes',
    photo: '/fotos/pessoas/patricia.webp',
    contact: 'Chat do site',
    subject: 'O cupom PRIMEIRACOMPRA não funciona',
    channel: 'chat',
    tag: 'duvida',
    status: 'open',
    assignee: null,
    unread: true,
    time: 'Seg',
    messages: [{ id: 'c6m1', kind: 'customer', author: 'Patrícia Gomes', time: 'Seg, 21:05', text: 'Tentei usar o cupom ao finalizar a compra e aparece “cupom inválido”.' }],
  },
  {
    id: 'c7',
    customer: 'Lucas Pereira',
    photo: '/fotos/pessoas/lucas.webp',
    contact: '(11) 98765-4321',
    subject: 'Entregar em outro endereço',
    channel: 'phone',
    tag: 'entrega',
    status: 'open',
    assignee: 'Rafael Lima',
    unread: false,
    time: 'Seg',
    order: 'Pedido #48155 · R$ 89,90',
    messages: [
      {
        id: 'c7m1',
        kind: 'note',
        author: 'Rafael Lima',
        time: 'Seg, 14:20',
        text: 'Cliente ligou pedindo a entrega no trabalho (Av. Paulista, 900). Aguardando a transportadora confirmar a mudança.',
      },
    ],
  },
  {
    id: 'c8',
    customer: 'Camila Ribeiro',
    photo: '/fotos/pessoas/camila.webp',
    contact: 'camila.ribeiro@exemplo.com.br',
    subject: 'Elogio ao atendimento',
    channel: 'email',
    tag: 'duvida',
    status: 'resolved',
    assignee: ME,
    unread: false,
    time: 'Sex',
    messages: [
      { id: 'c8m1', kind: 'customer', author: 'Camila Ribeiro', time: 'Sex, 11:00', text: 'Só passando para agradecer a ajuda com a troca. Atendimento nota 10!' },
      { id: 'c8m2', kind: 'agent', author: ME, time: 'Sex, 11:24', text: 'Que bom saber, Camila! Obrigada pelo carinho.' },
    ],
  },
]

const folders: Array<{ id: Folder; label: string; icon: ReactNode; match: (c: Conversation) => boolean }> = [
  { id: 'inbox', label: 'Caixa de entrada', icon: <HugeiconsIcon icon={InboxIcon} aria-hidden />, match: (c) => c.status !== 'resolved' },
  { id: 'mine', label: 'Atribuídas a mim', icon: <HugeiconsIcon icon={UserRoundIcon} aria-hidden />, match: (c) => c.status !== 'resolved' && c.assignee === ME },
  { id: 'unassigned', label: 'Sem responsável', icon: <HugeiconsIcon icon={UserRemove01Icon} aria-hidden />, match: (c) => c.status !== 'resolved' && !c.assignee },
  { id: 'pending', label: 'Aguardando cliente', icon: <HugeiconsIcon icon={Clock01Icon} aria-hidden />, match: (c) => c.status === 'pending' },
  { id: 'resolved', label: 'Resolvidas', icon: <HugeiconsIcon icon={TickDouble02Icon} aria-hidden />, match: (c) => c.status === 'resolved' },
]

const tags: Record<TagId, { label: string; dot: string }> = {
  troca: { label: 'Troca', dot: 'bg-chart-1' },
  entrega: { label: 'Entrega', dot: 'bg-chart-3' },
  cobranca: { label: 'Cobrança', dot: 'bg-chart-2' },
  duvida: { label: 'Dúvida', dot: 'bg-chart-4' },
}

const channels: Record<Channel, { label: string; icon: typeof Mail01Icon }> = {
  email: { label: 'E-mail', icon: Mail01Icon },
  chat: { label: 'Chat do site', icon: BubbleChatIcon },
  phone: { label: 'Telefone', icon: Call02Icon },
}

const statusInfo: Record<Status, { label: string; tone: BadgeTone }> = {
  open: { label: 'Aberta', tone: 'warning' },
  pending: { label: 'Aguardando cliente', tone: 'info' },
  resolved: { label: 'Resolvida', tone: 'success' },
}

const quickReplies = [
  { label: 'Saudação', text: (first: string) => `Olá, ${first}! Tudo bem? ` },
  { label: 'Prazo de troca', text: () => 'Você tem até 30 dias depois do recebimento para pedir a troca, sem custo. ' },
  { label: 'Segunda via', text: () => 'Gerei a segunda via do boleto com vencimento para amanhã. O link chega no seu e-mail em alguns minutos. ' },
]

const matches = (view: View) => (c: Conversation) =>
  view.startsWith('tag:') ? c.status !== 'resolved' && c.tag === view.slice(4) : folders.find((f) => f.id === view)!.match(c)

const viewLabel = (view: View) => (view.startsWith('tag:') ? `Etiqueta: ${tags[view.slice(4) as TagId].label}` : folders.find((f) => f.id === view)!.label)

/**
 * Helpdesk inbox in three panes: folders and tags, a conversation list with
 * unread markers and search, and the open conversation with internal notes,
 * quick replies and a reply box that really sends. Tablets show two panes and
 * phones one at a time, with a back button.
 */
export default function InboxLayout() {
  const base = useId()
  const [conversations, setConversations] = useState(seed)
  const [view, setView] = useState<View>('inbox')
  const [query, setQuery] = useState('')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [selected, setSelected] = useState<string | null>('c3')
  const [pane, setPane] = useState<Pane>('list')
  const [mode, setMode] = useState<'reply' | 'note'>('reply')
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const listRef = useRef<HTMLUListElement>(null)
  const replyRef = useRef<HTMLTextAreaElement>(null)
  const threadRef = useRef<HTMLOListElement>(null)
  const nextId = useRef(1)

  const visible = useMemo(
    () =>
      conversations.filter(
        (c) =>
          matches(view)(c) &&
          (!unreadOnly || c.unread) &&
          (!query.trim() || `${c.customer} ${c.subject} ${c.order ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [conversations, view, unreadOnly, query],
  )
  const current = conversations.find((c) => c.id === selected) ?? null
  const index = visible.findIndex((c) => c.id === selected)
  const unreadCount = conversations.filter((c) => matches(view)(c) && c.unread).length

  const update = (id: string, patch: Partial<Conversation>) => setConversations((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const open = (id: string, showPane = true, focus = false) => {
    if (id !== selected) {
      setDraft('')
      setError(null)
      setMode('reply')
    }
    setSelected(id)
    update(id, { unread: false })
    if (showPane) setPane('conversation')
    if (focus) listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.focus()
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const next = visible[Math.min(visible.length - 1, Math.max(0, index + (e.key === 'ArrowDown' ? 1 : -1)))]
    if (next) open(next.id, false, true)
  }

  const chooseView = (v: View) => {
    setView(v)
    setPane('list')
  }

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    if (!current) return
    const text = draft.trim()
    if (!text) {
      setError(mode === 'reply' ? 'Escreva a resposta antes de enviar.' : 'Escreva a nota antes de salvar.')
      replyRef.current?.focus()
      return
    }
    const message: Message = { id: `novo-${nextId.current++}`, kind: mode === 'reply' ? 'agent' : 'note', author: ME, text, time: 'Agora' }
    update(current.id, {
      messages: [...current.messages, message],
      time: 'Agora',
      assignee: current.assignee ?? ME,
      status: mode === 'reply' && current.status === 'open' ? 'pending' : current.status,
    })
    setDraft('')
    setError(null)
    setAnnouncement(
      mode === 'note'
        ? 'Nota interna salva.'
        : `Resposta enviada para ${current.customer}.${current.status === 'open' ? ' A conversa agora aguarda o cliente.' : ''}`,
    )
    requestAnimationFrame(() => {
      const thread = threadRef.current
      if (thread) thread.scrollTop = thread.scrollHeight
    })
  }

  const insert = (text: string) => {
    setDraft((d) => d + text)
    setError(null)
    replyRef.current?.focus()
  }

  const navButton = (active: boolean) =>
    cx(
      'flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm transition-colors [&_svg]:size-4 [&_svg]:shrink-0',
      'outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
      active ? 'bg-muted font-medium text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
    )

  return (
    <div className="@container h-full min-h-[560px] bg-background text-fg">
      <div className="flex h-full min-h-[560px]">
        {/* Folders and tags */}
        <nav
          aria-label="Pastas e etiquetas"
          className={cx(
            'min-w-0 flex-col gap-5 border-border bg-background-subtle p-3',
            pane === 'folders' ? 'flex w-full @2xl:w-72 @2xl:shrink-0 @2xl:border-r' : 'hidden',
            '@5xl:flex @5xl:w-52 @5xl:shrink-0 @5xl:border-r',
          )}
        >
          <div className="flex items-center gap-2 px-1">
            <Button size="icon-sm" variant="ghost" aria-label="Voltar para as conversas" className="@5xl:hidden" onClick={() => setPane('list')}>
              <HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />
            </Button>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden className="size-5 rounded-md bg-primary" />
              Atendimento
            </span>
          </div>
          <ul className="flex flex-col gap-0.5">
            {folders.map((f) => {
              const n = conversations.filter(f.match).length
              return (
                <li key={f.id}>
                  <button type="button" aria-current={view === f.id || undefined} onClick={() => chooseView(f.id)} className={navButton(view === f.id)}>
                    {f.icon}
                    <span className="min-w-0 flex-1 truncate">{f.label}</span>
                    <span className="font-mono text-2xs text-fg-subtle tabular-nums">{n}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="flex flex-col gap-1">
            <h2 className="px-2.5 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Etiquetas</h2>
            <ul className="flex flex-col gap-0.5">
              {(Object.keys(tags) as TagId[]).map((t) => {
                const v: View = `tag:${t}`
                return (
                  <li key={t}>
                    <button type="button" aria-current={view === v || undefined} onClick={() => chooseView(v)} className={navButton(view === v)}>
                      <span aria-hidden className={cx('ml-1 size-2 rounded-full', tags[t].dot)} />
                      <span className="min-w-0 flex-1 truncate">{tags[t].label}</span>
                      <span className="font-mono text-2xs text-fg-subtle tabular-nums">{conversations.filter(matches(v)).length}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>

        {/* Conversation list */}
        <section
          aria-label="Conversas"
          className={cx(
            'w-full min-w-0 flex-col border-border @2xl:w-80 @2xl:shrink-0 @2xl:border-r',
            pane === 'list' ? 'flex' : pane === 'conversation' ? 'hidden @2xl:flex' : 'hidden @5xl:flex',
          )}
        >
          <header className="flex flex-col gap-3 border-b border-border p-3">
            <div className="flex items-center gap-2">
              <Button size="icon-sm" variant="ghost" aria-label="Mostrar pastas e etiquetas" className="@5xl:hidden" onClick={() => setPane('folders')}>
                <HugeiconsIcon icon={PanelLeftIcon} aria-hidden />
              </Button>
              <h1 className="min-w-0 flex-1 truncate text-md font-semibold tracking-tight">{viewLabel(view)}</h1>
              <span className="shrink-0 font-mono text-2xs text-fg-subtle tabular-nums">{visible.length} exibidas</span>
            </div>
            <div className="flex gap-2">
              <Input
                leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
                inputSize="sm"
                aria-label="Buscar conversas"
                placeholder="Nome, assunto ou pedido"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1"
              />
              <Button size="sm" variant={unreadOnly ? 'primary' : 'secondary'} aria-pressed={unreadOnly} onClick={() => setUnreadOnly((u) => !u)}>
                Não lidas <span className="font-mono text-2xs tabular-nums">{unreadCount}</span>
              </Button>
            </div>
          </header>
          {visible.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <HugeiconsIcon icon={InboxIcon} className="size-5 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Nenhuma conversa aqui</p>
              <p className="text-xs text-fg-muted">{query || unreadOnly ? 'Limpe a busca ou mostre também as lidas.' : 'Quando chegar uma mensagem nesta pasta, ela aparece aqui.'}</p>
            </div>
          ) : (
            <ul ref={listRef} onKeyDown={onListKey} className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
              {visible.map((c) => {
                const isSelected = c.id === selected
                const last = c.messages[c.messages.length - 1]
                const ChannelIcon = channels[c.channel].icon
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      data-id={c.id}
                      onClick={() => open(c.id)}
                      aria-current={isSelected || undefined}
                      tabIndex={isSelected || (index < 0 && c === visible[0]) ? 0 : -1}
                      className={cx(
                        'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors',
                        'outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring',
                        isSelected ? 'bg-primary/8' : 'hover:bg-muted/50',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {c.unread && (
                          <span className="size-2 shrink-0 rounded-full bg-primary">
                            <span className="sr-only">Não lida:</span>
                          </span>
                        )}
                        <span className={cx('min-w-0 flex-1 truncate text-sm', c.unread ? 'font-semibold' : 'font-medium')}>{c.customer}</span>
                        <span className="shrink-0 font-mono text-2xs text-fg-subtle">{c.time}</span>
                      </span>
                      <span className={cx('truncate text-sm', c.unread ? 'text-fg' : 'text-fg-muted')}>{c.subject}</span>
                      <span className="flex items-center gap-2 text-xs text-fg-subtle">
                        <HugeiconsIcon icon={ChannelIcon} className="size-3.5 shrink-0" aria-hidden />
                        <span className="sr-only">{channels[c.channel].label}:</span>
                        <span className="min-w-0 flex-1 truncate">
                          {last.kind === 'note' ? 'Nota: ' : last.kind === 'agent' ? 'Você: ' : ''}
                          {last.text}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <span aria-hidden className={cx('size-1.5 rounded-full', tags[c.tag].dot)} />
                          {tags[c.tag].label}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Open conversation */}
        <section aria-label="Conversa aberta" className={cx('min-w-0 flex-1 flex-col', pane === 'conversation' ? 'flex' : 'hidden @2xl:flex')}>
          {current ? (
            <>
              <header className="flex flex-col gap-3 border-b border-border px-4 py-3 @3xl:px-5">
                <div className="flex items-start gap-2">
                  <Button size="icon-sm" variant="ghost" aria-label="Voltar para as conversas" className="-ml-1 @2xl:hidden" onClick={() => setPane('list')}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />
                  </Button>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <h2 className="text-md font-semibold tracking-tight text-balance">{current.subject}</h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={statusInfo[current.status].tone} dot>
                        {statusInfo[current.status].label}
                      </StatusBadge>
                      <span className="inline-flex items-center gap-1 text-xs text-fg-subtle">
                        <HugeiconsIcon icon={Tag01Icon} className="size-3" aria-hidden />
                        {tags[current.tag].label}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fg-muted">
                  <span className="flex min-w-0 items-center gap-2">
                    <Avatar name={current.customer} src={current.photo} size="xs" />
                    <span className="truncate">
                      <span className="font-medium text-fg">{current.customer}</span> · {current.contact}
                    </span>
                  </span>
                  {current.order && (
                    <span className="inline-flex items-center gap-1">
                      <HugeiconsIcon icon={ShoppingBag01Icon} className="size-3.5" aria-hidden />
                      {current.order}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <HugeiconsIcon icon={UserRoundIcon} className="size-3.5" aria-hidden />
                    {current.assignee ? `Com ${current.assignee === ME ? 'você' : current.assignee}` : 'Sem responsável'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {current.assignee !== ME && (
                    <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={UserCheck01Icon} aria-hidden />} onClick={() => update(current.id, { assignee: ME })}>
                      Atribuir a mim
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<HugeiconsIcon icon={MailOpen02Icon} aria-hidden />}
                    onClick={() => {
                      update(current.id, { unread: true })
                      setPane('list')
                      setAnnouncement('Conversa marcada como não lida.')
                    }}
                  >
                    Marcar como não lida
                  </Button>
                  {current.status === 'resolved' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />}
                      onClick={() => {
                        update(current.id, { status: 'open' })
                        setAnnouncement('Conversa reaberta.')
                      }}
                    >
                      Reabrir
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      leftIcon={<HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />}
                      onClick={() => {
                        update(current.id, { status: 'resolved' })
                        setAnnouncement('Conversa resolvida. Ela agora está na pasta Resolvidas.')
                      }}
                    >
                      Resolver
                    </Button>
                  )}
                </div>
              </header>

              <ol ref={threadRef} aria-label="Mensagens" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 @3xl:px-5">
                {current.messages.map((m) => (
                  <li
                    key={m.id}
                    className={cx(
                      'max-w-[85%] rounded-xl border px-3.5 py-2.5 text-sm',
                      m.kind === 'customer' && 'self-start border-border bg-surface',
                      m.kind === 'agent' && 'self-end border-primary/25 bg-primary/8',
                      m.kind === 'note' && 'self-end border-warning/35 bg-warning/8',
                    )}
                  >
                    <span className="mb-1 flex justify-between gap-3 text-2xs text-fg-subtle">
                      <span>
                        {m.kind === 'note' ? `Nota interna · ${m.author === ME ? 'você' : m.author}` : m.author === ME ? 'Você' : m.author}
                      </span>
                      <span>{m.time}</span>
                    </span>
                    {m.text}
                  </li>
                ))}
              </ol>

              <form noValidate onSubmit={send} className="flex flex-col gap-2 border-t border-border p-3 @3xl:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <SegmentedControl<'reply' | 'note'>
                    label="Tipo de mensagem"
                    size="sm"
                    value={mode}
                    onValueChange={(m) => {
                      setMode(m)
                      setError(null)
                    }}
                    options={[
                      { value: 'reply', label: 'Responder' },
                      { value: 'note', label: 'Nota interna' },
                    ]}
                  />
                  <div role="group" aria-label="Respostas prontas" className="relative flex min-w-0 gap-1 overflow-x-auto scrollbar-none">
                    {quickReplies.map((q) => (
                      <button
                        key={q.label}
                        type="button"
                        onClick={() => insert(q.text(current.customer.split(' ')[0]))}
                        className="h-control-sm shrink-0 rounded-full border border-border px-2.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
                <label htmlFor={`${base}-reply`} className="sr-only">
                  {mode === 'reply' ? `Resposta para ${current.customer}` : 'Nota interna'}
                </label>
                <Textarea
                  id={`${base}-reply`}
                  ref={replyRef}
                  rows={2}
                  value={draft}
                  invalid={!!error}
                  aria-describedby={error ? `${base}-reply-error` : `${base}-reply-hint`}
                  placeholder={mode === 'reply' ? `Responder a ${current.customer.split(' ')[0]}…` : 'Escreva para a equipe. O cliente não vê as notas.'}
                  onChange={(e) => {
                    setDraft(e.target.value)
                    if (error) setError(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send()
                  }}
                  className={cx('resize-none', mode === 'note' && 'border-warning/50 bg-warning/6')}
                />
                {error && (
                  <p id={`${base}-reply-error`} className="text-xs text-error">
                    {error}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span id={`${base}-reply-hint`} className="text-2xs text-fg-subtle">
                    Ctrl + Enter também envia
                  </span>
                  <Button type="submit" size="sm" leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />}>
                    {mode === 'reply' ? 'Enviar resposta' : 'Salvar nota'}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <HugeiconsIcon icon={InboxIcon} className="size-6 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Escolha uma conversa</p>
              <p className="text-xs text-fg-muted">A conversa aparece aqui. Use ↑ ↓ para percorrer a lista.</p>
            </div>
          )}
        </section>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
