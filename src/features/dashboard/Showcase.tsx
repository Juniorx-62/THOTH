import { Link } from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  BookOpen01Icon,
  ComponentIcon,
  HtmlFile01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  Motion02Icon,
  Notification01Icon,
  PaintBoardIcon,
  SourceCodeIcon,
} from '@hugeicons/core-free-icons'
import { catalog, getAnimation } from '~/catalog'
import { BarChart } from '~/catalog/components/bar-chart/BarChart'
import { guides } from '~/catalog/guides'
import { getKitItem, loadKitDetail, type KitDetail } from '~/catalog/kit'
import { useReducedMotionPreference, useResolvedTheme } from '~/components/app/preferences'
import { Button, Skeleton, Switch, useToast } from '~/components/ui'
import { useReferences } from '~/data/stores/references'
import { KitFrame } from '~/features/kit/KitFrame'
import { useInView } from '~/lib/use-in-view'
import { cn } from '~/lib/utils'
import { Reveal } from './Reveal'

/* ------------------------------------------------------------ áreas */

const tileBase =
  'lift group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function TileHead({ icon, title, count, unit, big }: { icon: IconSvgElement; title: string; count?: number | null; unit?: string; big?: boolean }) {
  return (
    <span className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-md border border-border-strong text-fg-muted transition-colors group-hover:border-primary group-hover:text-primary-emphasis">
          <HugeiconsIcon icon={icon} className="size-4" aria-hidden />
        </span>
        <span className={cn('font-display text-fg', big ? 'text-3xl' : 'text-2xl')}>{title}</span>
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
  const theme = useResolvedTheme()
  const tools: { to: string; icon: IconSvgElement; title: string; text: string; count?: number | null; unit?: string }[] = [
    { to: '/guides', icon: BookOpen01Icon, title: 'Guias', text: 'Como combinar componentes em situações reais, com exemplos ao vivo.', count: guides.length, unit: 'guias' },
    { to: '/code', icon: SourceCodeIcon, title: 'Editor de código', text: 'Escreva HTML, CSS, JavaScript ou React e veja o resultado na hora.' },
    { to: '/design-system', icon: PaintBoardIcon, title: 'Sistema de design', text: 'Mude cores, fontes e espaçamentos, confira o contraste e exporte.' },
    { to: '/inspiration', icon: Idea01Icon, title: 'Inspirações', text: 'Guarde sites e telas que te inspiram, com imagem, etiquetas e notas.', count: status === 'loading' ? null : refs.items.length, unit: 'salvas' },
  ]
  return (
    <section aria-labelledby="areas-title">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <span className="inscription text-fg-subtle">O que tem aqui</span>
        <h2 id="areas-title" className="font-display text-4xl text-balance text-fg sm:text-5xl">
          Tudo para montar uma interface, do botão à tela inteira
        </h2>
      </div>

      <div className="grid gap-3 lg:grid-cols-4">
        <Reveal className="lg:col-span-2 lg:row-span-2">
          <Link to="/components" className={cn(tileBase, 'h-full gap-6 p-6')}>
            <TileHead icon={ComponentIcon} title="Componentes" count={catalog.components.length} unit="componentes" big />
            <span className="max-w-md text-base text-fg-muted">Peças de interface em React, com o código-fonte e uma área para testar propriedades, variantes e estados.</span>
            <span aria-hidden className="pointer-events-none mt-auto flex flex-col gap-4 rounded-xl border border-border bg-background-subtle p-5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-fg">Publicar</span>
                <span className="inline-flex h-9 items-center rounded-md border border-border bg-secondary px-4 text-sm text-secondary-fg">Cancelar</span>
                <span className="inline-flex h-9 items-center rounded-md border border-border-strong px-4 text-sm text-fg">Detalhes</span>
              </span>
              <span className="flex h-10 items-center rounded-md border border-border-strong bg-surface px-3 text-sm text-fg-subtle">Buscar peças…</span>
              <span className="flex flex-wrap gap-2">
                <span className="inline-flex h-6 items-center rounded-sm bg-primary/15 px-2 text-xs text-primary-emphasis">Testado</span>
                <span className="inline-flex h-6 items-center rounded-sm bg-muted px-2 text-xs text-fg-muted">Cadastrado</span>
                <span className="inline-flex h-6 items-center rounded-sm bg-accent/15 px-2 text-xs text-accent">Seleção</span>
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm text-fg-muted group-hover:text-fg">
              Abrir <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" aria-hidden />
            </span>
          </Link>
        </Reveal>

        <Reveal delay={60}>
          <Link to="/kit" className={cn(tileBase, 'h-full gap-4 p-5')}>
            <TileHead icon={HtmlFile01Icon} title="Kit HTML" count={catalog.kit.length} unit="peças" />
            <img src={`/kit/thumbs/tpl-dashboard-${theme === 'light' ? 'light' : 'dark'}.webp`} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-lg border border-border object-cover" />
            <span className="text-sm text-fg-muted">HTML, CSS e JavaScript puros, para qualquer site, sem instalar nada.</span>
          </Link>
        </Reveal>

        <Reveal delay={120}>
          <Link to="/animations" className={cn(tileBase, 'h-full gap-4 p-5')}>
            <TileHead icon={Motion02Icon} title="Animações" count={catalog.animations.length} unit="efeitos" />
            <img src={`/animations/thumbs/aurora-shader-${theme === 'light' ? 'light' : 'dark'}.webp`} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-lg border border-border object-cover" />
            <span className="text-sm text-fg-muted">Entrada, clique, fundos e texto, com duração e curva ajustáveis.</span>
          </Link>
        </Reveal>

        <Reveal delay={180} className="lg:col-span-2">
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
        </Reveal>
      </div>

      <ul className="m-0 mt-3 grid list-none overflow-hidden rounded-2xl border border-border bg-border p-0 sm:grid-cols-2 lg:grid-cols-4" style={{ gap: 1 }}>
        {tools.map((a) => (
          <li key={a.to} className="bg-surface">
            <Link to={a.to} className="group flex h-full flex-col gap-2 p-5 transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
              <TileHead icon={a.icon} title={a.title} count={a.count} unit={a.unit} />
              <span className="text-sm text-fg-muted">{a.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------ vitrine */

/** A few live pieces of the library, each linking to its page. */
export function Showcase() {
  return (
    <section aria-labelledby="showcase-title">
      <div className="mb-6 flex max-w-2xl flex-col gap-2">
        <span className="inscription text-fg-subtle">Vitrine</span>
        <h2 id="showcase-title" className="text-xl font-semibold tracking-tight text-fg">
          Algumas peças da biblioteca, funcionando
        </h2>
        <p className="text-base text-fg-muted">As animações tocam quando aparecem na tela. Clique, ligue e desligue à vontade.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Reveal>
          <Tile title="Palavras que viram em 3D" kind="Animação" to="/animations/flip-words">
            <AnimationStage id="flip-words" />
          </Tile>
        </Reveal>
        <Reveal delay={80}>
          <Tile title="Aviso rápido e interruptor" kind="Componentes" to="/components/toast">
            <ToastDemo />
          </Tile>
        </Reveal>
        <Reveal delay={160}>
          <Tile title="Contador de números" kind="Animação" to="/animations/number-counter">
            <AnimationStage id="number-counter" />
          </Tile>
        </Reveal>
        <Reveal>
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
        </Reveal>
        <Reveal delay={80}>
          <Tile title="Paleta de cores 3D" kind="Kit HTML" to="/kit/palette" flush>
            <KitStage id="palette" />
          </Tile>
        </Reveal>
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
          <span className="inscription text-fg-subtle">{kind}</span>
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
    <div ref={ref} aria-hidden className="pointer-events-none scale-90">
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
