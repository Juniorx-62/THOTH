import { useEffect, useRef, useState } from 'react'
import { defineAnimation } from '../../define'
import type { AnimationDemoProps } from '../../types'
import { lazySource, withDefaults } from './code-defaults'
import { ContainerScroll } from '../interactive/ContainerScroll'
import { ImageTrail, type TrailImage } from '../interactive/ImageTrail'
import { PathMarquee } from '../interactive/PathMarquee'

// Source text for the code panel, downloaded only when the effect's page opens.
const containerScrollSource = lazySource(() => import('../interactive/ContainerScroll.tsx?raw'))
const imageTrailSource = lazySource(() => import('../interactive/ImageTrail.tsx?raw'))
const pathMarqueeSource = lazySource(() => import('../interactive/PathMarquee.tsx?raw'))

/*
 * Second round from the 21st.dev exploration (docs/referencias-21st.md): a
 * screen that straightens up with the scroll, photos that trail the cursor
 * and a marquee that runs along a curve. Like the 3D batch, each demo
 * renders the self-contained component that the code panel shows, with the
 * current settings as its defaults.
 */

const ADDED = '2026-11-17T18:00:00Z'

/* --------------------------------------------------- Container scroll */

const SALES = [38, 52, 45, 61, 58, 72, 66, 80, 74, 88, 83, 95]

