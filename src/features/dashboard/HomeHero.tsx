import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, HtmlFile01Icon, Search01Icon, SentIcon } from '@hugeicons/core-free-icons'
import { componentsInCategory } from '~/catalog/components-catalog'
import { kitItems } from '~/catalog/kit'
import { findComponentCategory } from '~/catalog/categories'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { useReducedMotionPreference } from '~/components/app/preferences'
import { useShell } from '~/components/app/shell-context'
import { cn } from '~/lib/utils'
import { Badge, Button, buttonClasses, Kbd, Progress, Switch, useToast } from '~/components/ui'

/**
 * Opening of the home page: what THOTH is, where to start, how much there is, and one working piece built
 * from the library. No badge pill, rotating words, word-by-word title or counting numbers (they read as a generated landing page).
 */
export function HomeHero() {
  const { setPaletteOpen } = useShell()
  // Atalhos para onde as pessoas mais vão: categorias de componentes e o HTML puro.
  const shortcuts = [
    ...(['buttons', 'inputs', 'modals', 'navigation', 'tables', 'charts'] as const).flatMap((id) => {
      const c = findComponentCategory(id)
      return c ? [{ key: id, label: c.name, icon: c.icon, count: componentsInCategory(id).length, to: '/components' as const, search: { category: id } }] : []
    }),
    { key: 'html', label: 'HTML puro', icon: HtmlFile01Icon, count: kitItems.length, to: '/components' as const, search: { tech: 'html' } },
  ]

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
        {/* Para quem nunca levou uma peça para um projeto (ou monta com uma IA): o caminho de primeira vez do guia. */}
        <p className="-mt-2 text-sm text-fg-muted">
          Primeira vez?{' '}
          <Link
            to="/guides/$guideId"
            params={{ guideId: 'use-in-project' }}
            hash="g-start"
            className="inline-flex min-h-6 items-center gap-1 font-medium text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          >
            Comece aqui
            <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
          </Link>
          <span className="text-fg-subtle"> Do zero, com uma IA ou num projeto que já existe.</span>
        </p>
        {/* For whoever has to change a screen and has no reference: the ways to solve it, with the pieces. */}
        <p className="-mt-4 text-sm text-fg-muted">
          Sem ideia de como mudar uma tela?{' '}
          <Link
            to="/ideias"
            className="inline-flex min-h-6 items-center gap-1 font-medium text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          >
            Ideias para…
            <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
          </Link>
          <span className="text-fg-subtle"> Tabela, formulário, avisos, painel e mais.</span>
        </p>
        <nav aria-label="Atalhos por categoria" className="flex flex-col gap-2 pt-2">
          <span className="text-xs text-fg-subtle">Vá direto para</span>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {shortcuts.map((c) => (
              <li key={c.key}>
                <Link
                  to={c.to}
                  search={c.search as never}
                  className="group inline-flex min-h-9 items-center gap-2 rounded-full border border-border-strong px-3.5 text-sm text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
                >
                  <HugeiconsIcon icon={c.icon} className="size-4" aria-hidden />
                  {c.label}
                  <span className="font-mono text-2xs text-fg-subtle tabular-nums">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <Composition />
    </section>
  )
}

/**
 * Cursor Glow: um brilho que segue o mouse sobre o cartão e acende a borda mais perto dele. Vale com o mouse
 * em cima do cartão e também na vizinhança (até `REACH` px ao redor), sem cobrir nada com uma camada
 * invisível: a posição vem de um ouvinte na janela, então os links vizinhos continuam clicáveis.
 * Desligado com movimento reduzido e em telas de toque.
 */
const GLOW_REACH = 140

function useCursorGlow() {
  const card = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionPreference()
  useEffect(() => {
    const el = card.current
    if (!el || reduced || !window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let last: PointerEvent | null = null
    const paint = () => {
      raf = 0
      if (!last) return
      const r = el.getBoundingClientRect()
      const dx = Math.max(r.left - last.clientX, 0, last.clientX - r.right)
      const dy = Math.max(r.top - last.clientY, 0, last.clientY - r.bottom)
      const near = Math.hypot(dx, dy) <= GLOW_REACH
      el.style.setProperty('--gx', `${last.clientX - r.left}px`)
      el.style.setProperty('--gy', `${last.clientY - r.top}px`)
      // Quanto mais longe do cartão, mais fraco o brilho.
      el.style.setProperty('--glow', near ? String(1 - Math.hypot(dx, dy) / (GLOW_REACH * 1.4)) : '0')
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      last = e
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const leave = () => el.style.setProperty('--glow', '0')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [reduced])
  return card
}

/** Cores e cantos que a pessoa troca no cartão: o cartão inteiro, o brilho do cursor e os botões seguem. */
const ACCENTS = [
  { id: 'limao', label: 'Limão', color: '#FFF21A' },
  { id: 'lavanda', label: 'Lavanda', color: '#B7A4FF' },
  { id: 'laranja', label: 'Laranja', color: '#FF8A3D' },
  { id: 'menta', label: 'Menta', color: '#4ADE9B' },
] as const
const SHAPES = [
  { id: 'reto', label: 'Reto', scale: [2, 3, 4, 5, 6, 8] },
  { id: 'padrao', label: 'Padrão', scale: null },
  { id: 'redondo', label: 'Redondo', scale: [10, 14, 18, 22, 26, 30] },
] as const
const RADIUS_VARS = ['--radius-xs', '--radius-sm', '--radius-md', '--radius-lg', '--radius-xl', '--radius-2xl']

/** One working piece made with the library's own components: the switch, the progress and the toast are real. */
function Composition() {
  const { toast } = useToast()
  const [notify, setNotify] = useState(true)
  const [progress, setProgress] = useState(64)
  const [publishing, setPublishing] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])
  const glowCard = useCursorGlow()
  const [accentId, setAccentId] = useState<(typeof ACCENTS)[number]['id']>('limao')
  const [shapeId, setShapeId] = useState<(typeof SHAPES)[number]['id']>('padrao')
  const accent = ACCENTS.find((a) => a.id === accentId)!
  const shape = SHAPES.find((x) => x.id === shapeId)!
  // Só sobrescreve o que mudou: o padrão deixa o tema do site mandar.
  const themed: Record<string, string> = {}
  if (accentId !== 'limao') {
    themed['--color-primary'] = accent.color
    themed['--color-primary-hover'] = `color-mix(in oklab, ${accent.color} 82%, white)`
    themed['--color-primary-emphasis'] = accent.color
    themed['--color-primary-fg'] = '#171717'
  }
  if (shape.scale) shape.scale.forEach((px, i) => (themed[RADIUS_VARS[i]] = `${px}px`))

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
      <div ref={glowCard} style={themed} className="relative isolate overflow-hidden rounded-2xl border border-border-strong bg-surface p-5 shadow-sm [--glow:0]">
        {/* Cursor Glow: brilho sob o mouse e anel de luz na borda, ambos decorativos. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300"
          style={{
            opacity: 'var(--glow)',
            background: 'radial-gradient(280px circle at var(--gx, 50%) var(--gy, 50%), color-mix(in oklab, var(--color-primary) 20%, transparent), transparent 70%)',
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-opacity duration-300"
          style={{
            opacity: 'var(--glow)',
            background: 'radial-gradient(200px circle at var(--gx, 50%) var(--gy, 50%), var(--color-primary), transparent 70%) border-box',
            WebkitMask: 'linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
            mask: 'linear-gradient(#000 0 0) padding-box exclude, linear-gradient(#000 0 0)',
          }}
        />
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
      {/* Controles do próprio cartão: tudo o que o THOTH mostra pode ser ajustado assim nas páginas das peças. */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-fg-subtle">
        <div role="radiogroup" aria-label="Cor do cartão" className="flex items-center gap-2">
          <span>Cor</span>
          {ACCENTS.map((a) => (
            <label key={a.id} className="relative grid size-7 cursor-pointer place-items-center rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring pointer-coarse:size-10">
              <input type="radio" name="home-accent" value={a.id} checked={a.id === accentId} onChange={() => setAccentId(a.id)} className="sr-only" />
              <span aria-hidden className={cn('size-5 rounded-full ring-1 ring-fg/20 ring-inset transition-shadow', a.id === accentId && 'ring-2 ring-fg ring-offset-2 ring-offset-background')} style={{ backgroundColor: a.color }} />
              <span className="sr-only">{a.label}</span>
            </label>
          ))}
        </div>
        <div role="radiogroup" aria-label="Cantos do cartão" className="flex items-center gap-1.5">
          <span>Cantos</span>
          {SHAPES.map((x) => (
            <label
              key={x.id}
              className={cn(
                'inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring pointer-coarse:h-10',
                x.id === shapeId ? 'border-fg-subtle bg-muted text-fg' : 'border-border hover:text-fg',
              )}
            >
              <input type="radio" name="home-shape" value={x.id} checked={x.id === shapeId} onChange={() => setShapeId(x.id)} className="sr-only" />
              {x.label}
            </label>
          ))}
        </div>
      </div>
    </figure>
  )
}
