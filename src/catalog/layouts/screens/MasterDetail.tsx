import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowLeft02Icon, ArrowUp01Icon, AttachmentIcon, InboxIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { Avatar as PersonAvatar } from '../../components/avatar/Avatar'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Button } from '../../components/button/Button'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Status = 'open' | 'waiting' | 'resolved'

interface Request {
  id: string
  subject: string
  requester: string
  /** Requester photo URL; without one the avatar shows initials. */
  photo?: string
  company: string
  status: Status
  age: string
  unread?: boolean
  attachments?: number
  messages: Array<{ from: string; text: string; time: string }>
}

const requests: Request[] = [
  {
    id: 'R-1042',
    subject: 'Notas fiscais saem com o CNPJ errado',
    requester: 'Juliana Costa',
    photo: '/fotos/pessoas/eduarda.webp',
    company: 'Contabilidade Ramos',
    status: 'open',
    age: '12 min',
    unread: true,
    attachments: 2,
    messages: [
      { from: 'Juliana Costa', text: 'Desde a última atualização, nossas notas fiscais saem com o CNPJ antigo. Vocês conseguem emitir de novo as de outubro?', time: '09:41' },
    ],
  },
  {
    id: 'R-1041',
    subject: 'Login com SSO sempre volta para a tela de entrada',
    requester: 'Marcos Oliveira',
    photo: '/fotos/pessoas/marcos.webp',
    company: 'Clínica Bem Viver',
    status: 'open',
    age: '1 h',
    unread: true,
    messages: [{ from: 'Marcos Oliveira', text: 'Depois do redirecionamento do provedor de login, caímos de novo na tela de entrada. Só acontece no Safari.', time: '08:55' }],
  },
  {
    id: 'R-1039',
    subject: 'A exportação em CSV está sem a coluna “equipe”',
    requester: 'Beatriz Santos',
    photo: '/fotos/pessoas/beatriz.webp',
    company: 'Escola Horizonte',
    status: 'waiting',
    age: '3 h',
    messages: [
      { from: 'Beatriz Santos', text: 'A exportação de membros não traz mais a coluna de equipe.', time: 'Ontem' },
      { from: 'Você', text: 'Obrigado pelo aviso! Pode dizer qual é o espaço de trabalho? Vamos verificar o modelo de exportação.', time: 'Ontem' },
    ],
  },
  {
    id: 'R-1036',
    subject: 'Pedido: tema escuro no portal do cliente',
    requester: 'Fernanda Rocha',
    photo: '/fotos/pessoas/fernanda.webp',
    company: 'Agência Maré',
    status: 'waiting',
    age: '1 dia',
    messages: [{ from: 'Fernanda Rocha', text: 'Nossos clientes pedem um tema escuro no portal. Isso está nos planos?', time: 'Segunda' }],
  },
  {
    id: 'R-1031',
    subject: 'Webhook para de tentar depois de 3 falhas',
    requester: 'Thiago Almeida',
    photo: '/fotos/pessoas/thiago.webp',
    company: 'Transportes Serra',
    status: 'resolved',
    age: '2 dias',
    attachments: 1,
    messages: [
      { from: 'Thiago Almeida', text: 'As novas tentativas param na terceira falha, mas a documentação fala em cinco.', time: 'Domingo' },
      { from: 'Você', text: 'Corrigido na versão de hoje: as novas tentativas agora seguem os intervalos da documentação.', time: 'Segunda' },
    ],
  },
  {
    id: 'R-1027',
    subject: 'Incluir um segundo contato de cobrança',
    requester: 'Patrícia Gomes',
    photo: '/fotos/pessoas/patricia.webp',
    company: 'Editora Farol',
    status: 'resolved',
    age: '4 dias',
    messages: [{ from: 'Patrícia Gomes', text: 'Por favor, incluam financeiro@farol.example como contato de cobrança.', time: 'Sexta' }],
  },
]

const statusInfo: Record<Status, { label: string; tone: BadgeTone }> = {
  open: { label: 'Aberto', tone: 'warning' },
  waiting: { label: 'Aguardando o cliente', tone: 'info' },
  resolved: { label: 'Resolvido', tone: 'success' },
}

type Filter = 'all' | Status

/**
 * Master–detail: a filterable list beside the selected item's detail. Arrow
 * keys move through the list, the detail steps with ↑/↓ buttons, and narrow
 * frames show one pane at a time with a Back button.
 */
