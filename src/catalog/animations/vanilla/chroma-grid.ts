import type { VanillaPort } from '../../types'
import { TONES } from './tones'

const CARDS = [
  { name: 'Ana Duarte', role: 'Design de produto', photo: '/fotos/premium/retrato-ana.webp', tone: TONES['chart-1'] },
  { name: 'Caio Ferraz', role: 'Engenharia', photo: '/fotos/premium/retrato-caio.webp', tone: TONES['chart-2'] },
  { name: 'Clara Moreira', role: 'Pesquisa', photo: '/fotos/premium/retrato-clara.webp', tone: TONES['chart-3'] },
  { name: 'Leo Rangel', role: 'Dados', photo: '/fotos/premium/retrato-leo.webp', tone: TONES['chart-4'] },
  { name: 'Bia Prado', role: 'Conteúdo', photo: '/fotos/premium/retrato-bia.webp', tone: TONES['chart-5'] },
  { name: 'Rafael Nogueira', role: 'Suporte', photo: '/fotos/premium/retrato-rafael.webp', tone: TONES['chart-1'] },
]

/**
 * Grade cromática em HTML, CSS e JavaScript puro (porte de ChromaGrid.tsx): os cartões ficam sem cor, menos num
 * círculo suave que segue o mouse. A grade é desenhada duas vezes: uma cópia em tons de cinza embaixo (filtro
 * fixo) e a colorida em cima, revelada por uma máscara radial cujo centro segue o ponteiro por duas variáveis CSS.
 * Só a primeira cópia é lida por leitores de tela. Sem mouse, ou com movimento reduzido, tudo aparece colorido.
 */
export const chromaGridPort: VanillaPort = (p) => {
  const count = Math.max(1, Math.min(6, Math.round(Number(p.count ?? 6))))
  const grid = () => `<ul class="chroma-grid__grid">
${CARDS.slice(0, count).map((c) => `      <li class="chroma-grid__card" style="--tone: ${c.tone}">
        <img src="${c.photo}" alt="" width="48" height="48" loading="lazy" decoding="async" draggable="false">
        <p class="chroma-grid__name">${c.name}</p>
        <p class="chroma-grid__role">${c.role}</p>
      </li>`).join('\n')}
    </ul>`
  return {
    html: `<div class="chroma-grid" data-chroma-grid style="--r: ${Number(p.radius ?? 160)}px">
  <div class="chroma-grid__gray">
    ${grid()}
  </div>
  <div class="chroma-grid__color" aria-hidden="true" inert>
    ${grid()}
  </div>
</div>`,
    css: `.chroma-grid {
  position: relative;
  box-sizing: border-box;
  width: min(560px, 100%);
  max-width: 100%;
  padding: 12px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
  container-type: inline-size;
}
.chroma-grid__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
@container (min-width: 28rem) {
  .chroma-grid__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
.chroma-grid__card {
  padding: 12px;
  border: 1px solid var(--tone);
  border-radius: 12px;
  background: #2a2a2a linear-gradient(160deg, color-mix(in oklab, var(--tone) 35%, transparent), transparent 60%);
}
.chroma-grid__card img {
  display: block;
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--tone);
}
.chroma-grid__name {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: #f6f6f0;
}
.chroma-grid__role {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: #bdbdb6;
}
.chroma-grid__gray {
  filter: grayscale(1);
}
.chroma-grid__color {
  --mask: radial-gradient(circle var(--r) at var(--x, -999px) var(--y, -999px), #000 0, #000 20%, transparent 75%);
  position: absolute;
  inset: 12px;
  opacity: 0;
  pointer-events: none;
  -webkit-mask-image: var(--mask);
  mask-image: var(--mask);
  transition: opacity 300ms;
}
.chroma-grid[data-active] .chroma-grid__color {
  opacity: 1;
}
/* No toque não há ponteiro para seguir, e com movimento reduzido nada acompanha o mouse: tudo colorido. */
@media (pointer: coarse), (prefers-reduced-motion: reduce) {
  .chroma-grid__gray { filter: none; }
  .chroma-grid__color { display: none; }
}`,
    js: `// Grade cromática: a cor floresce num círculo em volta do mouse (máscara radial, sem biblioteca).
const options = {
  radius: ${Number(p.radius ?? 160)}, // px do círculo colorido
  count: ${count}, // cartões na grade (de 1 a 6; o HTML já sai com eles)
}

function chromaGrid(box, opts = options) {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  box.style.setProperty('--r', opts.radius + 'px')
  box.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return
    const r = box.getBoundingClientRect()
    const k = r.width / (box.offsetWidth || r.width) // a caixa pode estar escalada
    // A cópia colorida começa 12 px para dentro (o padding): o centro da máscara desconta isso.
    box.style.setProperty('--x', (e.clientX - r.left) / k - 12 + 'px')
    box.style.setProperty('--y', (e.clientY - r.top) / k - 12 + 'px')
    box.dataset.active = ''
  })
  box.addEventListener('pointerleave', () => delete box.dataset.active)
}

document.querySelectorAll('[data-chroma-grid]').forEach((box) => chromaGrid(box))
`,
  }
}
