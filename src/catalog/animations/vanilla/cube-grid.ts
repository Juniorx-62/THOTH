import type { VanillaPort } from '../../types'

/**
 * Grade de cubos em HTML, CSS e JavaScript puro (porte de CubeGrid.tsx): cubos em CSS 3D, seis faces cada, que
 * viram as faces na direção do mouse onde quer que ele esteja; os mais próximos giram mais e acendem na cor de
 * destaque. O ponteiro é lido da janela e escrito direto em cada cubo num quadro, e para com a grade fora da tela.
 * Decoração: escondida dos leitores de tela, parada no toque e com movimento reduzido.
 */
export const cubeGridPort: VanillaPort = (p) => {
  const grid = Math.max(1, Math.round(Number(p.grid ?? 7)))
  return {
    html: `<div class="cube-grid" aria-hidden="true" data-cube-grid></div>`,
    css: `.cube-grid {
  container-type: inline-size;
  display: grid;
  aspect-ratio: 1;
  width: min(420px, 86vw);
  gap: 12px;
  perspective: 900px;
}
.cube-grid__cell {
  position: relative;
  aspect-ratio: 1;
  transform-style: preserve-3d;
}
.cube-grid__cube {
  position: absolute;
  inset: 15%;
  transform-style: preserve-3d;
  transform: rotateX(-20deg) rotateY(30deg);
  transition: transform 300ms ease-out;
}
.cube-grid__face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 1px solid rgb(246 246 240 / 0.15);
  background: #212121;
}
/* Cada face fica meio lado (--s) longe do centro do cubo. */
.cube-grid__face--front { transform: translateZ(calc(var(--s) / 2)); background: linear-gradient(to bottom right, #2a2a2a, #212121); }
.cube-grid__face--back { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
.cube-grid__face--right { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); background: #2a2a2a; }
.cube-grid__face--left { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
.cube-grid__face--top { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); background: #2a2a2a; }
.cube-grid__face--bottom { transform: rotateX(-90deg) translateZ(calc(var(--s) / 2)); }
.cube-grid__shade {
  position: absolute;
  inset: 0;
}
.cube-grid__face--front .cube-grid__shade { background: linear-gradient(to bottom right, rgb(255 255 255 / 0.18), transparent); }
.cube-grid__face--right .cube-grid__shade { background: rgb(0 0 0 / 0.25); }
.cube-grid__face--left .cube-grid__shade { background: rgb(0 0 0 / 0.15); }
.cube-grid__face--top .cube-grid__shade { background: rgb(255 255 255 / 0.12); }
/* Brilho na cor de destaque, tanto mais forte quanto mais perto do mouse (--g, de 0 a 1). */
.cube-grid__glow {
  position: absolute;
  inset: 0;
  background: #fff21a;
  opacity: calc(var(--g, 0) * 0.55);
}
@media (prefers-reduced-motion: reduce) {
  .cube-grid__cube {
    transition: none;
  }
}`,
    js: `// Grade de cubos: cubos em CSS 3D que viram as faces na direção do mouse (sem biblioteca).
const options = {
  grid: ${grid}, // cubos por lado
  tilt: ${Number(p.tilt ?? 55)}, // giro máximo dos cubos mais perto do mouse, em graus
  reach: ${Number(p.reach ?? 2.5)}, // alcance do giro completo, em cubos; além disso eles ainda inclinam, só que menos
}

const REST = { x: -20, y: 30 }

function cubeGrid(root, opts = options) {
  const n = opts.grid
  root.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)'
  // --s: o lado de um cubo, para as faces ficarem a meio lado do centro.
  root.style.setProperty('--s', 'calc((100cqw - ' + (n - 1) * 12 + 'px) / ' + n + ' * 0.7)')
  const face = (side, shade, glow) =>
    '<span class="cube-grid__face cube-grid__face--' + side + '">' +
    (shade ? '<span class="cube-grid__shade"></span>' : '') +
    (glow ? '<span class="cube-grid__glow"></span>' : '') +
    '</span>'
  const cube =
    '<span class="cube-grid__cell"><span class="cube-grid__cube">' +
    face('front', true, true) + face('back') + face('right', true, true) +
    face('left', true) + face('top', true, true) + face('bottom') +
    '</span></span>'
  root.innerHTML = cube.repeat(n * n)
  const cubes = [...root.querySelectorAll('.cube-grid__cube')]

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // parada, na pose de repouso

  let raf = 0
  let visible = true
  let at = null
  function write() {
    raf = 0
    cubes.forEach((el) => {
      if (!at) {
        el.style.transform = 'rotateX(' + REST.x + 'deg) rotateY(' + REST.y + 'deg)'
        el.style.setProperty('--g', '0')
        return
      }
      const b = el.parentElement.getBoundingClientRect()
      const s = b.width || 1
      const dx = at.x - (b.left + b.width / 2)
      const dy = at.y - (b.top + b.height / 2)
      const d = Math.hypot(dx, dy) / s
      // Efeito completo dentro do alcance; depois cai até um terço, nunca a zero.
      const near = Math.max(0, 1 - d / opts.reach)
      const g = Math.max(0.35, near)
      const nx = Math.max(-1, Math.min(1, dx / (s * Math.max(1, opts.reach))))
      const ny = Math.max(-1, Math.min(1, dy / (s * Math.max(1, opts.reach))))
      el.style.transform =
        'rotateX(' + (REST.x - ny * opts.tilt * g * 1.4).toFixed(1) + 'deg) rotateY(' + (REST.y + nx * opts.tilt * g * 1.4).toFixed(1) + 'deg)'
      el.style.setProperty('--g', near.toFixed(2))
    })
  }
  const queue = () => {
    if (visible && !raf) raf = requestAnimationFrame(write)
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
  }).observe(root)
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return // no toque, a grade fica parada
      at = { x: e.clientX, y: e.clientY }
      queue()
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    at = null
    queue()
  })
}

document.querySelectorAll('[data-cube-grid]').forEach((root) => cubeGrid(root))
`,
  }
}
