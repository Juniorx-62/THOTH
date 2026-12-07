import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Rastro de letras em HTML, CSS e JavaScript puro (porte de TextTrail.tsx): o texto segue o ponteiro pela área. Na
 * corrente, cada letra persegue a da frente; no carimbo, cópias da palavra ficam no caminho e encolhem até sumir
 * (Web Animations API). Só transform é escrito, direto no estilo, e o laço de quadros só roda enquanto as letras
 * ainda se aproximam. O rastro é enfeite, escondido dos leitores de tela; com movimento reduzido, ou no toque, ele
 * não aparece.
 */
export const textTrailPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'olá')
  const mode = p.mode === 'stamp' ? 'stamp' : 'chain'
  const letters = mode === 'chain' ? [...text] : []
  return {
    html: `<div class="text-trail" data-text-trail>
  <p class="text-trail__title">Passe o mouse por aqui</p>
  <div class="text-trail__layer" aria-hidden="true">
${letters.map((ch) => `    <span class="text-trail__letter">${escape(ch)}</span>`).join('\n')}
  </div>
</div>`,
    css: `.text-trail {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: min(560px, 100%);
  max-width: 100%;
  height: 256px;
  overflow: hidden;
  touch-action: pan-y;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.text-trail__title {
  margin: 0;
  padding: 0 16px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 600;
  letter-spacing: -0.025em;
  text-align: center;
  color: #f6f6f0;
  user-select: none;
}
.text-trail__layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 200ms;
}
.text-trail__letter,
.text-trail__stamp {
  position: absolute;
  top: 0;
  left: 0;
  font-weight: 600;
  color: #fff21a;
  white-space: nowrap;
}
.text-trail__letter { font-size: 24px; transform: translate(-100px, -100px); will-change: transform; }
.text-trail__stamp { font-size: 20px; }
@media (prefers-reduced-motion: reduce) {
  .text-trail__layer { display: none; }
}`,
    js: `// Rastro de letras: as letras seguem o mouse em corrente, ou ficam carimbadas no caminho (sem biblioteca).
const options = {
  text: ${JSON.stringify(text)}, // texto ou emoji (na corrente, o HTML já sai com uma letra por elemento)
  mode: '${mode}', // 'chain' (corrente) ou 'stamp' (carimbo)
  spacing: ${Number(p.spacing ?? 26)}, // px entre as cópias
}

function textTrail(area, opts = options) {
  const layer = area.querySelector('.text-trail__layer')
  const letters = [...layer.children]
  const pos = letters.map(() => ({ x: -100, y: -100 }))
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  let target = null
  let last = null
  let frame = 0

  // Corrente: cada letra se aproxima da que vai à frente, guardando o espaço entre elas.
  function tick() {
    let moving = false
    pos.forEach((p, i) => {
      const lead = i === 0 ? target : pos[i - 1]
      const dx = lead.x - p.x
      const dy = lead.y - p.y
      const d = Math.hypot(dx, dy)
      const gap = i === 0 ? 0 : opts.spacing
      if (d > gap + 0.5) {
        p.x += (dx / d) * (d - gap) * 0.35
        p.y += (dy / d) * (d - gap) * 0.35
        moving = true
      }
      letters[i].style.transform = 'translate(' + p.x.toFixed(1) + 'px, ' + p.y.toFixed(1) + 'px) translate(-50%, -50%)'
    })
    frame = moving && target ? requestAnimationFrame(tick) : 0
  }

  function stamp(p) {
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < opts.spacing * 2) return
    last = p
    const el = document.createElement('span')
    el.className = 'text-trail__stamp'
    el.textContent = opts.text
    el.style.transform = 'translate(' + p.x + 'px, ' + p.y + 'px) translate(-50%, -50%)'
    layer.appendChild(el)
    el.animate([{ scale: 0.6, opacity: 0 }, { scale: 1.1, opacity: 1, offset: 0.2 }, { scale: 0.4, opacity: 0 }], { duration: 900, easing: 'ease-out' })
      .finished.then(() => el.remove(), () => el.remove())
  }

  area.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return
    const r = area.getBoundingClientRect()
    const k = r.width / (area.offsetWidth || r.width) // a área pode estar escalada
    const p = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
    layer.style.opacity = '1'
    target = p
    if (opts.mode === 'stamp') stamp(p)
    else if (!frame) frame = requestAnimationFrame(tick)
  })
  area.addEventListener('pointerleave', () => {
    target = null
    last = null
    if (opts.mode === 'chain') layer.style.opacity = '0'
  })
}

document.querySelectorAll('[data-text-trail]').forEach((area) => textTrail(area))
`,
  }
}
