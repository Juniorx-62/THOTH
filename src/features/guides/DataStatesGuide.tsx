import { useEffect, useState } from 'react'
import { CloudOff, RotateCw, UserPlus, Users } from 'lucide-react'
import { Alert } from '~/catalog/components/alert/Alert'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { StatusBadge } from '~/catalog/components/badge/StatusBadge'
import { Button } from '~/catalog/components/button/Button'
import { EmptyState } from '~/catalog/components/empty-state/EmptyState'
import { SegmentedControl } from '~/catalog/components/segmented/SegmentedControl'
import { SkeletonFrom } from '~/catalog/components/skeleton/Skeleton'
import { SectionHeader } from '~/components/app/PageHeader'

type State = 'loading' | 'empty' | 'error' | 'stale' | 'ready'

const members = [
  { name: 'Ada Okafor', role: 'Owner', status: 'Active' },
  { name: 'Bruno Lima', role: 'Admin', status: 'Active' },
  { name: 'Chen Wei', role: 'Editor', status: 'Invited' },
  { name: 'Dana Novak', role: 'Viewer', status: 'Active' },
]

const states: Array<{ id: State; label: string; title: string; rule: string }> = [
  {
    id: 'loading',
    label: 'Loading',
    title: 'First load — no data yet',
    rule: 'Show the real layout as a skeleton, mark it aria-busy, and only show a spinner if the wait passes ~250 ms so fast responses never flash.',
  },
  {
    id: 'empty',
    label: 'Empty',
    title: 'Loaded, and there is nothing',
    rule: 'Say why it is empty and offer the next action. Empty is a real answer — it is never what a failure looks like.',
  },
  {
    id: 'error',
    label: 'Error',
    title: 'Failed, and nothing to show',
    rule: 'Replace the content with the failure and a retry — never with an empty list, which would claim there is no data.',
  },
  {
    id: 'stale',
    label: 'Error + data',
    title: 'Failed to refresh, older data available',
    rule: 'Keep the data on screen and add one compact alert above it with the time of the last good copy and a retry.',
  },
  {
    id: 'ready',
    label: 'Ready',
    title: 'Data loaded',
    rule: 'The normal view. Refreshes in the background keep the content in place instead of swapping back to a skeleton.',
  },
]

function MemberList() {
  return (
    <ul className="divide-y divide-border">
      {members.map((m) => (
        <li key={m.name} className="flex items-center gap-3 px-4 py-2.5">
          <Avatar name={m.name} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{m.name}</span>
            <span className="truncate text-xs text-fg-subtle">{m.role}</span>
          </span>
          <StatusBadge tone={m.status === 'Active' ? 'success' : 'info'} dot>
            {m.status}
          </StatusBadge>
        </li>
      ))}
    </ul>
  )
}

export function DataStatesGuide() {
  const [state, setState] = useState<State>('loading')
  const [retrying, setRetrying] = useState(false)

  // Retry flows through loading like a real request would.
  useEffect(() => {
    if (!retrying) return
    const t = setTimeout(() => {
      setRetrying(false)
      setState('ready')
    }, 1200)
    return () => clearTimeout(t)
  }, [retrying])

  const retry = () => {
    setState('loading')
    setRetrying(true)
  }

  const info = states.find((s) => s.id === state)!

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="demo-h">
        <SectionHeader id="demo-h" title="One card, every state" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <div className="flex min-w-0 flex-col gap-3">
            <SegmentedControl<State>
              label="Data state"
              size="sm"
              value={state}
              onValueChange={(s) => {
                setRetrying(false)
                setState(s)
              }}
              options={states.map((s) => ({ value: s.id, label: s.label }))}
            />
            <section aria-labelledby="members-h" className="overflow-hidden rounded-xl border border-border bg-surface">
              <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <h3 id="members-h" className="flex items-center gap-2 text-sm font-medium">
                  <Users className="size-4 text-fg-subtle" aria-hidden /> Members
                </h3>
                <Button size="sm" variant="secondary" leftIcon={<UserPlus />}>
                  Invite
                </Button>
              </header>

              {state === 'loading' && (
                <SkeletonFrom loading label="Loading members">
                  <MemberList />
                </SkeletonFrom>
              )}

              {state === 'empty' && (
                <EmptyState
                  variant="compact"
                  icon={<Users />}
                  title="No members yet"
                  description="Invite teammates to work on projects together."
                  actions={
                    <Button size="sm" leftIcon={<UserPlus />}>
                      Invite members
                    </Button>
                  }
                />
              )}

              {state === 'error' && (
                <div role="alert">
                  <EmptyState
                    variant="compact"
                    icon={<CloudOff />}
                    title="Couldn’t load members"
                    description="The server didn’t answer. Nothing was changed."
                    actions={
                      <Button size="sm" variant="secondary" leftIcon={<RotateCw />} onClick={retry}>
                        Try again
                      </Button>
                    }
                  />
                </div>
              )}

              {state === 'stale' && (
                <>
                  <div className="border-b border-border p-3">
                    <Alert
                      tone="error"
                      compact
                      live
                      title="Couldn’t refresh — showing members from 10:42."
                      actions={
                        <Button size="sm" variant="secondary" leftIcon={<RotateCw />} onClick={retry}>
                          Retry
                        </Button>
                      }
                    />
                  </div>
                  <MemberList />
                </>
              )}

              {state === 'ready' && <MemberList />}
            </section>
          </div>

          <aside aria-label="What this state means" className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:self-start">
            <h3 className="text-md font-semibold tracking-tight">{info.title}</h3>
            <p className="text-sm text-fg-muted">{info.rule}</p>
            {retrying && <p className="font-mono text-xs text-fg-subtle">Retrying… resolves to Ready in a moment.</p>}
          </aside>
        </div>
      </section>

      <section aria-labelledby="decide-h">
        <SectionHeader id="decide-h" title="Choosing the state" />
        <ol className="flex flex-col gap-2">
          {[
            ['Request pending and no data yet?', 'Loading — skeleton of the real layout.'],
            ['Request failed?', 'If you still hold data: Error + data. If not: Error. Never Empty.'],
            ['Request succeeded with zero items?', 'Empty — with the reason and the next action.'],
            ['Otherwise', 'Ready. Background refreshes do not go back to Loading.'],
          ].map(([q, a], i) => (
            <li key={q} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
              <span className="grid size-7 place-items-center rounded-md border border-border-strong font-mono text-xs text-fg-muted">{i + 1}</span>
              <span className="flex flex-col gap-0.5 text-sm">
                <span className="font-medium text-fg">{q}</span>
                <span className="text-fg-muted">{a}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
