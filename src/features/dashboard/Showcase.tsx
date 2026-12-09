import { Link } from '@tanstack/react-router'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { ArrowRight02Icon, ComponentIcon, HtmlFile01Icon, LayoutTemplateIcon, Motion02Icon, Notification01Icon } from '@hugeicons/core-free-icons'
import { animations, getAnimation } from '~/catalog/animations-catalog'
import { catalogIndex } from '~/catalog/catalog-index'
import { components } from '~/catalog/components-catalog'
import { BarChart } from '~/catalog/components/bar-chart/BarChart'
import { guides } from '~/catalog/guides'
import { getKitItem, kitItems, loadKitDetail, type KitDetail } from '~/catalog/kit'
import { navGroups } from '~/components/app/navigation'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { Badge, Button, Input, Skeleton, Switch, useToast } from '~/components/ui'
import { useReferences } from '~/data/stores/references'
import { FitStage } from '~/components/preview/FitStage'
import { LazyMount } from '~/components/preview/LazyMount'
import { KitFrame } from '~/features/kit/KitFrame'
import { LivePoster } from '~/features/kit/KitParts'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import type { LayoutDefinition } from '~/catalog/types'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'

/* ------------------------------------------------------------ áreas */

function TileHead({ icon, title, count, unit, big }: { icon: IconSvgElement; title: string; count?: number | null; unit?: string; big?: boolean }) {
  return (
    <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <span className="flex items-center gap-2.5">
        <HugeiconsIcon icon={icon} className="size-5 text-fg-muted transition-colors group-hover/card:text-fg" aria-hidden />
        <span className={cn('font-display text-fg', big ? 'text-3xl' : 'text-xl')}>{title}</span>
      </span>
      {count !== undefined &&
        (count === null ? (
          <Skeleton width={56} height={18} />
        ) : (
          <span className="font-mono text-xs text-fg-subtle tabular-nums">
            {count} {unit}
          </span>
        ))}
    </span>
  )
}

/** Cartão de uma área: o título leva à lista geral (e o cartão todo é esse link); "Ver…" leva à peça da prévia. */
function AreaTile({
  icon,
  title,
  count,
  unit,
  to,
  search,
  see,
  text,
  big,
  className,
  children,
}: {
  icon: IconSvgElement
  title: string
  count: number
  unit: string
  to: '/components' | '/animations' | '/layouts'
  search?: Record<string, string>
  see: { to: string; params: Record<string, string>; label: string }
  text: string
  big?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <article
        className={cn(
          'group/card relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring',
          big ? 'gap-4 p-5' : 'gap-3 p-5',
        )}
      >
        <h3 className="m-0">
          {/* O link estica por cima do cartão inteiro; o "Ver…" fica acima dele (z-10). */}
          <Link to={to} search={search as never} className="outline-none after:absolute after:inset-0 after:z-0">
            <TileHead icon={icon} title={title} count={count} unit={unit} big={big} />
          </Link>
        </h3>
        {/* Altura mínima de três linhas: as prévias dos cartões lado a lado começam na mesma linha. */}
        <p className={cn('m-0 max-w-md text-fg-muted', big ? 'text-base' : 'min-h-[3.75rem] text-sm')}>{text}</p>
        {children}
        <Link
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          to={see.to as any}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          params={see.params as any}
          className="relative z-10 mt-auto ml-auto inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-sm text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"
        >
          {see.label} <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" aria-hidden />
        </Link>
      </article>
    </div>
  )
}

/** A miniatura do Orthos UI com a peça rodando por cima, como nos cartões da galeria. */
function KitLiveThumb({ id }: { id: string }) {
  const item = getKitItem(id)
  const theme = useResolvedTheme()
  const reduced = useReducedMotionPreference()
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  return (
    <div ref={ref} aria-hidden className="pointer-events-none relative block aspect-video w-full overflow-hidden rounded-lg border border-border lg:aspect-[4/3]">
      <img src={`/kit/thumbs/${id}-dark.webp`} alt="" loading="lazy" className="size-full object-cover [[data-theme=light]_&]:hidden" />
      <img src={`/kit/thumbs/${id}-light.webp`} alt="" loading="lazy" className="hidden size-full object-cover [[data-theme=light]_&]:block" />
      {item && inView && !reduced && <LivePoster item={item} theme={theme} replay={0} interactive={false} />}
    </div>
  )
}

