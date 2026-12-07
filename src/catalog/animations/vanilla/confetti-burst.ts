import { PartyIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'
import { TONES } from './tones'

const COLORS = ['primary', 'accent', 'success', 'info', 'error', 'primary-emphasis'].map((k) => TONES[k])

/**
 * Confete em HTML, CSS e JavaScript puro (porte de ConfettiButton.tsx): peças de papel saltam do botão, giram e
 * caem com gravidade e resistência do ar. A trajetória de cada peça é calculada em 17 quadros-chave e tocada pela
 * Web Animations API, com elementos descartáveis. A mensagem sai numa região role="status" e some depois de
 * 2,6 s, para o próximo clique ser anunciado de novo. Com movimento reduzido, só a mensagem.
 */
export const confettiBurstPort: VanillaPort = (p, t) => ({
  html: `<div class="confetti" data-confetti>
  <button type="button" class="confetti__button">
    ${iconSvg(PartyIcon, 'confetti__icon')}
    Finalizar cadastro
  </button>
  <p class="confetti__message" role="status"></p>
  <div class="confetti__layer" aria-hidden="true"></div>
</div>`,
  css: `.confetti {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  width: 360px;
  max-width: 100%;
  height: 224px;
  padding-bottom: 40px;
  box-sizing: border-box;
  overflow: hidden;
  font-family: system-ui, sans-serif;
}
.confetti__button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 0;
  border-radius: 12px;
  background: #fff21a;
  color: #171717;
  font: 500 14px/20px system-ui, sans-serif;
  box-shadow: 0 6px 16px -4px rgb(0 0 0 / 0.55), 0 2px 4px -2px rgb(0 0 0 / 0.4);
  cursor: pointer;
  transition: transform 150ms;
}
.confetti__button:active {
  transform: scale(0.97);
}
.confetti__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.confetti__icon {
  width: 16px;
  height: 16px;
}
.confetti__message {
  height: 20px;
  margin: 0;
  color: #bdbdb6;
  font-size: 14px;
  line-height: 20px;
}
.confetti__layer {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}
.confetti__piece {
  position: absolute;
  pointer-events: none;
  will-change: transform, opacity;
}
@media (prefers-reduced-motion: reduce) {
  .confetti__button {
    transition: none;
  }
  .confetti__button:active {
    transform: none;
  }
}`,
  js: `// Confete: peças de papel saltam do botão e caem com gravidade (Web Animations API, sem biblioteca).
const options = {
  count: ${Number(p.count ?? 56)}, // peças por clique
  spread: ${Number(p.spread ?? 90)}, // graus de abertura do leque
  height: ${Number(p.height ?? 110)}, // px de altura do salto
  duration: ${t.duration}, // ms de voo de cada peça
  delay: ${t.delay}, // ms antes do salto
  easing: '${t.easing}', // linear mantém a física como calculada
  message: 'Tudo certo! Seu cadastro foi concluído.',
  colors: ${JSON.stringify(COLORS)},
  gravity: 1000, // px/s²
}

const rand = (min, max) => min + Math.random() * (max - min)

// Velocidade de lançamento que alcança height px contra a gravidade g com resistência do ar k (1/s).
function launchSpeed(height, g, k) {
  let lo = 0
  let hi = 8000
  for (let i = 0; i < 24; i++) {
    const v = (lo + hi) / 2
    const peak = v / k - (g / (k * k)) * Math.log(1 + (k * v) / g)
    if (peak < height) lo = v
    else hi = v
  }
  return lo
}

// Uma peça: arco balístico com resistência, giro, virada e balanço, em 17 quadros, apagando no fim.
function pieceFrames(opts) {
  const k = rand(2.2, 3.2)
  const T = opts.duration / 1000
  const angle = (Math.random() - 0.5) * ((opts.spread * Math.PI) / 180)
  const speed = launchSpeed(opts.height * rand(0.6, 1.05), opts.gravity, k) / Math.max(0.35, Math.cos(angle))
  let vx = Math.sin(angle) * speed
  let vy = -Math.cos(angle) * speed
  const spin = rand(-450, 450)
  const flip = rand(6, 16)
  const wobble = rand(4, 12)
  const phase = rand(0, Math.PI * 2)
  const steps = 16
  const sub = 4
  const h = T / (steps * sub)
  let x = 0
  let y = 0
  const frames = [{ transform: 'translate(0px, 0px) rotate(0deg) scaleY(1)', opacity: 1 }]
  for (let s = 1; s <= steps; s++) {
    for (let i = 0; i < sub; i++) {
      vx -= vx * k * h
      vy += (opts.gravity - vy * k) * h
      x += vx * h
      y += vy * h
    }
    const time = (s / steps) * T
    const sway = Math.sin(phase + time * 5) * wobble * (s / steps)
    frames.push({
      transform: 'translate(' + (x + sway).toFixed(1) + 'px, ' + y.toFixed(1) + 'px) rotate(' + (spin * time).toFixed(0) + 'deg) scaleY(' + Math.cos(flip * time).toFixed(2) + ')',
      opacity: s / steps < 0.7 ? 1 : +(1 - (s / steps - 0.7) / 0.3).toFixed(2),
    })
  }
  return frames
}

function confetti(root, opts = options) {
  const button = root.querySelector('.confetti__button')
  const message = root.querySelector('.confetti__message')
  const layer = root.querySelector('.confetti__layer')
  let clear = 0

  button.addEventListener('click', () => {
    // A mensagem some depois de um tempo, para o próximo clique ser anunciado de novo.
    message.textContent = opts.message
    clearTimeout(clear)
    clear = setTimeout(() => (message.textContent = ''), 2600)
    // Movimento reduzido: só a mensagem.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = button.offsetLeft + button.offsetWidth / 2
    const y = button.offsetTop + 6
    for (let i = 0; i < opts.count; i++) {
      // Três formatos: tiras, quadrados e bolinhas.
      const shape = i % 3
      const w = shape === 2 ? 6 : 8
      const h = shape === 0 ? 4 : 6
      const piece = document.createElement('span')
      piece.className = 'confetti__piece'
      piece.style.cssText += 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;margin:' + -h / 2 + 'px 0 0 ' + -w / 2 + 'px;border-radius:' + (shape === 2 ? '50%' : '1.5px') + ';background:' + opts.colors[i % opts.colors.length]
      layer.append(piece)
      piece
        // Um pouco de variação na largada evita que a explosão pareça um bloco só.
        .animate(pieceFrames(opts), { duration: opts.duration, delay: opts.delay + rand(0, 60), easing: opts.easing, fill: 'both' })
        .finished.then(() => piece.remove(), () => piece.remove())
    }
  })
}

document.querySelectorAll('[data-confetti]').forEach((root) => confetti(root))
`,
})
