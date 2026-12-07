import type { VanillaPort } from '../../types'

const BARS = [38, 52, 44, 66, 58, 74, 62, 84, 70, 92, 78, 100]
const STOCK = [
  { name: 'Pão francês', pct: 82, low: false },
  { name: 'Café em grãos', pct: 14, low: true },
]
const TEAM = ['/fotos/pessoas/ana.webp', '/fotos/pessoas/rafael.webp', '/fotos/pessoas/beatriz.webp', '/fotos/pessoas/diego.webp']

/**
 * Bento mágico em HTML, CSS e JavaScript puro (porte de MagicBento.tsx): a borda dos blocos acende onde o mouse
 * está e um brilho suave clareia o bloco sob ele. Cada bloco guarda a posição do ponteiro em duas variáveis CSS
 * (--mx e --my); um anel com máscara mostra o brilho só na borda. É enfeite sobre conteúdo comum: sem mouse, ou com
 * movimento reduzido, os blocos ficam com a borda normal.
 */
export const magicBentoPort: VanillaPort = (p) => {
  const glow = Number(p.glow ?? 220)
  const strength = Number(p.strength ?? 0.8)
  const layers = `<span class="magic-bento__spot" aria-hidden="true"></span><span class="magic-bento__ring" aria-hidden="true"></span>`
  return {
    html: `<div class="magic-bento" data-magic-bento style="--glow: ${glow}px; --spot: ${Math.round(strength * 18)}%; --edge: ${Math.round(strength * 100)}%">
  <div class="magic-bento__grid">
    <div class="magic-bento__tile magic-bento__tile--sales" data-tile>
      ${layers}
      <div class="magic-bento__row">
        <div>
          <h3 class="magic-bento__label">Vendas de hoje</h3>
          <p class="magic-bento__big">R$ 12.480</p>
        </div>
        <span class="magic-bento__badge">+18%</span>
      </div>
      <div class="magic-bento__bars">
${BARS.map((h) => `        <span style="height: ${h}%"></span>`).join('\n')}
      </div>
      <p class="magic-bento__note">184 pedidos desde as 6h</p>
    </div>
    <div class="magic-bento__tile" data-tile>
      ${layers}
      <h3 class="magic-bento__label">Equipe online</h3>
      <div class="magic-bento__row magic-bento__row--center">
        <span class="magic-bento__faces">
${TEAM.map((src) => `          <img src="${src}" alt="" width="28" height="28" loading="lazy" decoding="async" draggable="false">`).join('\n')}
        </span>
        <span class="magic-bento__count">12</span>
      </div>
    </div>
    <div class="magic-bento__tile" data-tile>
      ${layers}
      <h3 class="magic-bento__label">Estoque</h3>
      <ul class="magic-bento__stock">
${STOCK.map((s) => `        <li>
          <span class="magic-bento__stock-name">${s.name}<span${s.low ? ' class="magic-bento__low"' : ''}>${s.pct}%</span></span>
          <span class="magic-bento__meter"><span style="width: ${s.pct}%"${s.low ? ' class="magic-bento__meter-low"' : ''}></span></span>
        </li>`).join('\n')}
      </ul>
    </div>
    <div class="magic-bento__tile magic-bento__tile--wide" data-tile>
      ${layers}
      <div class="magic-bento__row">
        <div>
          <h3 class="magic-bento__label">Relatório semanal</h3>
          <p class="magic-bento__sub">Enviado toda segunda, às 8h</p>
        </div>
        <span class="magic-bento__pill">Agendado</span>
      </div>
      <svg viewBox="0 0 200 28" class="magic-bento__line" fill="none" aria-hidden="true">
        <path d="M0 22 L25 16 L50 19 L75 9 L100 13 L125 6 L150 10 L175 3 L200 7" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      </svg>
    </div>
  </div>
</div>`,
    css: `.magic-bento {
  box-sizing: border-box;
  width: min(640px, 100%);
  max-width: 100%;
  padding: 12px;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
  container-type: inline-size;
}
.magic-bento__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
@container (min-width: 32rem) {
  .magic-bento__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); }
  .magic-bento__tile--sales { grid-row: span 2; }
}
.magic-bento__tile {
  --mx: -999px;
  --my: -999px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  min-height: 96px;
  padding: 14px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #2a2a2a;
}
.magic-bento__tile > :not(.magic-bento__spot, .magic-bento__ring) { position: relative; }
.magic-bento__tile--sales,
.magic-bento__tile--wide { grid-column: span 2; }
.magic-bento__spot,
.magic-bento__ring {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 300ms;
}
.magic-bento__spot {
  background: radial-gradient(var(--glow) circle at var(--mx) var(--my), color-mix(in oklab, #fff21a var(--spot), transparent), transparent 70%);
}
.magic-bento__ring {
  padding: 1px;
  border-radius: 16px;
  background: radial-gradient(var(--glow) circle at var(--mx) var(--my), color-mix(in oklab, #fff21a var(--edge), transparent), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.magic-bento__tile:hover .magic-bento__spot,
.magic-bento__tile:hover .magic-bento__ring { opacity: 1; }
.magic-bento__row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.magic-bento__row--center { align-items: center; }
.magic-bento__label { margin: 0; font-size: 12px; line-height: 16px; font-weight: 500; color: #bdbdb6; }
.magic-bento__big { margin: 4px 0 0; font-size: 30px; line-height: 1; font-weight: 600; letter-spacing: -0.025em; color: #f6f6f0; font-variant-numeric: tabular-nums; }
.magic-bento__sub { margin: 4px 0 0; font-size: 14px; line-height: 20px; font-weight: 600; color: #f6f6f0; }
.magic-bento__badge { padding: 2px 8px; border-radius: 999px; background: color-mix(in oklab, #5cc48f 15%, transparent); color: #5cc48f; font-size: 11px; font-weight: 600; }
.magic-bento__pill { padding: 2px 8px; border: 1px solid #7a7a7a; border-radius: 999px; color: #bdbdb6; font-size: 11px; white-space: nowrap; }
.magic-bento__bars { display: flex; align-items: flex-end; gap: 6px; height: 64px; }
.magic-bento__bars span { flex: 1; border-radius: 2px; background: linear-gradient(to top, color-mix(in oklab, #fff21a 30%, transparent), color-mix(in oklab, #fff21a 80%, transparent)); }
.magic-bento__note { margin: 0; font-size: 11px; color: #9a9a94; }
.magic-bento__faces { display: flex; }
.magic-bento__faces img { width: 28px; height: 28px; margin-left: -8px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 2px #2a2a2a; }
.magic-bento__faces img:first-child { margin-left: 0; }
.magic-bento__count { font-size: 18px; font-weight: 600; color: #f6f6f0; font-variant-numeric: tabular-nums; }
.magic-bento__stock { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
.magic-bento__stock li { display: flex; flex-direction: column; gap: 2px; }
.magic-bento__stock-name { display: flex; justify-content: space-between; font-size: 11px; color: #9a9a94; }
.magic-bento__low { color: #ff9a3d; }
.magic-bento__meter { display: block; height: 4px; border-radius: 999px; background: #333; }
.magic-bento__meter span { display: block; height: 100%; border-radius: 999px; background: #fff21a; }
.magic-bento__meter .magic-bento__meter-low { background: #ff9a3d; }
.magic-bento__line { width: 100%; height: 28px; color: #fff21a; }
/* Sem mouse para seguir, ou com movimento reduzido, os blocos ficam com a borda normal. */
@media (hover: none), (prefers-reduced-motion: reduce) {
  .magic-bento__spot, .magic-bento__ring { display: none; }
}`,
    js: `// Bento mágico: a borda acende perto do mouse e o bloco sob ele clareia (variáveis CSS, sem biblioteca).
const options = {
  glow: ${glow}, // px do raio do brilho
  strength: ${strength}, // de 0 a 1: brilho da borda (o de dentro é 18% disso)
}

function magicBento(grid, opts = options) {
  const tiles = [...grid.querySelectorAll('[data-tile]')]
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  grid.style.setProperty('--glow', opts.glow + 'px')
  grid.style.setProperty('--spot', Math.round(opts.strength * 18) + '%')
  grid.style.setProperty('--edge', Math.round(opts.strength * 100) + '%')
  grid.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return
    tiles.forEach((tile) => {
      const r = tile.getBoundingClientRect()
      const k = r.width / (tile.offsetWidth || r.width) // a grade pode estar escalada
      tile.style.setProperty('--mx', (e.clientX - r.left) / k + 'px')
      tile.style.setProperty('--my', (e.clientY - r.top) / k + 'px')
    })
  })
}

document.querySelectorAll('[data-magic-bento]').forEach((grid) => magicBento(grid))
`,
  }
}
