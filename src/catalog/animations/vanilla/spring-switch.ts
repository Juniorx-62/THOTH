import type { VanillaPort } from '../../types'

/**
 * Interruptor com mola em HTML, CSS e JavaScript puro (porte de SpringSwitch.tsx): ao apertar, a bolinha se achata
 * sob o dedo (scaleX); ao soltar, ela é lançada para o outro lado e assenta com um balanço. A mola (rigidez e
 * amortecimento da página, massa 1) é integrada num laço de quadros que só roda enquanto a bolinha se move, e só
 * x e scaleX mudam (transform); a cor da trilha troca por opacidade. É um interruptor de verdade (role="switch",
 * aria-checked), que funciona com Espaço e Enter. Com movimento reduzido, ele só troca de lado.
 */
export const springSwitchPort: VanillaPort = (p) => ({
  html: `<div class="spring-switch">
  <div class="spring-switch__text">
    <label id="spring-switch-label" class="spring-switch__label">Avisar a cada pedido novo</label>
    <p class="spring-switch__hint" aria-live="polite">Uma notificação no celular e no painel.</p>
  </div>
  <button type="button" role="switch" aria-checked="true" aria-labelledby="spring-switch-label" class="spring-switch__button" data-spring-switch>
    <span class="spring-switch__track" aria-hidden="true"></span>
    <span class="spring-switch__on" aria-hidden="true"></span>
    <span class="spring-switch__thumb" aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
    </span>
  </button>
</div>`,
  css: `.spring-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-sizing: border-box;
  width: min(400px, 100%);
  max-width: 100%;
  padding: 16px;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #2a2a2a;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  font-family: system-ui, sans-serif;
}
.spring-switch__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.spring-switch__label {
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  color: #f6f6f0;
}
.spring-switch__hint {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: #bdbdb6;
}
.spring-switch__button {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  cursor: pointer;
  outline-offset: 2px;
}
.spring-switch__button:focus-visible {
  outline: 2px solid #fff21a;
}
.spring-switch__track,
.spring-switch__on {
  position: absolute;
  inset: 0;
  border-radius: 999px;
}
.spring-switch__track {
  background: #2a2a2a;
  box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3);
}
.spring-switch__on {
  background: linear-gradient(to right, color-mix(in oklab, #fff21a 80%, transparent), #fff21a);
  box-shadow: 0 0 16px -4px #fff21a;
  opacity: 1;
  transition: opacity 200ms;
}
.spring-switch__button[aria-checked='false'] .spring-switch__on {
  opacity: 0;
}
.spring-switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  color: #fff21a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(0 0 0 / 0.1);
  transform: translateX(20px);
  transform-origin: left center;
}
.spring-switch__thumb svg {
  width: 12px;
  height: 12px;
  transition: opacity 200ms;
}
.spring-switch__button[aria-checked='false'] .spring-switch__thumb svg {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .spring-switch__on,
  .spring-switch__thumb svg {
    transition: none;
  }
}`,
  js: `// Interruptor com mola: a bolinha se achata ao apertar e é lançada com um balanço ao soltar (sem biblioteca).
const options = {
  stiffness: ${Number(p.stiffness ?? 520)}, // rigidez: maior, mais seco
  damping: ${Number(p.damping ?? 20)}, // amortecimento: menor, mais balanço
  mass: 1,
}

const HINTS = { true: 'Uma notificação no celular e no painel.', false: 'Você não será avisado dos pedidos.' }

function springSwitch(button, opts = options) {
  const thumb = button.querySelector('.spring-switch__thumb')
  const hint = button.parentElement.querySelector('[aria-live]')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  // Posição e velocidade de x (px) e scaleX, com os alvos de cada um.
  const now = { x: 20, sx: 1 }
  const vel = { x: 0, sx: 0 }
  const goal = { x: 20, sx: 1 }
  let frame = 0
  let last = 0

  const paint = () => (thumb.style.transform = 'translateX(' + now.x.toFixed(2) + 'px) scaleX(' + now.sx.toFixed(3) + ')')
  function step(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    let moving = false
    for (const k of ['x', 'sx']) {
      // Mola amortecida: força = -rigidez × distância - amortecimento × velocidade.
      vel[k] += ((-opts.stiffness * (now[k] - goal[k]) - opts.damping * vel[k]) / opts.mass) * dt
      now[k] += vel[k] * dt
      if (Math.abs(now[k] - goal[k]) > 0.01 || Math.abs(vel[k]) > 0.05) moving = true
      else {
        now[k] = goal[k]
        vel[k] = 0
      }
    }
    paint()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  function go() {
    if (reduce()) {
      Object.assign(now, goal)
      vel.x = vel.sx = 0
      paint()
      return
    }
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-checked') !== 'true'
    button.setAttribute('aria-checked', String(on))
    hint.textContent = HINTS[on]
    goal.x = on ? 20 : 0
    go()
  })
  const press = (down) => {
    goal.sx = down ? 1.3 : 1
    go()
  }
  button.addEventListener('pointerdown', () => press(true))
  button.addEventListener('pointerup', () => press(false))
  button.addEventListener('pointerleave', () => press(false))
}

document.querySelectorAll('[data-spring-switch]').forEach((button) => springSwitch(button))
`,
})
