import type { VanillaPort } from '../../types'

const PHOTOS = [
  'aurora-montanhas',
  'costa-turquesa',
  'lago-dolomitas',
  'cidade-neon',
  'relogio-escuro',
  'claraboia-oval',
  'recife-aereo',
  'fone-amarelo',
  'toquio-neon',
  'lago-alpino',
  'retrato-ana',
  'retrato-rafael',
  'fone-escuro',
  'retrato-clara',
]

/**
 * Galeria em cúpula em HTML, CSS e JavaScript puro (porte de DomeGallery.tsx): fotos espalhadas por uma esfera
 * (distribuição de Fibonacci) que você arrasta para girar; ela continua girando um pouco depois de soltar e, se
 * pedido, gira devagar sozinha. Cada foto é posta com CSS 3D (rotateY, rotateX e translateZ); as de costas somem.
 * Com movimento reduzido, a esfera só gira enquanto é arrastada.
 */
export const domeGalleryPort: VanillaPort = (p) => ({
  html: `<div class="dome-gallery" role="img" aria-label="Globo giratório de fotos; arraste para girar" data-dome-gallery>
  <div class="dome-gallery__sphere"></div>
  <span class="dome-gallery__vignette" aria-hidden="true"></span>
</div>`,
  css: `.dome-gallery {
  position: relative;
  width: min(640px, 100%);
  max-width: 100%;
  height: 26rem;
  overflow: hidden;
  border-radius: 16px;
  --bg: #171717; /* fundo do globo: as bordas se apagam nesta cor */
  background: var(--bg) radial-gradient(closest-side, color-mix(in oklab, #fff21a 14%, transparent), transparent 85%);
  perspective: 900px;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.dome-gallery[data-dragging] {
  cursor: grabbing;
}
.dome-gallery__sphere {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
}
.dome-gallery__sphere img {
  position: absolute;
  top: -40px;
  left: -28px;
  display: block;
  width: 56px;
  height: 80px;
  max-width: none;
  border-radius: 8px;
  object-fit: cover;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(255 255 255 / 0.25);
  backface-visibility: hidden;
}
.dome-gallery__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(closest-side, transparent 62%, var(--bg) 100%);
}`,
  js: `// Galeria em cúpula: fotos numa esfera de CSS 3D que você arrasta para girar (sem biblioteca).
const options = {
  count: ${Number(p.count ?? 48)}, // quantidade de fotos na esfera
  radius: ${Number(p.radius ?? 210)}, // raio do globo, em px
  autoRotate: ${Boolean(p.autoRotate ?? true)}, // gira devagar sozinho quando ninguém arrasta
}

const PHOTOS = ${JSON.stringify(PHOTOS.map((f) => `/fotos/premium/${f}.webp`), null, 2).replace(/"/g, "'")}

function domeGallery(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches // sem giro sozinho, só o arraste
  const sphere = root.querySelector('.dome-gallery__sphere')
  for (let i = 0; i < opts.count; i++) {
    // Distribuição de Fibonacci: cada foto numa direção da esfera, e as rotações que levam uma foto plana até lá.
    const y = 1 - (i / Math.max(1, opts.count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = i * 2.399963
    const ry = (Math.atan2(Math.cos(theta) * r, Math.sin(theta) * r) * 180) / Math.PI
    const rx = (-Math.asin(y) * 180) / Math.PI
    const img = document.createElement('img')
    img.src = PHOTOS[i % PHOTOS.length]
    img.alt = ''
    img.draggable = false
    img.style.transform = 'rotateY(' + ry + 'deg) rotateX(' + rx + 'deg) translateZ(' + opts.radius + 'px)'
    sphere.append(img)
  }

  const s = { rx: -12, ry: 0, vx: 0, vy: 0, last: null, frame: 0 }
  let onScreen = true
  function tick() {
    if (!s.last) {
      s.ry += s.vy + (opts.autoRotate && !reduce ? 0.15 : 0)
      s.rx += s.vx
      s.vx *= 0.95
      s.vy *= 0.95
    }
    sphere.style.transform = 'translateZ(' + -opts.radius + 'px) rotateX(' + s.rx + 'deg) rotateY(' + s.ry + 'deg)'
    // Fora da tela ou com a aba escondida, para; volta quando aparecer.
    s.frame = document.hidden || !onScreen ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!s.frame && onScreen && !document.hidden) s.frame = requestAnimationFrame(tick)
  }
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    if (onScreen) wake()
  }).observe(root)
  document.addEventListener('visibilitychange', wake)
  s.frame = requestAnimationFrame(tick)

  root.addEventListener('pointerdown', (e) => {
    root.setPointerCapture(e.pointerId)
    s.last = { x: e.clientX, y: e.clientY }
    root.setAttribute('data-dragging', '')
  })
  root.addEventListener('pointermove', (e) => {
    if (!s.last) return
    s.vy = (e.clientX - s.last.x) * 0.35
    s.vx = -(e.clientY - s.last.y) * 0.35
    s.ry += s.vy
    s.rx = Math.max(-80, Math.min(80, s.rx + s.vx))
    s.last = { x: e.clientX, y: e.clientY }
  })
  const release = () => {
    s.last = null
    root.removeAttribute('data-dragging')
  }
  root.addEventListener('pointerup', release)
  root.addEventListener('pointercancel', release)
}

document.querySelectorAll('[data-dome-gallery]').forEach((root) => domeGallery(root))
`,
})
