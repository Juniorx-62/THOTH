import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Copy, Home, KeyRound, LogIn, RotateCw, ShieldOff, WifiOff, Wrench } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

type Code = '404' | '403' | '401' | '500' | '503' | 'offline'

interface ErrorCopy {
  label: string
  title: string
  body: string
  icon: typeof Home
}

const copy: Record<Code, ErrorCopy> = {
  '404': { label: '404', title: 'This page doesn’t exist', body: 'The link may be old or mistyped. Nothing is wrong with your account.', icon: Home },
  '403': { label: '403', title: 'You don’t have access to this', body: 'It belongs to a workspace or role you’re not part of. An admin can invite you.', icon: ShieldOff },
  '401': { label: '401', title: 'Your session ended', body: 'For your security you were signed out. Sign in again to pick up where you left off.', icon: KeyRound },
  '500': { label: '500', title: 'Something broke on our side', body: 'The error was logged and the team was notified. Trying again usually works.', icon: Wrench },
  '503': { label: '503', title: 'Down for maintenance', body: 'We’re upgrading the database. Your data is safe; this page retries on its own.', icon: Wrench },
  offline: { label: 'Offline', title: 'You’re offline', body: 'Changes you make are kept on this device and sync once the connection is back.', icon: WifiOff },
}

const ERROR_ID = 'err_7f3c2a91'

/**
 * Error and result pages: one shell, six situations. Each says what happened,
 * whose fault it is and the one useful next step — a retry countdown for 503,
 * a copyable error ID for 500, sign-in for 401.
 */
export default function ErrorPagesLayout() {
  const [code, setCode] = useState<Code>('404')
  const [seconds, setSeconds] = useState(30)
  const [copied, setCopied] = useState(false)
  const c = copy[code]

  useEffect(() => {
    setSeconds(30)
    setCopied(false)
  }, [code])
  useEffect(() => {
    if (code !== '503') return
    const t = setInterval(() => setSeconds((s) => (s <= 1 ? 30 : s - 1)), 1000)
    return () => clearInterval(t)
  }, [code])

  const actions = {
    '404': (
      <>
        <Button leftIcon={<Home />}>Go to dashboard</Button>
        <Button variant="ghost" leftIcon={<ArrowLeft />}>
          Go back
        </Button>
      </>
    ),
    '403': (
      <>
        <Button>Request access</Button>
        <Button variant="ghost" leftIcon={<LogIn />}>
          Switch account
        </Button>
      </>
    ),
    '401': <Button leftIcon={<LogIn />}>Sign in again</Button>,
    '500': (
      <>
        <Button leftIcon={<RotateCw />}>Try again</Button>
        <Button variant="ghost">Contact support</Button>
      </>
    ),
    '503': (
      <>
        <Button variant="secondary" leftIcon={<RotateCw />}>
          Retry now
        </Button>
        <span className="text-sm text-fg-subtle tabular-nums" aria-live="off">
          Retrying in {seconds}s
        </span>
      </>
    ),
    offline: (
      <Button variant="secondary" leftIcon={<RotateCw />}>
        Check connection
      </Button>
    ),
  }[code]

  return (
    <div className="@container flex min-h-[640px] flex-col bg-background text-fg">
      <div className="flex justify-center border-b border-border p-3">
        <SegmentedControl<Code>
          label="Error page"
          size="sm"
          value={code}
          onValueChange={setCode}
          options={(Object.keys(copy) as Code[]).map((k) => ({ value: k, label: copy[k].label }))}
        />
      </div>
      <main className="relative grid flex-1 place-items-center overflow-hidden p-6">
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-construction opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
        <div role={code === 'offline' || code === '503' ? 'status' : undefined} className="relative flex max-w-md flex-col items-center gap-4 text-center">
          <span className="font-mono text-6xl font-semibold tracking-tighter text-fg-subtle/60 @3xl:text-7xl" aria-hidden>
            {code === 'offline' ? '—' : code}
          </span>
          <span className="grid size-11 place-items-center rounded-xl border border-border-strong bg-surface-elevated text-fg-muted">
            <c.icon className="size-5" aria-hidden />
          </span>
          <h1 className="text-xl font-semibold tracking-tight">{c.title}</h1>
          <p className="text-sm text-balance text-fg-muted">{c.body}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">{actions}</div>
          {code === '500' && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(ERROR_ID).catch(() => {})
                setCopied(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 font-mono text-xs text-fg-subtle transition-colors hover:text-fg"
            >
              Error ID {ERROR_ID}
              {copied ? <Check className="size-3 text-success" aria-hidden /> : <Copy className="size-3" aria-hidden />}
              <span className="sr-only" aria-live="polite">
                {copied ? 'Copied' : ''}
              </span>
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
