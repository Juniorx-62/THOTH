import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Mail01Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'

/** Split authentication: brand panel (hidden on narrow frames) + focused sign-in form. */
export default function AuthLayout() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const valid = /\S+@\S+\.\S+/.test(email)
  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="grid min-h-[560px] flex-1 @3xl:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-muted p-10 text-white @3xl:flex">
          {/* Decorative team photo (public/fotos/lugares); the dark veil keeps the logo and the quote readable in both themes. */}
          <img
            src="/fotos/lugares/equipe-reuniao.webp"
            alt=""
            width={960}
            height={1080}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-black/55" aria-hidden />
          <span className="relative flex items-center gap-2 text-sm font-semibold">
            <span className="size-5 rounded-md bg-primary" /> Northwind
          </span>
          <blockquote className="relative flex max-w-sm flex-col gap-3">
            <p className="text-lg leading-snug font-medium tracking-tight">“Trouxemos todo o nosso processo de lançamento para cá em uma semana. Ninguém mais pergunta onde estão os painéis.”</p>
            <footer className="text-sm text-white/75">Líder de plataforma, depoimento de exemplo</footer>
          </blockquote>
        </div>
        <div className="flex items-center justify-center p-6">
          <div className="flex w-full max-w-sm flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">{sent ? 'Confira seu e-mail' : 'Entrar'}</h1>
              <p className="text-sm text-fg-muted">
                {sent ? `Enviamos um link de acesso para ${email}. Ele expira em 15 minutos.` : 'Use seu e-mail de trabalho e enviaremos um link para você entrar sem senha.'}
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
                  label="E-mail de trabalho"
                  type="email"
                  leading={<HugeiconsIcon icon={Mail01Icon} aria-hidden />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@empresa.com.br"
                  autoComplete="email"
                  error={email && !valid ? 'Digite um e-mail válido, como nome@empresa.com.br.' : undefined}
                />
                <Button type="submit" fullWidth disabled={!valid} rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />}>
                  Continuar com e-mail
                </Button>
                <div className="flex items-center gap-3 text-xs text-fg-subtle">
                  <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
                </div>
                <Button variant="secondary" fullWidth>
                  Continuar com SSO
                </Button>
              </form>
            ) : (
              <Button variant="secondary" onClick={() => setSent(false)}>
                Usar outro e-mail
              </Button>
            )}
            <p className="text-xs text-fg-subtle">Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
