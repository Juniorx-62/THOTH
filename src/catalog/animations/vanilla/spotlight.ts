import type { VanillaPort } from '../../types'

const ITEMS = ['Prévias automáticas', 'Funções na nuvem', 'Análises', 'Registro de auditoria']

/**
 * Holofote em HTML, CSS e JavaScript puro (porte de Spotlight.tsx): uma luz só segue o ponteiro sobre a grade
 * inteira e cada cartão mostra a parte dela que o alcança. Com o ponteiro entre os cartões, todos brilham, o
 * mais perto mais forte, e as bordas pegam a luz primeiro. O pointermove só atualiza variáveis CSS (--x e --y
 * de cada cartão), suavizadas quadro a quadro. Com movimento reduzido, a luz vai direto ao ponteiro e aparece
 * e some na hora.
 */
export const spotlightPort: VanillaPort = (p, t) => ({
  html: `<div class="spotlight" data-spotlight>
${ITEMS.map((title) => `  <div class="spotlight__card">
    <span class="spotlight__glow" aria-hidden="true"></span>
    <span class="spotlight__edge" aria-hidden="true"></span>
    <span class="spotlight__title">${title}</span>
  </div>`).join('\n')}
</div>`,
  css: `.spotlight {
  --size: ${Number(p.size ?? 220)}px;
  --glow: color-mix(in oklab, #e6d800 ${Number(p.intensity ?? 28)}%, transparent);
  --edge: color-mix(in oklab, #e6d800 ${Math.min(100, Number(p.intensity ?? 28) * 2.5)}%, transparent);
  --glow-duration: ${t.duration}ms;
  /* Duas colunas quando cabem (até 21rem), uma em celulares pequenos: nenhum título quebra no meio da palavra. */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  justify-items: center;
  gap: 12px;
  width: 100%;
  max-width: 21rem;
  position: relative;
  font-family: system-ui, sans-serif;
}
/* Área invisível de 64 px em volta da grade: a luz já começa a acender os cartões antes de o ponteiro chegar neles. */
.spotlight::before {
  content: '';
  position: absolute;
  inset: -64px;
}
.spotlight__card {
  position: relative;
  width: 160px;
  max-width: 100%;
  height: 96px;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #404040;
  border-radius: 12px;
  background: #1c1c1c;
}
.spotlight__glow,
.spotlight__edge {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--glow-duration) cubic-bezier(0, 0, 0.2, 1);
}
/* A luz no cartão. */
.spotlight__glow {
  inset: 0;
  border-radius: 11px;
  background: radial-gradient(var(--size) circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%);
}
/* A mesma luz só na borda (máscara de 1 px sobre a borda do cartão), mais forte. */
.spotlight__edge {
  inset: -1px;
  border: 1px solid transparent;
  border-radius: inherit;
  background: radial-gradient(calc(var(--size) * 1.2) circle at var(--x, 50%) var(--y, 50%), var(--edge), transparent 70%) border-box;
  mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
.spotlight:hover .spotlight__glow,
.spotlight:hover .spotlight__edge {
  opacity: 1;
}
.spotlight__title {
  position: relative;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: break-word;
  color: #fafafa;
}
@media (prefers-reduced-motion: reduce) {
  .spotlight__glow,
  .spotlight__edge {
    transition: none;
  }
}`,
  js: `// Holofote: uma luz segue o ponteiro sobre a grade; cada cartão recebe a posição dela em variáveis CSS.
const options = {
  size: ${Number(p.size ?? 220)}, // px do brilho
  intensity: ${Number(p.intensity ?? 28)}, // % da cor de destaque no brilho
  duration: ${t.duration}, // ms para o brilho aparecer e sumir
}

/** Quanto do caminho até o ponteiro a luz anda a cada quadro: menor é mais suave e mais lento. */
const FOLLOW = 0.18

function spotlight(grid, opts = options) {
  grid.style.setProperty('--size', opts.size + 'px')
  grid.style.setProperty('--glow', 'color-mix(in oklab, #e6d800 ' + opts.intensity + '%, transparent)')
  grid.style.setProperty('--edge', 'color-mix(in oklab, #e6d800 ' + Math.min(100, opts.intensity * 2.5) + '%, transparent)')
  grid.style.setProperty('--glow-duration', opts.duration + 'ms')
  const cards = [...grid.querySelectorAll('.spotlight__card')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let target = null
  let light = null
  let frame = 0

  // A posição da luz dentro de cada cartão, nos pixels do próprio cartão (mesmo num contêiner reduzido).
  const paint = (x, y) => cards.forEach((card) => {
    const r = card.getBoundingClientRect()
    const k = r.width / (card.offsetWidth || r.width) || 1
    card.style.setProperty('--x', (x - r.left) / k + 'px')
    card.style.setProperty('--y', (y - r.top) / k + 'px')
  })

  const tick = () => {
    if (!target || !light) return
    light.x += (target.x - light.x) * FOLLOW
    light.y += (target.y - light.y) * FOLLOW
    paint(light.x, light.y)
    frame = Math.abs(target.x - light.x) + Math.abs(target.y - light.y) > 0.5 ? requestAnimationFrame(tick) : 0
  }

  grid.addEventListener('pointermove', (e) => {
    target = { x: e.clientX, y: e.clientY }
    // Ao entrar, ou com movimento reduzido: a luz começa onde o ponteiro está.
    if (!light || reduce.matches) {
      light = { ...target }
      paint(target.x, target.y)
      return
    }
    if (!frame) frame = requestAnimationFrame(tick)
  })
  grid.addEventListener('pointerleave', () => {
    // A luz some onde está; na próxima entrada começa de novo no ponteiro.
    target = light = null
    cancelAnimationFrame(frame)
    frame = 0
  })
}

document.querySelectorAll('[data-spotlight]').forEach((grid) => spotlight(grid))
`,
})
