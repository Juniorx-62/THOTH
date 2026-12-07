import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

/**
 * Foco nas palavras em HTML, CSS e JavaScript puro (porte de FocusWords.tsx): as palavras ficam desfocadas e
 * uma moldura de quatro cantos passa de uma para a outra, trazendo cada uma para o foco. Passa sozinha e, com
 * o mouse em cima, o foco vai para a palavra mais perto dele. A moldura desliza com uma mola (rigidez 320,
 * amortecimento 30, como no React). Com movimento reduzido, nada fica desfocado e a moldura pula em vez de
 * deslizar.
 */
export const focusWordsPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'Foco no que importa')
  const words = text.split(/\s+/).filter(Boolean)
  return {
    html: `<div class="focus-words" data-focus-words>
  <p class="focus-words__sentence">
    <span class="focus-words__sr">${escapeHtml(text)}</span>
${words.map((w, i) => `    <span class="focus-words__word${i === 0 ? ' is-active' : ''}" aria-hidden="true">${escapeHtml(w)}</span>`).join('\n')}
    <span class="focus-words__frame" aria-hidden="true">
      <span></span><span></span><span></span><span></span>
    </span>
  </p>
</div>`,
    css: `.focus-words {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 176px;
  --focus-blur: ${Number(p.blur ?? 4)}px;
}
.focus-words__sentence {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 16px;
  margin: 0;
  font: 600 30px/36px system-ui, sans-serif;
  letter-spacing: -0.025em;
  color: #fafafa;
  user-select: none;
}
${srOnlyCss('.focus-words__sr')}
.focus-words__word {
  position: relative;
  padding: 0 4px;
  filter: blur(var(--focus-blur));
  opacity: 0.55;
  transition: filter 0.4s, opacity 0.4s;
}
.focus-words__word.is-active {
  filter: blur(0);
  opacity: 1;
}
.focus-words__frame {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}
.focus-words__frame span {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 0 solid #e6d800;
}
.focus-words__frame span:nth-child(1) { top: 0; left: 0; border-top-width: 2px; border-left-width: 2px; }
.focus-words__frame span:nth-child(2) { top: 0; right: 0; border-top-width: 2px; border-right-width: 2px; }
.focus-words__frame span:nth-child(3) { bottom: 0; left: 0; border-bottom-width: 2px; border-left-width: 2px; }
.focus-words__frame span:nth-child(4) { bottom: 0; right: 0; border-bottom-width: 2px; border-right-width: 2px; }
@media (prefers-reduced-motion: reduce) {
  .focus-words__word {
    filter: none;
    transition: none;
  }
}`,
    js: `// Foco nas palavras: a moldura passa de palavra em palavra e segue o mouse (sem biblioteca).
const options = {
  interval: ${Number(p.interval ?? 1200)}, // ms em cada palavra
  manual: ${Boolean(p.manual)}, // true: só com o mouse, não passa sozinho
  spring: { stiffness: 320, damping: 30, mass: 1 },
}

function focusWords(root, opts = options) {
  const sentence = root.querySelector('.focus-words__sentence')
  const words = [...root.querySelectorAll('.focus-words__word')]
  const frame = root.querySelector('.focus-words__frame')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let active = 0
  let inside = false
  // A moldura: posição e tamanho atuais (pos), velocidade (vel) e destino (goal).
  const keys = ['x', 'y', 'w', 'h']
  const pos = { x: 0, y: 0, w: 0, h: 0 }
  const vel = { x: 0, y: 0, w: 0, h: 0 }
  const goal = { x: 0, y: 0, w: 0, h: 0 }
  let raf = 0
  let last = 0

  const paint = () => {
    frame.style.left = pos.x.toFixed(2) + 'px'
    frame.style.top = pos.y.toFixed(2) + 'px'
    frame.style.width = pos.w.toFixed(2) + 'px'
    frame.style.height = pos.h.toFixed(2) + 'px'
  }
  // Um passo da mola por quadro: força = -rigidez × distância - amortecimento × velocidade.
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { stiffness, damping, mass } = opts.spring
    let resting = true
    for (const k of keys) {
      vel[k] += ((-stiffness * (pos[k] - goal[k]) - damping * vel[k]) / mass) * dt
      pos[k] += vel[k] * dt
      if (Math.abs(pos[k] - goal[k]) > 0.05 || Math.abs(vel[k]) > 0.05) resting = false
    }
    if (resting) {
      for (const k of keys) (pos[k] = goal[k]), (vel[k] = 0)
      raf = 0
      paint()
      return
    }
    paint()
    raf = requestAnimationFrame(step)
  }
  // Mede a palavra em foco; com "jump" (primeira vez ou movimento reduzido), a moldura pula.
  const measure = (jump) => {
    const el = words[active]
    if (!el) return
    goal.x = el.offsetLeft - 6
    goal.y = el.offsetTop - 4
    goal.w = el.offsetWidth + 12
    goal.h = el.offsetHeight + 8
    if (jump || reduce.matches) {
      cancelAnimationFrame(raf)
      raf = 0
      for (const k of keys) (pos[k] = goal[k]), (vel[k] = 0)
      paint()
      return
    }
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(step)
    }
  }
  const focus = (i) => {
    if (i === active) return
    words[active].classList.remove('is-active')
    active = i
    words[active].classList.add('is-active')
    measure(false)
  }

  measure(true)
  new ResizeObserver(() => measure(true)).observe(sentence)
  if (!opts.manual && words.length > 1) {
    setInterval(() => {
      if (!inside) focus((active + 1) % words.length)
    }, opts.interval)
  }

  // O foco vai para a palavra mais perto do mouse (a distância vertical pesa o dobro).
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const r = sentence.getBoundingClientRect()
    const k = r.width / (sentence.offsetWidth || r.width)
    const x = (e.clientX - r.left) / k
    const y = (e.clientY - r.top) / k
    inside = true
    let best = 0
    let near = Infinity
    words.forEach((w, i) => {
      const d = Math.hypot(x - (w.offsetLeft + w.offsetWidth / 2), (y - (w.offsetTop + w.offsetHeight / 2)) * 2)
      if (d < near) {
        near = d
        best = i
      }
    })
    focus(best)
  })
  root.addEventListener('pointerleave', () => (inside = false))
}

document.querySelectorAll('[data-focus-words]').forEach((root) => focusWords(root))
`,
  }
}
