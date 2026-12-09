import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Comment01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons'
import { Avatar, AvatarStack } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { Input } from '../../components/input/Input'
import { Progress } from '../../components/progress/Progress'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type ColumnId = 'todo' | 'doing' | 'review' | 'done'
const columns: Array<{ id: ColumnId; title: string; limit?: number }> = [
  { id: 'todo', title: 'A fazer' },
  { id: 'doing', title: 'Em andamento', limit: 3 },
  { id: 'review', title: 'Em revisão', limit: 3 },
  { id: 'done', title: 'Concluído' },
]

type Tag = 'design' | 'conteudo' | 'loja' | 'pagamentos' | 'marketing' | 'qualidade'
const tags: Record<Tag, { label: string; dot: string }> = {
  design: { label: 'Design', dot: 'bg-chart-1' },
  conteudo: { label: 'Conteúdo', dot: 'bg-chart-2' },
  loja: { label: 'Loja', dot: 'bg-chart-3' },
  pagamentos: { label: 'Pagamentos', dot: 'bg-chart-4' },
  marketing: { label: 'Marketing', dot: 'bg-primary' },
  qualidade: { label: 'Qualidade', dot: 'bg-chart-5' },
}

interface Task {
  id: string
  title: string
  column: ColumnId
  tag: Tag
  assignee: string
  /** yyyy-mm-dd */
  due?: string
  checklist?: [done: number, total: number]
  comments?: number
  urgent?: boolean
}

const ME = 'Ana Souza'
/** Fixed "today" so due dates in the sample stay meaningful. */
const TODAY = '2026-11-15'
const TOMORROW = '2026-11-16'
/** Team photos (public/fotos/pessoas), by name. */
const photos: Record<string, string> = {
  'Ana Souza': '/fotos/pessoas/ana.webp',
  'Rafael Lima': '/fotos/pessoas/rafael.webp',
  'Carla Mendes': '/fotos/pessoas/carla.webp',
  'Diego Martins': '/fotos/pessoas/diego.webp',
  'Beatriz Santos': '/fotos/pessoas/beatriz.webp',
}
const members = Object.entries(photos).map(([name, src]) => ({ name, src }))

const seed: Task[] = [
  { id: 't1', title: 'Fotografar os 40 produtos do catálogo', column: 'todo', tag: 'conteudo', assignee: 'Rafael Lima', due: '2026-11-20', checklist: [0, 4], comments: 2 },
  { id: 't2', title: 'Escrever a política de trocas e devoluções', column: 'todo', tag: 'conteudo', assignee: 'Carla Mendes', due: '2026-11-22' },
  { id: 't3', title: 'Configurar o frete por CEP', column: 'todo', tag: 'loja', assignee: 'Diego Martins', due: '2026-11-25', urgent: true, comments: 1 },
  { id: 't4', title: 'Definir o cupom de lançamento', column: 'todo', tag: 'marketing', assignee: ME, due: '2026-11-24' },
  { id: 't5', title: 'Cadastrar produtos e variações', column: 'doing', tag: 'loja', assignee: ME, due: '2026-11-18', checklist: [3, 5], comments: 4 },
  { id: 't6', title: 'Criar os banners da página inicial', column: 'doing', tag: 'design', assignee: 'Beatriz Santos', due: '2026-11-17', comments: 6 },
  { id: 't7', title: 'Integrar o pagamento por Pix', column: 'doing', tag: 'pagamentos', assignee: 'Diego Martins', due: '2026-11-14', urgent: true, checklist: [2, 3] },
  { id: 't8', title: 'Revisar os textos da página Sobre nós', column: 'review', tag: 'conteudo', assignee: 'Carla Mendes', due: TOMORROW, comments: 3 },
  { id: 't9', title: 'Testar a compra pelo celular', column: 'review', tag: 'qualidade', assignee: ME, due: TOMORROW, checklist: [6, 8] },
  { id: 't10', title: 'Registrar o domínio da loja', column: 'done', tag: 'loja', assignee: ME },
  { id: 't11', title: 'Escolher a plataforma da loja', column: 'done', tag: 'loja', assignee: 'Diego Martins', comments: 9 },
  { id: 't12', title: 'Logo e paleta de cores', column: 'done', tag: 'design', assignee: 'Beatriz Santos', comments: 5 },
]

const dueLabel = (due: string) => (due === TODAY ? 'Hoje' : due === TOMORROW ? 'Amanhã' : `${due.slice(8)}/${due.slice(5, 7)}`)

/**
 * Task board without drag and drop: four columns with counts and work
 * limits, cards with tag, due date, checklist and owner, and ← → buttons to
 * move a card (focus follows it). Columns scroll sideways on narrow frames.
 */
