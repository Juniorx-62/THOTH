import type { VanillaPort } from '../../types'

const ICON = (paths: string, extra = '') =>
  `<svg class="elastic-slider__icon"${extra} viewBox="0 0 24 24" fill="none" aria-hidden="true">${paths}</svg>`
const STROKE = 'stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"'
const VOLUME_LOW = `<path d="M19 9C19.6254 9.81968 20 10.8634 20 12C20 13.1366 19.6254 14.1803 19 15" ${STROKE} /><path d="M16 14.8135V9.18646C16 6.04126 16 4.46866 15.0747 4.0773C14.1494 3.68593 13.0604 4.79793 10.8823 7.02192C9.7544 8.17365 9.11086 8.42869 7.50605 8.42869C6.10259 8.42869 5.40086 8.42869 4.89677 8.77262C3.85036 9.48655 4.00854 10.882 4.00854 12C4.00854 13.118 3.85036 14.5134 4.89677 15.2274C5.40086 15.5713 6.10259 15.5713 7.50605 15.5713C9.11086 15.5713 9.7544 15.8264 10.8823 16.9781C13.0604 19.2021 14.1494 20.3141 15.0747 19.9227C16 19.5313 16 17.9587 16 14.8135Z" ${STROKE} />`
const VOLUME_MUTE = `<path d="M18 14.8135V9.18646C18 6.04126 18 4.46866 17.074 4.0773C16.1481 3.68593 15.0583 4.79793 12.8787 7.02192C11.7499 8.17365 11.1059 8.42869 9.5 8.42869C8.3879 8.42869 7.02749 8.28131 6.33706 9.33566C6 9.85038 6 10.5669 6 12C6 13.4331 6 14.1496 6.33706 14.6643C7.02749 15.7187 8.3879 15.5713 9.5 15.5713C11.106 15.5713 11.7499 15.8264 12.8787 16.9781C15.0583 19.2021 16.1481 20.3141 17.074 19.9227C18 19.5313 18 17.9587 18 14.8135Z" ${STROKE} />`
const VOLUME_HIGH = `<path d="M14 14.8135V9.18646C14 6.04126 14 4.46866 13.0747 4.0773C12.1494 3.68593 11.0603 4.79793 8.88232 7.02192C7.75439 8.17365 7.11085 8.42869 5.50604 8.42869C4.10257 8.42869 3.40084 8.42869 2.89675 8.77262C1.85035 9.48655 2.00852 10.882 2.00852 12C2.00852 13.118 1.85035 14.5134 2.89675 15.2274C3.40084 15.5713 4.10257 15.5713 5.50604 15.5713C7.11085 15.5713 7.75439 15.8264 8.88232 16.9781C11.0603 19.2021 12.1494 20.3141 13.0747 19.9227C14 19.5313 14 17.9587 14 14.8135Z" ${STROKE} /><path d="M17 9C17.6254 9.81968 18 10.8634 18 12C18 13.1366 17.6254 14.1803 17 15" ${STROKE} /><path d="M20 7C21.2508 8.36613 22 10.1057 22 12C22 13.8943 21.2508 15.6339 20 17" ${STROKE} />`

/**
 * Controle elástico em HTML, CSS e JavaScript puro (porte de ElasticSlider.tsx): um controle de volume cuja
 * trilha estica como borracha quando se arrasta além das pontas e volta ao soltar (transição CSS com a mesma
 * curva com sobra do React). O número grande acompanha o valor, um balão sobre o botão aparece ao arrastar e o
 * ícone do alto-falante muda no zero. É um controle de verdade (role="slider", setas, Home e End); o ponteiro
 * é capturado, então o arraste continua fora da trilha. Com movimento reduzido, a trilha não estica.
 */
