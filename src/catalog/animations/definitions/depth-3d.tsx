import { useState } from 'react'
import { defineAnimation, toneOptions } from '../../define'
import { toTransition, transitionCode } from '../runtime'
import type { AnimationDemoProps } from '../../types'
import { lazySource, raw, withDefaults } from './code-defaults'
import { Button3D } from '../interactive/Button3D'
import { DepthParallax } from '../interactive/DepthParallax'
import { FanCards } from '../interactive/FanCards'
import { HoloCard } from '../interactive/HoloCard'
import { PageTurn } from '../interactive/PageTurn'
import { PhotoCube } from '../interactive/PhotoCube'
import { RingCarousel, defaultPhotos as ringPhotos } from '../interactive/RingCarousel'
import { TagSphere, defaultTags as sphereTags } from '../interactive/TagSphere'

// Source text for the code panel, downloaded only when the effect's page opens.
const buttonSource = lazySource(() => import('../interactive/Button3D.tsx?raw'))
const parallaxSource = lazySource(() => import('../interactive/DepthParallax.tsx?raw'))
const fanSource = lazySource(() => import('../interactive/FanCards.tsx?raw'))
const holoSource = lazySource(() => import('../interactive/HoloCard.tsx?raw'))
const pageSource = lazySource(() => import('../interactive/PageTurn.tsx?raw'))
const cubeSource = lazySource(() => import('../interactive/PhotoCube.tsx?raw'))
const ringSource = lazySource(() => import('../interactive/RingCarousel.tsx?raw'))
const sphereSource = lazySource(() => import('../interactive/TagSphere.tsx?raw'))

/*
 * 3D and depth: perspective, layers and objects that turn in space. Each demo
 * renders a real, self-contained component from ../interactive; the code panel
 * shows that same file with the current settings written in as its defaults.
 * Pointer moves only touch motion values or DOM styles, never React state.
 */

const ADDED = '2026-11-15T23:00:00Z'

/** Portrait photos (600 × 800) for the holographic card. */
const holoArt: Record<string, { label: string; title: string; alt: string }> = {
  'canyon-estrelas': { label: 'Cânion sob as estrelas', title: 'Cânion sob as estrelas', alt: 'Cânion iluminado por um céu cheio de estrelas' },
  baloes: { label: 'Balões na Capadócia', title: 'Balões na Capadócia', alt: 'Balões coloridos sobre os vales da Capadócia' },
  'montanha-raios': { label: 'Montanha com raios de sol', title: 'Raios na montanha', alt: 'Raios de sol atravessando as nuvens sobre uma montanha' },
  'floresta-luz': { label: 'Raio de sol na floresta', title: 'Luz na floresta', alt: 'Feixe de luz entre os troncos de uma floresta' },
}
const holoImage = (id: string) => `/kit/assets/fotos/${holoArt[id] ? id : 'canyon-estrelas'}-v.jpg`
const art = (id: string) => holoArt[id] ?? holoArt['canyon-estrelas']

/* ----------------------------------------------------------- Holo card */

function HoloDemo({ params }: AnimationDemoProps) {
  const id = String(params.photo)
  return (
    <HoloCard
      image={holoImage(id)}
      alt={art(id).alt}
      title={art(id).title}
      maxTilt={Number(params.max)}
      foil={Number(params.foil)}
      glare={Number(params.glare)}
      className="@3xl:w-52"
    />
  )
}

