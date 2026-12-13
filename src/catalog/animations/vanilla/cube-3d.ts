import type { VanillaPort } from '../../types'
import { tweenJs } from './tween'

/** Frente, direita, trás, esquerda, cima e baixo, nessa ordem (como em PhotoCube.tsx). */
const FACES = [
  { file: 'baloes', title: 'Balões na Capadócia', alt: 'Balões coloridos sobre os vales da Capadócia' },
  { file: 'lago-montanha', title: 'Lago e montanha', alt: 'Lago de águas paradas ao pé de uma montanha' },
  { file: 'floresta-luz', title: 'Raio de sol na floresta', alt: 'Feixe de luz entre os troncos de uma floresta' },
  { file: 'atitlan', title: 'Lago Atitlán', alt: 'Píer de madeira avançando sobre o Lago Atitlán' },
  { file: 'canyon-estrelas', title: 'Cânion sob as estrelas', alt: 'Cânion sob um céu cheio de estrelas' },
  { file: 'campo-por-do-sol', title: 'Campo ao pôr do sol', alt: 'Campo dourado iluminado pelo pôr do sol' },
]

/**
 * Cubo 3D em HTML, CSS e JavaScript puro (porte de PhotoCube.tsx): uma foto em cada face. Arraste em qualquer
 * direção e ele para na face mais próxima; um clique, Enter ou Espaço mostra a próxima face e as setas giram o
 * cubo. A luz vem de cima, então cada face escurece quando se vira para longe dela. O giro usa a curva da página;
 * a velocidade do arraste entra no ponto de parada projetado (no React ela também empurra a mola). Com movimento
 * reduzido, o cubo troca de face sem percurso.
 */
