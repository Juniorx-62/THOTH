import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { cssEasing } from '../runtime'
import { FILL_SCENE, heroScene, photoScene, photoStage } from './scenes'
import { lazySource } from './code-defaults'
import { FILL, editorScene, laptopScene } from './pages'
import { BlobCursor } from '../interactive/BlobCursor'
import { CubeGrid } from '../interactive/CubeGrid'
import { Crosshair } from '../interactive/Crosshair'
import { MetaBalls } from '../interactive/MetaBalls'
import { OrbitImages } from '../interactive/OrbitImages'
import { SwarmCursor } from '../interactive/SwarmCursor'
import { PixelTrail } from '../interactive/PixelTrail'
import { Ribbons } from '../interactive/Ribbons'
import { ElectricBorder } from '../interactive/ElectricBorder'
import { FilmGrain } from '../interactive/FilmGrain'
import { GhostCursor } from '../interactive/GhostCursor'
import { StickerPeel } from '../interactive/StickerPeel'
import { PixelTransition } from '../interactive/PixelTransition'

/*
 * Effects inspired by the free React Bits catalogue, "Animations" section
 * (see docs/referencias-reactbits.md). As with the text batch, none of its
 * code was read or used: each effect was rebuilt from what its demo does.
 */

const ADDED = '2026-11-22T10:00:00Z'

/* ------------------------------------------------------------ Glare hover */

export const glareHover = defineAnimation({
  id: 'glare-hover',
  name: 'Reflexo ao passar o mouse',
  description:
    'Um reflexo de luz atravessa o cartão de produto na diagonal quando o mouse entra (ou quando ele recebe o foco do teclado). Foto, preço e botão ficam intactos; só um transform se move.',
  category: 'hover',
  tags: ['reflexo', 'brilho', 'cartão', 'glare', 'css', 'foco'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 700, delay: 0, easing: 'standard', angle: 120, strength: 0.35 },
  controls: {
    angle: { type: 'number', label: 'Ângulo do reflexo', min: 60, max: 160, step: 5, unit: '°' },
    strength: { type: 'number', label: 'Intensidade', min: 0.1, max: 0.8, step: 0.05 },
  },
  ...fromCss({
    html: () => `<a class="glare-card" href="#">
  <span class="glare-card__media">
    <span class="glare-card__badge">Mais vendido</span>
  </span>
  <span class="glare-card__body">
    <span class="glare-card__eyebrow">Áudio · edição 2027</span>
    <span class="glare-card__title">Fone Aurora Pro</span>
    <span class="glare-card__text">Cancelamento de ruído e 40 horas de bateria.</span>
    <span class="glare-card__row">
      <span class="glare-card__price">R$ 1.299</span>
      <span class="glare-card__cta">Comprar</span>
    </span>
  </span>
</a>`,
    css: (p) => `/* Reflexo ao passar o mouse: uma faixa de luz inclinada cruza o cartão (só transform). */
.glare-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(300px, 100%);
  margin-inline: auto;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--color-border-strong, #363531);
  border-radius: 20px;
  background: var(--color-surface-elevated, #191917);
  color: var(--color-fg, #EDEBE5);
  text-decoration: none;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.28);
}
.glare-card__media { position: relative; display: block; aspect-ratio: 16 / 10; background: var(--color-muted, #222) url("/fotos/premium/fone-escuro.webp") center / cover no-repeat; }
.glare-card__badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.55);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 600;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.2);
}
.glare-card__body { display: flex; flex-direction: column; gap: 4px; padding: 16px 18px 18px; }
.glare-card__eyebrow { font-size: 0.6875rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--color-fg-subtle, #86847C); }
.glare-card__title { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.01em; }
.glare-card__text { font-size: 0.8125rem; line-height: 1.45; color: var(--color-fg-muted, #A19F97); }
.glare-card__row { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
.glare-card__price { font-size: 1.0625rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.glare-card__cta {
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--color-primary, #4D6BFF);
  color: var(--color-primary-fg, #fff);
  font-size: 0.8125rem;
  font-weight: 600;
}
.glare-card::after {
  content: "";
  position: absolute;
  top: -10%;
  bottom: -10%;
  left: -70%;
  width: 55%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / ${p.strength}), transparent);
  transform: translateX(0) skewX(${90 - Number(p.angle)}deg);
  will-change: transform;
}
.glare-card:hover::after,
.glare-card:focus-visible::after {
  transform: translateX(520%) skewX(${90 - Number(p.angle)}deg);
  transition: transform ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms;
}
@media (prefers-reduced-motion: reduce) {
  .glare-card:hover::after, .glare-card:focus-visible::after { transition: none; transform: translateX(0) skewX(${90 - Number(p.angle)}deg); }
}`,
  }),
  reference: { label: 'React Bits: Glare Hover', url: 'https://reactbits.dev/animations/glare-hover' },
})

