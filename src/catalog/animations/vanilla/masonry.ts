import type { VanillaPort } from '../../types'

const TILES = [
  { title: 'Aurora boreal', h: 150, src: '/fotos/premium/aurora-montanhas.webp' },
  { title: 'Relógio Aurora', h: 110, src: '/fotos/premium/relogio-escuro.webp' },
  { title: 'Dolomitas', h: 190, src: '/fotos/premium/lago-dolomitas.webp' },
  { title: 'Costa turquesa', h: 130, src: '/fotos/premium/costa-turquesa.webp' },
  { title: 'Claraboia oval', h: 170, src: '/fotos/premium/claraboia-oval.webp' },
  { title: 'Fone Aurora', h: 120, src: '/fotos/premium/fone-escuro.webp' },
  { title: 'Cidade neon', h: 160, src: '/fotos/premium/cidade-neon.webp' },
  { title: 'Lago alpino', h: 140, src: '/fotos/premium/lago-alpino.webp' },
  { title: 'Recife aéreo', h: 100, src: '/fotos/premium/recife-aereo.webp' },
]

/** A curva padrão do Motion para uma animação com duração e sem curva dita (easeInOut). */
const EASE_IN_OUT = 'cubic-bezier(0.42, 0, 0.58, 1)'

/**
 * Mosaico em HTML, CSS e JavaScript puro (porte de Masonry.tsx): blocos de alturas diferentes encaixados em
 * colunas CSS (sem medir nada, e a leitura segue cada coluna), entrando um depois do outro com a Web Animations
 * API e subindo ao passar o mouse (transição CSS). Com movimento reduzido, os blocos estão lá e não sobem.
 */
export const masonryPort: VanillaPort = (p, t) => {
  const columns = Number(p.columns ?? 3)
  const gap = Number(p.gap ?? 12)
  return {
    html: `<ul class="masonry" data-masonry style="--masonry-columns: ${columns}; --masonry-gap: ${gap}px">
${TILES.map(
  (tile) => `  <li class="masonry__tile" style="height: ${tile.h}px">
    <img src="${tile.src}" alt="" loading="lazy" decoding="async" draggable="false">
    <span>${tile.title}</span>
  </li>`,
).join('\n')}
</ul>
<button type="button" class="replay" data-masonry-replay>Repetir</button>`,
    css: `.masonry {
  width: 560px;
  max-width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 12px;
  list-style: none;
  border: 1px solid #3a3a3a;
  border-radius: 24px;
  background: #212121;
  column-count: var(--masonry-columns, 3);
  column-gap: var(--masonry-gap, 12px);
  font-family: system-ui, sans-serif;
}
.masonry__tile {
  position: relative;
  display: flex;
  align-items: flex-end;
  box-sizing: border-box;
  margin-bottom: var(--masonry-gap, 12px);
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 18px;
  break-inside: avoid;
  transition: transform var(--masonry-duration, ${t.duration}ms) ${EASE_IN_OUT};
}
.masonry__tile:hover {
  transform: translateY(-4px);
}
/* Só a foto amplia, dentro da moldura: ampliar o bloco inteiro deixava a foto borrada. */
.masonry__tile img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 500ms ease-out;
}
.masonry__tile:hover img {
  transform: scale(1.06);
}
.masonry__tile span {
  position: relative;
  width: 100%;
  padding: 12px;
  background: linear-gradient(to top, rgb(0 0 0 / 0.7), transparent);
  color: #fff;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}
@media (prefers-reduced-motion: reduce) {
  .masonry__tile {
    transition: none;
  }
  .masonry__tile:hover,
  .masonry__tile:hover img {
    transform: none;
  }
  .masonry__tile img {
    transition: none;
  }
}`,
    js: `// Mosaico: os blocos entram um depois do outro (Web Animations API, sem biblioteca).
const options = {
  columns: ${columns}, // número de colunas
  gap: ${gap}, // px entre os blocos
  stagger: ${Number(p.stagger ?? 0.06) * 1000}, // ms entre um bloco e o próximo
  duration: ${t.duration}, // ms de cada bloco (e da subida ao passar o mouse)
  easing: '${EASE_IN_OUT}',
}

function playMasonry(list, opts = options) {
  list.style.setProperty('--masonry-columns', String(opts.columns))
  list.style.setProperty('--masonry-gap', opts.gap + 'px')
  list.style.setProperty('--masonry-duration', opts.duration + 'ms')
  // Movimento reduzido: os blocos simplesmente estão lá.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return []
  return [...list.children].map((tile, i) =>
    tile.animate(
      [
        { opacity: 0, transform: 'translateY(24px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: opts.duration, delay: i * opts.stagger, easing: opts.easing, fill: 'backwards' },
    ),
  )
}

document.querySelectorAll('[data-masonry]').forEach((list) => playMasonry(list))

// Botão "Repetir" do exemplo (opcional): os blocos entram de novo.
document.querySelector('[data-masonry-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-masonry]').forEach((list) => playMasonry(list))
})
`,
  }
}