export const holoCard = defineAnimation({
  id: 'holo-card',
  name: 'Cartão holográfico',
  description:
    'O cartão se inclina na direção do cursor, um brilho de arco-íris desliza sobre a foto e um reflexo acompanha a luz. No celular, arraste o dedo para os lados sobre o cartão. Com movimento reduzido, o cartão fica reto e só o brilho muda.',
  category: 'depth',
  tags: ['3d', 'holográfico', 'cartão', 'arco-íris', 'reflexo', 'perspectiva', 'mix-blend-mode'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', max: 14, foil: 0.5, glare: 0.5, photo: 'canyon-estrelas' },
  controls: {
    max: { type: 'number', label: 'Inclinação máxima', min: 0, max: 25, unit: '°' },
    foil: { type: 'number', label: 'Brilho holográfico', min: 0, max: 1, step: 0.05, description: 'Força das cores de arco-íris sobre a foto.' },
    glare: { type: 'number', label: 'Reflexo de luz', min: 0, max: 1, step: 0.05, description: 'Mancha de luz que fica sob o cursor.' },
    photo: { type: 'select', label: 'Foto', options: Object.entries(holoArt).map(([value, a]) => ({ value, label: a.label })) },
  },
  Demo: HoloDemo,
  code: (p) =>
    withDefaults(holoSource, {
      image: holoImage(String(p.photo)),
      alt: art(String(p.photo)).alt,
      title: art(String(p.photo)).title,
      maxTilt: Number(p.max),
      foil: Number(p.foil),
      glare: Number(p.glare),
    }),
  reference: { label: 'MDN: mix-blend-mode', url: 'https://developer.mozilla.org/pt-BR/docs/Web/CSS/mix-blend-mode' },
})

/* ------------------------------------------------------- Ring carousel */

function RingDemo({ params }: AnimationDemoProps) {
  return (
    <RingCarousel
      photos={ringPhotos.slice(0, Number(params.count))}
      perspective={Number(params.perspective)}
      tilt={Number(params.tilt)}
      inertia={Boolean(params.inertia)}
      transition={toTransition(params)}
      className="@3xl:w-[540px]"
    />
  )
}

export const ringCarousel = defineAnimation({
  id: 'ring-carousel',
  name: 'Carrossel em anel 3D',
  description:
    'As fotos formam um anel em perspectiva. Arraste para girar (ele continua com inércia e para numa foto), clique numa foto para trazê-la à frente ou use os botões e as setas do teclado. Só a foto da frente é lida pelos leitores de tela.',
  category: 'depth',
  tags: ['3d', 'carrossel', 'galeria', 'arrastar', 'inércia', 'perspectiva', 'fotos'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  supportsSpring: true,
  defaults: { duration: 700, delay: 0, easing: 'spring', bounce: 0.2, count: 8, tilt: -8, perspective: 900, inertia: true },
  controls: {
    count: { type: 'number', label: 'Quantidade de fotos', min: 5, max: 12 },
    tilt: { type: 'number', label: 'Inclinação do anel', min: -20, max: 20, unit: '°', description: 'Valores negativos mostram o anel visto de cima.' },
    perspective: { type: 'number', label: 'Perspectiva', min: 400, max: 2000, step: 50, unit: 'px', description: 'Quanto menor, mais forte a sensação de profundidade.' },
    inertia: { type: 'boolean', label: 'Inércia ao soltar', description: 'Depois de um arraste rápido, o anel gira mais um pouco antes de parar.' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: RingDemo,
  code: (p) =>
    withDefaults(ringSource, {
      photos: raw(`defaultPhotos.slice(0, ${Number(p.count)})`),
      perspective: Number(p.perspective),
      tilt: Number(p.tilt),
      inertia: Boolean(p.inertia),
      transition: raw(transitionCode(p)),
    }),
  reference: { label: 'MDN: transform-style', url: 'https://developer.mozilla.org/pt-BR/docs/Web/CSS/transform-style' },
})

/* --------------------------------------------------------------- Cube */

function CubeDemo({ params }: AnimationDemoProps) {
  return (
    <PhotoCube size={Number(params.size)} perspective={Number(params.perspective)} inertia={Boolean(params.inertia)} transition={toTransition(params)} />
  )
}

export const photoCube = defineAnimation({
  id: 'cube-3d',
  name: 'Cubo 3D de fotos',
  description:
    'Um cubo com uma foto em cada face. Arraste em qualquer direção e ele para na face mais próxima; um clique ou Enter mostra a próxima face e as setas giram o cubo. A luz vem de cima, então cada face escurece quando se vira para longe dela.',
  category: 'depth',
  tags: ['3d', 'cubo', 'girar', 'arrastar', 'inércia', 'galeria', 'backface-visibility'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  supportsSpring: true,
  defaults: { duration: 650, delay: 0, easing: 'spring', bounce: 0.25, size: 120, perspective: 700, inertia: true },
  controls: {
    size: { type: 'number', label: 'Tamanho do cubo', min: 80, max: 180, step: 5, unit: 'px' },
    perspective: { type: 'number', label: 'Perspectiva', min: 300, max: 1600, step: 50, unit: 'px', description: 'Quanto menor, mais o cubo parece perto de você.' },
    inertia: { type: 'boolean', label: 'Inércia ao soltar', description: 'Depois de um arraste rápido, o cubo gira mais um pouco antes de parar.' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: CubeDemo,
  code: (p) =>
    withDefaults(cubeSource, {
      size: Number(p.size),
      perspective: Number(p.perspective),
      inertia: Boolean(p.inertia),
      transition: raw(transitionCode(p)),
    }),
  reference: { label: 'MDN: backface-visibility', url: 'https://developer.mozilla.org/pt-BR/docs/Web/CSS/backface-visibility' },
})

/* ------------------------------------------------------ Depth parallax */

function ParallaxDemo({ params }: AnimationDemoProps) {
  return <DepthParallax depth={Number(params.depth)} tilt={Number(params.tilt)} className="@3xl:w-[440px]" />
}

export const depthParallax = defineAnimation({
  id: 'depth-parallax',
  name: 'Paralaxe em camadas',
  description:
    'Uma cena em camadas acompanha o cursor: a foto ao fundo desliza para um lado, o título na frente para o outro e as etiquetas ficam no meio do caminho. É essa diferença que cria a profundidade. Com movimento reduzido, a cena fica parada.',
  category: 'depth',
  tags: ['3d', 'paralaxe', 'camadas', 'profundidade', 'hero', 'parallax'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', depth: 14, tilt: 5 },
  controls: {
    depth: { type: 'number', label: 'Profundidade', min: 0, max: 24, unit: 'px', description: 'Quanto a camada da frente se desloca. O fundo anda no sentido contrário, e é essa diferença que dá a profundidade.' },
    tilt: { type: 'number', label: 'Inclinação da cena', min: 0, max: 12, unit: '°' },
  },
  Demo: ParallaxDemo,
  code: (p) => withDefaults(parallaxSource, { depth: Number(p.depth), tilt: Number(p.tilt) }),
  reference: { label: 'Motion: useSpring', url: 'https://motion.dev/docs/react-use-spring' },
})

/* ------------------------------------------------------------ Page turn */

function PageDemo({ params }: AnimationDemoProps) {
  return <PageTurn perspective={Number(params.perspective)} shadow={Number(params.shadow)} transition={toTransition(params)} className="@3xl:w-[400px]" />
}

export const pageTurn = defineAnimation({
  id: 'page-turn',
  name: 'Página que vira',
  description:
    'Um livro de duas páginas. Arraste a página pela borda (ela acompanha o cursor e termina de virar se passar do meio), clique nela ou use as setas do teclado. Com o mouse perto da borda, a ponta da página levanta um pouco.',
  category: 'depth',
  tags: ['3d', 'livro', 'página', 'revista', 'arrastar', 'perspectiva', 'page flip'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  supportsSpring: true,
  defaults: { duration: 900, delay: 0, easing: 'in-out', bounce: 0.15, perspective: 1400, shadow: 0.5 },
  controls: {
    perspective: { type: 'number', label: 'Perspectiva', min: 600, max: 2400, step: 100, unit: 'px' },
    shadow: { type: 'number', label: 'Sombra da página', min: 0, max: 1, step: 0.05, description: 'Sombra que a folha projeta enquanto vira.' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: PageDemo,
  code: (p) => withDefaults(pageSource, { perspective: Number(p.perspective), shadow: Number(p.shadow), transition: raw(transitionCode(p)) }),
  reference: { label: 'MDN: perspective', url: 'https://developer.mozilla.org/pt-BR/docs/Web/CSS/perspective' },
})

/* ----------------------------------------------------------- Tag sphere */

function SphereDemo({ params }: AnimationDemoProps) {
  return <TagSphere tags={sphereTags.slice(0, Number(params.count))} radius={Number(params.radius)} speed={Number(params.speed)} />
}

export const tagSphere = defineAnimation({
  id: 'tag-sphere',
  name: 'Esfera de etiquetas',
  description:
    'Etiquetas espalhadas numa esfera que gira na direção do cursor: quanto mais longe do centro, mais rápido. Sobre uma etiqueta ela quase para, o que facilita o clique. Cada etiqueta liga e desliga, e o foco do teclado gira a esfera até a etiqueta ficar de frente.',
  category: 'depth',
  tags: ['3d', 'esfera', 'etiquetas', 'nuvem de tags', 'girar', 'tag cloud'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', radius: 100, speed: 1, count: 16 },
  controls: {
    radius: { type: 'number', label: 'Raio da esfera', min: 70, max: 120, unit: 'px' },
    speed: { type: 'number', label: 'Velocidade', min: 0.2, max: 2.5, step: 0.1 },
    count: { type: 'number', label: 'Quantidade de etiquetas', min: 8, max: 24 },
  },
  Demo: SphereDemo,
  code: (p) =>
    withDefaults(sphereSource, { tags: raw(`defaultTags.slice(0, ${Number(p.count)})`), radius: Number(p.radius), speed: Number(p.speed) }),
  reference: { label: 'MDN: requestAnimationFrame', url: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Window/requestAnimationFrame' },
})

/* ------------------------------------------------------------ Fan cards */

function FanDemo({ params }: AnimationDemoProps) {
  return <FanCards spread={Number(params.spread)} lift={Number(params.lift)} twist={Number(params.twist)} transition={toTransition(params)} />
}

export const fanCards = defineAnimation({
  id: 'fan-cards',
  name: 'Cartões em leque',
  description:
    'Uma pilha de fotos se abre em leque quando o cursor chega, e o cartão sob o mouse sobe na sua direção. Clique para escolher a capa do álbum, que volta para o topo da pilha. No toque, o primeiro toque abre o leque; pelo teclado, o foco abre e destaca cada cartão.',
  category: 'depth',
  tags: ['3d', 'cartões', 'leque', 'pilha', 'fotos', 'álbum'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  supportsSpring: true,
  defaults: { duration: 500, delay: 0, easing: 'spring', bounce: 0.25, spread: 36, lift: 18, twist: 8 },
  controls: {
    spread: { type: 'number', label: 'Abertura do leque', min: 10, max: 60, unit: '°' },
    lift: { type: 'number', label: 'Elevação do cartão', min: 0, max: 32, unit: 'px' },
    twist: { type: 'number', label: 'Giro em 3D', min: 0, max: 20, unit: '°', description: 'Quanto cada cartão vira de lado, como numa mão de cartas.' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.6, step: 0.05 },
  },
  Demo: FanDemo,
  code: (p) =>
    withDefaults(fanSource, { spread: Number(p.spread), lift: Number(p.lift), twist: Number(p.twist), transition: raw(transitionCode({ ...p, delay: 0 })) }),
  reference: { label: 'Motion: transições', url: 'https://motion.dev/docs/react-transitions' },
})

/* ------------------------------------------------------------ 3D button */

function ButtonDemo({ params }: AnimationDemoProps) {
  const [items, setItems] = useState(0)
  return (
    <div className="flex flex-col items-center gap-4">
      <Button3D
        depth={Number(params.depth)}
        tone={String(params.tone) as 'primary' | 'accent' | 'secondary'}
        tilt={Boolean(params.tilt)}
        transition={toTransition(params)}
        onPress={() => setItems((n) => n + 1)}
      />
      <p role="status" className="text-sm text-fg-muted tabular-nums">
        {items === 0 ? 'Carrinho vazio' : items === 1 ? '1 item no carrinho' : `${items} itens no carrinho`}
      </p>
    </div>
  )
}

export const button3d = defineAnimation({
  id: 'button-3d',
  name: 'Botão com profundidade',
  description:
    'Um botão com a lateral à mostra, como uma tecla. Ele sobe um pouco sob o mouse, afunda ao ser pressionado (inclinando para o ponto do clique) e volta com efeito de mola. Espaço e Enter também afundam o botão.',
  category: 'depth',
  tags: ['3d', 'botão', 'tecla', 'pressionar', 'mola', 'pushable'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  supportsSpring: true,
  defaults: { duration: 350, delay: 0, easing: 'spring', bounce: 0.5, depth: 6, tone: 'primary', tilt: true },
  controls: {
    depth: { type: 'number', label: 'Altura da lateral', min: 2, max: 12, unit: 'px' },
    tone: { type: 'color', label: 'Cor', options: toneOptions('primary', 'accent', 'secondary') },
    tilt: { type: 'boolean', label: 'Inclinar onde você aperta', description: 'A face afunda mais do lado em que o dedo ou o mouse apertou.' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: ButtonDemo,
  code: (p) =>
    withDefaults(buttonSource, { depth: Number(p.depth), tone: String(p.tone), tilt: Boolean(p.tilt), transition: raw(transitionCode(p)) }),
  reference: { label: 'Motion: transições', url: 'https://motion.dev/docs/react-transitions' },
})