export default function TaskBoardLayout() {
  const base = useId()
  const [tasks, setTasks] = useState(seed)
  const [query, setQuery] = useState('')
  const [who, setWho] = useState<'all' | 'mine'>('all')
  const [adding, setAdding] = useState<ColumnId | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [addError, setAddError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const boardRef = useRef<HTMLDivElement>(null)
  const addInput = useRef<HTMLInputElement>(null)
  const pendingFocus = useRef<{ id: string; dir: 1 | -1 } | null>(null)
  const nextId = useRef(1)

  useEffect(() => {
    const p = pendingFocus.current
    if (!p) return
    pendingFocus.current = null
    const card = boardRef.current?.querySelector(`[data-task="${p.id}"]`)
    const button = card?.querySelector<HTMLButtonElement>(`[data-move="${p.dir}"]`) ?? card?.querySelector<HTMLButtonElement>('[data-move]')
    button?.focus()
  }, [tasks])

  useEffect(() => {
    if (adding) addInput.current?.focus()
  }, [adding])

  const visible = tasks.filter((t) => (who === 'all' || t.assignee === ME) && t.title.toLowerCase().includes(query.trim().toLowerCase()))
  const filtering = who !== 'all' || query.trim() !== ''
  const done = tasks.filter((t) => t.column === 'done').length

  const move = (task: Task, dir: 1 | -1) => {
    const target = columns[columns.findIndex((c) => c.id === task.column) + dir]
    if (!target) return
    setTasks((list) => {
      const rest = list.filter((t) => t.id !== task.id)
      const at = rest.findIndex((t) => t.column === target.id)
      const moved = { ...task, column: target.id }
      return at < 0 ? [...rest, moved] : [...rest.slice(0, at), moved, ...rest.slice(at)]
    })
    pendingFocus.current = { id: task.id, dir }
    setAnnouncement(`“${task.title}” foi para ${target.title}.`)
  }

  const openAdd = (column: ColumnId) => {
    setAdding(column)
    setNewTitle('')
    setAddError(null)
  }

  const add = (e: FormEvent, column: (typeof columns)[number]) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) {
      setAddError('Dê um título para a tarefa.')
      addInput.current?.focus()
      return
    }
    setTasks((list) => [{ id: `nova-${nextId.current++}`, title, column: column.id, tag: 'loja', assignee: ME }, ...list])
    setAdding(null)
    setAnnouncement(`Tarefa “${title}” criada em ${column.title}.`)
  }

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="flex flex-1 flex-col gap-5 p-4 @3xl:p-6">
        <header className="flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-fg-subtle">Projetos · Café Serra Azul</p>
            <h1 className="text-xl font-semibold tracking-tight">Lançamento da loja virtual</h1>
            <p className="text-sm text-fg-muted">Entrega prevista para 30/11/2026</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <AvatarStack people={members} max={4} size="sm" />
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} onClick={() => openAdd('todo')}>
              Nova tarefa
            </Button>
          </div>
        </header>

        <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center">
          <Input
            leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
            aria-label="Buscar tarefas"
            placeholder="Buscar tarefa…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="@3xl:w-64"
          />
          <SegmentedControl<'all' | 'mine'>
            label="Responsável"
            size="sm"
            value={who}
            onValueChange={setWho}
            options={[
              { value: 'all', label: 'Todas', count: tasks.length },
              { value: 'mine', label: 'Só as minhas', count: tasks.filter((t) => t.assignee === ME).length },
            ]}
          />
          <Progress value={done} max={tasks.length} label={`${done} de ${tasks.length} concluídas`} showValue size="sm" className="@3xl:ml-auto @3xl:w-56" />
        </div>

        <p role="status" className="sr-only">
          {announcement}
        </p>

        <div className="relative -mx-4 snap-x snap-mandatory scroll-px-4 overflow-x-auto px-4 pb-3 @3xl:-mx-6 @3xl:scroll-px-6 @3xl:px-6 @5xl:mx-0 @5xl:flex @5xl:flex-1 @5xl:snap-none @5xl:flex-col @5xl:overflow-visible @5xl:px-0 @5xl:pb-0">
          {/* Wide screens: the columns run to the bottom of the screen, so there is room to drop a card anywhere in them. */}
          <div ref={boardRef} className="flex w-max items-start gap-3 @5xl:grid @5xl:w-full @5xl:flex-1 @5xl:grid-cols-4 @5xl:items-stretch">
            {columns.map((col, ci) => {
              const all = tasks.filter((t) => t.column === col.id)
              const shown = visible.filter((t) => t.column === col.id)
              const over = !!col.limit && all.length > col.limit
              const headingId = `${base}-${col.id}`
              return (
                <section
                  key={col.id}
                  aria-labelledby={headingId}
                  className="flex w-72 shrink-0 snap-start flex-col gap-3 rounded-xl border border-border bg-background-subtle p-3 @5xl:w-auto"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <h2 id={headingId} className="flex items-center gap-2 text-sm font-semibold">
                        {col.title}
                        <span
                          className={cx(
                            'rounded-full px-1.5 font-mono text-2xs leading-5 font-normal tabular-nums',
                            over ? 'bg-warning/14 text-warning' : 'bg-muted text-fg-muted',
                          )}
                        >
                          {col.limit ? `${all.length}/${col.limit}` : all.length}
                          <span className="sr-only"> tarefas{col.limit ? `, limite de ${col.limit}` : ''}</span>
                        </span>
                      </h2>
                      {over && <p className="text-2xs text-warning">Acima do limite: termine algo antes de puxar mais.</p>}
                    </div>
                    <Button size="icon-sm" variant="ghost" aria-label={`Adicionar tarefa em ${col.title}`} onClick={() => openAdd(col.id)}>
                      <HugeiconsIcon icon={Add01Icon} aria-hidden />
                    </Button>
                  </div>

                  {adding === col.id && (
                    <form
                      noValidate
                      onSubmit={(e) => add(e, col)}
                      onKeyDown={(e) => e.key === 'Escape' && setAdding(null)}
                      className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-2.5"
                    >
                      <label htmlFor={`${base}-new`} className="text-xs font-medium">
                        Nova tarefa em {col.title}
                      </label>
                      <Input
                        id={`${base}-new`}
                        ref={addInput}
                        inputSize="sm"
                        placeholder="O que precisa ser feito?"
                        value={newTitle}
                        invalid={!!addError}
                        aria-describedby={addError ? `${base}-new-error` : undefined}
                        onChange={(e) => {
                          setNewTitle(e.target.value)
                          if (addError) setAddError(null)
                        }}
                      />
                      {addError && (
                        <p id={`${base}-new-error`} className="text-xs text-error">
                          {addError}
                        </p>
                      )}
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => setAdding(null)}>
                          Cancelar
                        </Button>
                        <Button size="sm" type="submit">
                          Adicionar
                        </Button>
                      </div>
                    </form>
                  )}

                  {shown.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border-strong px-3 py-6 text-center text-xs text-fg-subtle">
                      {filtering && all.length > 0 ? 'Nenhuma tarefa com esse filtro.' : 'Nada por aqui ainda.'}
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {shown.map((t) => {
                        const prev = columns[ci - 1]
                        const next = columns[ci + 1]
                        const isDone = t.column === 'done'
                        const late = !!t.due && !isDone && t.due < TODAY
                        return (
                          <li key={t.id} data-task={t.id}>
                            <article aria-labelledby={`${base}-${t.id}`} className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-3 shadow-xs">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-1.5 text-2xs leading-5 text-fg-muted">
                                  <span aria-hidden className={cx('size-1.5 rounded-full', tags[t.tag].dot)} />
                                  {tags[t.tag].label}
                                </span>
                                {t.urgent && !isDone && <span className="text-2xs font-medium text-error">Prioridade alta</span>}
                                <span className="ml-auto flex items-center">
                                  {prev && (
                                    <button
                                      type="button"
                                      data-move={-1}
                                      aria-label={`Mover “${t.title}” para ${prev.title}`}
                                      onClick={() => move(t, -1)}
                                      className="grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg"
                                    >
                                      <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" aria-hidden />
                                    </button>
                                  )}
                                  {next && (
                                    <button
                                      type="button"
                                      data-move={1}
                                      aria-label={`Mover “${t.title}” para ${next.title}`}
                                      onClick={() => move(t, 1)}
                                      className="grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg"
                                    >
                                      <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" aria-hidden />
                                    </button>
                                  )}
                                </span>
                              </div>
                              <h3 id={`${base}-${t.id}`} className={cx('flex items-start gap-1.5 text-sm font-medium', isDone && 'text-fg-muted')}>
                                {isDone && <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />}
                                {isDone && <span className="sr-only">Concluída:</span>}
                                {t.title}
                              </h3>
                              <div className="flex items-center gap-3 text-xs text-fg-subtle">
                                {t.due && !isDone && (
                                  <span className={cx('inline-flex items-center gap-1', late && 'font-medium text-error')}>
                                    <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" aria-hidden />
                                    <span className="sr-only">Prazo:</span>
                                    {dueLabel(t.due)}
                                    {late && ', atrasada'}
                                  </span>
                                )}
                                {t.checklist && (
                                  <span className={cx('inline-flex items-center gap-1 tabular-nums', t.checklist[0] === t.checklist[1] && 'text-success')}>
                                    <HugeiconsIcon icon={CheckListIcon} className="size-3.5" aria-hidden />
                                    <span className="sr-only">Itens feitos:</span>
                                    {t.checklist[0]}/{t.checklist[1]}
                                  </span>
                                )}
                                {!!t.comments && (
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <HugeiconsIcon icon={Comment01Icon} className="size-3.5" aria-hidden />
                                    <span className="sr-only">Comentários:</span>
                                    {t.comments}
                                  </span>
                                )}
                                <Avatar name={t.assignee} src={photos[t.assignee]} size="xs" className="ml-auto" />
                              </div>
                            </article>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        </div>

        {filtering && (
          <p className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
            Mostrando {visible.length} de {tasks.length} tarefas.
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<HugeiconsIcon icon={Cancel01Icon} aria-hidden />}
              onClick={() => {
                setQuery('')
                setWho('all')
              }}
            >
              Limpar filtros
            </Button>
          </p>
        )}
      </div>
    </div>
  )
}
