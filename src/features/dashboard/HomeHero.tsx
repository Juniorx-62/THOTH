import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown02Icon, Search01Icon, SentIcon } from '@hugeicons/core-free-icons'
import { catalog } from '~/catalog'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { useShell } from '~/components/app/shell-context'
import { Rotator, trackPointer, WordReveal } from '~/components/app/TextMotion'
import { Badge, Button, buttonClasses, Kbd, Progress, Switch, useToast } from '~/components/ui'
import { cn } from '~/lib/utils'

/** Opening of the home page: what THOTH is, live counts and a scene built from its own components. */
export function HomeHero({ onHowTo }: { onHowTo: () => void }) {
  const { setPaletteOpen } = useShell()
  const counts = [
    { to: '/components', value: catalog.components.length, label: 'componentes React' },
    { to: '/kit', value: catalog.kit.length, label: 'componentes HTML' },
    { to: '/animations', value: catalog.animations.length, label: 'animações' },
    { to: '/layouts', value: catalog.layouts.length, label: 'modelos de tela' },
  ] as const

  return (
    <section aria-labelledby="home-title" className="grid items-center gap-10 pt-2 pb-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:pt-6 lg:pb-16">
      <div className="flex min-w-0 flex-col gap-5">
        <span className="inscription text-primary-emphasis">
          Laboratório de front-end · <Rotator words={['componentes', 'animações', 'telas inteiras', 'efeitos']} />
        </span>
        <h1 id="home-title" className="text-3xl font-semibold tracking-tight text-balance text-fg sm:text-4xl">
          <WordReveal text="Encontre, teste e copie peças de interface prontas." shimmerLast />
        </h1>
        <p className="max-w-xl text-base text-pretty text-fg-muted sm:text-md">
          O THOTH reúne componentes, animações e telas inteiras que funcionam de verdade. Você vê cada peça ao vivo, ajusta do seu jeito e leva o código
          para o seu projeto. Não é um pacote para instalar: copie só o que precisar.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/components" className={buttonClasses('primary', 'lg')}>
            Explorar componentes
          </Link>
          <Button variant="secondary" size="lg" rightIcon={<HugeiconsIcon icon={ArrowDown02Icon} aria-hidden />} onClick={onHowTo}>
            Como funciona
          </Button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />
            Buscar tudo
            <Kbd keys="mod+k" className="pointer-coarse:hidden" />
          </button>
        </div>
        <ul aria-label="O que há na biblioteca" className="grid max-w-md grid-cols-2 gap-x-6 gap-y-3 pt-2">
          {counts.map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="group flex items-baseline gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <span className="text-xl font-semibold tracking-tight text-fg tabular-nums">{c.value}</span>
                <span className="text-sm text-fg-subtle group-hover:text-fg-muted">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <LiveScene />
    </section>
  )
}

/** Small working scene assembled from the library's own components, each one labelled. */
function LiveScene() {
  const { toast } = useToast()
  const [notify, setNotify] = useState(true)
  const [progress, setProgress] = useState(64)
  const [publishing, setPublishing] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])

  const publish = () => {
    if (publishing) return
    setPublishing(true)
    setProgress(0)
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + 12)
        if (next === 100) {
          clearInterval(timer.current)
          setPublishing(false)
          toast({ title: 'Página publicada', description: notify ? 'Você vai receber um aviso quando alguém comentar.' : 'Os avisos estão desligados.', variant: 'success' })
        }
        return next
      })
    }, 140)
  }

  return (
    <figure aria-label="Exemplo ao vivo feito com componentes do THOTH" className="crop-marks relative min-w-0">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -inset-y-6 -z-10 rounded-[2rem] lg:-inset-x-6 bg-[radial-gradient(60%_60%_at_60%_40%,color-mix(in_oklab,var(--color-primary)_14%,transparent),transparent)]" />
      <div onPointerMove={trackPointer} className="spotlight rounded-2xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-lg)]">
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-2.5">
          <span className="size-2 rounded-full bg-fg-subtle/30" />
          <span className="size-2 rounded-full bg-fg-subtle/30" />
          <span className="size-2 rounded-full bg-fg-subtle/30" />
          <span className="ml-2 truncate font-mono text-2xs text-fg-subtle">prévia ao vivo · experimente clicar</span>
        </div>
        <div className="grid gap-5 p-4 sm:p-5">
          <Labelled label="Avatar e selo">
            <div className="flex items-center gap-3">
              <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" status="online" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-fg">Ana Souza</span>
                <span className="truncate text-xs text-fg-subtle">Designer · São Paulo</span>
              </div>
              <Badge tone="success">Ativa</Badge>
            </div>
          </Labelled>
          <Labelled label="Interruptor">
            <Switch checked={notify} onCheckedChange={setNotify} label="Avisar quando alguém comentar" />
          </Labelled>
          <Labelled label="Barra de progresso">
            <Progress value={progress} label={publishing ? 'Publicando…' : progress === 100 ? 'Publicado' : 'Rascunho salvo'} showValue />
          </Labelled>
          <Labelled label="Botões">
            <div className="flex flex-wrap gap-2">
              <Button leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />} loading={publishing} onClick={publish}>
                Publicar
              </Button>
              <Button variant="secondary" disabled={publishing} onClick={() => setProgress(64)}>
                Desfazer
              </Button>
            </div>
          </Labelled>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-fg-subtle">Tudo aqui é feito com peças da biblioteca e funciona: o botão publica e mostra um aviso.</figcaption>
    </figure>
  )
}

function Labelled({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative rounded-xl border border-dashed border-border-strong/70 p-3 pt-4', className)}>
      <span className="absolute -top-2 left-3 rounded bg-surface px-1.5 font-mono text-2xs text-primary-emphasis">{label}</span>
      {children}
    </div>
  )
}