export const elasticSliderPort: VanillaPort = (p) => {
  const value = 50
  return {
    html: `<div class="elastic-slider" data-elastic-slider>
  <div class="elastic-slider__head">
    <span class="elastic-slider__label">Volume</span>
    <span class="elastic-slider__value"><span data-elastic-value>${value}</span><span class="elastic-slider__unit">%</span></span>
  </div>
  <div class="elastic-slider__row">
    ${ICON(VOLUME_LOW, ' data-elastic-low')}
    ${ICON(VOLUME_MUTE, ' data-elastic-mute hidden')}
    <div class="elastic-slider__hit" role="slider" tabindex="0" aria-label="Volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}">
      <div class="elastic-slider__track">
        <div class="elastic-slider__fill" style="transform: scaleX(${value / 100})"></div>
        <span class="elastic-slider__knob" aria-hidden="true">
          <span class="elastic-slider__bubble">${value}</span>
          <span class="elastic-slider__dot"></span>
        </span>
      </div>
    </div>
    ${ICON(VOLUME_HIGH)}
  </div>
</div>`,
    css: `.elastic-slider {
  width: 400px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 20px;
  border: 1px solid #3a3a3a;
  border-radius: 24px;
  background: #2a2a2a;
  box-shadow: 0 16px 40px -8px rgb(0 0 0 / 0.65), 0 4px 10px -4px rgb(0 0 0 / 0.4);
  font-family: system-ui, sans-serif;
  user-select: none;
  -webkit-user-select: none;
}
.elastic-slider__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}
.elastic-slider__label {
  color: #bdbdb6;
  font-size: 14px;
  font-weight: 500;
}
.elastic-slider__value {
  color: #f6f6f0;
  font-size: 36px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.025em;
  font-variant-numeric: tabular-nums;
}
.elastic-slider__unit {
  margin-left: 2px;
  color: #9a9a94;
  font-size: 14px;
  font-weight: 500;
}
.elastic-slider__row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
}
.elastic-slider__icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: #9a9a94;
}
.elastic-slider__icon[hidden] {
  display: none;
}
.elastic-slider__hit {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  height: 40px;
  cursor: grab;
  touch-action: none;
}
.elastic-slider__hit:active {
  cursor: grabbing;
}
.elastic-slider__hit:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 4px;
  border-radius: 4px;
}
.elastic-slider__track {
  position: relative;
  width: 100%;
  height: 12px;
  border-radius: 999px;
  background: #3a3a3a;
  box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.3);
  transform-origin: left;
  /* A volta da borracha: uma curva com sobra. Desligada durante o arraste. */
  transition: transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.elastic-slider--dragging .elastic-slider__track {
  transition: none;
}
.elastic-slider__fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(to right, rgb(255 242 26 / 0.7), #fff21a);
  box-shadow: 0 0 14px -2px #fff21a;
  transform-origin: left;
}
.elastic-slider__knob {
  position: absolute;
  top: 50%;
  left: 0;
  width: 24px;
  height: 24px;
  margin: -12px 0 0 -12px;
}
.elastic-slider__bubble {
  position: absolute;
  top: -36px;
  left: 50%;
  padding: 2px 8px;
  border-radius: 8px;
  background: #f6f6f0;
  color: #171717;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  opacity: 0;
  transform: translateX(-50%);
  transition: opacity 150ms;
}
.elastic-slider__dot {
  display: block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 16px 40px -8px rgb(0 0 0 / 0.65), 0 0 0 1px rgb(0 0 0 / 0.1);
  transition: transform 150ms;
}
.elastic-slider--dragging .elastic-slider__bubble {
  opacity: 1;
}
.elastic-slider--dragging .elastic-slider__dot {
  transform: scale(1.1);
}
@media (prefers-reduced-motion: reduce) {
  .elastic-slider__track {
    transition: none;
  }
}`,
    js: `// Controle elástico: a trilha estica além das pontas e volta ao soltar (sem biblioteca).
const options = {
  stretch: ${Number(p.stretch ?? 0.5)}, // quanto a trilha estica além das pontas, de 0 a 1
  step: 5, // quanto as setas mudam o valor
}

function elasticSlider(root, opts = options) {
  const slider = root.querySelector('[role="slider"]')
  const track = root.querySelector('.elastic-slider__track')
  const fill = root.querySelector('.elastic-slider__fill')
  const knob = root.querySelector('.elastic-slider__knob')
  const bubble = root.querySelector('.elastic-slider__bubble')
  const shown = root.querySelector('[data-elastic-value]')
  const low = root.querySelector('[data-elastic-low]')
  const mute = root.querySelector('[data-elastic-mute]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let value = Number(slider.getAttribute('aria-valuenow'))
  let dragging = false
  let width = track.offsetWidth

  const paint = () => {
    shown.textContent = String(value)
    bubble.textContent = String(value)
    slider.setAttribute('aria-valuenow', String(value))
    fill.style.transform = 'scaleX(' + value / 100 + ')'
    knob.style.transform = 'translateX(' + (value / 100) * width + 'px)'
    low.hidden = value === 0
    mute.hidden = value !== 0
  }
  const pull = (amount) => {
    const a = Math.abs(amount)
    track.style.transform = 'scaleX(' + (1 + a) + ') scaleY(' + (1 - a * 0.5) + ')'
    track.style.transformOrigin = amount < 0 ? 'right' : 'left'
  }
  const set = (v) => {
    value = Math.max(0, Math.min(100, Math.round(v)))
    paint()
  }
  // O valor sai da posição do ponteiro na trilha; além das pontas, a trilha estica uma fração do excesso.
  const at = (clientX) => {
    const r = track.getBoundingClientRect()
    const raw = ((clientX - r.left) / r.width) * 100
    set(raw)
    const over = raw < 0 ? raw : raw > 100 ? raw - 100 : 0
    pull(reduce.matches ? 0 : Math.sign(over) * Math.min(1, Math.abs(over) / 80) * opts.stretch)
  }
  const stop = () => {
    dragging = false
    root.classList.remove('elastic-slider--dragging')
    pull(0)
  }

  slider.addEventListener('pointerdown', (e) => {
    slider.setPointerCapture(e.pointerId)
    dragging = true
    root.classList.add('elastic-slider--dragging')
    at(e.clientX)
  })
  slider.addEventListener('pointermove', (e) => dragging && at(e.clientX))
  slider.addEventListener('pointerup', stop)
  slider.addEventListener('pointercancel', stop)
  slider.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? opts.step : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -opts.step : 0
    if (step) {
      e.preventDefault()
      set(value + step)
    } else if (e.key === 'Home') set(0)
    else if (e.key === 'End') set(100)
  })
  // O botão anda em pixels da trilha: a largura é medida de novo quando ela muda.
  new ResizeObserver(() => {
    width = track.offsetWidth
    paint()
  }).observe(track)
  paint()
}

document.querySelectorAll('[data-elastic-slider]').forEach((root) => elasticSlider(root))
`,
  }
}
