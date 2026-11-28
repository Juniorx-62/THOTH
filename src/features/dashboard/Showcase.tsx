import { Link } from '@tanstack/react-router'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { ArrowRight02Icon, ComponentIcon, HtmlFile01Icon, LayoutTemplateIcon, Motion02Icon, Notification01Icon } from '@hugeicons/core-free-icons'
import { catalog, getAnimation } from '~/catalog'
import { BarChart } from '~/catalog/components/bar-chart/BarChart'
import { guides } from '~/catalog/guides'
import { getKitItem, loadKitDetail, type KitDetail } from '~/catalog/kit'
import { navGroups } from '~/components/app/navigation'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { Badge, Button, Input, Skeleton, Switch, useToast } from '~/components/ui'
import { useReferences } from '~/data/stores/references'
import { KitFrame } from '~/features/kit/KitFrame'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'

/* ------------------------------------------------------------ áreas */

const tileBase =
  'group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function TileHead({ icon, title, count, unit, big }: { icon: IconSvgElement; title: string; count?: number | null; unit?: string; big?: boolean }) {
  return (
    <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <span className="flex items-center gap-2.5">
        <HugeiconsIcon icon={icon} className="size-5 text-fg-muted transition-colors group-hover:text-fg" aria-hidden />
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
        <div className="md:col-span-2">
          <Link to="/components" className={cn(tileBase, 'h-full gap-6 p-6')}>
            <TileHead icon={ComponentIcon} title="Componentes" count={catalog.components.length} unit="componentes" big />
            <span className="max-w-md text-base text-fg-muted">Peças de interface em React, com o código-fonte e uma área para testar propriedades, variantes e estados.</span>
            {/* The library's own Button, Input and Badge (not a drawing of them); inert inside the link tile. */}
            <span aria-hidden inert className="pointer-events-none mt-auto flex flex-col gap-4 rounded-xl border border-border bg-background-subtle p-5">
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
            <span className="inline-flex items-center gap-1 text-sm text-fg-muted group-hover:text-fg">
              Abrir <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" aria-hidden />
            </span>
          </Link>
        </div>

        <div>
          <Link to="/kit" className={cn(tileBase, 'h-full gap-4 p-5')}>
            <TileHead icon={HtmlFile01Icon} title="Kit HTML" count={catalog.kit.length} unit="peças" />
            {/* One component, not a whole screen. Both pictures are in the page and the theme on <html> picks
                one, so the server render (which can't know the theme) never flashes the wrong one. */}
            <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg border border-border">
              <img src="/kit/thumbs/datepicker-dark.webp" alt="" loading="lazy" className="size-full object-cover [[data-theme=light]_&]:hidden" />
              <img src="/kit/thumbs/datepicker-light.webp" alt="" loading="lazy" className="hidden size-full object-cover [[data-theme=light]_&]:block" />
            </span>
            <span className="text-sm text-fg-muted">HTML, CSS e JavaScript puros, para qualquer site, sem instalar nada.</span>
          </Link>
        </div>

        <div>
          <Link to="/animations" className={cn(tileBase, 'h-full gap-4 p-5')}>
            <TileHead icon={Motion02Icon} title="Animações" count={catalog.animations.length} unit="efeitos" />
            {/* Live, in the theme on screen: the THOTH mascot, which follows the pointer. */}
            <span className="grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-lg border border-border bg-construction">
              <AnimationStage id="thoth-mascot" />
            </span>
            <span className="text-sm text-fg-muted">Entrada, clique, rolagem e texto, com duração e curva ajustáveis.</span>
          </Link>
        </div>

        <div className="md:col-span-2 lg:col-span-4">
          <Link to="/layouts" className={cn(tileBase, 'h-full gap-4 p-5')}>
            <TileHead icon={LayoutTemplateIcon} title="Modelos de tela" count={catalog.layouts.length} unit="telas" />
            <span className="max-w-lg text-sm text-fg-muted">Telas completas e seções de site, prontas para adaptar: painéis, login, pagamento, destaques e rodapés.</span>
            <span aria-hidden className="mt-auto flex flex-wrap gap-2">
              {['Painéis', 'Entrar e cadastrar', 'Pagamento', 'Destaques', 'Rodapés', 'Perfil'].map((t) => (
                <span key={t} className="inline-flex h-7 items-center rounded-full border border-border-strong px-3 text-xs text-fg-muted">
                  {t}
                </span>
              ))}
            </span>
          </Link>
        </div>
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
                  <Link to={a.to} className="group flex h-full flex-col gap-2 p-5 transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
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
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
        <div>
          <Tile title="Gráfico de barras" kind="Componente" to="/components/bar-chart" className="xl:col-span-2">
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
          <Tile title="Paleta de cores 3D" kind="Kit HTML" to="/kit/palette" flush>
            <KitStage id="palette" />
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

/** A Kit HTML component, loaded only when it scrolls into view. */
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
      {item && detail ? <KitFrame item={item} detail={detail} theme={theme} reloadKey={0} minHeight={280} /> : <Skeleton height={224} className="m-4" />}
    </div>
  )
}