/* ------------------------------------------------------------- Film grain */

const filmGrainSource = lazySource(() => import('../interactive/FilmGrain.tsx?raw'))

export const filmGrain = defineAnimation({
  id: 'film-grain',
  name: 'Granulado de filme',
  description:
    'Uma camada de granulado que se mexe por cima de qualquer conteúdo, como filme antigo. Dá textura a fundos lisos e fotos de capa; não bloqueia o mouse e, com movimento reduzido, fica parada.',
  category: 'ambient',
  tags: ['granulado', 'ruído', 'textura', 'canvas', 'filme', 'noise'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', opacity: 0.22, fps: 18 },
  settings: [],
  controls: {
    opacity: { type: 'number', label: 'Intensidade', min: 0.04, max: 0.6, step: 0.01 },
    fps: { type: 'number', label: 'Quadros por segundo', min: 4, max: 30 },
  },
  ...fromFile({
    source: filmGrainSource,
    Component: FilmGrain,
    props: (p) => ({ opacity: Number(p.opacity), fps: Number(p.fps) }),
    // In the scene the grain lies over a real photo, where it is easy to judge.
    stage: () => ({
      className: 'min-h-72! w-[min(560px,100%)]! border-0! bg-black!',
      children: (
        <>
          <img src="/fotos/premium/retrato-clara.webp" alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/20" />
          <p className="relative z-0 self-end justify-self-start p-6 text-3xl leading-none font-semibold tracking-tight text-white">
            Verão de 1987
            <span className="mt-1.5 block text-sm font-normal text-white/75">Filme 35 mm, revelado à mão</span>
          </p>
        </>
      ),
    }),
    paused: 'paused',
    example: () => `<FilmGrain className="grid h-56 w-[min(480px,90vw)] max-w-full place-items-center rounded-2xl border border-border bg-surface">
  <p className="text-2xl font-semibold tracking-tight text-fg">Textura de filme</p>
</FilmGrain>`,
  }),
  reference: { label: 'React Bits: Noise', url: 'https://reactbits.dev/animations/noise' },
})

/* --------------------------------------------------------- Electric border */

const electricBorderSource = lazySource(() => import('../interactive/ElectricBorder.tsx?raw'))

export const electricBorder = defineAnimation({
  id: 'electric-border',
  name: 'Borda elétrica',
  description:
    'O contorno do cartão estala como eletricidade, com um brilho suave por trás. Só a borda é distorcida (filtro SVG), então o conteúdo continua nítido. Use num destaque por tela; com movimento reduzido, a borda fica parada.',
  category: 'ambient',
  tags: ['borda', 'eletricidade', 'svg', 'turbulência', 'destaque', 'cartão'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', chaos: 6, speed: 1 },
  settings: [],
  controls: {
    chaos: { type: 'number', label: 'Faíscas', min: 0, max: 16, unit: 'px', description: 'Quanto a borda sai da linha.' },
    speed: { type: 'number', label: 'Velocidade', min: 0.25, max: 3, step: 0.25, unit: '×' },
  },
  ...fromFile({
    source: electricBorderSource,
    Component: ElectricBorder,
    props: (p) => ({ chaos: Number(p.chaos), speed: Number(p.speed) }),
    stage: () => ({
      children: (
        <div className="w-[min(300px,80vw)] p-6">
          <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Novo</p>
          <p className="mt-1 text-lg font-semibold text-fg">Plano Turbo</p>
          <p className="mt-1 text-sm text-fg-muted">Processamento duas vezes mais rápido.</p>
        </div>
      ),
    }),
    paused: 'paused',
    example: () => `<ElectricBorder>
  <div className="w-[min(300px,80vw)] p-6">
    <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Novo</p>
    <p className="mt-1 text-lg font-semibold text-fg">Plano Turbo</p>
    <p className="mt-1 text-sm text-fg-muted">Processamento duas vezes mais rápido.</p>
  </div>
</ElectricBorder>`,
  }),
  reference: { label: 'React Bits: Electric Border', url: 'https://reactbits.dev/animations/electric-border' },
})

/* -------------------------------------------------------- Pixel transition */

const pixelTransitionSource = lazySource(() => import('../interactive/PixelTransition.tsx?raw'))

export const pixelTransition = defineAnimation({
  id: 'pixel-transition',
  name: 'Transição em pixels',
  description:
    'Ao passar o mouse (ou focar pelo teclado, ou tocar), uma grade de pixels cobre o cartão em ordem espalhada, troca o conteúdo por baixo e some. Bom para revelar um preço, um nome ou uma segunda foto.',
  category: 'hover',
  tags: ['pixels', 'grade', 'revelar', 'trocar', 'cartão', 'pixel transition'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 600, delay: 0, easing: 'linear', grid: 8 },
  settings: ['duration'],
  controls: { grid: { type: 'number', label: 'Pixels por lado', min: 4, max: 16 } },
  ...fromFile({
    source: pixelTransitionSource,
    Component: PixelTransition,
    props: (p) => ({ grid: Number(p.grid), duration: p.duration / 1000 }),
  }),
  reference: { label: 'React Bits: Pixel Transition', url: 'https://reactbits.dev/animations/pixel-transition' },
})

/* ------------------------------------------------------------- Blob cursor */

const blobCursorSource = lazySource(() => import('../interactive/BlobCursor.tsx?raw'))

export const blobCursor = defineAnimation({
  id: 'blob-cursor',
  name: 'Cursor de bolhas',
  description:
    'Bolhas macias seguem o mouse pela área e se derretem umas nas outras, como gosma, esticando quando o movimento é rápido. É decoração: some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['cursor', 'bolhas', 'gosma', 'goo', 'svg', 'filtro'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', blobs: 3, size: 56, follow: 0.22 },
  settings: [],
  controls: {
    blobs: { type: 'number', label: 'Bolhas', min: 1, max: 6 },
    size: { type: 'number', label: 'Tamanho', min: 24, max: 110, step: 2, unit: 'px' },
    follow: { type: 'number', label: 'Rapidez para alcançar', min: 0.05, max: 0.6, step: 0.01 },
  },
  ...fromFile({
    source: blobCursorSource,
    Component: BlobCursor,
    Frame: photoScene('/fotos/premium/costa-turquesa.webp'),
    stage: () => photoStage({"eyebrow":"Ao vivo","title":"A superfície acompanha o seu gesto","text":"Bolhas macias se derretem sob o cursor.","primary":"Explorar","secondary":"Como funciona"}),
    props: (p) => ({ blobs: Number(p.blobs), size: Number(p.size), follow: Number(p.follow) }),
  }),
  reference: { label: 'React Bits: Blob Cursor', url: 'https://reactbits.dev/animations/blob-cursor' },
})

/* --------------------------------------------------------------- Cube grid */

const cubeGridSource = lazySource(() => import('../interactive/CubeGrid.tsx?raw'))

export const cubeGrid = defineAnimation({
  id: 'cube-grid',
  name: 'Cubos que seguem o cursor',
  description:
    'Uma grade de cubos em 3D que viram as faces na direção do mouse, mesmo com ele fora da grade: os mais próximos giram mais e acendem na cor de destaque, os distantes inclinam para o mesmo lado, só que menos. Feito só com CSS 3D. Decoração para áreas de destaque; parado no toque e com movimento reduzido.',
  category: 'depth',
  tags: ['3d', 'cubos', 'grade', 'cursor', 'css 3d', 'cubes'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', grid: 7, tilt: 55, reach: 2.5 },
  settings: [],
  controls: {
    grid: { type: 'number', label: 'Cubos por lado', min: 3, max: 10 },
    tilt: { type: 'number', label: 'Giro máximo', min: 10, max: 90, unit: '°' },
    reach: { type: 'number', label: 'Alcance', min: 1, max: 6, step: 0.5, description: 'Em cubos, a partir do mouse. Além disso os cubos ainda inclinam, só que menos.' },
  },
  ...fromFile({
    source: cubeGridSource,
    Component: CubeGrid,
    props: (p) => ({ grid: Number(p.grid), tilt: Number(p.tilt), reach: Number(p.reach) }),
  }),
  reference: { label: 'React Bits: Cubes', url: 'https://reactbits.dev/animations/cubes' },
})

/* --------------------------------------------------------------- Crosshair */

const crosshairSource = lazySource(() => import('../interactive/Crosshair.tsx?raw'))

export const crosshair = defineAnimation({
  id: 'crosshair',
  name: 'Mira que segue o cursor',
  description:
    'Duas linhas finas se cruzam no ponto do mouse, de ponta a ponta da área, com a posição em pixels ao lado, como numa prancheta ou num visor de câmera. Bom para páginas de ferramentas de design e de medição.',
  category: 'hover',
  tags: ['mira', 'cursor', 'coordenadas', 'linhas', 'prancheta', 'crosshair'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', coordinates: true },
  settings: [],
  controls: { coordinates: { type: 'boolean', label: 'Mostrar coordenadas' } },
  ...fromFile({ source: crosshairSource, Component: Crosshair,
    Frame: editorScene,
    stage: () => ({ className: FILL, children: <span /> }),
    props: (p) => ({ coordinates: Boolean(p.coordinates) }) }),
  reference: { label: 'React Bits: Crosshair', url: 'https://reactbits.dev/animations/crosshair' },
})

/* ------------------------------------------------------------ Orbit images */

const orbitImagesSource = lazySource(() => import('../interactive/OrbitImages.tsx?raw'))

export const orbitImages = defineAnimation({
  id: 'orbit-images',
  name: 'Fotos em órbita',
  description:
    'Fotos giram em volta de um centro numa elipse: as da frente maiores e por cima, as de trás menores e apagadas. Bom para mostrar uma equipe, clientes ou parceiros em volta de uma mensagem.',
  category: 'depth',
  tags: ['órbita', 'fotos', 'elipse', 'equipe', 'girar', 'orbit'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', lap: 18, squash: 0.45, size: 56 },
  settings: [],
  controls: {
    lap: { type: 'number', label: 'Tempo de uma volta', min: 4, max: 60, unit: 's' },
    squash: { type: 'number', label: 'Achatamento', min: 0.15, max: 1, step: 0.05, description: '1 é um círculo.' },
    size: { type: 'number', label: 'Tamanho das fotos', min: 32, max: 96, step: 4, unit: 'px' },
  },
  ...fromFile({
    source: orbitImagesSource,
    Component: OrbitImages,
    props: (p) => ({ lap: Number(p.lap), squash: Number(p.squash), size: Number(p.size) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Orbit Images', url: 'https://reactbits.dev/animations/orbit-images' },
})

/* ------------------------------------------------------------- Pixel trail */

const pixelTrailSource = lazySource(() => import('../interactive/PixelTrail.tsx?raw'))

export const pixelTrail = defineAnimation({
  id: 'pixel-trail',
  name: 'Rastro de pixels',
  description:
    'Pixels quadrados acendem sob o mouse e se apagam aos poucos, deixando um rastro preso a uma grade, como numa tela antiga. Decoração para áreas de destaque; some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['pixels', 'rastro', 'cursor', 'canvas', 'grade', 'retrô'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 600, delay: 0, easing: 'linear', pixel: 16 },
  settings: ['duration'],
  controls: { pixel: { type: 'number', label: 'Tamanho do pixel', min: 6, max: 40, step: 2, unit: 'px' } },
  ...fromFile({ source: pixelTrailSource, Component: PixelTrail,
    Frame: photoScene('/fotos/premium/toquio-neon.webp'),
    stage: () => photoStage({"eyebrow":"Rastro","title":"Cada passo deixa um pixel","text":"Quadrados acendem e se apagam.","primary":"Experimentar","secondary":"Ver código"}), props: (p) => ({ pixel: Number(p.pixel), fade: p.duration }) }),
  reference: { label: 'React Bits: Pixel Trail', url: 'https://reactbits.dev/animations/pixel-trail' },
})

/* ----------------------------------------------------------------- Ribbons */

const ribbonsSource = lazySource(() => import('../interactive/Ribbons.tsx?raw'))

export const ribbons = defineAnimation({
  id: 'ribbons',
  name: 'Fitas que seguem o cursor',
  description:
    'Fitas coloridas seguem o mouse como serpentinas, cada uma num ritmo, e afinam até a ponta. Desenhadas num canvas nas cores de gráfico do tema. Decoração: some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['fitas', 'serpentina', 'cursor', 'canvas', 'rastro', 'ribbons'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 3, length: 26, width: 10 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Fitas', min: 1, max: 5 },
    length: { type: 'number', label: 'Comprimento', min: 8, max: 60 },
    width: { type: 'number', label: 'Espessura', min: 2, max: 24, unit: 'px' },
  },
  ...fromFile({ source: ribbonsSource, Component: Ribbons,
    Frame: photoScene('/fotos/premium/lago-alpino.webp'),
    stage: () => photoStage({"eyebrow":"Fluxo","title":"Fitas de luz no fim da tarde","text":"Correntes de pontos seguem o mouse.","primary":"Começar","secondary":"Galeria"}), props: (p) => ({ count: Number(p.count), length: Number(p.length), width: Number(p.width) }) }),
  reference: { label: 'React Bits: Ribbons', url: 'https://reactbits.dev/animations/ribbons' },
})

/* -------------------------------------------------------------- Meta balls */

const metaBallsSource = lazySource(() => import('../interactive/MetaBalls.tsx?raw'))

export const metaBalls = defineAnimation({
  id: 'meta-balls',
  name: 'Bolhas que se fundem',
  description:
    'Bolhas líquidas flutuam, se encontram e se fundem como cera de luminária de lava; o mouse vira mais uma bolha. Desenhado num canvas na cor de destaque. Bom como fundo de uma área de destaque; com movimento reduzido, fica parado.',
  category: 'ambient',
  tags: ['metaballs', 'bolhas', 'líquido', 'canvas', 'fundo', 'lava'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  gestures: ['hover'],
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 5, size: 0.11 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Bolhas', min: 1, max: 10 },
    size: { type: 'number', label: 'Tamanho', min: 0.05, max: 0.25, step: 0.01 },
  },
  ...fromFile({ source: metaBallsSource, Component: MetaBalls,
    Frame: heroScene({ eyebrow: 'Fluido', title: 'Formas que se fundem ao se tocar', text: 'Bolhas de luz com o mouse como mais uma.', primary: 'Descobrir', secondary: 'Ver código' }),
    stage: () => ({ className: FILL_SCENE }), props: (p) => ({ count: Number(p.count), size: Number(p.size) }), paused: 'paused' }),
  reference: { label: 'React Bits: Meta Balls', url: 'https://reactbits.dev/animations/meta-balls' },
})

/* ------------------------------------------------------------ Swarm cursor */

const swarmCursorSource = lazySource(() => import('../interactive/SwarmCursor.tsx?raw'))

export const swarmCursor = defineAnimation({
  id: 'swarm-cursor',
  name: 'Enxame que segue o cursor',
  description:
    'Um enxame de partículas minúsculas persegue o mouse como vaga-lumes, girando e ficando para trás quando o movimento é rápido. Desenhado num canvas. Decoração: some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['enxame', 'partículas', 'vaga-lumes', 'cursor', 'canvas', 'swarm'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 60, pull: 1 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Partículas', min: 10, max: 200, step: 10 },
    pull: { type: 'number', label: 'Atração', min: 0.2, max: 3, step: 0.1 },
  },
  ...fromFile({ source: swarmCursorSource, Component: SwarmCursor,
    Frame: photoScene('/fotos/premium/cidade-neon.webp'),
    stage: () => photoStage({"eyebrow":"Vaga-lumes","title":"Luzes que seguem você pela cidade","text":"Um enxame persegue o mouse.","primary":"Entrar","secondary":"Ver o mapa"}), props: (p) => ({ count: Number(p.count), pull: Number(p.pull) }) }),
  reference: { label: 'React Bits: Swarm Cursor', url: 'https://reactbits.dev/animations/swarm-cursor' },
})

/* ------------------------------------------------------------ Sticker peel */

const stickerPeelSource = lazySource(() => import('../interactive/StickerPeel.tsx?raw'))

export const stickerPeel = defineAnimation({
  id: 'sticker-peel',
  name: 'Adesivo que descola',
  description:
    'Com o mouse em cima, a ponta do adesivo se levanta e mostra o verso, com efeito de mola, e cola de novo quando o mouse sai. Um detalhe divertido para selos, ofertas e marcas.',
  category: 'hover',
  tags: ['adesivo', 'descolar', 'selo', 'mola', 'clip-path', 'sticker'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', peel: 0.3 },
  settings: [],
  controls: { peel: { type: 'number', label: 'Quanto descola', min: 0.2, max: 0.8, step: 0.05 } },
  ...fromFile({ source: stickerPeelSource, Component: StickerPeel,
    Frame: laptopScene, props: (p) => ({ peel: Number(p.peel) }) }),
  reference: { label: 'React Bits: Sticker Peel', url: 'https://reactbits.dev/animations/sticker-peel' },
})

/* ------------------------------------------------------------ Ghost cursor */

const ghostCursorSource = lazySource(() => import('../interactive/GhostCursor.tsx?raw'))

export const ghostCursor = defineAnimation({
  id: 'ghost-cursor',
  name: 'Cursor fantasma',
  description:
    'Um brilho de névoa segue o mouse e some devagar, como hálito num vidro. Desenhado num canvas na cor de destaque. Decoração: some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['cursor', 'névoa', 'fantasma', 'rastro', 'canvas', 'brilho'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', linger: 0.9, size: 60 },
  settings: [],
  controls: {
    linger: { type: 'number', label: 'Quanto o rastro dura', min: 0.5, max: 0.98, step: 0.01 },
    size: { type: 'number', label: 'Tamanho do brilho', min: 20, max: 140, step: 5, unit: 'px' },
  },
  ...fromFile({ source: ghostCursorSource, Component: GhostCursor,
    Frame: photoScene('/fotos/premium/aurora-montanhas.webp'),
    stage: () => photoStage({"eyebrow":"Noite clara","title":"Um sopro de luz ao seu toque","text":"O brilho some devagar, como névoa.","primary":"Ver a aurora","secondary":"Saiba mais"}), props: (p) => ({ linger: Number(p.linger), size: Number(p.size) }) }),
  reference: { label: 'React Bits: Ghost Cursor', url: 'https://reactbits.dev/animations/ghost-cursor' },
})
