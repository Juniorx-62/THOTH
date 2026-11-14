import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'

/** Split authentication: brand panel (hidden on narrow frames) + focused sign-in form. */
export default function AuthLayout() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const valid = /\S+@\S+\.\S+/.test(email)
  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="grid min-h-[560px] @3xl:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-background-subtle p-10 @3xl:flex">
          <div className="absolute inset-0 bg-construction opacity-60" aria-hidden />
          <span className="relative flex items-center gap-2 text-sm font-semibold">
            <span className="size-5 rounded-md bg-primary" /> Northwind
          </span>
          <blockquote className="relative flex max-w-sm flex-col gap-3">
            <p className="text-lg leading-snug font-medium tracking-tight">“We moved our whole release process here in a week. Nobody asks where the dashboards are anymore.”</p>
            <footer className="text-sm text-fg-muted">— Platform lead, sample testimonial</footer>
          </blockquote>
        </div>
        <div className="flex items-center justify-center p-6">
          <div className="flex w-full max-w-sm flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">{sent ? 'Check your inbox' : 'Sign in'}</h1>
              <p className="text-sm text-fg-muted">
                {sent ? `We sent a sign-in link to ${email}. It expires in 15 minutes.` : 'Use your work email — we will send you a magic link.'}
              </p>
            </div>
            {!sent ? (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (valid) setSent(true)
                }}
              >
                <TextField
                  label="Work email"
                  type="email"
                  leading={<Mail />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  error={email && !valid ? 'Enter a valid email address.' : undefined}
                />
                <Button type="submit" fullWidth disabled={!valid} rightIcon={<ArrowRight />}>
                  Continue with email
                </Button>
                <div className="flex items-center gap-3 text-xs text-fg-subtle">
                  <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
                </div>
                <Button variant="secondary" fullWidth>
                  Continue with SSO
                </Button>
              </form>
            ) : (
              <Button variant="secondary" onClick={() => setSent(false)}>
                Use a different email
              </Button>
            )}
            <p className="text-xs text-fg-subtle">By continuing you agree to the Terms and Privacy Policy.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
