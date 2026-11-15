import { useState, type ReactNode } from 'react'
import { CreditCard, Trash2 } from 'lucide-react'
import { Alert } from '~/catalog/components/alert/Alert'
import { StatusBadge } from '~/catalog/components/badge/StatusBadge'
import { Button } from '~/catalog/components/button/Button'
import { ConfirmProvider, useConfirm } from '~/catalog/components/confirm/Confirm'
import { useToast } from '~/catalog/components/toast/Toast'
import { SectionHeader } from '~/components/app/PageHeader'
import { cn } from '~/lib/utils'

interface Level {
  id: string
  scope: string
  use: string
  component: string
  when: string
  avoid: string
  demo: 'banner' | 'alert' | 'badge' | 'toast' | 'error' | 'confirm'
}

const levels: Level[] = [
  {
    id: 'banner',
    scope: 'The whole account',
    use: 'Banner above the app',
    component: 'Alert (accent) as a top banner',
    when: 'Billing failed, trial ending, maintenance — something that affects every page.',
    avoid: 'Page-level news or anything that only matters on one screen.',
    demo: 'banner',
  },
  {
    id: 'alert',
    scope: 'One area of a page',
    use: 'Inline alert',
    component: 'Alert',
    when: 'A section needs action: a domain to verify, data that could not refresh.',
    avoid: 'Decoration between sections — at most one per area, and only if someone must act.',
    demo: 'alert',
  },
  {
    id: 'badge',
    scope: 'The thing on screen',
    use: 'Status badge',
    component: 'StatusBadge',
    when: 'The state of what the page shows: Published, Suspended, Waiting on customer.',
    avoid: 'Explaining what to do — a badge names a state, nothing more.',
    demo: 'badge',
  },
  {
    id: 'toast',
    scope: 'A completed action',
    use: 'Success toast',
    component: 'Toast (useToast)',
    when: 'Saved, sent, copied — confirm it worked, offer Undo when it can be reversed.',
    avoid: 'Errors that need a decision, or anything the person must read to continue.',
    demo: 'toast',
  },
  {
    id: 'error',
    scope: 'An action that failed',
    use: 'Alert dialog',
    component: 'useConfirm().alert',
    when: 'The click did not work and the person has to know before doing anything else.',
    avoid: 'Validation errors — those belong next to the field.',
    demo: 'error',
  },
  {
    id: 'confirm',
    scope: 'A destructive action',
    use: 'Confirm dialog',
    component: 'useConfirm().confirm (danger)',
    when: 'Deleting, revoking, charging — say the consequence; focus starts on Cancel.',
    avoid: 'Reversible actions — do them and offer Undo instead of asking first.',
    demo: 'confirm',
  },
]

const rules = [
  'Pick the smallest level that reaches the person: a badge before an alert, an alert before a banner.',
  'Only interrupt when someone has to act or decide. Information that can wait goes inline.',
  'One message per area. Two alerts in the same section mean one of them is not needed.',
  'Words carry the meaning; colour and icons only reinforce it.',
  'Errors keep whatever data is still valid on screen — a failure never turns into an empty page.',
]

function Demo({ level }: { level: Level }) {
  const { toast } = useToast()
  const { confirm, alert } = useConfirm()
  const [result, setResult] = useState<string | null>(null)

  const frame = (children: ReactNode) => <div className="flex min-h-28 flex-col justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-background p-4">{children}</div>

  switch (level.demo) {
    case 'banner':
      return frame(
        <Alert
          tone="warning"
          appearance="accent"
          icon={<CreditCard />}
          title="Your last payment failed"
          compact
          actions={
            <Button size="sm" variant="secondary">
              Update card
            </Button>
          }
        />,
      )
    case 'alert':
      return frame(
        <Alert tone="info" title="Verify thoth.dev to send email from it" actions={<Button size="sm">Verify domain</Button>}>
          Add the TXT record shown in DNS settings. It can take a few minutes to propagate.
        </Alert>,
      )
    case 'badge':
      return frame(
        <div className="flex items-center gap-3">
          <span className="text-md font-semibold tracking-tight">Q4 Launch</span>
          <StatusBadge tone="success" dot="pulse">
            Live
          </StatusBadge>
          <StatusBadge tone="neutral" appearance="outline">
            Draft
          </StatusBadge>
        </div>,
      )
    case 'toast':
      return frame(
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: 'Changes saved',
              description: 'Your profile is up to date.',
              variant: 'success',
              action: { label: 'Undo', onClick: () => toast({ title: 'Change undone' }) },
            })
          }
        >
          Save profile
        </Button>,
      )
    case 'error':
      return frame(
        <Button
          variant="secondary"
          onClick={async () => {
            await alert({ title: 'Export failed', description: 'The file was larger than 50 MB. Narrow the date range and try again.' })
            setResult('Alert acknowledged')
          }}
        >
          Export members
        </Button>,
      )
    case 'confirm':
      return frame(
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="destructive"
            leftIcon={<Trash2 />}
            onClick={async () => {
              const ok = await confirm({
                title: 'Delete “Q4 Launch”?',
                description: 'The project and its 12 screens are deleted for everyone. This can’t be undone.',
                confirmLabel: 'Delete project',
                tone: 'danger',
              })
              setResult(ok ? 'Deleted' : 'Cancelled')
            }}
          >
            Delete project
          </Button>
          <span className="h-4 font-mono text-2xs text-fg-subtle" aria-live="polite">
            {result && `→ ${result}`}
          </span>
        </div>,
      )
  }
}

export function FeedbackGuide() {
  const [active, setActive] = useState(levels[0].id)
  const level = levels.find((l) => l.id === active)!
  return (
    <ConfirmProvider>
      <div className="flex flex-col gap-10">
        <section aria-labelledby="levels-h">
          <SectionHeader id="levels-h" title="Six levels, from widest to narrowest" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
            <ol className="flex flex-col gap-1.5">
              {levels.map((l, i) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => setActive(l.id)}
                    aria-current={active === l.id || undefined}
                    className={cn(
                      'grid w-full grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                      active === l.id ? 'border-border-strong bg-surface' : 'border-transparent hover:bg-muted/50',
                    )}
                  >
                    <span className="row-span-2 grid size-7 place-items-center rounded-md border border-border-strong font-mono text-xs text-fg-muted">{i + 1}</span>
                    <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
                      <span className="font-medium text-fg">{l.scope}</span>
                      <span className="text-fg-subtle">→ {l.use}</span>
                    </span>
                    <span className="truncate font-mono text-2xs text-fg-subtle">{l.component}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:self-start">
              <Demo key={level.id} level={level} />
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-xs text-fg-subtle">Use it when</dt>
                  <dd className="text-fg">{level.when}</dd>
                </div>
                <div>
                  <dt className="text-xs text-fg-subtle">Not for</dt>
                  <dd className="text-fg-muted">{level.avoid}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section aria-labelledby="rules-h">
          <SectionHeader id="rules-h" title="Rules" />
          <ul className="flex flex-col gap-2.5">
            {rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm text-fg-muted">
                <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ConfirmProvider>
  )
}
