import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { FILL_SCENE, HeroScene } from './scenes'
import { lazySource } from './code-defaults'
import { Plasma } from '../interactive/Plasma'
import { Waves } from '../interactive/Waves'
import { DarkVeil } from '../interactive/DarkVeil'
import { LightRays } from '../interactive/LightRays'
import { LiquidChrome } from '../interactive/LiquidChrome'
import { PrismaticBurst } from '../interactive/PrismaticBurst'
import { Galaxy } from '../interactive/Galaxy'
import { Lightning } from '../interactive/Lightning'
import { GridScan } from '../interactive/GridScan'
import { Threads } from '../interactive/Threads'
import { Hyperspeed } from '../interactive/Hyperspeed'
import { GradientBlinds } from '../interactive/GradientBlinds'
import { LaserFlow } from '../interactive/LaserFlow'
import { Prism } from '../interactive/Prism'
import { FaultyTerminal } from '../interactive/FaultyTerminal'
import { AuroraShader } from '../interactive/AuroraShader'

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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Plasma', url: 'https://reactbits.dev/backgrounds/plasma' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Waves', url: 'https://reactbits.dev/backgrounds/waves' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Lightning', url: 'https://reactbits.dev/backgrounds/lightning' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Grid Scan', url: 'https://reactbits.dev/backgrounds/grid-scan' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Hyperspeed', url: 'https://reactbits.dev/backgrounds/hyperspeed' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Laser Flow', url: 'https://reactbits.dev/backgrounds/laser-flow' },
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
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
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
  }),
  reference: { label: 'React Bits: Aurora', url: 'https://reactbits.dev/backgrounds/aurora' },
})

export const shaderBackgrounds = [plasmaBg, wavesBg, darkVeilBg, lightRaysBg, liquidChromeBg, prismaticBurstBg, galaxyBg, lightningBg, gridScanBg, threadsBg, hyperspeedBg, gradientBlindsBg, laserFlowBg, prismBg, faultyTerminalBg, auroraShaderBg]
