import type { VanillaPort } from '../../types'

const IMAGES = [
  { src: '/fotos/pessoas/ana.webp', alt: 'Ana' },
  { src: '/fotos/pessoas/rafael.webp', alt: 'Rafael' },
  { src: '/fotos/pessoas/eduarda.webp', alt: 'Eduarda' },
  { src: '/fotos/pessoas/bruno.webp', alt: 'Bruno' },
  { src: '/fotos/pessoas/camila.webp', alt: 'Camila' },
  { src: '/fotos/pessoas/diego.webp', alt: 'Diego' },
]

/**
 * Órbita de fotos em HTML, CSS e JavaScript puro (porte de OrbitImages.tsx): as fotos giram numa elipse em volta
 * do centro; as da frente ficam maiores, mais vivas e por cima. Um laço de quadros escreve os transforms e descansa
 * fora da tela ou com a aba escondida. Com movimento reduzido, as fotos ficam paradas, espalhadas pelo anel.
 */
export const orbitImagesPort: VanillaPort = (p) => {
  const size = Number(p.size ?? 56)
  return {
    html: `<div class="orbit-images" data-orbit-images>
  <p class="orbit-images__center">Nossa equipe</p>
${IMAGES.map((img) => `  <img class="orbit-images__photo" src="${img.src}" alt="${img.alt}" width="${size}" height="${size}" decoding="async">`).join('\n')}
</div>`,
    css: `.orbit-images {
  position: relative;
  display: grid;
  place-items: center;
  width: min(520px, 100%);
  max-width: 100%;
  aspect-ratio: 2 / 1;
  font-family: system-ui, sans-serif;
}
.orbit-images__center {
  position: relative;
  z-index: 5;
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #f6f6f0;
}
.orbit-images__photo {
  position: absolute;
  top: 50%;
  left: 50%;
  box-sizing: border-box;
  border: 2px solid #1f1f1f;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
}`,
    js: `// Órbita de fotos: um laço de quadros gira as fotos numa elipse, sem biblioteca.
const options = {
  lap: ${Number(p.lap ?? 18)}, // segundos de uma volta
  squash: ${Number(p.squash ?? 0.45)}, // achatamento da elipse (1 é um círculo)
  size: ${size}, // px de cada foto
}

function orbitImages(box, opts = options) {
  const photos = [...box.querySelectorAll('.orbit-images__photo')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = 0
  let frame = 0
  let last = 0
  let visible = true
  photos.forEach((img) => {
    img.style.width = img.style.height = opts.size + 'px'
    img.style.margin = -opts.size / 2 + 'px 0 0 ' + -opts.size / 2 + 'px'
  })

  function place() {
    const R = box.clientWidth / 2 - opts.size / 2
    photos.forEach((img, i) => {
      const a = angle + (i / photos.length) * Math.PI * 2
      const depth = (Math.sin(a) + 1) / 2 // 0 atrás, 1 na frente
      const k = 0.7 + depth * 0.4
      img.style.transform = 'translate(' + (Math.cos(a) * R).toFixed(1) + 'px, ' + (Math.sin(a) * R * opts.squash).toFixed(1) + 'px) scale(' + k.toFixed(3) + ')'
      img.style.zIndex = String(Math.round(depth * 10))
      img.style.opacity = (0.55 + depth * 0.45).toFixed(2)
    })
  }
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    angle += (dt * Math.PI * 2) / Math.max(1, opts.lap)
    place()
    frame = visible && !document.hidden && !reduce.matches ? requestAnimationFrame(tick) : 0
    if (!frame) last = 0
  }
  function wake() {
    if (!frame && visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick)
  }

  place()
  new ResizeObserver(place).observe(box)
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    wake()
  }).observe(box)
  document.addEventListener('visibilitychange', wake)
  reduce.addEventListener('change', wake)
  wake()
}

document.querySelectorAll('[data-orbit-images]').forEach((box) => orbitImages(box))
`,
  }
}
