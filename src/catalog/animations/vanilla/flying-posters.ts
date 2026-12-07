import type { VanillaPort } from '../../types'

const POSTERS = [
  { title: 'Aurora', src: '/fotos/premium/aurora-montanhas.webp' },
  { title: 'Costa', src: '/fotos/premium/costa-turquesa.webp' },
  { title: 'Dolomitas', src: '/fotos/premium/lago-dolomitas.webp' },
  { title: 'Neon', src: '/fotos/premium/cidade-neon.webp' },
  { title: 'Relógio', src: '/fotos/premium/relogio-escuro.webp' },
  { title: 'Claraboia', src: '/fotos/premium/claraboia-oval.webp' },
  { title: 'Recife', src: '/fotos/premium/recife-aereo.webp' },
  { title: 'Fone', src: '/fotos/premium/fone-amarelo.webp' },
  { title: 'Tóquio', src: '/fotos/premium/toquio-neon.webp' },
  { title: 'Alpes', src: '/fotos/premium/lago-alpino.webp' },
]

/**
 * Cartazes voadores em HTML, CSS e JavaScript puro (porte de FlyingPosters.tsx): cada cartaz é um elemento 3D em
 * CSS que voa na sua direção por um túnel, surgindo ao longe e sumindo ao passar; o mouse gira um pouco a vista,
 * suavizado em passos fixos de 1/120 s. A cena é decoração (escondida dos leitores de tela) e o laço descansa fora
 * da tela. Com movimento reduzido, os cartazes ficam parados no túnel.
 */
export const flyingPostersPort: VanillaPort = (p) => {
  const count = Math.max(3, Math.min(10, Math.round(Number(p.count ?? 8))))
  return {
    html: `<div class="flying-posters" aria-hidden="true" data-flying-posters>
  <div class="flying-posters__world">
${Array.from({ length: count }, (_, i) => {
  const poster = POSTERS[i % POSTERS.length]
  return `    <div class="flying-posters__poster" data-poster><img src="${poster.src}" alt="" draggable="false" decoding="async"><span>${poster.title}</span></div>`
}).join('\n')}
  </div>
</div>`,
    css: `.flying-posters {
  position: relative;
  width: min(560px, 100%);
  max-width: 100%;
  height: 288px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #1f1f1f;
  perspective: 700px;
  font-family: system-ui, sans-serif;
}
.flying-posters__world {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
}
.flying-posters__poster {
  position: absolute;
  top: -80px;
  left: -56px;
  width: 112px;
  height: 160px;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 0.2);
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4);
}
.flying-posters__poster img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.flying-posters__poster span {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 8px;
  background: linear-gradient(to top, rgb(0 0 0 / 0.7), transparent);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}`,
    js: `// Cartazes voadores: um túnel em CSS 3D com a profundidade de cada cartaz atualizada a cada quadro, sem biblioteca.
const options = {
  speed: ${Number(p.speed ?? 1)}, // rapidez do voo (1 = uma passagem a cada 8,3 s)
  count: ${count}, // cartazes no túnel (o HTML traz um elemento por cartaz)
}

const STEP = 1 / 120 // passo fixo da suavização do mouse, em segundos
const FOLLOW = 1 - Math.pow(1 - 0.08, 60 * STEP) // a mesma suavização de 8% por quadro a 60 fps

function flyingPosters(scene, opts = options) {
  const world = scene.querySelector('.flying-posters__world')
  const items = [...scene.querySelectorAll('[data-poster]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const n = items.length
  // Cada cartaz num ponto em volta do centro (ângulo de ouro), com a sua fase no túnel.
  const spots = items.map((_, i) => {
    const a = i * 2.399963
    return { x: Math.cos(a) * (130 + (i % 3) * 40), y: Math.sin(a) * (80 + (i % 2) * 30), phase: i / n }
  })
  const s = { mx: 0, my: 0, tx: 0, ty: 0 }
  let t = 0
  let acc = 0
  let last = 0
  let frame = 0
  let visible = true

  function draw() {
    world.style.transform = 'rotateY(' + s.mx * 14 + 'deg) rotateX(' + -s.my * 10 + 'deg)'
    items.forEach((it, i) => {
      const ph = (t * 0.12 + spots[i].phase) % 1
      const z = -1800 + ph * 2000
      it.style.transform = 'translate3d(' + spots[i].x + 'px, ' + spots[i].y + 'px, ' + z + 'px)'
      it.style.opacity = String(Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 8)) // surge ao longe, some ao passar
    })
  }
  function tick(now) {
    acc += last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    while (acc >= STEP) {
      t += STEP * opts.speed
      s.mx += (s.tx - s.mx) * FOLLOW
      s.my += (s.ty - s.my) * FOLLOW
      acc -= STEP
    }
    draw()
    frame = visible && !document.hidden && !reduce.matches ? requestAnimationFrame(tick) : 0
    if (!frame) last = 0
  }
  function wake() {
    if (!frame && visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick)
  }

  if (reduce.matches) t = 0.3 // parados, já espalhados pelo túnel
  draw()
  wake()
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    wake()
  }).observe(scene)
  document.addEventListener('visibilitychange', wake)
  reduce.addEventListener('change', wake)
  scene.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const r = scene.getBoundingClientRect()
    s.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
    s.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
  })
  scene.addEventListener('pointerleave', () => {
    s.tx = 0
    s.ty = 0
  })
}

document.querySelectorAll('[data-flying-posters]').forEach((scene) => flyingPosters(scene))
`,
  }
}
