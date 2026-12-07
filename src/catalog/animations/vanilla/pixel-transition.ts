import type { VanillaPort } from '../../types'

/**
 * Transição em pixels em HTML, CSS e JavaScript puro (porte de PixelTransition.tsx): ao passar o mouse, focar pelo
 * teclado ou tocar, uma grade de pixels cobre o cartão em ordem espalhada (Web Animations API), o conteúdo troca
 * na metade do tempo e os pixels somem. É um botão com aria-pressed. Com movimento reduzido, as faces só se cruzam
 * num esmaecimento curto, sem grade.
 */
export const pixelTransitionPort: VanillaPort = (p, t) => {
  const grid = Math.max(2, Math.round(Number(p.grid ?? 8)))
  return {
    html: `<button type="button" class="pixel-transition" aria-pressed="false" data-pixel-transition>
  <span class="pixel-transition__face" data-face="front">
    <img src="/fotos/premium/relogio-escuro.webp" alt="Relógio de aço escuro sobre fundo preto" draggable="false" decoding="async">
    <span class="pixel-transition__shade" aria-hidden="true"></span>
    <span class="pixel-transition__caption">
      <span class="pixel-transition__eyebrow">Coleção 2027</span>
      <span class="pixel-transition__name">Relógio Aurora</span>
    </span>
  </span>
  <span class="pixel-transition__face pixel-transition__back" data-face="back" style="opacity: 0">
    <span class="pixel-transition__eyebrow pixel-transition__eyebrow--muted">Detalhes</span>
    <span class="pixel-transition__price">R$ 2.490</span>
    <span class="pixel-transition__text">Aço escovado, vidro de safira e 100 m de resistência à água.</span>
    <span class="pixel-transition__cta">Comprar agora</span>
  </span>
  <span class="pixel-transition__grid" aria-hidden="true" style="grid-template-columns: repeat(${grid}, 1fr)"></span>
</button>`,
    css: `.pixel-transition {
  position: relative;
  display: block;
  width: 240px;
  max-width: 100%;
  aspect-ratio: 4 / 5;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 24px;
  background: #2a2a2a;
  color: #f6f6f0;
  font: inherit;
  font-family: system-ui, sans-serif;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 0 0 1px rgb(246 246 240 / 0.1), 0 20px 25px -5px rgb(0 0 0 / 0.4), 0 8px 10px -6px rgb(0 0 0 / 0.4);
}
.pixel-transition:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 4px;
}
.pixel-transition__face {
  position: absolute;
  inset: 0;
  display: block;
}
.pixel-transition__face img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pixel-transition__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(0 0 0 / 0.8), rgb(0 0 0 / 0.1), transparent);
}
.pixel-transition__caption {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 20px;
  color: #fff;
}
.pixel-transition__eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgb(255 255 255 / 0.7);
}
.pixel-transition__eyebrow--muted {
  color: #bdbdb6;
}
.pixel-transition__name {
  display: block;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.pixel-transition__back {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 12px;
  box-sizing: border-box;
  padding: 20px;
  background: #2a2a2a;
}
.pixel-transition__price {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.025em;
  font-variant-numeric: tabular-nums;
}
.pixel-transition__text {
  font-size: 14px;
  color: #bdbdb6;
}
.pixel-transition__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border-radius: 999px;
  background: #fff21a;
  color: #141414;
  font-size: 14px;
  font-weight: 500;
}
.pixel-transition__grid {
  position: absolute;
  inset: 0;
  display: grid;
  pointer-events: none;
}
.pixel-transition__grid span {
  background: #fff21a;
  opacity: 0;
}`,
    js: `// Transição em pixels: a grade cobre o cartão em ordem espalhada e o conteúdo troca por baixo (Web Animations API).
const options = {
  grid: ${grid}, // pixels por lado da grade
  duration: ${t.duration}, // ms da troca inteira; o conteúdo troca na metade
}

// A mesma ordem espalhada em toda execução.
const turn = (i, n) => ((i * 7919) % n) / n

function pixelTransition(button, opts = options) {
  const front = button.querySelector('[data-face="front"]')
  const back = button.querySelector('[data-face="back"]')
  const layer = button.querySelector('.pixel-transition__grid')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const cells = opts.grid * opts.grid
  const half = opts.duration / 2
  layer.style.gridTemplateColumns = 'repeat(' + opts.grid + ', 1fr)'
  layer.replaceChildren(...Array.from({ length: cells }, () => document.createElement('span')))
  let on = false
  let timer = 0

  function show(face, fade) {
    const opacity = [face ? 0 : 1, face ? 1 : 0]
    ;[front, back].forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel())
      if (fade) el.animate([{ opacity: el.style.opacity || (i ? 0 : 1) }, { opacity: opacity[i] }], { duration: 200 })
      el.style.opacity = String(opacity[i])
    })
  }
  function set(next) {
    if (next === on) return
    on = next
    button.setAttribute('aria-pressed', String(on))
    clearTimeout(timer)
    if (reduce.matches) return show(on, true)
    timer = setTimeout(() => show(on, false), half)
    ;[...layer.children].forEach((cell, i) => {
      cell.getAnimations().forEach((a) => a.cancel())
      cell.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
        duration: half * 1.6,
        delay: turn(i, cells) * half * 0.8,
        fill: 'backwards',
      })
    })
  }

  button.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && set(true))
  button.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && set(false))
  button.addEventListener('focus', () => set(true))
  button.addEventListener('blur', () => set(false))
  // Toque e caneta alternam a face; o mouse já troca ao passar.
  button.addEventListener('click', (e) => e.detail > 0 && e.pointerType !== 'mouse' && set(!on))
}

document.querySelectorAll('[data-pixel-transition]').forEach((button) => pixelTransition(button))
`,
  }
}
