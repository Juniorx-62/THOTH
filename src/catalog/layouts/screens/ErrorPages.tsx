import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  Copy01Icon,
  Home01Icon,
  Key01Icon,
  Login01Icon,
  RedoIcon,
  SecurityBlockIcon,
  Tick02Icon,
  WifiOff01Icon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'

type Code = '404' | '403' | '401' | '500' | '503' | 'offline'

interface ErrorCopy {
  label: string
  title: string
  body: string
  icon: typeof Home01Icon
}

const copy: Record<Code, ErrorCopy> = {
  '404': { label: '404', title: 'Esta página não existe', body: 'O link pode estar desatualizado ou ter um erro de digitação. Não há nenhum problema com a sua conta.', icon: Home01Icon },
  '403': { label: '403', title: 'Você não tem acesso a esta página', body: 'Ela pertence a um espaço de trabalho ou a uma função de que você não faz parte. Um administrador pode convidar você.', icon: SecurityBlockIcon },
  '401': { label: '401', title: 'Sua sessão terminou', body: 'Por segurança, você foi desconectado. Entre de novo para continuar de onde parou.', icon: Key01Icon },
  '500': { label: '500', title: 'Algo deu errado do nosso lado', body: 'O erro foi registrado e a equipe já foi avisada. Tentar de novo costuma resolver.', icon: Wrench01Icon },
  '503': { label: '503', title: 'Em manutenção', body: 'Estamos atualizando o banco de dados. Seus dados estão seguros, e esta página tenta de novo sozinha.', icon: Wrench01Icon },
  offline: { label: 'Offline', title: 'Você está sem conexão', body: 'O que você alterar fica guardado neste dispositivo e é sincronizado quando a conexão voltar.', icon: WifiOff01Icon },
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
        <Button leftIcon={<HugeiconsIcon icon={Home01Icon} aria-hidden />}>Ir para o início</Button>
        <Button variant="ghost" leftIcon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden />}>
          Voltar
        </Button>
      </>
    ),
    '403': (
      <>
        <Button>Pedir acesso</Button>
        <Button variant="ghost" leftIcon={<HugeiconsIcon icon={Login01Icon} aria-hidden />}>
          Trocar de conta
        </Button>
      </>
    ),
    '401': <Button leftIcon={<HugeiconsIcon icon={Login01Icon} aria-hidden />}>Entrar de novo</Button>,
    '500': (
      <>
        <Button leftIcon={<HugeiconsIcon icon={RedoIcon} aria-hidden />}>Tentar de novo</Button>
        <Button variant="ghost">Falar com o suporte</Button>
      </>
    ),
    '503': (
      <>
        <Button variant="secondary" leftIcon={<HugeiconsIcon icon={RedoIcon} aria-hidden />}>
          Tentar agora
        </Button>
        <span className="text-sm text-fg-subtle tabular-nums" aria-live="off">
          Nova tentativa em {seconds} s
        </span>
      </>
    ),
    offline: (
      <Button variant="secondary" leftIcon={<HugeiconsIcon icon={RedoIcon} aria-hidden />}>
        Verificar conexão
      </Button>
    ),
  }[code]

  return (
    <div className="@container flex min-h-[max(640px,100%)] flex-col bg-background text-fg">
      <div className="flex justify-center border-b border-border p-3">
        <SegmentedControl<Code>
          label="Página de erro"
          size="sm"
          value={code}
          onValueChange={setCode}
          options={(Object.keys(copy) as Code[]).map((k) => ({ value: k, label: copy[k].label }))}
        />
      </div>
      <main className="relative grid flex-1 place-items-center overflow-hidden p-6">
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-construction opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
        <div role={code === 'offline' || code === '503' ? 'status' : undefined} className="relative flex max-w-md flex-col items-center gap-4 text-center">
          <span className="font-mono text-3xl font-semibold tracking-tighter text-fg-subtle/60 @3xl:text-4xl" aria-hidden>
            {code === 'offline' ? '—' : code}
          </span>
          <span className="grid size-11 place-items-center rounded-xl border border-border-strong bg-surface-elevated text-fg-muted">
            <HugeiconsIcon icon={c.icon} className="size-5" aria-hidden />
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
              ID do erro {ERROR_ID}
              {copied ? <HugeiconsIcon icon={Tick02Icon} className="size-3 text-success" aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} className="size-3" aria-hidden />}
              <span className="sr-only" aria-live="polite">
                {copied ? 'Copiado' : ''}
              </span>
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
