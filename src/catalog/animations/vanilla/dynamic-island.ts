import { PauseIcon, PlayIcon, Timer02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'

/**
 * Ilha dinâmica em HTML, CSS e JavaScript puro (porte de DynamicIsland.tsx): uma pílula muda de forma para mostrar
 * o que acontece (em espera, um cronômetro, a música tocando com a capa). A largura e a altura seguem uma mola
 * (rigidez e amortecimento da página, massa 1) integrada em subpassos fixos de 1/120 s, com os cantos sempre
 * redondos; o conteúdo troca por opacidade (Web Animations API). O botão abaixo passa pelos estados e o estado atual
 * é anunciado. A capa é uma foto real. Com movimento reduzido, a pílula muda de forma sem trajeto.
 */
export const dynamicIslandPort: VanillaPort = (p) => ({
  html: `<div class="dynamic-island" data-dynamic-island>
  <div class="dynamic-island__pill" style="width: 128px; height: 36px">
    <div class="dynamic-island__content" data-state="idle">
      <span class="dynamic-island__dot" aria-hidden="true"></span>
      <span class="dynamic-island__brand">THOTH</span>
    </div>
  </div>
  <template data-state="timer">
    <div class="dynamic-island__content">
      <span class="dynamic-island__timer-icon">${iconSvg(Timer02Icon)}</span>
      <span class="dynamic-island__time">04:32</span>
      <span class="dynamic-island__muted">Foco</span>
    </div>
  </template>
  <template data-state="music">
    <div class="dynamic-island__content">
      <img class="dynamic-island__cover" src="/fotos/premium/fone-amarelo.webp" alt="" draggable="false">
      <span class="dynamic-island__track">
        <span class="dynamic-island__title">Aurora Pro</span>
        <span class="dynamic-island__muted">Fone sem fio</span>
      </span>
      <button type="button" class="dynamic-island__play" aria-label="Pausar" data-playing="true">
        <span class="dynamic-island__icon-pause">${iconSvg(PauseIcon)}</span>
        <span class="dynamic-island__icon-play">${iconSvg(PlayIcon)}</span>
      </button>
    </div>
  </template>
  <p class="dynamic-island__status" aria-live="polite">Em espera</p>
  <button type="button" class="dynamic-island__next">Mudar o estado</button>
</div>`,
  css: `.dynamic-island {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: min(380px, 100%);
  max-width: 100%;
  padding: 24px;
  box-sizing: border-box;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.dynamic-island__pill {
  position: relative;
  display: flex;
  align-items: center;
  max-width: 100%;
  padding: 0 12px;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 9999px;
  background: #000;
  color: #fff;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 0 0 1px rgb(255 255 255 / 0.15);
}
.dynamic-island__content {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}
/* O conteúdo que sai sai de cena sem empurrar o que entra. */
.dynamic-island__content.is-leaving {
  position: absolute;
  inset: 0 12px;
}
.dynamic-island__dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #34d399;
}
.dynamic-island__brand {
  font-size: 12px;
  font-weight: 500;
}
.dynamic-island__timer-icon {
  display: grid;
  width: 16px;
  height: 16px;
  color: #fbbf24;
}
.dynamic-island svg {
  width: 100%;
  height: 100%;
}
.dynamic-island__time {
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.dynamic-island__muted {
  overflow: hidden;
  font-size: 12px;
  color: rgb(255 255 255 / 0.6);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dynamic-island__cover {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 12px;
  object-fit: cover;
}
.dynamic-island__track {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.dynamic-island__title {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dynamic-island__play {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.15);
  color: #fff;
  cursor: pointer;
}
.dynamic-island__play > span {
  display: grid;
  width: 16px;
  height: 16px;
}
.dynamic-island__play[data-playing='true'] .dynamic-island__icon-play,
.dynamic-island__play[data-playing='false'] .dynamic-island__icon-pause {
  display: none;
}
.dynamic-island__status {
  margin: 0;
  font-size: 12px;
  color: #bdbdb6;
}
.dynamic-island__next {
  height: 36px;
  padding: 0 16px;
  border: 1px solid #7a7a7a;
  border-radius: 6px;
  background: none;
  color: #f6f6f0;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.dynamic-island__play:focus-visible,
.dynamic-island__next:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}`,
  js: `// Ilha dinâmica: a pílula muda de forma com mola e o conteúdo troca por opacidade (sem biblioteca).
const options = {
  stiffness: ${Number(p.stiffness ?? 420)}, // rigidez da mola que muda a forma
  damping: ${Number(p.damping ?? 30)}, // amortecimento: mais baixo balança mais
}

const STATES = [
  { id: 'idle', label: 'Em espera', width: 128, height: 36 },
  { id: 'timer', label: 'Cronômetro', width: 220, height: 36 },
  { id: 'music', label: 'Tocando agora', width: 300, height: 76 },
]

function dynamicIsland(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const pill = root.querySelector('.dynamic-island__pill')
  const status = root.querySelector('.dynamic-island__status')
  const STEP = 1 / 120
  const w = { v: STATES[0].width, vel: 0, to: STATES[0].width }
  const h = { v: STATES[0].height, vel: 0, to: STATES[0].height }
  let step = 0
  let frame = 0
  let last = 0
  let acc = 0

  const paint = () => {
    pill.style.width = w.v.toFixed(2) + 'px'
    pill.style.height = h.v.toFixed(2) + 'px'
  }
  const tick = (now) => {
    acc += last ? Math.min(0.1, (now - last) / 1000) : STEP
    last = now
    while (acc >= STEP) {
      for (const s of [w, h]) {
        s.vel += (-opts.stiffness * (s.v - s.to) - opts.damping * s.vel) * STEP
        s.v += s.vel * STEP
      }
      acc -= STEP
    }
    let moving = false
    for (const s of [w, h]) {
      if (Math.abs(s.v - s.to) < 0.05 && Math.abs(s.vel) < 0.05) {
        s.v = s.to
        s.vel = 0
      } else moving = true
    }
    paint()
    frame = moving ? requestAnimationFrame(tick) : (last = acc = 0)
  }

  const show = (state) => {
    const still = reduce.matches
    w.to = state.width
    h.to = state.height
    if (still) {
      cancelAnimationFrame(frame)
      frame = last = acc = 0
      w.v = w.to
      h.v = h.to
      w.vel = h.vel = 0
      paint()
    } else if (!frame) frame = requestAnimationFrame(tick)
    // O conteúdo antigo some depressa; o novo aparece depois que a forma começou a mudar.
    const old = pill.querySelector('.dynamic-island__content:not(.is-leaving)')
    if (old) {
      old.classList.add('is-leaving')
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, fill: 'forwards' }).finished.then(() => old.remove())
    }
    const next = root.querySelector('template[data-state="' + state.id + '"]')
    const content = next ? next.content.firstElementChild.cloneNode(true) : document.createElement('div')
    content.dataset.state = state.id
    pill.append(content)
    content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: still ? 0 : 120, fill: 'backwards' })
    status.textContent = state.label
  }

  root.querySelector('.dynamic-island__next').addEventListener('click', () => {
    step = (step + 1) % STATES.length
    show(STATES[step])
  })
  // Tocar e pausar a música.
  pill.addEventListener('click', (e) => {
    const btn = e.target.closest('.dynamic-island__play')
    if (!btn) return
    const playing = btn.dataset.playing !== 'true'
    btn.dataset.playing = String(playing)
    btn.setAttribute('aria-label', playing ? 'Pausar' : 'Tocar')
  })
  // Guarda o conteúdo inicial (em espera) como modelo, para voltar a ele.
  const idle = document.createElement('template')
  idle.dataset.state = 'idle'
  idle.content.append(pill.querySelector('.dynamic-island__content').cloneNode(true))
  root.append(idle)
}

document.querySelectorAll('[data-dynamic-island]').forEach((el) => dynamicIsland(el))
`,
})
