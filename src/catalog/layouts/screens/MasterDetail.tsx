import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ChevronDown, ChevronUp, Inbox, Paperclip, Search } from 'lucide-react'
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
    subject: 'Invoices show the wrong VAT number',
    requester: 'Grace Hopper',
    company: 'Cobol & Co',
    status: 'open',
    age: '12m',
    unread: true,
    attachments: 2,
    messages: [
      { from: 'Grace Hopper', text: 'Since the last update our invoices print the old VAT number. Can you regenerate October?', time: '09:41' },
    ],
  },
  {
    id: 'R-1041',
    subject: 'SSO login loops back to the sign-in page',
    requester: 'Alan Turing',
    company: 'Bletchley Labs',
    status: 'open',
    age: '1h',
    unread: true,
    messages: [{ from: 'Alan Turing', text: 'After the IdP redirect we land on sign-in again. Happens on Safari only.', time: '08:55' }],
  },
  {
    id: 'R-1039',
    subject: 'Export to CSV is missing the “team” column',
    requester: 'Barbara Liskov',
    company: 'Substitution Inc',
    status: 'waiting',
    age: '3h',
    messages: [
      { from: 'Barbara Liskov', text: 'The member export no longer includes the team column.', time: 'Yesterday' },
      { from: 'You', text: 'Thanks — could you share which workspace? We will check the export template.', time: 'Yesterday' },
    ],
  },
  {
    id: 'R-1036',
    subject: 'Request: dark theme for the customer portal',
    requester: 'Margaret Hamilton',
    company: 'Apollo Systems',
    status: 'waiting',
    age: '1d',
    messages: [{ from: 'Margaret Hamilton', text: 'Our customers ask for a dark theme in the portal. Is it on the roadmap?', time: 'Mon' }],
  },
  {
    id: 'R-1031',
    subject: 'Webhook retries stopped after 3 attempts',
    requester: 'Linus Torvalds',
    company: 'Kernel GmbH',
    status: 'resolved',
    age: '2d',
    attachments: 1,
    messages: [
      { from: 'Linus Torvalds', text: 'Retries stop after the third failure; docs say five.', time: 'Sun' },
      { from: 'You', text: 'Fixed in today’s release — retries now follow the documented backoff.', time: 'Mon' },
    ],
  },
  {
    id: 'R-1027',
    subject: 'Add a second billing contact',
    requester: 'Katherine Johnson',
    company: 'Orbit Analytics',
    status: 'resolved',
    age: '4d',
    messages: [{ from: 'Katherine Johnson', text: 'Please add finance@orbit.example as a billing contact.', time: 'Fri' }],
  },
]

const statusInfo: Record<Status, { label: string; tone: BadgeTone }> = {
  open: { label: 'Open', tone: 'warning' },
  waiting: { label: 'Waiting on customer', tone: 'info' },
  resolved: { label: 'Resolved', tone: 'success' },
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
    <div className="@container min-h-full bg-background text-fg">
      <div className="flex h-[640px]">
        {/* List pane */}
        <section
          aria-label="Requests"
          className={cx('flex w-full min-w-0 flex-col border-border @3xl:w-[340px] @3xl:shrink-0 @3xl:border-r', showDetail && '@max-3xl:hidden')}
        >
          <header className="flex flex-col gap-3 border-b border-border p-3">
            <div className="flex items-baseline justify-between gap-2 px-1">
              <h1 className="text-md font-semibold tracking-tight">Requests</h1>
              <span className="font-mono text-2xs text-fg-subtle tabular-nums">{visible.length} shown</span>
            </div>
            <label className="flex h-8 items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-sm focus-within:border-ring">
              <Search className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
              <span className="sr-only">Search requests</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subject, person, ID…"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle"
              />
            </label>
            <SegmentedControl<Filter>
              label="Status"
              size="sm"
              fullWidth
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: 'all', label: 'All', count: requests.length },
                { value: 'open', label: 'Open', count: count('open') },
                { value: 'waiting', label: 'Waiting', count: count('waiting') },
                { value: 'resolved', label: 'Done', count: count('resolved') },
              ]}
            />
          </header>
          {visible.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <Inbox className="size-5 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Nothing matches</p>
              <p className="text-xs text-fg-muted">Try another status or clear the search.</p>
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
                        {r.unread && <span aria-label="Unread" className="size-1.5 shrink-0 rounded-full bg-primary" />}
                        <span className={cx('min-w-0 flex-1 truncate text-sm', r.unread ? 'font-semibold' : 'font-medium')}>{r.subject}</span>
                        <span className="shrink-0 font-mono text-2xs text-fg-subtle">{r.age}</span>
                      </span>
                      <span className="flex items-center gap-2 text-xs text-fg-muted">
                        <span className="truncate">
                          {r.requester} · {r.company}
                        </span>
                        {r.attachments ? <Paperclip className="size-3 shrink-0 text-fg-subtle" aria-label={`${r.attachments} attachments`} /> : null}
                        <span className="ml-auto shrink-0">
                          <StatusBadge tone={statusInfo[r.status].tone} dot>
                            {r.status === 'waiting' ? 'Waiting' : statusInfo[r.status].label}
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
        <section aria-label="Request detail" className={cx('min-w-0 flex-1 flex-col', showDetail ? 'flex' : 'hidden @3xl:flex')}>
          {current ? (
            <>
              <header className="flex items-start gap-3 border-b border-border px-4 py-3 @3xl:px-6">
                <button
                  type="button"
                  onClick={() => setShowDetail(false)}
                  aria-label="Back to requests"
                  className="-ml-1 grid size-8 shrink-0 place-items-center rounded-md text-fg-muted hover:bg-muted hover:text-fg @3xl:hidden"
                >
                  <ArrowLeft className="size-4" />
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
                    {index + 1} of {visible.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous request"
                    disabled={index <= 0}
                    onClick={() => select(visible[index - 1].id)}
                    className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg disabled:opacity-35"
                  >
                    <ChevronUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next request"
                    disabled={index >= visible.length - 1}
                    onClick={() => select(visible[index + 1].id)}
                    className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg disabled:opacity-35"
                  >
                    <ChevronDown className="size-4" />
                  </button>
                </div>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 @3xl:px-6">
                <div className="mb-5 flex items-center gap-3">
                  <PersonAvatar name={current.requester} size="md" />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{current.requester}</span>
                    <span className="truncate text-xs text-fg-subtle">{current.company} · opened {current.age} ago</span>
                  </div>
                </div>
                <ol className="flex flex-col gap-3">
                  {current.messages.map((m, i) => (
                    <li
                      key={i}
                      className={cx(
                        'max-w-[85%] rounded-xl border px-3.5 py-2.5 text-sm',
                        m.from === 'You' ? 'ml-auto border-primary/25 bg-primary/8' : 'border-border bg-surface',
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
                  Reply
                </label>
                <textarea
                  id="md-reply"
                  rows={2}
                  placeholder={`Reply to ${current.requester.split(' ')[0]}…`}
                  className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-fg-subtle focus:border-ring"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="ghost">
                    Mark as waiting
                  </Button>
                  <Button size="sm">Send reply</Button>
                </div>
              </footer>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <Inbox className="size-6 text-fg-subtle" aria-hidden />
              <p className="text-sm font-medium">Select a request</p>
              <p className="text-xs text-fg-muted">Its conversation opens here. Use ↑ ↓ to move through the list.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
