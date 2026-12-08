import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, CalendarAdd01Icon, Cancel01Icon, Location01Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { Field, Input, TextField } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Category = 'trabalho' | 'clientes' | 'pessoal' | 'feriado'
type Editable = Exclude<Category, 'feriado'>

const categories: Record<Category, { label: string; dot: string; chip: string }> = {
  trabalho: { label: 'Trabalho', dot: 'bg-chart-1', chip: 'border-chart-1 bg-chart-1/12' },
  clientes: { label: 'Clientes', dot: 'bg-chart-3', chip: 'border-chart-3 bg-chart-3/12' },
  pessoal: { label: 'Pessoal', dot: 'bg-chart-4', chip: 'border-chart-4 bg-chart-4/12' },
  feriado: { label: 'Feriados', dot: 'bg-chart-2', chip: 'border-chart-2 bg-chart-2/12' },
}
const order: Category[] = ['trabalho', 'clientes', 'pessoal', 'feriado']

interface CalendarEvent {
  id: string
  /** yyyy-mm-dd */
  date: string
  /** hh:mm; empty means all day. */
  time?: string
  title: string
  category: Category
  place?: string
}

/** Fixed "today" so the sample data always lines up. */
const TODAY = '2026-11-15'

const seed: CalendarEvent[] = [
  { id: 'o1', date: '2026-10-12', title: 'Nossa Senhora Aparecida', category: 'feriado' },
  { id: 'o2', date: '2026-10-20', time: '10:00', title: 'Reunião com o contador', category: 'trabalho', place: 'Ribeiro Contabilidade' },
  { id: 'o3', date: '2026-10-28', time: '15:00', title: 'Visita à Padaria Trigo Bom', category: 'clientes', place: 'Belo Horizonte' },
  { id: 'n1', date: '2026-11-02', title: 'Finados', category: 'feriado' },
  { id: 'n2', date: '2026-11-03', time: '09:00', title: 'Planejamento do mês', category: 'trabalho', place: 'Sala 2' },
  { id: 'n3', date: '2026-11-05', time: '14:00', title: 'Visita à Padaria Trigo Bom', category: 'clientes', place: 'Rua da Bahia, 1200' },
  { id: 'n4', date: '2026-11-06', time: '08:00', title: 'Dentista', category: 'pessoal' },
  { id: 'n5', date: '2026-11-09', time: '10:00', title: 'Revisão do orçamento', category: 'trabalho' },
  { id: 'n6', date: '2026-11-10', time: '15:00', title: 'Chamada com a Clínica Bem Viver', category: 'clientes', place: 'Videochamada' },
  { id: 'n7', date: '2026-11-11', time: '12:30', title: 'Almoço com Rafael', category: 'pessoal' },
  { id: 'n8', date: '2026-11-12', time: '09:00', title: 'Treinamento da equipe', category: 'trabalho', place: 'Auditório' },
  { id: 'n9', date: '2026-11-13', time: '18:00', title: 'Entrega do relatório mensal', category: 'trabalho' },
  { id: 'n10', date: '2026-11-15', title: 'Proclamação da República', category: 'feriado' },
  { id: 'n11', date: '2026-11-15', time: '17:00', title: 'Aniversário da Júlia', category: 'pessoal', place: 'Casa da vó' },
  { id: 'n12', date: '2026-11-16', time: '09:30', title: 'Reunião semanal', category: 'trabalho' },
  { id: 'n13', date: '2026-11-16', time: '11:00', title: 'Apresentação ao Estúdio Maré', category: 'clientes', place: 'Videochamada' },
  { id: 'n14', date: '2026-11-16', time: '16:00', title: 'Conversa individual com Carla', category: 'trabalho' },
  { id: 'n15', date: '2026-11-16', time: '19:00', title: 'Academia', category: 'pessoal' },
  { id: 'n16', date: '2026-11-17', time: '10:00', title: 'Oficina de vendas', category: 'trabalho', place: 'Sala 1' },
  { id: 'n17', date: '2026-11-18', time: '14:00', title: 'Renovação de contrato da Ótica Visão Clara', category: 'clientes' },
  { id: 'n18', date: '2026-11-19', time: '20:00', title: 'Jantar com amigos', category: 'pessoal' },
  { id: 'n19', date: '2026-11-20', title: 'Dia da Consciência Negra', category: 'feriado' },
  { id: 'n20', date: '2026-11-23', time: '09:30', title: 'Reunião semanal', category: 'trabalho' },
  { id: 'n21', date: '2026-11-24', time: '13:00', title: 'Visita técnica à Oficina Dois Irmãos', category: 'clientes', place: 'Curitiba' },
  { id: 'n22', date: '2026-11-25', title: 'Pagamento de fornecedores', category: 'trabalho' },
  { id: 'n23', date: '2026-11-26', time: '17:00', title: 'Exame de rotina', category: 'pessoal', place: 'Laboratório Central' },
  { id: 'n24', date: '2026-11-27', time: '08:00', title: 'Plantão da Black Friday', category: 'clientes' },
  { id: 'n25', date: '2026-11-30', time: '09:30', title: 'Reunião semanal', category: 'trabalho' },
  { id: 'n26', date: '2026-11-30', time: '18:00', title: 'Fechamento do mês', category: 'trabalho' },
  { id: 'd1', date: '2026-12-01', time: '10:00', title: 'Planejamento de 2027', category: 'trabalho' },
  { id: 'd2', date: '2026-12-18', time: '19:00', title: 'Confraternização da equipe', category: 'trabalho', place: 'Restaurante Sabor da Terra' },
  { id: 'd3', date: '2026-12-25', title: 'Natal', category: 'feriado' },
]

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const WEEKDAYS_LONG = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
const MAX_CHIPS = 3

