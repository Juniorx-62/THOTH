import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { Plasma } from '../interactive/Plasma'
import { Silk } from '../interactive/Silk'
import { Waves } from '../interactive/Waves'
import { Iridescence } from '../interactive/Iridescence'
import { DarkVeil } from '../interactive/DarkVeil'
import { LightRays } from '../interactive/LightRays'
import { LiquidChrome } from '../interactive/LiquidChrome'
import { PrismaticBurst } from '../interactive/PrismaticBurst'
import { Galaxy } from '../interactive/Galaxy'
import { Lightning } from '../interactive/Lightning'
import { Beams } from '../interactive/Beams'
import { GridScan } from '../interactive/GridScan'
import { Dither } from '../interactive/Dither'
import { PixelSnow } from '../interactive/PixelSnow'
import { Orb } from '../interactive/Orb'
import { SwirlPaint } from '../interactive/SwirlPaint'
import { RippleGrid } from '../interactive/RippleGrid'
import { Threads } from '../interactive/Threads'
import { Hyperspeed } from '../interactive/Hyperspeed'
import { LightPillar } from '../interactive/LightPillar'
import { ColorBends } from '../interactive/ColorBends'
import { GradientBlinds } from '../interactive/GradientBlinds'
import { LaserFlow } from '../interactive/LaserFlow'
import { MetallicPaint } from '../interactive/MetallicPaint'
import { PixelBlast } from '../interactive/PixelBlast'
import { LiquidEther } from '../interactive/LiquidEther'
import { Prism } from '../interactive/Prism'
import { FaultyTerminal } from '../interactive/FaultyTerminal'
import { AuroraShader } from '../interactive/AuroraShader'
import { FloatingLines } from '../interactive/FloatingLines'
import { GridDistortion } from '../interactive/GridDistortion'
import { ShapeBlur } from '../interactive/ShapeBlur'

/*
 * WebGL backgrounds inspired by the free React Bits catalogue, "Backgrounds"
 * section (see docs/referencias-reactbits.md). Generated from scratch with
 * our own shaders; none of its code was read or used. Each file is a
 * self-contained component (no libraries): a canvas, a fragment shader and a
 * small frame loop.
 */

const ADDED = '2026-11-22T16:00:00Z'

/* ------------------------------------------------------------ Plasma */

const plasmaSource = lazySource(() => import('../interactive/Plasma.tsx?raw'))