/** A small live dashboard for the screen: theme tokens, so it follows light and dark. */
function DashboardScreen() {
  return (
    <div role="img" aria-label="Painel de uma loja: receita, pedidos e vendas por mês" className="@container flex size-full gap-4 bg-background p-4 text-left text-fg">
      <div className="hidden w-40 shrink-0 flex-col gap-1 @2xl:flex">
        <span className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <span className="size-6 rounded-md bg-primary" /> Loja Aurora
        </span>
        {['Início', 'Pedidos', 'Produtos', 'Clientes', 'Relatórios'].map((label, i) => (
          <span key={label} className={`rounded-md px-2 py-1.5 text-sm ${i === 0 ? 'bg-muted font-medium text-fg' : 'text-fg-muted'}`}>
            {label}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <p className="text-lg font-semibold">Bom dia, Ana</p>
          <p className="text-xs text-fg-muted">Resumo de novembro</p>
        </div>
        <div className="grid grid-cols-2 gap-3 @xl:grid-cols-3">
          {[
            ['Receita', 'R$ 48,3 mil', '+18%'],
            ['Pedidos', '1.284', '+9%'],
            ['Ticket médio', 'R$ 37,60', '+4%'],
          ].map(([label, value, delta], i) => (
            <div key={label} className={`rounded-xl border border-border bg-surface p-3 ${i === 2 ? 'hidden @xl:block' : ''}`}>
              <p className="text-xs text-fg-muted">{label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
              <p className="text-xs text-success">{delta}</p>
            </div>
          ))}
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface p-3">
          <p className="text-xs text-fg-muted">Vendas por mês</p>
          <div className="mt-3 flex min-h-0 flex-1 items-end gap-1.5">
            {SALES.map((h, i) => (
              <span key={i} className="flex-1 rounded-t-sm bg-primary" style={{ height: `${h}%`, opacity: 0.45 + (h / 100) * 0.55 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const DASHBOARD_JSX = `<div className="@container flex size-full gap-4 bg-background p-4 text-left text-fg">
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div>
        <p className="text-lg font-semibold">Bom dia, Ana</p>
        <p className="text-xs text-fg-muted">Resumo de novembro</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-surface p-3">
          <p className="text-xs text-fg-muted">Receita</p>
          <p className="mt-1 text-lg font-semibold">R$ 48,3 mil</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3">
          <p className="text-xs text-fg-muted">Pedidos</p>
          <p className="mt-1 text-lg font-semibold">1.284</p>
        </div>
      </div>
      <div className="flex flex-1 items-end gap-1.5 rounded-xl border border-border bg-surface p-3">
        {[38, 52, 45, 61, 58, 72, 66, 80, 74, 88, 83, 95].map((h, i) => (
          <span key={i} className="flex-1 rounded-t-sm bg-primary" style={{ height: \`\${h}%\` }} />
        ))}
      </div>
    </div>
  </div>`

const SCROLL_TITLE = (
  <h2 className="pb-12 text-2xl font-semibold text-fg-muted">
    Conheça o poder das
    <span className="mt-1 block text-4xl font-bold tracking-tight text-fg">animações com rolagem</span>
  </h2>
)

/** Layout size of the page shown in the preview: a laptop window, or a phone on narrow stages. */
const WINDOW = { wide: { w: 1280, h: 800 }, narrow: { w: 390, h: 640 } }

/**
 * The effect belongs to a whole page, so the preview is a small window: a
 * page of real size (with its own scroll) drawn at the scale that fits.
 */
function ContainerScrollDemo({ params }: AnimationDemoProps) {
  const outer = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ ...WINDOW.wide, k: 0.4375 })
  useEffect(() => {
    // Start a quarter of the way in, so the resting frame already shows the effect.
    const box = page.current
    if (box) box.scrollTop = Math.round((box.scrollHeight - box.clientHeight) * 0.25)
  }, [view.w])
  useEffect(() => {
    const el = outer.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      const size = width < 440 ? WINDOW.narrow : WINDOW.wide
      setView({ ...size, k: width / size.w })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={outer}
      className="relative w-[min(560px,90vw)] max-w-full overflow-hidden rounded-xl border border-border-strong bg-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
      style={{ height: view.h * view.k }}
    >
      <div
        ref={page}
        tabIndex={0}
        aria-label="Página de exemplo com rolagem. Role para ver a tela se endireitar."
        className="absolute top-0 left-0 origin-top-left overflow-y-auto outline-none"
        style={{ width: view.w, height: view.h, transform: `scale(${view.k})` }}
      >
        <ContainerScroll title={SCROLL_TITLE} tilt={Number(params.tilt)} rise={Number(params.rise)} lag={params.delay} scrollContainer={page}>
          <DashboardScreen />
        </ContainerScroll>
      </div>
    </div>
  )
}

export const containerScroll = defineAnimation({
  id: 'container-scroll',
  name: 'Tela que se endireita ao rolar',
  description:
    'Uma tela inclinada para trás em 3D que se endireita conforme a página rola, enquanto o título acima dela sobe. A rolagem comanda cada quadro: voltar a rolar desfaz o efeito. Em espaços estreitos a tela começa menor e cresce. Com atraso, a tela alcança a rolagem com suavidade em vez de acompanhá-la na hora. Bom para apresentar um produto na abertura de uma página.',
  category: 'scroll',
  tags: ['rolagem', '3D', 'perspectiva', 'hero', 'produto', 'useScroll', 'landing page'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'scroll',
  defaults: { duration: 0, delay: 0, easing: 'linear', tilt: 20, rise: 100 },
  // The page's delay becomes `lag`; the scroll sets the timing, so no duration or curve.
  settings: ['delay'],
  controls: {
    tilt: { type: 'number', label: 'Inclinação inicial', min: 0, max: 45, unit: '°', description: 'Quanto a tela começa deitada para trás.' },
    rise: { type: 'number', label: 'Subida do título', min: 0, max: 200, step: 10, unit: 'px' },
  },
  Demo: ContainerScrollDemo,
  example: () => `<ContainerScroll
  title={
    <h2 className="pb-12 text-2xl font-semibold text-fg-muted">
      Conheça o poder das
      <span className="mt-1 block text-4xl font-bold tracking-tight text-fg">animações com rolagem</span>
    </h2>
  }
>
  ${DASHBOARD_JSX}
</ContainerScroll>`,
  code: (p) => withDefaults(containerScrollSource, { tilt: Number(p.tilt), rise: Number(p.rise), lag: Number(p.delay) }),
  reference: { label: '21st.dev: Container Scroll Animation', url: 'https://21st.dev/@manuarora700/components/container-scroll-animation' },
})

/* ---------------------------------------------------------- Image trail */

const TRAIL_PHOTOS: TrailImage[] = [
  { src: '/fotos/produtos/relogio-p.webp' },
  { src: '/fotos/produtos/camiseta-azul-anil-frente-p.webp' },
  { src: '/fotos/produtos/oculos-de-sol-p.webp' },
  { src: '/fotos/produtos/caneca-p.webp' },
  { src: '/fotos/produtos/camiseta-verde-dobrada-p.webp' },
  { src: '/fotos/produtos/mochila-p.webp' },
  { src: '/fotos/produtos/camiseta-areia-frente-p.webp' },
]

function ImageTrailDemo({ params }: AnimationDemoProps) {
  return (
    <ImageTrail
      images={TRAIL_PHOTOS}
      interval={Number(params.interval)}
      size={Number(params.size)}
      rotation={Number(params.rotation)}
      newOnTop={Boolean(params.newOnTop)}
      className="grid h-72 w-[min(560px,90vw)] max-w-full place-items-center rounded-2xl border border-border bg-surface"
    >
      <p className="px-6 text-center select-none">
        <span className="block text-sm font-medium text-fg-muted">Coleção 2027</span>
        <span className="block bg-linear-to-r from-fg to-fg-subtle bg-clip-text text-4xl font-bold tracking-tight text-transparent">Novidades</span>
      </p>
    </ImageTrail>
  )
}

export const imageTrail = defineAnimation({
  id: 'image-trail',
  name: 'Trilha de fotos no cursor',
  description:
    'Enquanto o mouse (ou o dedo) passa pela área, fotos vão surgindo no caminho, levemente giradas, crescem um pouco e somem em meio segundo. O texto por cima continua legível e clicável. Com movimento reduzido, nenhuma foto aparece.',
  category: 'hover',
  tags: ['cursor', 'fotos', 'trilha', 'galeria', 'portfólio', 'vitrine', 'hero'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', interval: 100, size: 96, rotation: 15, newOnTop: true },
  // Fixed pop timings; interval, size and turn are its own controls.
  settings: [],
  controls: {
    interval: { type: 'number', label: 'Intervalo entre fotos', min: 40, max: 300, step: 10, unit: 'ms', description: 'Valores baixos deixam a trilha mais cheia.' },
    size: { type: 'number', label: 'Tamanho das fotos', min: 48, max: 160, step: 4, unit: 'px' },
    rotation: { type: 'number', label: 'Giro', min: 0, max: 45, unit: '°', description: 'Cada foto gira até esse ângulo, para um lado ou para o outro.' },
    newOnTop: { type: 'boolean', label: 'Fotos novas por cima' },
  },
  Demo: ImageTrailDemo,
  example: () => `<ImageTrail
  images={[
    { src: '/fotos/produtos/relogio-p.webp' },
    { src: '/fotos/produtos/camiseta-azul-anil-frente-p.webp' },
    { src: '/fotos/produtos/oculos-de-sol-p.webp' },
    { src: '/fotos/produtos/caneca-p.webp' },
    { src: '/fotos/produtos/mochila-p.webp' },
  ]}
  className="grid h-72 w-full max-w-xl place-items-center rounded-2xl border border-border bg-surface"
>
  <p className="text-4xl font-bold tracking-tight text-fg">Novidades</p>
</ImageTrail>`,
  code: (p) =>
    withDefaults(imageTrailSource, {
      interval: Number(p.interval),
      size: Number(p.size),
      rotation: Number(p.rotation),
      newOnTop: Boolean(p.newOnTop),
    }),
  reference: { label: '21st.dev: Image Trail', url: 'https://21st.dev/@danielpetho/components/image-trail' },
})

/* ------------------------------------------------- Marquee along a path */

/** The loop of the reference demo: a wave that ties a knot in the middle. */
const KNOT_PATH =
  'M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5'
/** Room above and below the curve for the photos, which turn with it. */
const KNOT_VIEWBOX = '0 -40 996 360'

const MARQUEE_PHOTOS = [
  { src: '/fotos/colecoes/verao-2027.webp', alt: 'Coleção Verão 2027' },
  { src: '/fotos/colecoes/linha-praia.webp', alt: 'Linha praia' },
  { src: '/fotos/colecoes/acessorios.webp', alt: 'Acessórios' },
  { src: '/fotos/colecoes/calcados.webp', alt: 'Calçados' },
  { src: '/fotos/colecoes/fitness.webp', alt: 'Fitness' },
  { src: '/fotos/colecoes/basicos.webp', alt: 'Básicos' },
  { src: '/fotos/colecoes/infantil.webp', alt: 'Infantil' },
  { src: '/fotos/colecoes/liquidacao.webp', alt: 'Liquidação' },
]

function PathMarqueeDemo({ params, playing, iteration }: AnimationDemoProps) {
  return (
    <PathMarquee
      key={iteration}
      path={KNOT_PATH}
      viewBox={KNOT_VIEWBOX}
      speed={Number(params.speed)}
      direction={params.direction === 'reverse' ? 'reverse' : 'normal'}
      repeat={Number(params.repeat)}
      rotate={Boolean(params.rotate)}
      hoverSpeed={Number(params.hoverSpeed)}
      showPath={Boolean(params.showPath)}
      delay={params.delay}
      paused={!playing}
      className="w-[min(680px,90vw)] max-w-full"
    >
      {MARQUEE_PHOTOS.map((photo) => (
        <div key={photo.src} className="h-12 w-16 overflow-hidden rounded-md shadow-md transition-transform duration-300 ease-in-out hover:scale-150">
          <img src={photo.src} alt={photo.alt} draggable={false} className="size-full object-cover" />
        </div>
      ))}
    </PathMarquee>
  )
}

export const pathMarquee = defineAnimation({
  id: 'path-marquee',
  name: 'Letreiro que corre por uma curva',
  description:
    'Fotos (ou qualquer item) correm sem parar ao longo de uma curva SVG e giram junto com ela, com as da frente por cima. Com o mouse sobre um item, o letreiro desacelera; arrastando, você empurra e ele desliza até voltar ao ritmo. O foco do teclado dentro dele pausa o movimento.',
  category: 'ambient',
  tags: ['marquee', 'letreiro', 'curva', 'SVG', 'offset-path', 'fotos', 'arrastar'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  // Runs by itself, but slows under the mouse and can be pushed: the gallery card hands it the mouse.
  gestures: ['drag', 'hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 8, direction: 'normal', repeat: 3, rotate: true, hoverSpeed: 0.3, showPath: false },
  // The delay holds the start; speed is its own control and the run is linear.
  settings: ['delay'],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 2, max: 30, unit: '%/s', description: 'Quanto da curva os itens percorrem por segundo.' },
    direction: {
      type: 'segmented',
      label: 'Sentido',
      options: [
        { value: 'normal', label: 'Para a frente' },
        { value: 'reverse', label: 'Para trás' },
      ],
    },
    repeat: { type: 'number', label: 'Repetições', min: 1, max: 4, description: 'Quantas vezes os itens se repetem ao longo da curva.' },
    hoverSpeed: { type: 'number', label: 'Ritmo com o mouse em cima', min: 0, max: 1, step: 0.05, description: '0 para, 1 não muda.' },
    rotate: { type: 'boolean', label: 'Girar com a curva' },
    showPath: { type: 'boolean', label: 'Mostrar a curva' },
  },
  Demo: PathMarqueeDemo,
  example: () => `<PathMarquee
  path="${KNOT_PATH}"
  viewBox="${KNOT_VIEWBOX}"
  className="w-full max-w-3xl"
>
  {[
    { src: '/fotos/colecoes/verao-2027.webp', alt: 'Coleção Verão 2027' },
    { src: '/fotos/colecoes/acessorios.webp', alt: 'Acessórios' },
    { src: '/fotos/colecoes/calcados.webp', alt: 'Calçados' },
    { src: '/fotos/colecoes/fitness.webp', alt: 'Fitness' },
    { src: '/fotos/colecoes/basicos.webp', alt: 'Básicos' },
    { src: '/fotos/colecoes/liquidacao.webp', alt: 'Liquidação' },
  ].map((photo) => (
    <div key={photo.src} className="h-12 w-16 overflow-hidden rounded-md shadow-md transition-transform duration-300 hover:scale-150">
      <img src={photo.src} alt={photo.alt} draggable={false} className="size-full object-cover" />
    </div>
  ))}
</PathMarquee>`,
  code: (p) =>
    withDefaults(pathMarqueeSource, {
      speed: Number(p.speed),
      direction: String(p.direction),
      repeat: Number(p.repeat),
      rotate: Boolean(p.rotate),
      hoverSpeed: Number(p.hoverSpeed),
      showPath: Boolean(p.showPath),
      delay: Number(p.delay),
    }),
  reference: { label: '21st.dev: Marquee Along SVG Path', url: 'https://21st.dev/@danielpetho/components/marquee-along-svg-path' },
})
