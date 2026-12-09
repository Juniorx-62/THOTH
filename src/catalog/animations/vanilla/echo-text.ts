import type { VanillaPort } from '../../types'
import { escapeHtml } from './html-text'

/**
 * Texto com eco em HTML, CSS e JavaScript puro (porte de EchoText.tsx): cópias fantasmas seguem a palavra com
 * atraso, cada uma mais apagada. Sem o mouse, os ecos desenham um oito devagar; com o mouse em cima, a palavra
 * se inclina para ele e os ecos vão atrás. Um só laço de quadros escreve as posições. Os ecos ficam escondidos
 * dos leitores de tela; com movimento reduzido, ficam empilhados sob a palavra, parados.
 */
export const echoTextPort: VanillaPort = (p) => {
  const text = escapeHtml(String(p.text ?? 'Eco'))
  const echoes = Math.max(0, Math.round(Number(p.echoes ?? 8)))
  // Do eco mais distante (atrás de tudo) ao mais próximo, como no React.
  const copies = Array.from({ length: echoes }, (_, k) => {
    const i = echoes - k
    return `  <span class="echo-text__echo" aria-hidden="true" data-echo="${i}" style="opacity: ${(0.6 * Math.pow(0.75, i - 1)).toFixed(3)}">${text}</span>`
  })
  return {
    html: `<div class="echo-text" data-echo-text>
${copies.join('\n')}
  <span class="echo-text__word" data-echo="0">${text}</span>
</div>`,
    css: `.echo-text {
  position: relative;
  display: grid;
  place-items: center;
  max-width: 100%;
  padding: 40px 48px;
  font: 600 clamp(48px, 9vw, 72px)/1 system-ui, sans-serif;
  letter-spacing: -0.025em;
  user-select: none;
}
.echo-text__echo {
  position: absolute;
  color: #e6d800;
}
.echo-text__word {
  position: relative;
  color: #fafafa;
}`,
    js: `// Texto com eco: cada cópia persegue a anterior, a palavra persegue o mouse (sem biblioteca).
const options = {
  offset: ${Number(p.offset ?? 28)}, // px até onde os ecos se afastam
}

function echoText(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  // Índice 0 é a palavra; 1, 2… são os ecos, do mais próximo ao mais distante.
  const els = [...root.querySelectorAll('[data-echo]')].sort((a, b) => a.dataset.echo - b.dataset.echo)
  const pos = els.map(() => ({ x: 0, y: 0 }))
  let target = null
  let frame = 0
  let t = 0
  let last = 0

  const tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    t += dt
    const o = opts.offset
    // Sem o mouse, um oito devagar.
    const goal = target ?? { x: Math.sin(t * 0.9) * o, y: Math.sin(t * 1.8) * o * 0.35 }
    pos.forEach((p, i) => {
      const lead = i === 0 ? goal : pos[i - 1]
      const k = 1 - Math.exp(-dt * (i === 0 ? 10 : 7))
      p.x += (lead.x - p.x) * k
      p.y += (lead.y - p.y) * k
      // A palavra só se inclina um pouco; os ecos vão mais longe.
      const f = i === 0 ? 0.4 : 1
      els[i].style.transform = 'translate(' + (p.x * f).toFixed(1) + 'px, ' + (p.y * f).toFixed(1) + 'px)'
    })
    frame = requestAnimationFrame(tick)
  }
  // Movimento reduzido: tudo empilhado e parado.
  const sync = () => {
    cancelAnimationFrame(frame)
    frame = 0
    last = 0
    if (reduce.matches) {
      pos.forEach((p) => ((p.x = 0), (p.y = 0)))
      els.forEach((el) => (el.style.transform = ''))
    } else frame = requestAnimationFrame(tick)
  }
  reduce.addEventListener('change', sync)
  sync()

  root.addEventListener('pointermove', (e) => {
    const r = root.getBoundingClientRect()
    const o = opts.offset
    target = { x: ((e.clientX - r.left) / r.width - 0.5) * 2 * o, y: ((e.clientY - r.top) / r.height - 0.5) * 2 * o }
  })
  root.addEventListener('pointerleave', () => (target = null))
}

document.querySelectorAll('[data-echo-text]').forEach((root) => echoText(root))
`,
  }
}