export const plasmaBg = defineAnimation({
  id: 'plasma',
  name: 'Plasma',
  description:
    'Um plasma fluido de ondas que se cruzam, tingido com as cores de gráfico do tema. Um fundo vivo para páginas de destaque; reage de leve ao mouse e fica parado com movimento reduzido.',
  category: 'ambient',
  tags: ['plasma', 'ondas', 'shader', 'fundo', 'webgl'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, scale: 1.2 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    scale: { type: 'number', label: 'Escala', min: 0.4, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: plasmaSource,
    Component: Plasma,
    props: (p) => ({ speed: Number(p.speed), scale: Number(p.scale) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Plasma', url: 'https://reactbits.dev/backgrounds/plasma' },
})

/* ------------------------------------------------------------ Seda */

const silkSource = lazySource(() => import('../interactive/Silk.tsx?raw'))

export const silkBg = defineAnimation({
  id: 'silk',
  name: 'Seda',
  description:
    'Dobras de tecido que ondulam devagar, como seda ao vento, feitas de ruído deformado. Textura elegante para fundos de cartões e capas, nas cores do tema.',
  category: 'ambient',
  tags: ['seda', 'tecido', 'dobras', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, scale: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    scale: { type: 'number', label: 'Escala das dobras', min: 0.4, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: silkSource,
    Component: Silk,
    props: (p) => ({ speed: Number(p.speed), scale: Number(p.scale) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Silk', url: 'https://reactbits.dev/backgrounds/silk' },
})

/* ------------------------------------------------------------ Ondas de linhas */

const wavesSource = lazySource(() => import('../interactive/Waves.tsx?raw'))

export const wavesBg = defineAnimation({
  id: 'waves',
  name: 'Ondas de linhas',
  description:
    'Linhas finas que flutuam em ondas suaves e desencontradas, como as curvas de um mapa em movimento. Dão ritmo a um fundo sem competir com o texto.',
  category: 'ambient',
  tags: ['ondas', 'linhas', 'curvas', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, amplitude: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    amplitude: { type: 'number', label: 'Altura das ondas', min: 0.2, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: wavesSource,
    Component: Waves,
    props: (p) => ({ speed: Number(p.speed), amplitude: Number(p.amplitude) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Waves', url: 'https://reactbits.dev/backgrounds/waves' },
})

/* ------------------------------------------------------------ Iridescência */

const iridescenceSource = lazySource(() => import('../interactive/Iridescence.tsx?raw'))

export const iridescenceBg = defineAnimation({
  id: 'iridescence',
  name: 'Iridescência',
  description:
    'Um campo de cores que mudam como o reflexo numa bolha de sabão, com um toque da cor do tema. Efeito de superfície brilhante para fundos de produto.',
  category: 'ambient',
  tags: ['iridescente', 'bolha', 'reflexo', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, tint: 0.35 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    tint: { type: 'number', label: 'Cor do tema', min: 0, max: 1, step: 0.05 },
  },
  ...fromFile({
    source: iridescenceSource,
    Component: Iridescence,
    props: (p) => ({ speed: Number(p.speed), tint: Number(p.tint) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Iridescence', url: 'https://reactbits.dev/backgrounds/iridescence' },
})

/* ------------------------------------------------------------ Véu escuro */

const darkVeilSource = lazySource(() => import('../interactive/DarkVeil.tsx?raw'))

export const darkVeilBg = defineAnimation({
  id: 'dark-veil',
  name: 'Véu escuro',
  description:
    'Um véu de fumaça escura que se dobra devagar, com brilhos discretos nas dobras. Dá clima a seções de destaque e a páginas de produto sem pesar na leitura.',
  category: 'ambient',
  tags: ['véu', 'fumaça', 'escuro', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, warp: 2 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    warp: { type: 'number', label: 'Dobras', min: 0.5, max: 4, step: 0.1 },
  },
  ...fromFile({
    source: darkVeilSource,
    Component: DarkVeil,
    props: (p) => ({ speed: Number(p.speed), warp: Number(p.warp) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Dark Veil', url: 'https://reactbits.dev/backgrounds/dark-veil' },
})

/* ------------------------------------------------------------ Raios de luz */

const lightRaysSource = lazySource(() => import('../interactive/LightRays.tsx?raw'))

export const lightRaysBg = defineAnimation({
  id: 'light-rays',
  name: 'Raios de luz',
  description:
    'Raios de luz que descem de cima e se abrem em leque, como luz entrando por uma janela. Ótimo atrás de um título; o número de raios e o alcance são ajustáveis.',
  category: 'ambient',
  tags: ['raios', 'luz', 'leque', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, rays: 18, falloff: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    rays: { type: 'number', label: 'Raios', min: 6, max: 40, step: 1 },
    falloff: { type: 'number', label: 'Quanto a luz se apaga', min: 0.4, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: lightRaysSource,
    Component: LightRays,
    props: (p) => ({ speed: Number(p.speed), rays: Number(p.rays), falloff: Number(p.falloff) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Light Rays', url: 'https://reactbits.dev/backgrounds/light-rays' },
})

/* ------------------------------------------------------------ Cromo líquido */

const liquidChromeSource = lazySource(() => import('../interactive/LiquidChrome.tsx?raw'))

export const liquidChromeBg = defineAnimation({
  id: 'liquid-chrome',
  name: 'Cromo líquido',
  description:
    'Metal líquido que escorre e reflete, em tons de cromo com um leve tom do tema. Uma superfície cheia de brilho para capas e destaques ousados.',
  category: 'ambient',
  tags: ['cromo', 'metal', 'líquido', 'reflexo', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, tint: 0.4 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    tint: { type: 'number', label: 'Cor do tema', min: 0, max: 1, step: 0.05 },
  },
  ...fromFile({
    source: liquidChromeSource,
    Component: LiquidChrome,
    props: (p) => ({ speed: Number(p.speed), tint: Number(p.tint) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Liquid Chrome', url: 'https://reactbits.dev/backgrounds/liquid-chrome' },
})

/* ------------------------------------------------------------ Explosão prismática */

const prismaticBurstSource = lazySource(() => import('../interactive/PrismaticBurst.tsx?raw'))

export const prismaticBurstBg = defineAnimation({
  id: 'prismatic-burst',
  name: 'Explosão prismática',
  description:
    'Raios que saem do centro com as cores do espectro nas pontas, como luz passando por um prisma. Chama a atenção para um lançamento; o mouse desloca o centro.',
  category: 'ambient',
  tags: ['prisma', 'raios', 'espectro', 'explosão', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, rays: 14, intensity: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    rays: { type: 'number', label: 'Raios', min: 4, max: 32, step: 1 },
    intensity: { type: 'number', label: 'Intensidade', min: 0.3, max: 2, step: 0.05 },
  },
  ...fromFile({
    source: prismaticBurstSource,
    Component: PrismaticBurst,
    props: (p) => ({ speed: Number(p.speed), rays: Number(p.rays), intensity: Number(p.intensity) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Prismatic Burst', url: 'https://reactbits.dev/backgrounds/prismatic-burst' },
})

/* ------------------------------------------------------------ Galáxia */

const galaxySource = lazySource(() => import('../interactive/Galaxy.tsx?raw'))

export const galaxyBg = defineAnimation({
  id: 'galaxy',
  name: 'Galáxia',
  description:
    'Uma galáxia em espiral que gira devagar sobre um céu de estrelas que cintilam. O mouse inclina de leve o disco. Bom para páginas de tecnologia e de lançamento.',
  category: 'ambient',
  tags: ['galáxia', 'estrelas', 'espiral', 'espaço', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, density: 1, spin: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    density: { type: 'number', label: 'Estrelas', min: 0.2, max: 3, step: 0.1 },
    spin: { type: 'number', label: 'Giro da espiral', min: 0, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: galaxySource,
    Component: Galaxy,
    props: (p) => ({ speed: Number(p.speed), density: Number(p.density), spin: Number(p.spin) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Galaxy', url: 'https://reactbits.dev/backgrounds/galaxy' },
})

/* ------------------------------------------------------------ Relâmpago */

const lightningSource = lazySource(() => import('../interactive/Lightning.tsx?raw'))

export const lightningBg = defineAnimation({
  id: 'lightning',
  name: 'Relâmpago',
  description:
    'Um raio que cai de cima, clareia a tela e some, de novo e de novo em lugares diferentes. Para uma página de impacto; a frequência é ajustável e o movimento reduzido mostra um quadro parado.',
  category: 'ambient',
  tags: ['raio', 'relâmpago', 'tempestade', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, rate: 0.6 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    rate: { type: 'number', label: 'Raios por segundo', min: 0.2, max: 2, step: 0.1 },
  },
  ...fromFile({
    source: lightningSource,
    Component: Lightning,
    props: (p) => ({ speed: Number(p.speed), rate: Number(p.rate) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Lightning', url: 'https://reactbits.dev/backgrounds/lightning' },
})

/* ------------------------------------------------------------ Feixes de luz */

const beamsSource = lazySource(() => import('../interactive/Beams.tsx?raw'))

export const beamsBg = defineAnimation({
  id: 'beams',
  name: 'Feixes de luz',
  description:
    'Feixes de luz inclinados que atravessam o fundo e oscilam, como holofotes num palco. Cria direção e profundidade atrás de um título.',
  category: 'ambient',
  tags: ['feixes', 'luz', 'holofote', 'diagonal', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, intensity: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    intensity: { type: 'number', label: 'Intensidade', min: 0.3, max: 2, step: 0.05 },
  },
  ...fromFile({
    source: beamsSource,
    Component: Beams,
    props: (p) => ({ speed: Number(p.speed), intensity: Number(p.intensity) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Beams', url: 'https://reactbits.dev/backgrounds/beams' },
})

/* ------------------------------------------------------------ Grade com varredura */

const gridScanSource = lazySource(() => import('../interactive/GridScan.tsx?raw'))

export const gridScanBg = defineAnimation({
  id: 'grid-scan',
  name: 'Grade com varredura',
  description:
    'Uma grade fina de fundo e uma faixa de luz que a varre de cima a baixo, como um scanner. Dá ar técnico a páginas de dados, segurança e ferramentas.',
  category: 'ambient',
  tags: ['grade', 'scanner', 'varredura', 'técnico', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, cells: 14, thickness: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    cells: { type: 'number', label: 'Células', min: 6, max: 30, step: 1 },
    thickness: { type: 'number', label: 'Espessura da linha', min: 0.4, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: gridScanSource,
    Component: GridScan,
    props: (p) => ({ speed: Number(p.speed), cells: Number(p.cells), thickness: Number(p.thickness) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Grid Scan', url: 'https://reactbits.dev/backgrounds/grid-scan' },
})

/* ------------------------------------------------------------ Meio-tom pontilhado */

const ditherSource = lazySource(() => import('../interactive/Dither.tsx?raw'))

export const ditherBg = defineAnimation({
  id: 'dither',
  name: 'Meio-tom pontilhado',
  description:
    'Ondas de ruído desenhadas em pontos, no estilo dos jogos antigos de tela monocromática. O tamanho do ponto é ajustável. Visual retrô para fundos de destaque.',
  category: 'ambient',
  tags: ['dither', 'pontilhado', 'retrô', 'pixel', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, pixel: 4 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    pixel: { type: 'number', label: 'Tamanho do ponto', min: 2, max: 12, step: 1 },
  },
  ...fromFile({
    source: ditherSource,
    Component: Dither,
    props: (p) => ({ speed: Number(p.speed), pixel: Number(p.pixel) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Dither', url: 'https://reactbits.dev/backgrounds/dither' },
})

/* ------------------------------------------------------------ Neve de pixels */

const pixelSnowSource = lazySource(() => import('../interactive/PixelSnow.tsx?raw'))

export const pixelSnowBg = defineAnimation({
  id: 'pixel-snow',
  name: 'Neve de pixels',
  description:
    'Flocos quadrados que caem em três camadas, as de trás mais lentas, como neve num jogo de 8 bits. Funciona bem em páginas sazonais e fundos retrô.',
  category: 'ambient',
  tags: ['neve', 'pixels', 'chuva', 'retrô', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, density: 1, pixel: 4 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    density: { type: 'number', label: 'Quantidade', min: 0.2, max: 3, step: 0.1 },
    pixel: { type: 'number', label: 'Tamanho do pixel', min: 2, max: 10, step: 1 },
  },
  ...fromFile({
    source: pixelSnowSource,
    Component: PixelSnow,
    props: (p) => ({ speed: Number(p.speed), density: Number(p.density), pixel: Number(p.pixel) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Pixel Snow', url: 'https://reactbits.dev/backgrounds/pixel-snow' },
})

/* ------------------------------------------------------------ Orbe */

const orbSource = lazySource(() => import('../interactive/Orb.tsx?raw'))

export const orbBg = defineAnimation({
  id: 'orb',
  name: 'Orbe',
  description:
    'Uma esfera de luz com a borda ondulando, como um planeta de gás, e um halo em volta. O mouse deforma de leve o contorno. Ótimo como símbolo de assistente ou de IA.',
  category: 'ambient',
  tags: ['orbe', 'esfera', 'brilho', 'assistente', 'shader'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, distort: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    distort: { type: 'number', label: 'Ondulação', min: 0, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: orbSource,
    Component: Orb,
    props: (p) => ({ speed: Number(p.speed), distort: Number(p.distort) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Orb', url: 'https://reactbits.dev/backgrounds/orb' },
})

/* ------------------------------------------------------------ Tinta em redemoinho */

const swirlPaintSource = lazySource(() => import('../interactive/SwirlPaint.tsx?raw'))

export const swirlPaintBg = defineAnimation({
  id: 'swirl-paint',
  name: 'Tinta em redemoinho',
  description:
    'Tinta que gira em redemoinhos grossos, desenhada em blocos grandes como num jogo de cartas retrô. Mude o tamanho do bloco e a velocidade do giro.',
  category: 'ambient',
  tags: ['redemoinho', 'tinta', 'pixel', 'retrô', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, pixel: 6 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    pixel: { type: 'number', label: 'Tamanho do bloco', min: 2, max: 16, step: 1 },
  },
  ...fromFile({
    source: swirlPaintSource,
    Component: SwirlPaint,
    props: (p) => ({ speed: Number(p.speed), pixel: Number(p.pixel) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Balatro', url: 'https://reactbits.dev/backgrounds/balatro' },
})

/* ------------------------------------------------------------ Grade de ondas */

const rippleGridSource = lazySource(() => import('../interactive/RippleGrid.tsx?raw'))

export const rippleGridBg = defineAnimation({
  id: 'ripple-grid',
  name: 'Grade de ondas',
  description:
    'Uma grade de pontos que incha em anéis, partindo do centro e do mouse, como ondas na água. Um fundo técnico e delicado para páginas de produto.',
  category: 'ambient',
  tags: ['grade', 'ondas', 'pontos', 'anéis', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, cells: 18 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    cells: { type: 'number', label: 'Pontos na largura', min: 8, max: 40, step: 1 },
  },
  ...fromFile({
    source: rippleGridSource,
    Component: RippleGrid,
    props: (p) => ({ speed: Number(p.speed), cells: Number(p.cells) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Ripple Grid', url: 'https://reactbits.dev/backgrounds/ripple-grid' },
})

/* ------------------------------------------------------------ Fios luminosos */

const threadsSource = lazySource(() => import('../interactive/Threads.tsx?raw'))

export const threadsBg = defineAnimation({
  id: 'threads',
  name: 'Fios luminosos',
  description:
    'Fios de luz que ondulam em curvas orgânicas, com um brilho suave em volta de cada um. Mais delicado que as ondas, ideal para fundos de seções de texto.',
  category: 'ambient',
  tags: ['fios', 'linhas', 'brilho', 'ruído', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, scale: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    scale: { type: 'number', label: 'Curvatura', min: 0.4, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: threadsSource,
    Component: Threads,
    props: (p) => ({ speed: Number(p.speed), scale: Number(p.scale) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Threads', url: 'https://reactbits.dev/backgrounds/threads' },
})

/* ------------------------------------------------------------ Hipervelocidade */

const hyperspeedSource = lazySource(() => import('../interactive/Hyperspeed.tsx?raw'))

export const hyperspeedBg = defineAnimation({
  id: 'hyperspeed',
  name: 'Hipervelocidade',
  description:
    'Estrelas esticadas em riscos que voam do centro para as bordas, como uma nave em dobra espacial. Dá sensação de velocidade a páginas de lançamento.',
  category: 'ambient',
  tags: ['velocidade', 'estrelas', 'túnel', 'espaço', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, streaks: 28 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    streaks: { type: 'number', label: 'Riscos por camada', min: 10, max: 60, step: 2 },
  },
  ...fromFile({
    source: hyperspeedSource,
    Component: Hyperspeed,
    props: (p) => ({ speed: Number(p.speed), streaks: Number(p.streaks) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Hyperspeed', url: 'https://reactbits.dev/backgrounds/hyperspeed' },
})

/* ------------------------------------------------------------ Pilar de luz */

const lightPillarSource = lazySource(() => import('../interactive/LightPillar.tsx?raw'))

export const lightPillarBg = defineAnimation({
  id: 'light-pillar',
  name: 'Pilar de luz',
  description:
    'Uma coluna de luz vertical com a borda ondulando como fumaça, subindo do chão até o alto. Dá peso e foco a um título ou a um produto no centro da página.',
  category: 'ambient',
  tags: ['pilar', 'luz', 'coluna', 'brilho', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, intensity: 1, sharp: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    intensity: { type: 'number', label: 'Intensidade', min: 0.3, max: 2, step: 0.05 },
    sharp: { type: 'number', label: 'Fineza', min: 0.3, max: 3, step: 0.1 },
  },
  ...fromFile({
    source: lightPillarSource,
    Component: LightPillar,
    props: (p) => ({ speed: Number(p.speed), intensity: Number(p.intensity), sharp: Number(p.sharp) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Light Pillar', url: 'https://reactbits.dev/backgrounds/light-pillar' },
})

/* ------------------------------------------------------------ Curvas de cor */

const colorBendsSource = lazySource(() => import('../interactive/ColorBends.tsx?raw'))

export const colorBendsBg = defineAnimation({
  id: 'color-bends',
  name: 'Curvas de cor',
  description:
    'Faixas de cor que se dobram em curvas suaves e mudam de tom devagar, como fitas de tinta. Um degradê vivo para capas, cartões e fundos de destaque.',
  category: 'ambient',
  tags: ['curvas', 'degradê', 'faixas', 'cor', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, bend: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    bend: { type: 'number', label: 'Curvatura', min: 0.2, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: colorBendsSource,
    Component: ColorBends,
    props: (p) => ({ speed: Number(p.speed), bend: Number(p.bend) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Color Bends', url: 'https://reactbits.dev/backgrounds/color-bends' },
})

/* ------------------------------------------------------------ Persianas de degradê */

const gradientBlindsSource = lazySource(() => import('../interactive/GradientBlinds.tsx?raw'))

export const gradientBlindsBg = defineAnimation({
  id: 'gradient-blinds',
  name: 'Persianas de degradê',
  description:
    'Lâminas verticais, como as de uma persiana, cada uma com seu degradê, e um foco de luz que acompanha o mouse. Visual de estúdio para fundos de destaque.',
  category: 'ambient',
  tags: ['persiana', 'lâminas', 'degradê', 'luz', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, slats: 16 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    slats: { type: 'number', label: 'Lâminas', min: 6, max: 40, step: 1 },
  },
  ...fromFile({
    source: gradientBlindsSource,
    Component: GradientBlinds,
    props: (p) => ({ speed: Number(p.speed), slats: Number(p.slats) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Gradient Blinds', url: 'https://reactbits.dev/backgrounds/gradient-blinds' },
})

/* ------------------------------------------------------------ Fluxo de laser */

const laserFlowSource = lazySource(() => import('../interactive/LaserFlow.tsx?raw'))

export const laserFlowBg = defineAnimation({
  id: 'laser-flow',
  name: 'Fluxo de laser',
  description:
    'Feixes de laser que descem tremulando entre névoas coloridas, como numa pista de show. Muito movimento para páginas de evento, música e jogos.',
  category: 'ambient',
  tags: ['laser', 'feixes', 'névoa', 'show', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, beams: 3 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    beams: { type: 'number', label: 'Feixes', min: 1, max: 5, step: 1 },
  },
  ...fromFile({
    source: laserFlowSource,
    Component: LaserFlow,
    props: (p) => ({ speed: Number(p.speed), beams: Number(p.beams) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Laser Flow', url: 'https://reactbits.dev/backgrounds/laser-flow' },
})

/* ------------------------------------------------------------ Tinta metálica */

const metallicPaintSource = lazySource(() => import('../interactive/MetallicPaint.tsx?raw'))

export const metallicPaintBg = defineAnimation({
  id: 'metallic-paint',
  name: 'Tinta metálica',
  description:
    'Uma película de metal líquido com veios que correm, como tinta cromada ainda molhada. Um fundo brilhante e sofisticado, com um toque da cor do tema.',
  category: 'ambient',
  tags: ['metal', 'tinta', 'cromo', 'veios', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, tint: 0.5 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    tint: { type: 'number', label: 'Cor do tema', min: 0, max: 1, step: 0.05 },
  },
  ...fromFile({
    source: metallicPaintSource,
    Component: MetallicPaint,
    props: (p) => ({ speed: Number(p.speed), tint: Number(p.tint) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Metallic Paint', url: 'https://reactbits.dev/backgrounds/metallic-paint' },
})

/* ------------------------------------------------------------ Explosões de pixels */

const pixelBlastSource = lazySource(() => import('../interactive/PixelBlast.tsx?raw'))

export const pixelBlastBg = defineAnimation({
  id: 'pixel-blast',
  name: 'Explosões de pixels',
  description:
    'Anéis quadriculados que estouram em pontos aleatórios e se apagam, como ondas num jogo de 8 bits. Um fundo retrô com ritmo próprio.',
  category: 'ambient',
  tags: ['pixels', 'explosão', 'anéis', 'retrô', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, pixel: 6 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    pixel: { type: 'number', label: 'Tamanho do pixel', min: 3, max: 16, step: 1 },
  },
  ...fromFile({
    source: pixelBlastSource,
    Component: PixelBlast,
    props: (p) => ({ speed: Number(p.speed), pixel: Number(p.pixel) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Pixel Blast', url: 'https://reactbits.dev/backgrounds/pixel-blast' },
})

/* ------------------------------------------------------------ Éter líquido */

const liquidEtherSource = lazySource(() => import('../interactive/LiquidEther.tsx?raw'))

export const liquidEtherBg = defineAnimation({
  id: 'liquid-ether',
  name: 'Éter líquido',
  description:
    'Cores que se misturam como tinta num líquido, com um redemoinho que segue o mouse. Parecido com um fluido de verdade, mas leve o bastante para rodar em qualquer tela.',
  category: 'ambient',
  tags: ['fluido', 'tinta', 'líquido', 'mouse', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, swirl: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    swirl: { type: 'number', label: 'Força do redemoinho', min: 0, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: liquidEtherSource,
    Component: LiquidEther,
    props: (p) => ({ speed: Number(p.speed), swirl: Number(p.swirl) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Liquid Ether', url: 'https://reactbits.dev/backgrounds/liquid-ether' },
})

/* ------------------------------------------------------------ Prisma */

const prismSource = lazySource(() => import('../interactive/Prism.tsx?raw'))

export const prismBg = defineAnimation({
  id: 'prism',
  name: 'Prisma',
  description:
    'Um mosaico de triângulos que acendem e apagam em tons diferentes, como as facetas de um cristal. Dá um ar geométrico e moderno a fundos de seção.',
  category: 'ambient',
  tags: ['prisma', 'cristal', 'triângulos', 'facetas', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, scale: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    scale: { type: 'number', label: 'Tamanho das facetas', min: 0.4, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: prismSource,
    Component: Prism,
    props: (p) => ({ speed: Number(p.speed), scale: Number(p.scale) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Prism', url: 'https://reactbits.dev/backgrounds/prism' },
})

/* ------------------------------------------------------------ Terminal com falhas */

const faultyTerminalSource = lazySource(() => import('../interactive/FaultyTerminal.tsx?raw'))

export const faultyTerminalBg = defineAnimation({
  id: 'faulty-terminal',
  name: 'Terminal com falhas',
  description:
    'Letrinhas verdes que caem numa tela de terminal antigo, com linhas de varredura e falhas que piscam. Para páginas de segurança, código e cultura hacker.',
  category: 'ambient',
  tags: ['terminal', 'matriz', 'código', 'falha', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, cell: 10 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    cell: { type: 'number', label: 'Tamanho do caractere', min: 6, max: 20, step: 1 },
  },
  ...fromFile({
    source: faultyTerminalSource,
    Component: FaultyTerminal,
    props: (p) => ({ speed: Number(p.speed), cell: Number(p.cell) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Faulty Terminal', url: 'https://reactbits.dev/backgrounds/faulty-terminal' },
})

/* ------------------------------------------------------------ Aurora boreal */

const auroraShaderSource = lazySource(() => import('../interactive/AuroraShader.tsx?raw'))

export const auroraShaderBg = defineAnimation({
  id: 'aurora-shader',
  name: 'Aurora boreal',
  description:
    'Cortinas de luz que ondulam no alto do céu, em verde, azul e roxo do tema, como uma aurora de verdade. Mais realista que o fundo aurora em CSS, e igualmente calmo.',
  category: 'ambient',
  tags: ['aurora', 'boreal', 'cortinas', 'céu', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, height: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    height: { type: 'number', label: 'Altura das cortinas', min: 0.4, max: 1.8, step: 0.1 },
  },
  ...fromFile({
    source: auroraShaderSource,
    Component: AuroraShader,
    props: (p) => ({ speed: Number(p.speed), height: Number(p.height) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Aurora', url: 'https://reactbits.dev/backgrounds/aurora' },
})

/* ------------------------------------------------------------ Linhas flutuantes */

const floatingLinesSource = lazySource(() => import('../interactive/FloatingLines.tsx?raw'))

export const floatingLinesBg = defineAnimation({
  id: 'floating-lines',
  name: 'Linhas flutuantes',
  description:
    'Três camadas de linhas luminosas que ondulam em profundidades diferentes, e se deslocam de leve com o mouse, dando a sensação de paralaxe. Fundo elegante para seções de destaque.',
  category: 'ambient',
  tags: ['linhas', 'paralaxe', 'camadas', 'brilho', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, amplitude: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    amplitude: { type: 'number', label: 'Altura das ondas', min: 0.2, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: floatingLinesSource,
    Component: FloatingLines,
    props: (p) => ({ speed: Number(p.speed), amplitude: Number(p.amplitude) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Floating Lines', url: 'https://reactbits.dev/backgrounds/floating-lines' },
})

/* ------------------------------------------------------------ Grade que se deforma */

const gridDistortionSource = lazySource(() => import('../interactive/GridDistortion.tsx?raw'))

export const gridDistortionBg = defineAnimation({
  id: 'grid-distortion',
  name: 'Grade que se deforma',
  description:
    'Uma grade de linhas finas que se curva como uma lente em volta do mouse e ondula de leve sozinha. Um fundo técnico que reage ao toque sem pesar.',
  category: 'ambient',
  tags: ['grade', 'distorção', 'lente', 'mouse', 'shader', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, cells: 16, strength: 1 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    cells: { type: 'number', label: 'Células', min: 6, max: 36, step: 1 },
    strength: { type: 'number', label: 'Força da lente', min: 0, max: 2.5, step: 0.1 },
  },
  ...fromFile({
    source: gridDistortionSource,
    Component: GridDistortion,
    props: (p) => ({ speed: Number(p.speed), cells: Number(p.cells), strength: Number(p.strength) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Grid Distortion', url: 'https://reactbits.dev/backgrounds/grid-distortion' },
})

/* ------------------------------------------------------------ Forma desfocada */

const shapeBlurSource = lazySource(() => import('../interactive/ShapeBlur.tsx?raw'))

export const shapeBlurBg = defineAnimation({
  id: 'shape-blur',
  name: 'Forma desfocada',
  description:
    'Uma forma macia que muda entre círculo e quadrado arredondado e segue o mouse, com a borda desfocada. Dá um ponto de foco vivo atrás de um título ou botão.',
  category: 'ambient',
  tags: ['forma', 'desfoque', 'quadrado', 'círculo', 'shader', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, blur: 0.08 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    blur: { type: 'number', label: 'Desfoque', min: 0.01, max: 0.35, step: 0.01 },
  },
  ...fromFile({
    source: shapeBlurSource,
    Component: ShapeBlur,
    props: (p) => ({ speed: Number(p.speed), blur: Number(p.blur) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Shape Blur', url: 'https://reactbits.dev/backgrounds/shape-blur' },
})

export const shaderBackgrounds = [plasmaBg, silkBg, wavesBg, iridescenceBg, darkVeilBg, lightRaysBg, liquidChromeBg, prismaticBurstBg, galaxyBg, lightningBg, beamsBg, gridScanBg, ditherBg, pixelSnowBg, orbBg, swirlPaintBg, rippleGridBg, threadsBg, hyperspeedBg, lightPillarBg, colorBendsBg, gradientBlindsBg, laserFlowBg, metallicPaintBg, pixelBlastBg, liquidEtherBg, prismBg, faultyTerminalBg, auroraShaderBg, floatingLinesBg, gridDistortionBg, shapeBlurBg]
