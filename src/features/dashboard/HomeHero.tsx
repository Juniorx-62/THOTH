import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown02Icon, Search01Icon, SentIcon } from '@hugeicons/core-free-icons'
import { catalog } from '~/catalog'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { CountUp, Rotator, trackPointer, WordReveal } from '~/components/app/TextMotion'
import { useShell } from '~/components/app/shell-context'
import { Badge, Button, buttonClasses, Kbd, Progress, Switch, useToast } from '~/components/ui'
import { cn } from '~/lib/utils'

/** Opening of the home page: the promise, the numbers and a small composition built from the library itself. */
export function HomeHero({ onHowTo }: { onHowTo: () => void }) {
  const { setPaletteOpen } = useShell()
  const stats = [
    { to: '/components', value: catalog.components.length, label: 'componentes React' },
    { to: '/kit', value: catalog.kit.length, label: 'componentes HTML' },
    { to: '/animations', value: catalog.animations.length, label: 'animações' },
    { to: '/layouts', value: catalog.layouts.length, label: 'modelos de tela' },
  ] as const

  return (
    <section aria-labelledby="home-title" className="grid items-center gap-12 pt-4 pb-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-8 lg:pt-10 lg:pb-20">
      <div className="flex min-w-0 flex-col gap-7">
        <span className="inscription inline-flex w-fit items-center gap-2 rounded-full border border-border-strong px-3 py-1 text-fg-muted">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          Laboratório de front-end · <Rotator words={['componentes', 'animações', 'telas inteiras', 'efeitos']} />
        </span>
        <h1 id="home-title" className="font-display text-4xl text-balance text-fg sm:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl">
          <WordReveal text="Encontre, teste e copie peças de interface prontas." shimmerLast />
        </h1>
        <p className="max-w-xl text-lg text-pretty text-fg-muted">
          Cada peça roda ao vivo, muda do seu jeito e leva o código para o seu projeto. Não é um pacote para instalar: copie só o que precisar.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/components" className={buttonClasses('primary', 'lg')}>
            Explorar componentes
          </Link>
          <Link to="/animations" className={buttonClasses('outline', 'lg')}>
            Ver animações
          </Link>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />
            Buscar tudo
            <Kbd keys="mod+k" className="pointer-coarse:hidden" />
          </button>
        </div>

        <ul aria-label="O que há na biblioteca" className="m-0 grid max-w-xl list-none grid-cols-2 border-y border-border p-0 sm:grid-cols-4">
          {stats.map((s, i) => (
            <li
              key={s.to}
              className={cn(
                i > 0 && 'sm:border-l sm:border-border',
                i % 2 === 1 && 'border-l border-border',
                i > 1 && 'border-t border-border sm:border-t-0',
              )}
            >
              <Link to={s.to} className="group flex flex-col gap-1 px-4 py-4 first:pl-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring sm:first:pl-0">
                <span className="font-display text-4xl leading-none tabular-nums text-fg"><CountUp value={s.value} /></span>
                <span className="text-xs text-fg-subtle group-hover:text-fg-muted">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="font-mono text-2xs tracking-wider text-fg-subtle uppercase">React 19 · TanStack Start · Tailwind CSS 4 · Motion · TypeScript</p>
        <button
          type="button"
          onClick={onHowTo}
          className="inline-flex min-h-6 w-fit items-center gap-1.5 text-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Como funciona <HugeiconsIcon icon={ArrowDown02Icon} className="size-4" aria-hidden />
        </button>
      </div>
      <Composition />
    </section>
  )
}

const SNIPPET = `<Button variant="primary" onClick={publicar}>
  Publicar
</Button>`

/** Three overlapping pieces built with the library's own components. On small screens only the central one is shown. */
function Composition() {
  const { toast } = useToast()
  const [notify, setNotify] = useState(true)
  const [progress, setProgress] = useState(64)
  const [publishing, setPublishing] = useState(false)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () => () => {
      clearInterval(timer.current)
      clearTimeout(copyTimer.current)
    },
    [],
  )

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
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SNIPPET)
      setCopied(true)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'Selecione o código e use Ctrl+C.', variant: 'error' })
    }
  }

  return (
    <figure aria-label="Exemplo ao vivo feito com componentes do THOTH" className="relative mx-auto w-full max-w-md min-w-0 lg:mx-0 lg:min-h-[34rem] lg:max-w-none">
      {/* peça de trás: código copiável */}
      <div className="float-slow-b absolute top-2 left-3 z-0 hidden w-[56%] -rotate-3 rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-lg)] lg:block">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inscription text-fg-subtle">Código</span>
          <button
            type="button"
            onClick={copy}
            className="rounded-md border border-border-strong px-2 py-1 text-2xs text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <pre className="m-0 overflow-hidden font-mono text-xs leading-6 text-fg-muted"><code>{SNIPPET}</code></pre>
      </div>

      {/* peça central: perfil, interruptor, progresso e botões */}
      <div
        onPointerMove={trackPointer}
        className="spotlight relative z-10 rounded-2xl border border-border-strong bg-surface p-5 shadow-[var(--shadow-highlight),var(--shadow-xl)] lg:mt-24 lg:ml-auto lg:w-[76%]"
      >
        <div className="flex items-center gap-3">
          <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" status="online" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-fg">Ana Souza</span>
            <span className="truncate text-xs text-fg-subtle">Designer · São Paulo</span>
          </div>
          <Badge tone="success">Ativa</Badge>
        </div>
        <div className="mt-5 flex flex-col gap-5 border-t border-border pt-5">
          <Switch checked={notify} onCheckedChange={setNotify} label="Avisar quando alguém comentar" />
          <Progress value={progress} label={publishing ? 'Publicando…' : progress === 100 ? 'Publicado' : 'Rascunho salvo'} showValue />
          <div className="flex flex-wrap gap-2">
            <Button leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />} loading={publishing} onClick={publish}>
              Publicar
            </Button>
            <Button variant="secondary" disabled={publishing} onClick={() => setProgress(64)}>
              Desfazer
            </Button>
          </div>
        </div>
      </div>

      {/* peça da frente: tokens */}
      <div className="float-slow absolute right-3 bottom-3 z-20 hidden w-[44%] rotate-2 rounded-xl border border-border-strong bg-surface-elevated p-4 shadow-[var(--shadow-lg)] lg:block" aria-hidden>
        <span className="inscription text-fg-subtle">Tokens ao vivo</span>
        <div className="mt-3 flex items-center gap-1.5">
          {['bg-primary', 'bg-accent', 'bg-fg', 'bg-surface', 'bg-border-strong'].map((c) => (
            <span key={c} className={cn('size-7 rounded-md border border-border-strong', c)} />
          ))}
        </div>
        <div className="mt-3 flex items-end justify-between gap-2">
          <span className="font-display text-3xl leading-none text-fg">Aa</span>
          <Badge tone="primary">Contraste AA</Badge>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-xs text-fg-subtle lg:absolute lg:bottom-[-0.5rem] lg:left-0 lg:mt-0 lg:text-left">
        Tudo aqui é feito com peças da biblioteca e funciona: o botão publica e mostra um aviso.
      </figcaption>
    </figure>
  )
}
