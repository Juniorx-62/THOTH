import { cloneElement, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react'
import { defineAnimation } from '../../define'
import { lazySource } from './code-defaults'
import { fromFile } from '../source'
import { printValue } from '../print'
import { ContainerScroll, type ContainerScrollProps } from '../interactive/ContainerScroll'
import { ImageTrail, type TrailImage } from '../interactive/ImageTrail'
import { PathMarquee } from '../interactive/PathMarquee'

// Source text for the code panel, downloaded only when the effect's page opens.
const containerScrollSource = lazySource(() => import('../interactive/ContainerScroll.tsx?raw'))
const imageTrailSource = lazySource(() => import('../interactive/ImageTrail.tsx?raw'))
const pathMarqueeSource = lazySource(() => import('../interactive/PathMarquee.tsx?raw'))

/*
 * Second round from the 21st.dev exploration (docs/ORIGEM-DAS-PECAS.md): a
 * screen that straightens up with the scroll, photos that trail the cursor
 * and a marquee that runs along a curve. Like the 3D batch, each demo
 * renders the self-contained component that the code panel shows, with the
 * current settings as its defaults. The usage examples print the very data
 * the demos stage (photos, texts, figures), so the two cannot drift apart.
 */

const ADDED = '2026-11-17T18:00:00Z'

/** A list as code, one item per line; `pad` is the indentation of the closing bracket. */
const printList = (items: unknown[], pad: string) => `[\n${items.map((item) => `${pad}  ${printValue(item)},`).join('\n')}\n${pad}]`

/* --------------------------------------------------- Container scroll */

/** What the demo's screen shows: a small store dashboard. */
const DASHBOARD = {
  label: 'Painel de uma loja: receita, pedidos e vendas por mês',
  store: 'Loja Aurora',
  nav: ['Início', 'Pedidos', 'Produtos', 'Clientes', 'Relatórios'],
  greeting: 'Bom dia, Ana',
  period: 'Resumo de novembro',
  kpis: [
    ['Receita', 'R$ 48,3 mil', '+18%'],
    ['Pedidos', '1.284', '+9%'],
    ['Ticket médio', 'R$ 37,60', '+4%'],
  ],
  chart: 'Vendas por mês',
  sales: [38, 52, 45, 61, 58, 72, 66, 80, 74, 88, 83, 95],
}

/** A small live dashboard for the screen: theme tokens, so it follows light and dark. DASHBOARD_JSX is its code. */
function DashboardScreen() {
  return (
    <div role="img" aria-label={DASHBOARD.label} className="@container flex size-full gap-4 bg-background p-4 text-left text-fg">
      <div className="hidden w-40 shrink-0 flex-col gap-1 @2xl:flex">
        <span className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <span className="size-6 rounded-md bg-primary" /> {DASHBOARD.store}
        </span>
        {DASHBOARD.nav.map((label, i) => (
          <span key={label} className={`rounded-md px-2 py-1.5 text-sm ${i === 0 ? 'bg-muted font-medium text-fg' : 'text-fg-muted'}`}>
            {label}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <p className="text-lg font-semibold">{DASHBOARD.greeting}</p>
          <p className="text-xs text-fg-muted">{DASHBOARD.period}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 @xl:grid-cols-3">
          {DASHBOARD.kpis.map(([label, value, delta], i) => (
            <div key={label} className={`rounded-xl border border-border bg-surface p-3 ${i === 2 ? 'hidden @xl:block' : ''}`}>
              <p className="text-xs text-fg-muted">{label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
              <p className="text-xs text-success">{delta}</p>
            </div>
          ))}
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface p-3">
          <p className="text-xs text-fg-muted">{DASHBOARD.chart}</p>
          <div className="mt-3 flex min-h-0 flex-1 items-end gap-1.5">
            {DASHBOARD.sales.map((h, i) => (
              <span key={i} className="flex-1 rounded-t-sm bg-primary" style={{ height: `${h}%`, opacity: 0.45 + (h / 100) * 0.55 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** DashboardScreen as code for the usage example: the same markup, printed from the same data. */
const DASHBOARD_JSX = `<div role="img" aria-label="${DASHBOARD.label}" className="@container flex size-full gap-4 bg-background p-4 text-left text-fg">
    <div className="hidden w-40 shrink-0 flex-col gap-1 @2xl:flex">
      <span className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <span className="size-6 rounded-md bg-primary" /> ${DASHBOARD.store}
      </span>
      {${printValue(DASHBOARD.nav)}.map((label, i) => (
        <span key={label} className={\`rounded-md px-2 py-1.5 text-sm \${i === 0 ? 'bg-muted font-medium text-fg' : 'text-fg-muted'}\`}>
          {label}
        </span>
      ))}
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div>
        <p className="text-lg font-semibold">${DASHBOARD.greeting}</p>
        <p className="text-xs text-fg-muted">${DASHBOARD.period}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 @xl:grid-cols-3">
        {${printList(DASHBOARD.kpis, '        ')}.map(([label, value, delta], i) => (
          <div key={label} className={\`rounded-xl border border-border bg-surface p-3 \${i === 2 ? 'hidden @xl:block' : ''}\`}>
            <p className="text-xs text-fg-muted">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
            <p className="text-xs text-success">{delta}</p>
          </div>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface p-3">
        <p className="text-xs text-fg-muted">${DASHBOARD.chart}</p>
        <div className="mt-3 flex min-h-0 flex-1 items-end gap-1.5">
          {${printValue(DASHBOARD.sales)}.map((h, i) => (
            <span key={i} className="flex-1 rounded-t-sm bg-primary" style={{ height: \`\${h}%\`, opacity: 0.45 + (h / 100) * 0.55 }} />
          ))}
        </div>
      </div>
    </div>
  </div>`

const SCROLL_TITLE = { lead: 'Conheça o poder das', main: 'animações com rolagem' }
const SCROLL_TITLE_CLASS = { h2: 'pb-12 text-2xl font-semibold text-fg-muted', span: 'mt-1 block text-4xl font-semibold tracking-tight text-fg' }

/** Layout size of the page shown in the preview: a laptop window, or a phone on narrow stages. */
const WINDOW = { wide: { w: 1280, h: 800 }, narrow: { w: 390, h: 640 } }

/**
 * The effect belongs to a whole page, so the preview is a small window: a
 * page of real size (with its own scroll) drawn at the scale that fits. The
 * component follows that page's scroll instead of the browser window's.
 */
function PreviewWindow({ children }: { children: ReactNode }) {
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
        {isValidElement<ContainerScrollProps>(children) ? cloneElement(children, { scrollContainer: page }) : children}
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
  ...fromFile({
    source: containerScrollSource,
    Component: ContainerScroll,
    props: (p) => ({ tilt: Number(p.tilt), rise: Number(p.rise), lag: Number(p.delay) }),
    stage: () => ({
      title: (
        <h2 className={SCROLL_TITLE_CLASS.h2}>
          {SCROLL_TITLE.lead}
          <span className={SCROLL_TITLE_CLASS.span}>{SCROLL_TITLE.main}</span>
        </h2>
      ),
      children: <DashboardScreen />,
    }),
    Frame: PreviewWindow,
    example: () => `<ContainerScroll
  title={
    <h2 className="${SCROLL_TITLE_CLASS.h2}">
      ${SCROLL_TITLE.lead}
      <span className="${SCROLL_TITLE_CLASS.span}">${SCROLL_TITLE.main}</span>
    </h2>
  }
>
  ${DASHBOARD_JSX}
</ContainerScroll>`,
  }),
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

/** The area the photos trail over, and the title on top of it. */
const TRAIL_AREA = 'grid h-72 w-[min(560px,90vw)] max-w-full place-items-center rounded-2xl border border-border bg-surface'
const TRAIL_TITLE = {
  p: 'px-6 text-center select-none',
  kicker: { text: 'Coleção 2027', className: 'block text-sm font-medium text-fg-muted' },
  title: { text: 'Novidades', className: 'block bg-linear-to-r from-fg to-fg-subtle bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl' },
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
  ...fromFile({
    source: imageTrailSource,
    Component: ImageTrail,
    props: (p) => ({ interval: Number(p.interval), size: Number(p.size), rotation: Number(p.rotation), newOnTop: Boolean(p.newOnTop) }),
    stage: () => ({
      images: TRAIL_PHOTOS,
      className: TRAIL_AREA,
      children: (
        <p className={TRAIL_TITLE.p}>
          <span className={TRAIL_TITLE.kicker.className}>{TRAIL_TITLE.kicker.text}</span>
          <span className={TRAIL_TITLE.title.className}>{TRAIL_TITLE.title.text}</span>
        </p>
      ),
    }),
    example: () => `<ImageTrail
  images={${printList(TRAIL_PHOTOS, '  ')}}
  className="${TRAIL_AREA}"
>
  <p className="${TRAIL_TITLE.p}">
    <span className="${TRAIL_TITLE.kicker.className}">${TRAIL_TITLE.kicker.text}</span>
    <span className="${TRAIL_TITLE.title.className}">${TRAIL_TITLE.title.text}</span>
  </p>
</ImageTrail>`,
  }),
  reference: { label: '21st.dev: Image Trail', url: 'https://21st.dev/@danielpetho/components/image-trail' },
})

/* ------------------------------------------------- Marquee along a path */

/** The loop of the reference demo: a wave that ties a knot in the middle. */
const KNOT_PATH =
  'M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5'
/** Room above and below the curve for the photos, which turn with it. */
const KNOT_VIEWBOX = '0 -40 996 360'
const MARQUEE_CLASS = 'w-[min(680px,90vw)] max-w-full'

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

/** Each photo on the curve: it grows under the mouse. */
const MARQUEE_ITEM = {
  box: 'h-12 w-16 overflow-hidden rounded-md shadow-md transition-transform duration-300 ease-in-out hover:scale-150',
  img: 'size-full object-cover',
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
  ...fromFile({
    source: pathMarqueeSource,
    Component: PathMarquee,
    props: (p) => ({
      speed: Number(p.speed),
      direction: p.direction === 'reverse' ? ('reverse' as const) : ('normal' as const),
      repeat: Number(p.repeat),
      rotate: Boolean(p.rotate),
      hoverSpeed: Number(p.hoverSpeed),
      showPath: Boolean(p.showPath),
      delay: Number(p.delay),
    }),
    stage: () => ({
      path: KNOT_PATH,
      viewBox: KNOT_VIEWBOX,
      className: MARQUEE_CLASS,
      children: MARQUEE_PHOTOS.map((photo) => (
        <div key={photo.src} className={MARQUEE_ITEM.box}>
          <img src={photo.src} alt={photo.alt} draggable={false} className={MARQUEE_ITEM.img} />
        </div>
      )),
    }),
    paused: 'paused',
    example: () => `<PathMarquee
  path="${KNOT_PATH}"
  viewBox="${KNOT_VIEWBOX}"
  className="${MARQUEE_CLASS}"
>
  {${printList(MARQUEE_PHOTOS, '  ')}.map((photo) => (
    <div key={photo.src} className="${MARQUEE_ITEM.box}">
      <img src={photo.src} alt={photo.alt} draggable={false} className="${MARQUEE_ITEM.img}" />
    </div>
  ))}
</PathMarquee>`,
  }),
  reference: { label: '21st.dev: Marquee Along SVG Path', url: 'https://21st.dev/@danielpetho/components/marquee-along-svg-path' },
})
