import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Letras reativas em HTML, CSS e JavaScript puro (porte de ReactiveLetters.tsx): as letras perto do cursor ficam
 * mais grossas e sobem (ou crescem, no efeito Ampliar), inclinando-se um pouco para longe dele, e voltam ao lugar
 * com uma aproximação exponencial estável. Cada letra muda só por transform e font-weight; o laço para quando
 * tudo está no lugar. O peso precisa de uma fonte variável: o React usa a Geist; aqui vale a fonte variável do
 * sistema (Segoe UI Variable, SF Pro), ou a Geist se você a carregar. Leitores de tela recebem o texto normal. Com
 * movimento reduzido, as letras só mudam de peso.
 */
export const reactiveLettersPort: VanillaPort = (p) => {
  const text = String(p.text ?? 'Tipografia viva')
  const words = text
    .split(' ')
    .map((word) => `<span class="reactive-letters__word">${[...word].map((ch) => `<span class="reactive-letters__ch">${escape(ch)}</span>`).join('')}</span>`)
    .join(' ')
  return {
    html: `<p class="reactive-letters" data-reactive-letters>
  <span class="reactive-letters__sr">${escape(text)}</span>
  <span aria-hidden="true">${words}</span>
</p>`,
    css: `.reactive-letters {
  position: relative;
  margin: 0;
  padding: 32px 24px;
  font-family: 'Geist', 'Segoe UI Variable Display', 'Segoe UI Variable', system-ui, sans-serif;
  font-size: clamp(30px, 6vw, 36px);
  font-weight: 300;
  line-height: 1.25;
  letter-spacing: -0.02em;
  text-align: center;
  color: #f6f6f0;
  cursor: default;
  touch-action: pan-y;
  user-select: none;
}
.reactive-letters__word {
  display: inline-block;
  white-space: nowrap;
}
.reactive-letters__ch {
  display: inline-block;
  will-change: transform;
}
.reactive-letters__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}`,
    js: `// Letras reativas: as letras perto do cursor engrossam e sobem, depois voltam ao lugar (sem biblioteca).
const options = {
  radius: ${Number(p.radius ?? 120)}, // px de alcance do cursor
  lift: ${Number(p.lift ?? 10)}, // px que as letras mais próximas sobem
  weight: ${Boolean(p.weight ?? true)}, // engrossar perto do cursor (fonte variável)
  effect: '${p.effect === 'grow' ? 'grow' : 'lift'}', // 'lift' sobe as letras; 'grow' as amplia como uma lente
  light: 300, // peso longe do cursor
  heavy: 820, // peso bem embaixo dele
}

function reactiveLetters(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const letters = [...root.querySelectorAll('.reactive-letters__ch')]
  let centres = []
  const state = letters.map(() => ({ x: 0, y: 0, w: 0 }))
  let pointer = null
  let frame = 0
  let last = 0
  let visible = true

  // O centro de repouso de cada letra, nos pixels do próprio título.
  const measure = () => {
    centres = letters.map((l) => ({ x: l.offsetLeft + l.offsetWidth / 2, y: l.offsetTop + l.offsetHeight / 2 }))
  }

  const tick = (now) => {
    const still = reduce.matches
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    // Aproximação exponencial: estável com qualquer duração de quadro.
    const ease = still ? 1 : 1 - Math.exp(-dt * 12)
    const R = opts.radius
    const L = opts.lift
    const grow = opts.effect === 'grow'
    let moving = false
    letters.forEach((el, i) => {
      const c = centres[i]
      const st = state[i]
      let gx = 0
      let gy = 0
      let gw = 0
      if (pointer) {
        const dx = c.x - pointer.x
        const dy = c.y - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < R) {
          const f = 1 - d / R
          gw = f * f * (3 - 2 * f) // smoothstep
          // Movimento reduzido: as letras só mudam de peso, não se movem.
          if (!still && d > 0.01) {
            gx = (dx / d) * L * gw * 0.35
            gy = -L * gw
          }
        }
      }
      const tw = opts.weight || grow ? gw : 0
      st.x += (gx - st.x) * ease
      st.y += (gy - st.y) * ease
      st.w += (tw - st.w) * ease
      if (Math.abs(gx - st.x) + Math.abs(gy - st.y) > 0.05 || Math.abs(tw - st.w) > 0.002) moving = true
      el.style.transform = grow && !still ? 'scale(' + (1 + st.w * 0.45).toFixed(3) + ')' : 'translate(' + st.x.toFixed(2) + 'px, ' + st.y.toFixed(2) + 'px)'
      el.style.fontWeight = String(Math.round(opts.light + (opts.heavy - opts.light) * (opts.weight ? st.w : 0)))
    })
    if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick)
    else frame = last = 0
  }
  const wake = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const track = (e) => {
    const r = root.getBoundingClientRect()
    const scale = r.width / root.offsetWidth || 1
    pointer = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
    wake()
  }
  const leave = () => {
    pointer = null
    wake()
  }
  root.addEventListener('pointermove', track)
  root.addEventListener('pointerdown', track)
  root.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && leave())
  root.addEventListener('pointerleave', leave)
  root.addEventListener('pointercancel', leave)

  measure()
  // Mede de novo quando o layout muda (largura, fonte carregada).
  new ResizeObserver(measure).observe(root)
  document.fonts?.ready.then(measure).catch(() => {})
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
  }).observe(root)
  document.addEventListener('visibilitychange', () => !document.hidden && wake())
}

document.querySelectorAll('[data-reactive-letters]').forEach((el) => reactiveLetters(el))
`,
  }
}