export const cube3dPort: VanillaPort = (p, t) => ({
  html: `<div class="cube-3d" data-cube-3d>
  <div class="cube-3d__stage" role="button" tabindex="0" aria-roledescription="cubo" aria-label="Cubo de fotos: mostrar a próxima face. As setas também giram o cubo.">
    <div class="cube-3d__view">
      <div class="cube-3d__cube">
${FACES.map(
  (f) => `        <div class="cube-3d__face">
          <img src="/kit/assets/fotos/${f.file}-p.jpg" alt="${f.alt}" draggable="false" loading="lazy">
          <span class="cube-3d__gloss" aria-hidden="true"></span>
          <span class="cube-3d__shade" aria-hidden="true"></span>
        </div>`,
).join('\n')}
      </div>
    </div>
  </div>
  <p class="cube-3d__caption" aria-live="polite"><strong>${FACES[0].title}</strong><span>face 1 de 6</span></p>
</div>`,
  css: `.cube-3d {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.cube-3d__stage {
  display: grid;
  place-items: center;
  border-radius: 16px;
  outline: none;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.cube-3d__stage:active {
  cursor: grabbing;
}
.cube-3d__stage:focus-visible {
  box-shadow: 0 0 0 2px #fff21a;
}
.cube-3d__view,
.cube-3d__cube {
  transform-style: preserve-3d;
}
.cube-3d__cube {
  position: relative;
}
.cube-3d__face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 2px;
  background: #2a2a2a;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.15);
  backface-visibility: hidden;
}
.cube-3d__face img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cube-3d__gloss,
.cube-3d__shade {
  position: absolute;
  inset: 0;
}
.cube-3d__gloss {
  background: linear-gradient(to bottom right, rgb(255 255 255 / 0.15), transparent);
}
.cube-3d__shade {
  background: #000;
  opacity: 0;
}
.cube-3d__caption {
  margin: 0;
  color: #bdbdb6;
  font-size: 14px;
  text-align: center;
}
.cube-3d__caption strong {
  color: #f6f6f0;
  font-weight: 500;
}
.cube-3d__caption span {
  margin-left: 8px;
  color: #9a9a94;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}`,
  js: `// Cubo 3D: uma foto em cada face; arraste, clique ou use as setas para girar (CSS 3D, sem biblioteca).
const options = {
  size: ${Number(p.size ?? 120)}, // aresta do cubo, em px
  perspective: ${Number(p.perspective ?? 700)}, // quanto menor, mais o cubo parece perto de você
  inertia: ${Boolean(p.inertia ?? true)}, // depois de um arraste rápido, gira mais um pouco antes de parar
  duration: ${t.duration}, // ms do giro até a face
  delay: ${t.delay}, // ms antes do giro (clique e teclado)
  easing: ${JSON.stringify(t.easing)}, // curva do giro; a mola chega como linear()
}

${tweenJs}

/** Onde cada face fica em volta do centro, e a direção para fora de cada uma (eixos do CSS: y para baixo). */
const PLACEMENTS = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
const NORMALS = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0], [0, 1, 0]]
/** Giro que traz cada face para a frente (rotateX, rotateY). */
const POSES = [[0, 0], [0, -90], [0, 180], [0, 90], [-90, 0], [90, 0]]
/** O cubo é sempre visto um pouco de cima e da esquerda, para parecer 3D mesmo parado numa face. */
const VIEW_X = -14
const VIEW_Y = 16
const rad = (deg) => (deg * Math.PI) / 180
const rotX = (d) => [1, 0, 0, 0, Math.cos(rad(d)), -Math.sin(rad(d)), 0, Math.sin(rad(d)), Math.cos(rad(d))]
const rotY = (d) => [Math.cos(rad(d)), 0, Math.sin(rad(d)), 0, 1, 0, -Math.sin(rad(d)), 0, Math.cos(rad(d))]
const mul = (a, b) => a.map((_, k) => a[k - (k % 3)] * b[k % 3] + a[k - (k % 3) + 1] * b[3 + (k % 3)] + a[k - (k % 3) + 2] * b[6 + (k % 3)])
const VIEW = mul(rotX(VIEW_X), rotY(VIEW_Y))
/** Luz de cima, um pouco da esquerda e da frente. */
const LIGHT = [-0.3, -0.55, 0.78].map((v, _, l) => v / Math.hypot(...l))
const screenNormals = (a, b) => {
  const m = mul(VIEW, mul(rotX(a), rotY(b)))
  return NORMALS.map(([x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z])
}
const snap = (v) => Math.round(v / 90) * 90
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

function cube3d(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // troca de face sem percurso
  const ease = easingOf(opts.easing)
  const stage = root.querySelector('.cube-3d__stage')
  const view = root.querySelector('.cube-3d__view')
  const cube = root.querySelector('.cube-3d__cube')
  const faces = [...root.querySelectorAll('.cube-3d__face')]
  const shades = faces.map((f) => f.querySelector('.cube-3d__shade'))
  const caption = root.querySelector('.cube-3d__caption')
  const names = ${JSON.stringify(FACES.map((f) => f.title))}
  const size = opts.size
  const side = Math.round(size * 1.7)
  stage.style.width = stage.style.height = side + 'px'
  stage.style.perspective = opts.perspective + 'px'
  // Ângulo fixo de visão (meio cubo para trás, para girar em volta do centro), depois o giro do próprio cubo.
  view.style.transform = 'translateZ(' + -size / 2 + 'px) rotateX(' + VIEW_X + 'deg) rotateY(' + VIEW_Y + 'deg)'
  cube.style.width = cube.style.height = size + 'px'
  faces.forEach((f, i) => (f.style.transform = PLACEMENTS[i] + ' translateZ(' + size / 2 + 'px)'))

  let rx = 0
  let ry = 0
  let front = 0
  let target = { x: 0, y: 0 }
  let stops = []
  let drag = null

  function render() {
    cube.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'
    const n = screenNormals(rx, ry)
    // Cada face escurece quando se vira para longe da luz.
    n.forEach((v, i) => (shades[i].style.opacity = String((1 - Math.max(0, v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2])) * 0.55)))
    const facing = n.map((v) => v[2])
    const best = facing.indexOf(Math.max(...facing))
    if (best !== front) {
      front = best
      caption.innerHTML = '<strong>' + names[best] + '</strong><span>face ' + (best + 1) + ' de 6</span>'
    }
  }
  const stop = () => {
    stops.forEach((s) => s())
    stops = []
  }
  function turnTo(x, y, fromDrag = false) {
    target = { x, y }
    stop()
    if (reduce) {
      rx = x
      ry = y
      return render()
    }
    const timing = { duration: opts.duration, delay: fromDrag ? 0 : opts.delay, ease }
    stops = [
      tween(rx, x, timing, (v) => ((rx = v), render())),
      tween(ry, y, timing, (v) => ((ry = v), render())),
    ]
  }
  /** Gira até a face i pelo caminho curto. */
  function show(i) {
    const [x, y] = POSES[i]
    turnTo(x, y + 360 * Math.round((target.y - y) / 360))
  }
  const next = () => show((front + 1) % 6)
  const scale = () => stage.getBoundingClientRect().width / stage.offsetWidth || 1
  // Arrastar uma largura do cubo gira um quarto de volta.
  const degPerPx = 90 / (size * 1.1)

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    stop()
    stage.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: rx, ay: ry, moved: false, samples: [{ t: e.timeStamp, x: rx, y: ry }] }
  })
  stage.addEventListener('pointermove', (e) => {
    const d = drag
    if (!d || d.id !== e.pointerId) return
    const s = scale()
    const dx = (e.clientX - d.x) / s
    const dy = (e.clientY - d.y) / s
    if (!d.moved && Math.hypot(dx, dy) < 4) return
    d.moved = true
    rx = clamp(d.ax - dy * degPerPx, -90, 90)
    ry = d.ay + dx * degPerPx
    render()
    d.samples.push({ t: e.timeStamp, x: rx, y: ry })
    if (d.samples.length > 8) d.samples.shift()
  })
  const release = (e) => {
    const d = drag
    if (!d || d.id !== e.pointerId) return
    drag = null
    if (!d.moved) return e.type === 'pointerup' ? next() : turnTo(target.x, target.y)
    // Velocidade dos últimos 100 ms, projetada adiante e encaixada numa face.
    const last = d.samples[d.samples.length - 1]
    const first = d.samples.find((q) => last.t - q.t < 100) || d.samples[0]
    const dt = (last.t - first.t) / 1000
    const v = opts.inertia && !reduce && dt > 0 ? { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt } : { x: 0, y: 0 }
    turnTo(clamp(snap(rx + v.x * 0.15), -90, 90), snap(ry + v.y * 0.15), true)
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('keydown', (e) => {
    const { x, y } = target
    const moves = {
      ArrowRight: () => turnTo(x, y - 90),
      ArrowLeft: () => turnTo(x, y + 90),
      ArrowUp: () => turnTo(Math.min(90, x + 90), y),
      ArrowDown: () => turnTo(Math.max(-90, x - 90), y),
      Enter: next,
      ' ': next,
    }
    if (!moves[e.key]) return
    e.preventDefault()
    if (!e.repeat || e.key.startsWith('Arrow')) moves[e.key]()
  })
  render()
}

document.querySelectorAll('[data-cube-3d]').forEach((root) => cube3d(root))
`,
})