export default function MasterDetailLayout() {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>('R-1041')
  const [showDetail, setShowDetail] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)

  const visible = useMemo(
    () =>
      requests.filter(
        (r) =>
          (filter === 'all' || r.status === filter) &&
          (!query || `${r.subject} ${r.requester} ${r.company} ${r.id}`.toLowerCase().includes(query.toLowerCase())),
      ),
    [filter, query],
  )
  const count = (s: Status) => requests.filter((r) => r.status === s).length
  const index = visible.findIndex((r) => r.id === selected)
  const current = index >= 0 ? visible[index] : null

  const select = (id: string, focus = false) => {
    setSelected(id)
    setShowDetail(true)
    if (focus) listRef.current?.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.focus()
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const next = visible[Math.min(visible.length - 1, Math.max(0, index + (e.key === 'ArrowDown' ? 1 : -1)))]
    if (next) select(next.id, true)
  }

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      {/* At least 640 px, and the whole screen when there is more (full screen): the list and the thread scroll inside. */}
      <div className="flex h-0 min-h-[640px] flex-1">
        {/* List pane */}
        <section
          aria-label="Chamados"
          className={cx('flex w-full min-w-0 flex-col border-border @3xl:w-[340px] @3xl:shrink-0 @3xl:border-r', showDetail && '@max-3xl:hidden')}
        >
          <header className="flex flex-col gap-3 border-b border-border p-3">
            <div className="flex items-baseline justify-between gap-2 px-1">
              <h1 className="text-md font-semibold tracking-tight">Chamados</h1>
              <span className="font-mono text-2xs text-fg-subtle tabular-nums">{visible.length} exibidos</span>
            </div>
            <label className="flex h-8 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-sm focus-within:border-ring">
              <HugeiconsIcon icon={Search01Icon} className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
              <span className="sr-only">Buscar chamados</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar assunto, pessoa, ID…"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle pointer-coarse:text-base"
              />
            </label>
            <SegmentedControl<Filter>
              label="Situação"
              size="sm"
              fullWidth
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: 'all', label: 'Todos', count: requests.length },
                { value: 'open', label: 'Aberto', count: count('open') },
                { value: 'waiting', label: 'Pendente', count: count('waiting') },
                { value: 'resolved', label: 'Feito', count: count('resolved') },
              ]}
            />
          </header>
          {visible.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <HugeiconsIcon icon={InboxIcon} className="size-5 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Nenhum chamado encontrado</p>
              <p className="text-xs text-fg-muted">Escolha outra situação ou limpe a busca.</p>
            </div>
          ) : (
            <ul ref={listRef} onKeyDown={onListKey} className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
              {visible.map((r) => {
                const isSel = r.id === selected
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      data-id={r.id}
                      onClick={() => select(r.id)}
                      aria-current={isSel || undefined}
                      tabIndex={isSel || (index < 0 && r === visible[0]) ? 0 : -1}
                      className={cx(
                        'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                        isSel ? 'bg-primary/8' : 'hover:bg-muted/50',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {r.unread && <span aria-label="Não lido" className="size-1.5 shrink-0 rounded-full bg-primary" />}
                        <span className={cx('min-w-0 flex-1 truncate text-sm', r.unread ? 'font-semibold' : 'font-medium')}>{r.subject}</span>
                        <span className="shrink-0 font-mono text-2xs text-fg-subtle">{r.age}</span>
                      </span>
                      <span className="flex items-center gap-2 text-xs text-fg-muted">
                        <span className="truncate">
                          {r.requester} · {r.company}
                        </span>
                        {r.attachments ? <HugeiconsIcon icon={AttachmentIcon} className="size-3 shrink-0 text-fg-subtle" aria-label={`Anexos: ${r.attachments}`} /> : null}
                        <span className="ml-auto shrink-0">
                          <StatusBadge tone={statusInfo[r.status].tone} dot>
                            {r.status === 'waiting' ? 'Pendente' : statusInfo[r.status].label}
                          </StatusBadge>
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Detail pane */}
        <section aria-label="Detalhe do chamado" className={cx('min-w-0 flex-1 flex-col', showDetail ? 'flex' : 'hidden @3xl:flex')}>
          {current ? (
            <>
              <header className="flex items-start gap-3 border-b border-border px-4 py-3 @3xl:px-6">
                <button
                  type="button"
                  onClick={() => setShowDetail(false)}
                  aria-label="Voltar para os chamados"
                  className="-ml-1 grid size-8 shrink-0 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg @3xl:hidden"
                >
                  <HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden className="size-4" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="font-mono text-2xs text-fg-subtle">{current.id}</span>
                  <h2 className="text-md font-semibold tracking-tight text-balance">{current.subject}</h2>
                  <StatusBadge tone={statusInfo[current.status].tone} dot>
                    {statusInfo[current.status].label}
                  </StatusBadge>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <span className="mr-1 font-mono text-2xs text-fg-subtle tabular-nums">
                    {index + 1} de {visible.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Chamado anterior"
                    disabled={index <= 0}
                    onClick={() => select(visible[index - 1].id)}
                    className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg disabled:opacity-35"
                  >
                    <HugeiconsIcon icon={ArrowUp01Icon} aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próximo chamado"
                    disabled={index >= visible.length - 1}
                    onClick={() => select(visible[index + 1].id)}
                    className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg disabled:opacity-35"
                  >
                    <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-4" />
                  </button>
                </div>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 @3xl:px-6">
                <div className="mb-5 flex items-center gap-3">
                  <PersonAvatar name={current.requester} src={current.photo} size="md" />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{current.requester}</span>
                    <span className="truncate text-xs text-fg-subtle">{current.company} · aberto há {current.age}</span>
                  </div>
                </div>
                <ol className="flex flex-col gap-3">
                  {current.messages.map((m, i) => (
                    <li
                      key={i}
                      className={cx(
                        'max-w-[85%] rounded-xl border px-3.5 py-2.5 text-sm',
                        m.from === 'Você' ? 'ml-auto border-primary/25 bg-primary/8' : 'border-border bg-surface',
                      )}
                    >
                      <span className="mb-1 flex justify-between gap-3 text-2xs text-fg-subtle">
                        <span>{m.from}</span>
                        <span>{m.time}</span>
                      </span>
                      {m.text}
                    </li>
                  ))}
                </ol>
              </div>

              <footer className="flex flex-col gap-2 border-t border-border p-3 @3xl:px-6">
                <label className="sr-only" htmlFor="md-reply">
                  Resposta
                </label>
                <textarea
                  id="md-reply"
                  rows={2}
                  placeholder={`Responder a ${current.requester.split(' ')[0]}…`}
                  className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none pointer-coarse:text-base placeholder:text-fg-subtle focus:border-ring"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="ghost">
                    Marcar como pendente
                  </Button>
                  <Button size="sm">Enviar resposta</Button>
                </div>
              </footer>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <HugeiconsIcon icon={InboxIcon} className="size-6 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Selecione um chamado</p>
              <p className="text-xs text-fg-muted">A conversa aparece aqui. Use ↑ ↓ para percorrer a lista.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
