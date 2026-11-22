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

interface Area {
  to: string
  icon: IconSvgElement
  title: string
  text: string
  count?: number | null
  unit?: string
}

/** Every area of the lab, in plain words, with real counts. */
export function Areas() {
  const { data: refs, status } = useReferences()
  const areas: Area[] = [
    { to: '/components', icon: ComponentIcon, title: 'Componentes', text: 'Peças de interface em React, com o código-fonte e uma área para testar propriedades.', count: catalog.components.length, unit: 'componentes' },
    { to: '/kit', icon: HtmlFile01Icon, title: 'Kit HTML', text: 'Componentes em HTML, CSS e JavaScript puro, para qualquer site, sem instalar nada.', count: catalog.kit.length, unit: 'componentes' },
    { to: '/animations', icon: Motion02Icon, title: 'Animações', text: 'Efeitos de entrada, clique, carregamento e texto, com duração e curva ajustáveis.', count: catalog.animations.length, unit: 'animações' },
    { to: '/layouts', icon: LayoutTemplateIcon, title: 'Modelos de tela', text: 'Telas completas e seções de site: painéis, login, pagamento, destaques, rodapés.', count: catalog.layouts.length, unit: 'telas' },
    { to: '/guides', icon: BookOpen01Icon, title: 'Guias', text: 'Como combinar componentes em situações reais, com exemplos ao vivo.', count: guides.length, unit: 'guias' },
    { to: '/code', icon: SourceCodeIcon, title: 'Editor de código', text: 'Escreva HTML, CSS, JavaScript ou React e veja o resultado na hora.' },
    { to: '/design-system', icon: PaintBoardIcon, title: 'Sistema de design', text: 'Mude cores, fontes e espaçamentos, confira o contraste e exporte.' },
    { to: '/inspiration', icon: Idea01Icon, title: 'Inspirações', text: 'Guarde sites e telas que te inspiram, com imagem, etiquetas e notas.', count: status === 'loading' ? null : refs.items.length, unit: 'salvas' },
  ]
  return (
    <section aria-labelledby="areas-title">
      <div className="mb-6 flex max-w-2xl flex-col gap-2">
        <span className="inscription text-fg-subtle">O que tem aqui</span>
        <h2 id="areas-title" className="text-xl font-semibold tracking-tight text-fg">
          Tudo o que você precisa para montar uma interface
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {areas.map((a, i) => (
          <Reveal key={a.to} delay={(i % 4) * 60}>
            <Link
              to={a.to}
              className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-highlight)] transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted transition-colors group-hover:text-fg">
                  <HugeiconsIcon icon={a.icon} className="size-4" aria-hidden />
                </span>
                {a.count !== undefined &&
                  (a.count === null ? (
                    <Skeleton width={56} height={18} />
                  ) : (
                    <span className="font-mono text-xs text-fg-subtle tabular-nums">
                      {a.count} {a.unit}
                    </span>
                  ))}
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-md font-medium text-fg">{a.title}</span>
                <span className="text-sm text-fg-muted">{a.text}</span>
              </span>
              <span className="mt-auto inline-flex items-center gap-1 text-xs text-fg-subtle group-hover:text-fg">
                Abrir <HugeiconsIcon icon={ArrowRight02Icon} className="size-3" aria-hidden />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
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
