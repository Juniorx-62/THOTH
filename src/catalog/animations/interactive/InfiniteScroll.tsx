import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface InfiniteScrollProps {
  /** Seconds for the list to travel its own height once. */
  duration?: number
  /** Direction the list travels. */
  direction?: 'up' | 'down'
  /** Slows the list while the mouse is over it. */
  slowOnHover?: boolean
  /** Holds the list. */
  paused?: boolean
  className?: string
}

const ITEMS = [
  { who: 'Ana Duarte', what: 'aprovou o orçamento de novembro', when: 'agora', photo: '/fotos/pessoas/ana.webp', tag: 'Aprovado' },
  { who: 'Rafael Lima', what: 'enviou 3 arquivos para o cliente', when: 'há 2 min', photo: '/fotos/pessoas/rafael.webp', tag: 'Enviado' },
  { who: 'Beatriz Alves', what: 'comentou no protótipo da home', when: 'há 5 min', photo: '/fotos/pessoas/beatriz.webp', tag: 'Comentário' },
  { who: 'Diego Prado', what: 'fechou a revisão de acessibilidade', when: 'há 9 min', photo: '/fotos/pessoas/diego.webp', tag: 'Concluído' },
  { who: 'Camila Rocha', what: 'agendou a entrega para sexta, 9h', when: 'há 14 min', photo: '/fotos/pessoas/camila.webp', tag: 'Agendado' },
  { who: 'Lucas Matos', what: 'atualizou o estoque de 12 produtos', when: 'há 21 min', photo: '/fotos/pessoas/lucas.webp', tag: 'Estoque' },
  { who: 'Carla Nunes', what: 'abriu uma nova proposta comercial', when: 'há 32 min', photo: '/fotos/pessoas/carla.webp', tag: 'Novo' },
  { who: 'Marcos Reis', what: 'publicou a versão 2.4 do aplicativo', when: 'há 1 h', photo: '/fotos/pessoas/marcos.webp', tag: 'Publicado' },
]

/**
 * A vertical feed that glides forever, with the ends faded out: who did what
 * and when, each with a real photo. The list is drawn twice and slid by
 * exactly half its height with the Web Animations API, so the loop has no
 * seam; the copy is hidden from screen readers. Slows under the mouse and
 * pauses off screen; with reduced motion the list stands still and can be
 * read as an ordinary list.
 */
export function InfiniteScroll({
  duration = 26,
  direction = 'up',
  slowOnHover = true,
  paused = false,
  className = '',
}: InfiniteScrollProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)

  useEffect(() => {
    const el = track.current
    if (!el || reduce) return
    const a = el.animate(
      { transform: direction === 'up' ? ['translateY(0)', 'translateY(-50%)'] : ['translateY(-50%)', 'translateY(0)'] },
      { duration: duration * 1000, iterations: Infinity, easing: 'linear' },
    )
    anim.current = a
    if (paused) a.pause()
    // Off screen the list is not worth animating.
    const io = new IntersectionObserver(([entry]) => {
      if (paused) return
      if (entry.isIntersecting) a.play()
      else a.pause()
    })
    if (root.current) io.observe(root.current)
    return () => {
      io.disconnect()
      a.cancel()
      anim.current = null
    }
  }, [duration, direction, paused, reduce])

  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="m-0 flex list-none flex-col gap-2 p-0 pb-2">
      {ITEMS.map((t) => (
        <li key={t.who} className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-3">
          <img src={t.photo} alt="" draggable={false} className="size-10 shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-fg/10" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm text-fg">
              <b className="font-semibold">{t.who}</b> <span className="text-fg-muted">{t.what}</span>
            </span>
            <span className="text-xs text-fg-subtle">{t.when}</span>
          </span>
          <span className="shrink-0 rounded-full bg-primary/12 px-2 py-0.5 text-2xs font-medium text-primary-emphasis">{t.tag}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div
      ref={root}
      role="group"
      aria-label="Atividade da equipe"
      onPointerEnter={() => slowOnHover && anim.current?.updatePlaybackRate(0.25)}
      onPointerLeave={() => anim.current?.updatePlaybackRate(1)}
      className={`w-[min(440px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-sm font-semibold text-fg">Atividade da equipe</span>
        <span className="inline-flex items-center gap-1.5 text-xs text-fg-subtle">
          <span className="size-1.5 rounded-full bg-success" /> ao vivo
        </span>
      </div>
      <div className="h-64 overflow-hidden p-3 [mask-image:linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]">
        <div ref={track} className="will-change-transform">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>
  )
}