const pad = (n: number) => String(n).padStart(2, '0')
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** Noon avoids daylight-saving edges when adding days. */
const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}
const addDays = (k: string, n: number) => {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return toKey(d)
}
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const longDate = (k: string) => {
  const d = fromKey(k)
  return capitalize(`${WEEKDAYS_LONG[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`)
}
const shortDate = (k: string) => `${k.slice(8)}/${k.slice(5, 7)}`
const byTime = (a: CalendarEvent, b: CalendarEvent) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '')

/** Weeks (Sunday first) covering the month, as date keys. */
function monthWeeks(y: number, m: number) {
  const first = new Date(y, m, 1, 12)
  const days = new Date(y, m + 1, 0).getDate()
  const count = Math.ceil((first.getDay() + days) / 7)
  return Array.from({ length: count }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => toKey(new Date(y, m, 1 - first.getDay() + w * 7 + i, 12))),
  )
}

function TodayTag() {
  return <span className="rounded-full bg-primary/14 px-1.5 text-2xs leading-4 font-medium text-primary-emphasis normal-case">hoje</span>
}

function DayEvents({ events, empty }: { events: CalendarEvent[]; empty: string }) {
  if (events.length === 0) return <p className="text-sm text-fg-subtle">{empty}</p>
  return (
    <ul className="flex flex-col gap-1.5">
      {events.map((e) => (
        <li key={e.id} className="flex gap-3 rounded-lg border border-border bg-surface px-3 py-2">
          <span aria-hidden className={cx('mt-1.5 size-2 shrink-0 rounded-full', categories[e.category].dot)} />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-medium">{e.title}</span>
            <span className="text-xs text-fg-subtle">
              <span className="tabular-nums">{e.time ?? 'Dia todo'}</span> · {categories[e.category].label}
            </span>
            {e.place && (
              <span className="flex items-center gap-1 text-xs text-fg-subtle">
                <HugeiconsIcon icon={Location01Icon} className="size-3 shrink-0" aria-hidden />
                {e.place}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Month calendar: a Sunday-first month grid with event chips, today marked
 * and arrow-key navigation between days; a sidebar with calendar filters and
 * the selected day's events; a "new event" form with validation. On narrow
 * frames the cells show dots and an agenda list replaces the sidebar.
 */
export default function MonthCalendarLayout() {
  const base = useId()
  const [events, setEvents] = useState(seed)
  const [month, setMonth] = useState({ y: 2026, m: 10 })
  const [selected, setSelected] = useState(TODAY)
  const [hidden, setHidden] = useState<Category[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [draft, setDraft] = useState<{ title: string; date: string; time: string; category: Editable }>({ title: '', date: TODAY, time: '', category: 'trabalho' })
  const [errors, setErrors] = useState<{ title?: string; date?: string }>({})
  const [announcement, setAnnouncement] = useState('')
  const gridRef = useRef<HTMLTableElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const focusDay = useRef(false)
  const nextId = useRef(1)

  const weeks = useMemo(() => monthWeeks(month.y, month.m), [month])
  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const e of events.filter((ev) => !hidden.includes(ev.category)).sort(byTime)) map.set(e.date, [...(map.get(e.date) ?? []), e])
    return map
  }, [events, hidden])
  const monthPrefix = `${month.y}-${pad(month.m + 1)}`
  const agenda = [...byDay.entries()].filter(([day]) => day.startsWith(monthPrefix) && day >= selected)

  useEffect(() => {
    if (!focusDay.current) return
    focusDay.current = false
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${selected}"]`)?.focus()
  }, [selected, month])

  useEffect(() => {
    if (formOpen) titleRef.current?.focus()
  }, [formOpen])

  const selectDay = (key: string, focus = false) => {
    const d = fromKey(key)
    if (d.getFullYear() !== month.y || d.getMonth() !== month.m) setMonth({ y: d.getFullYear(), m: d.getMonth() })
    setSelected(key)
    focusDay.current = focus
  }

  const goMonth = (delta: number) => {
    const d = new Date(month.y, month.m + delta, 1, 12)
    const today = fromKey(TODAY)
    setMonth({ y: d.getFullYear(), m: d.getMonth() })
    setSelected(today.getFullYear() === d.getFullYear() && today.getMonth() === d.getMonth() ? TODAY : toKey(d))
  }

  const onGridKey = (e: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    const day = fromKey(selected).getDay()
    let next: string | null = null
    if (e.key in steps) next = addDays(selected, steps[e.key])
    else if (e.key === 'Home') next = addDays(selected, -day)
    else if (e.key === 'End') next = addDays(selected, 6 - day)
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const d = fromKey(selected)
      const target = new Date(d.getFullYear(), d.getMonth() + (e.key === 'PageUp' ? -1 : 1), 1, 12)
      target.setDate(Math.min(d.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()))
      next = toKey(target)
    }
    if (!next) return
    e.preventDefault()
    selectDay(next, true)
  }

  const toggleCategory = (c: Category) => setHidden((h) => (h.includes(c) ? h.filter((x) => x !== c) : [...h, c]))
  const countInMonth = (c: Category) => events.filter((e) => e.category === c && e.date.startsWith(monthPrefix)).length

  const openForm = () => {
    opener.current = document.activeElement as HTMLElement | null
    setDraft({ title: '', date: selected, time: '', category: 'trabalho' })
    setErrors({})
    setFormOpen(true)
  }
  const closeForm = () => {
    setFormOpen(false)
    opener.current?.focus()
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!draft.title.trim()) errs.title = 'Dê um nome ao evento.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) errs.date = 'Escolha a data do evento.'
    setErrors(errs)
    if (errs.title) return titleRef.current?.focus()
    if (errs.date) return dateRef.current?.focus()
    const created: CalendarEvent = { id: `novo-${nextId.current++}`, date: draft.date, time: draft.time || undefined, title: draft.title.trim(), category: draft.category }
    setEvents((list) => [...list, created])
    setHidden((h) => h.filter((c) => c !== created.category))
    selectDay(created.date)
    setFormOpen(false)
    setAnnouncement(`Evento “${created.title}” criado para ${shortDate(created.date)}${created.time ? ` às ${created.time}` : ''}.`)
  }

  const selectedEvents = byDay.get(selected) ?? []

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="flex min-h-[640px] flex-1 flex-col @5xl:flex-row">
        <aside aria-label="Agendas e dia selecionado" className="hidden w-64 shrink-0 flex-col gap-6 border-r border-border bg-background-subtle p-4 @5xl:flex">
          <Button leftIcon={<HugeiconsIcon icon={CalendarAdd01Icon} aria-hidden />} onClick={openForm} fullWidth>
            Novo evento
          </Button>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Agendas</legend>
            {order.map((c) => (
              <Checkbox
                key={c}
                checked={!hidden.includes(c)}
                onCheckedChange={() => toggleCategory(c)}
                label={
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={cx('size-2.5 rounded-full', categories[c].dot)} />
                    {categories[c].label}
                    <span className="font-mono text-2xs text-fg-subtle tabular-nums">{countInMonth(c)}</span>
                  </span>
                }
              />
            ))}
          </fieldset>
          <section aria-labelledby={`${base}-day`} className="flex flex-col gap-2.5 border-t border-border pt-5">
            <h2 id={`${base}-day`} className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {longDate(selected)}
              {selected === TODAY && <TodayTag />}
            </h2>
            <DayEvents events={selectedEvents} empty="Nada marcado para este dia." />
          </section>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6">
          <header className="flex flex-wrap items-center gap-2">
            <h1 aria-live="polite" className="mr-2 text-xl font-semibold tracking-tight">
              {capitalize(MONTHS[month.m])} de {month.y}
            </h1>
            <div className="flex items-center">
              <Button size="icon-sm" variant="ghost" aria-label="Mês anterior" onClick={() => goMonth(-1)}>
                <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label="Próximo mês" onClick={() => goMonth(1)}>
                <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
              </Button>
            </div>
            <Button size="sm" variant="secondary" onClick={() => selectDay(TODAY)}>
              Hoje
            </Button>
            <Button size="sm" leftIcon={<HugeiconsIcon icon={CalendarAdd01Icon} aria-hidden />} onClick={openForm} className="ml-auto @5xl:hidden">
              Novo evento
            </Button>
          </header>

          <div role="group" aria-label="Agendas visíveis" className="flex flex-wrap gap-1.5 @5xl:hidden">
            {order.map((c) => {
              const on = !hidden.includes(c)
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleCategory(c)}
                  className={cx(
                    'inline-flex h-control-sm items-center gap-1.5 rounded-full border px-2.5 text-xs transition-colors',
                    on ? 'border-border-strong bg-surface text-fg' : 'border-dashed border-border text-fg-subtle',
                  )}
                >
                  <span aria-hidden className={cx('size-2 rounded-full', categories[c].dot, !on && 'opacity-40')} />
                  {categories[c].label}
                </button>
              )
            })}
          </div>

          {formOpen && (
            <form
              noValidate
              onSubmit={save}
              onKeyDown={(e) => e.key === 'Escape' && closeForm()}
              aria-labelledby={`${base}-form`}
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id={`${base}-form`} className="text-sm font-semibold">
                  Novo evento
                </h2>
                <Button size="icon-sm" variant="ghost" aria-label="Fechar sem salvar" onClick={closeForm}>
                  <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
                </Button>
              </div>
              <div className="grid gap-3 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <TextField
                  ref={titleRef}
                  label="Nome do evento"
                  placeholder="Ex.: Reunião com fornecedor"
                  value={draft.title}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, title: e.target.value }))
                    if (errors.title) setErrors((x) => ({ ...x, title: undefined }))
                  }}
                  error={errors.title}
                  required
                />
                <Field label="Data" error={errors.date} required>
                  {(f) => <Input {...f} ref={dateRef} type="date" value={draft.date} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} />}
                </Field>
                <Field label="Horário" hint="Deixe vazio para o dia todo.">
                  {(f) => <Input {...f} type="time" value={draft.time} onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))} />}
                </Field>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Agenda</span>
                <SegmentedControl<Editable>
                  label="Agenda"
                  size="sm"
                  value={draft.category}
                  onValueChange={(category) => setDraft((d) => ({ ...d, category }))}
                  options={(['trabalho', 'clientes', 'pessoal'] as const).map((c) => ({
                    value: c,
                    label: categories[c].label,
                    icon: <span className={cx('size-2 rounded-full', categories[c].dot)} />,
                  }))}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={closeForm}>
                  Cancelar
                </Button>
                <Button type="submit">Salvar evento</Button>
              </div>
            </form>
          )}

          <p role="status" className="sr-only">
            {announcement}
          </p>

          {/* From @2xl the weeks share whatever height is left, so the month fills the screen (full screen included). */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-border @2xl:flex-1">
            <table ref={gridRef} onKeyDown={onGridKey} className="w-full table-fixed border-collapse @2xl:flex-1">
              <caption className="sr-only">
                {MONTHS[month.m]} de {month.y}. Use as setas para trocar de dia e Page Up ou Page Down para trocar de mês.
              </caption>
              <thead className="bg-background-subtle">
                <tr>
                  {WEEKDAYS.map((w, i) => (
                    <th key={w} scope="col" abbr={WEEKDAYS_LONG[i]} className="py-2 text-center font-mono text-2xs font-medium tracking-inscription text-fg-subtle uppercase @2xl:px-2 @2xl:text-left">
                      <span aria-hidden className="@2xl:hidden">
                        {w[0]}
                      </span>
                      <span className="sr-only @2xl:not-sr-only">{w}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week) => (
                  <tr key={week[0]}>
                    {week.map((key) => {
                      const d = fromKey(key)
                      const inMonth = d.getMonth() === month.m
                      const list = byDay.get(key) ?? []
                      const isToday = key === TODAY
                      const isSelected = key === selected
                      const spoken = list.length === 0 ? 'sem eventos' : list.length === 1 ? '1 evento' : `${list.length} eventos`
                      return (
                        <td key={key} className="h-px border-t border-l border-border p-0 align-top first:border-l-0">
                          <button
                            type="button"
                            data-day={key}
                            tabIndex={isSelected ? 0 : -1}
                            aria-pressed={isSelected}
                            aria-current={isToday ? 'date' : undefined}
                            onClick={() => selectDay(key)}
                            className={cx(
                              'flex h-full min-h-14 w-full flex-col items-center gap-1 p-1 text-left transition-colors @2xl:min-h-24 @2xl:items-stretch @2xl:p-1.5',
                              'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring',
                              isSelected ? 'bg-primary/8' : inMonth ? 'hover:bg-muted/50' : 'bg-background-subtle hover:bg-muted/50',
                            )}
                          >
                            <span
                              className={cx(
                                'grid size-6 shrink-0 place-items-center rounded-full text-xs tabular-nums',
                                isToday ? 'bg-primary font-semibold text-primary-fg' : inMonth ? 'text-fg' : 'text-fg-subtle',
                                isSelected && !isToday && 'ring-1 ring-primary',
                              )}
                            >
                              {d.getDate()}
                            </span>
                            {/* The name comes from the content (number + this text), so it always holds the visible number. */}
                            <span className="sr-only">{` de ${MONTHS[d.getMonth()]}, ${WEEKDAYS_LONG[d.getDay()]}${isToday ? ', hoje' : ''}: ${spoken}`}</span>
                            {list.length > 0 && (
                              <span aria-hidden className="hidden min-w-0 flex-col gap-0.5 @2xl:flex">
                                {list.slice(0, MAX_CHIPS).map((e) => (
                                  <span key={e.id} className={cx('truncate rounded-xs border-l-2 px-1 text-2xs leading-4 text-fg', categories[e.category].chip)}>
                                    {e.time && <span className="mr-1 text-fg-muted tabular-nums">{e.time}</span>}
                                    {e.title}
                                  </span>
                                ))}
                                {list.length > MAX_CHIPS && <span className="px-1 text-2xs text-fg-subtle">+{list.length - MAX_CHIPS} mais</span>}
                              </span>
                            )}
                            {list.length > 0 && (
                              <span aria-hidden className="flex gap-0.5 @2xl:hidden">
                                {list.slice(0, 3).map((e) => (
                                  <span key={e.id} className={cx('size-1.5 rounded-full', categories[e.category].dot)} />
                                ))}
                              </span>
                            )}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section aria-labelledby={`${base}-agenda`} className="flex flex-col gap-3 @5xl:hidden">
            <h2 id={`${base}-agenda`} className="text-sm font-semibold">
              Agenda a partir de {shortDate(selected)}
            </h2>
            {agenda.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-strong p-4 text-center text-sm text-fg-muted">
                Nada marcado a partir deste dia em {MONTHS[month.m]}. Toque em Novo evento para criar um.
              </p>
            ) : (
              <ol className="flex flex-col gap-4">
                {agenda.map(([day, list]) => (
                  <li key={day} className="flex flex-col gap-1.5">
                    <h3 className="flex items-center gap-2 text-xs font-medium text-fg-muted">
                      {longDate(day)}
                      {day === TODAY && <TodayTag />}
                    </h3>
                    <DayEvents events={list} empty="" />
                  </li>
                ))}
              </ol>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
