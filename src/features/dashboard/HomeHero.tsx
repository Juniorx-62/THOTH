import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Search01Icon, SentIcon } from '@hugeicons/core-free-icons'
import { catalog } from '~/catalog'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { useShell } from '~/components/app/shell-context'
import { Badge, Button, buttonClasses, Kbd, Progress, Switch, useToast } from '~/components/ui'

/**
 * Opening of the home page: what THOTH is, where to start, how much there is, and one working piece built
 * from the library. No badge pill, rotating words, word-by-word title or counting numbers (they read as a generated landing page).
 */
export function HomeHero() {
  const { setPaletteOpen } = useShell()
  const stats = [
    { to: '/components', value: catalog.components.length, label: 'componentes React' },
    { to: '/kit', value: catalog.kit.length, label: 'componentes HTML' },
    { to: '/animations', value: catalog.animations.length, label: 'animações' },
    { to: '/layouts', value: catalog.layouts.length, label: 'modelos de tela' },
  ] as const

  return (
    <section aria-labelledby="home-title" className="grid items-center gap-10 pt-4 pb-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:pt-10 lg:pb-16">
      <div className="flex min-w-0 flex-col gap-6">
        <h1 id="home-title" className="max-w-[20ch] font-display text-4xl text-balance text-fg sm:text-5xl">
          Encontre, teste e copie peças de interface prontas.
        </h1>
        <p className="max-w-xl text-lg text-pretty text-fg-muted">Cada peça roda ao vivo, muda do seu jeito e leva o código para o seu projeto.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/components" className={buttonClasses('primary', 'lg')}>
            Explorar componentes
          </Link>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong px-4 text-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />
            Buscar
            <Kbd keys="mod+k" className="pointer-coarse:hidden" />
          </button>
        </div>
        <ul aria-label="O que há na biblioteca" className="m-0 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 pt-2">
          {stats.map((s) => (
            <li key={s.to}>
              <Link to={s.to} className="group flex flex-col rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <span className="font-display text-2xl leading-tight text-fg tabular-nums">{s.value}</span>
                <span className="text-xs text-fg-subtle group-hover:text-fg-muted">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Composition />
    </section>
  )
}

/** One working piece made with the library's own components: the switch, the progress and the toast are real. */
function Composition() {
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
    <figure aria-label="Exemplo ao vivo feito com componentes do THOTH" className="mx-auto w-full max-w-md min-w-0 lg:mr-0">
      <div className="rounded-2xl border border-border-strong bg-surface p-5 shadow-sm">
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
    </figure>
  )
}