/** Every area of the lab: four featured blocks and a quiet row for the tools. */
export function Areas() {
  const { data: refs, status } = useReferences()
  // Ferramentas and Referência come from the same list as the menu, so the two never disagree.
  const counts: Record<string, { count: number | null; unit: string }> = {
    guides: { count: guides.length, unit: 'guias' },
    inspiration: { count: status === 'loading' ? null : refs.items.length, unit: 'salvas' },
  }
  const rows = navGroups.filter((g) => g.label === 'Ferramentas' || g.label === 'Referência')
  return (
    <section aria-labelledby="areas-title">
      <h2 id="areas-title" className="mb-5 font-display text-2xl text-fg">
        Biblioteca e ferramentas
      </h2>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
        {/* O cartão inteiro leva à área (a lista geral); o link do canto inferior direito leva à peça que está na prévia. */}
        <AreaTile
          className="md:col-span-2"
          big
          icon={ComponentIcon}
          title="Componentes"
          count={components.length}
          unit="em React"
          to="/components"
          see={{ to: '/components/$componentId', params: { componentId: 'button' }, label: 'Ver o Botão' }}
          text="Peças de interface em React, com o código-fonte e uma área para testar propriedades, variações e estados."
        >
          {/* The library's own Button, Input and Badge (not a drawing of them); inert inside the card. */}
          <span aria-hidden inert className="pointer-events-none mt-auto flex flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4">
            <span className="flex flex-wrap items-center gap-2">
              <Button>Publicar</Button>
              <Button variant="secondary">Cancelar</Button>
              <Button variant="outline">Detalhes</Button>
            </span>
            <Input readOnly value="" placeholder="Buscar peças…" aria-label="Buscar peças" tabIndex={-1} />
            <span className="flex flex-wrap gap-2">
              <Badge tone="success">Testado</Badge>
              <Badge>Cadastrado</Badge>
              <Badge tone="primary">Seleção</Badge>
            </span>
          </span>
        </AreaTile>

        <AreaTile
          icon={HtmlFile01Icon}
          title="Orthos UI"
          count={kitItems.length}
          unit="peças"
          to="/components"
          search={{ tech: 'html' }}
          see={{ to: '/kit/$kitId', params: { kitId: 'ring3d' }, label: 'Ver o carrossel 3D' }}
          text="HTML, CSS e JavaScript puros, para qualquer site, sem instalar nada."
        >
          {/* A peça roda ao vivo por cima da miniatura (que aparece enquanto ela carrega e com movimento reduzido). */}
          <KitLiveThumb id="ring3d" />
        </AreaTile>

        <AreaTile
          icon={Motion02Icon}
          title="Animações"
          count={animations.length}
          unit="efeitos"
          to="/animations"
          see={{ to: '/animations/$animationId', params: { animationId: 'thoth-mascot' }, label: 'Ver o mascote' }}
          text="Entrada, clique, rolagem e texto, com duração e curva ajustáveis."
        >
          {/* Ao vivo, no tema da tela: o mascote do THOTH, que segue o ponteiro. O FitStage o encolhe para caber inteiro. */}
          <span className="relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-construction lg:aspect-[4/3]">
            <FitStage mode="center" minScale={0.3} maxScale={1} className="absolute inset-0">
              <AnimationStage id="thoth-mascot" />
            </FitStage>
          </span>
        </AreaTile>

        <AreaTile
          className="md:col-span-2 lg:col-span-4"
          icon={LayoutTemplateIcon}
          title="Modelos de tela"
          count={catalogIndex.layouts.length}
          unit="telas"
          to="/layouts"
          see={{ to: '/layouts/$layoutId', params: { layoutId: 'dashboard-overview' }, label: 'Ver o painel de visão geral' }}
          text="Telas completas e seções de site, prontas para adaptar: painéis, login, pagamento, destaques e rodapés."
        >
          <span aria-hidden className="mt-auto flex flex-wrap gap-2">
            {['Painéis', 'Entrar e cadastrar', 'Pagamento', 'Destaques', 'Rodapés', 'Perfil'].map((t) => (
              <span key={t} className="inline-flex h-7 items-center rounded-full border border-border-strong px-3 text-xs text-fg-muted">
                {t}
              </span>
            ))}
          </span>
        </AreaTile>
      </div>

      {rows.map((g) => (
        <div key={g.label} className="mt-6">
          <h3 className="mb-2 text-sm font-medium text-fg-muted">{g.label}</h3>
          {/* As many columns as tiles (3 today): a 2- or 5-column grid left empty cells showing the border colour. */}
          <ul
            className="m-0 grid list-none overflow-hidden rounded-2xl border border-border bg-border p-0 md:grid-cols-(--tiles)"
            style={{ gap: 1, '--tiles': `repeat(${g.items.length}, minmax(0, 1fr))` } as CSSProperties}
          >
            {g.items.map((a) => {
              const c = counts[a.id]
              return (
                <li key={a.id} className="bg-surface">
                  <Link to={a.to} className="group/card flex h-full flex-col gap-2 p-5 transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
                    <TileHead icon={a.icon} title={a.label} count={c?.count} unit={c?.unit} />
                    <span className="text-sm text-fg-muted">{a.description}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}

/* ------------------------------------------------------------ vitrine */

/** A few live pieces of the library, each linking to its page. */
export function Showcase() {
  return (
    <section aria-labelledby="showcase-title">
      <h2 id="showcase-title" className="mb-5 font-display text-2xl text-fg">
        Peças funcionando
      </h2>
      {/* No celular, só as quatro primeiras peças: a página fica mais curta antes das áreas, e as outras estão nas galerias. */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 max-md:[&>*:nth-child(n+5)]:hidden">
        <div>
          <Tile title="Palavras que viram em 3D" kind="Animação" to="/animations/flip-words">
            <AnimationStage id="flip-words" />
          </Tile>
        </div>
        <div>
          <Tile title="Aviso rápido e interruptor" kind="Componentes" to="/components/toast">
            <ToastDemo />
          </Tile>
        </div>
        <div>
          <Tile title="Contador de números" kind="Animação" to="/animations/number-counter">
            <AnimationStage id="number-counter" />
          </Tile>
        </div>
        <div className="xl:col-span-2">
          <Tile title="Gráfico de barras" kind="Componente" to="/components/bar-chart">
            <div className="w-full px-1">
              <BarChart
                title="Pedidos por mês (dados de exemplo)"
                data={[
                  { label: 'jun', value: 128 },
                  { label: 'jul', value: 164 },
                  { label: 'ago', value: 151 },
                  { label: 'set', value: 197 },
                  { label: 'out', value: 223 },
                  { label: 'nov', value: 246 },
                ]}
                height={170}
                showValues
                goal={200}
                goalLabel="Meta"
              />
            </div>
          </Tile>
        </div>
        <div>
          <Tile title="Paleta de cores 3D" kind="Orthos UI" to="/kit/palette" flush>
            <KitStage id="palette" />
          </Tile>
        </div>
        {/* Uma tela inteira funcionando, não só peças soltas: o modelo de painel, ao vivo e sem foco. */}
        <div className="md:col-span-2 xl:col-span-3">
          <Tile title="Painel de visão geral" kind="Modelo de tela" to="/layouts/dashboard-overview" flush>
            <LayoutStage id="dashboard-overview" />
          </Tile>
        </div>
      </div>
    </section>
  )
}

function Tile({ title, kind, to, children, className, flush }: { title: string; kind: string; to: string; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <article className={cn('flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface', className)}>
      <div className={cn('grid min-h-56 flex-1 place-items-center border-b border-border bg-construction', !flush && 'p-5')}>{children}</div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs text-fg-subtle">{kind}</span>
          <span className="truncate text-sm font-medium text-fg">{title}</span>
        </div>
        <Link to={to} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
          Ver <HugeiconsIcon icon={ArrowRight02Icon} className="size-3" aria-hidden />
        </Link>
      </div>
    </article>
  )
}

/** Plays an Animation Lab demo each time it scrolls into view. */
function AnimationStage({ id }: { id: string }) {
  const def = getAnimation(id)
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.5 })
  const reduced = useReducedMotionPreference()
  const [iteration, setIteration] = useState(0)
  useEffect(() => {
    if (inView) setIteration((n) => n + 1)
  }, [inView])
  if (!def) return null
  const Demo = def.Demo
  return (
    // inert: the demo sits inside a link tile, so nothing in it may take focus or clicks.
    <div ref={ref} aria-hidden inert className="pointer-events-none scale-90">
      <Demo params={def.defaults} playing={inView && !reduced} iteration={iteration} loop={!!def.continuous} />
    </div>
  )
}

function ToastDemo() {
  const { toast } = useToast()
  const [sound, setSound] = useState(true)
  return (
    <div className="flex w-full max-w-64 flex-col items-stretch gap-4">
      <Switch checked={sound} onCheckedChange={setSound} label="Som nos avisos" />
      <Button
        leftIcon={<HugeiconsIcon icon={Notification01Icon} aria-hidden />}
        onClick={() =>
          toast({ title: 'Tudo certo!', description: sound ? 'Este é um aviso rápido de verdade, com som ligado.' : 'Aviso rápido, agora em silêncio.', variant: 'success' })
        }
      >
        Mostrar um aviso
      </Button>
    </div>
  )
}

/** Um modelo de tela montado ao vivo quando chega perto da tela; inerte, porque o cartão inteiro é um link. */
function LayoutStage({ id }: { id: string }) {
  return (
    <LazyMount className="aspect-[4/3] max-h-[440px] w-full self-stretch sm:aspect-[2/1]">
      <div aria-hidden inert className="pointer-events-none size-full">
        <LayoutStageFrame id={id} />
      </div>
    </LazyMount>
  )
}

/**
 * Busca o modelo só quando o cartão chega perto da tela: o catálogo de modelos de tela é o maior pedaço do site
 * e o início usa só um deles (contagem e "Tela do dia" saem do índice leve).
 */
function LayoutStageFrame({ id }: { id: string }) {
  const theme = useResolvedTheme()
  // undefined: carregando; null: o modelo não existe ou o arquivo não carregou (sem rede, deploy novo), e o cartão fica sem prévia.
  const [def, setDef] = useState<LayoutDefinition | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    import('~/catalog/layouts-catalog').then(
      (m) => alive && setDef(m.getLayout(id) ?? null),
      () => alive && setDef(null),
    )
    return () => {
      alive = false
    }
  }, [id])
  if (def === undefined) return <Skeleton className="size-full" />
  if (def === null) return null
  return <LayoutFrame Component={def.Component} theme={theme} viewport="full" height={440} interactive={false} />
}

/** A Orthos UI component, loaded only when it scrolls into view. */
function KitStage({ id }: { id: string }) {
  const item = getKitItem(id)
  const theme = useResolvedTheme()
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.1, rootMargin: '200px' })
  const [detail, setDetail] = useState<KitDetail | null>(null)
  useEffect(() => {
    if (inView && !detail) void loadKitDetail(id).then(setDetail, () => {})
  }, [inView, detail, id])
  return (
    <div ref={ref} className="w-full self-stretch">
      {item && detail ? <KitFrame item={item} detail={detail} theme={theme} reloadKey={0} minHeight={352} /> : <Skeleton height={224} className="m-4" />}
    </div>
  )
}
