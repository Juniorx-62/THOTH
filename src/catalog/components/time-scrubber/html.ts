import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Barra de tempo em HTML, CSS e JavaScript puro (porte de time-scrubber/TimeScrubber.tsx): um controle de
 * intervalo nativo (Tab, setas pelo passo, Home e End, PageUp e PageDown) com a parte tocada desenhada por
 * uma barra em escala e o tempo falado no aria-valuetext. O exemplo traz o botão de tocar da demonstração.
 */
const clockOf = (total: number) => {
  const s = Math.max(0, Math.floor(total))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}
const spokenOf = (total: number) => {
  const s = Math.max(0, Math.floor(total))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return [m > 0 && `${m} ${m === 1 ? 'minuto' : 'minutos'}`, (sec > 0 || m === 0) && `${sec} ${sec === 1 ? 'segundo' : 'segundos'}`].filter(Boolean).join(' e ')
}
const num = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}

const PLAY = 'M8 5.5v13l11-6.5z'
const PAUSE = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'

const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label : 'Posição do áudio'
  const duration = Math.max(1, num(p.duration, 214, 30, 7200))
  const value = Math.min(duration, num(p.start, 75, 0, 7200))
  const step = num(p.step, 5, 1, 30)
  const showRemaining = p.showRemaining === true
  const disabled = p.disabled === true
  const share = value / duration
  return {
    html: `<div class="ts-demo" data-time-scrubber-demo>
  <button type="button" class="ts-demo__play" aria-label="Reproduzir" data-time-scrubber-play${disabled ? ' disabled' : ''}>
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${PLAY}"/></svg>
  </button>
  <div class="scrubber" data-time-scrubber${showRemaining ? ' data-remaining' : ''}>
    <div class="scrubber__track">
      <span class="scrubber__rail" aria-hidden="true"></span>
      <span class="scrubber__fill" aria-hidden="true" style="transform: scaleX(${share})"></span>
      <input type="range" class="scrubber__input" aria-label="${escapeHtml(label)}" min="0" max="${duration}" step="${step}" value="${value}" aria-valuetext="${spokenOf(value)} de ${spokenOf(duration)}"${disabled ? ' disabled' : ''}>
    </div>
    <div class="scrubber__times" aria-hidden="true">
      <span data-time-scrubber-now>${clockOf(value)}</span>
      <span data-time-scrubber-end>${showRemaining ? `-${clockOf(duration - value)}` : clockOf(duration)}</span>
    </div>
  </div>
</div>`,
    css: `.ts-demo {
  display: flex;
  box-sizing: border-box;
  width: min(384px, 100%);
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.ts-demo__play {
  display: grid;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  cursor: pointer;
}
.ts-demo__play svg { width: 16px; height: 16px; }
.ts-demo__play:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.ts-demo__play:disabled { opacity: 0.5; cursor: not-allowed; }
.scrubber { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 6px; }
.scrubber__track { position: relative; display: flex; height: 24px; align-items: center; }
.scrubber__rail,
.scrubber__fill { position: absolute; left: 0; width: 100%; height: 6px; border-radius: 999px; }
.scrubber__rail { background: var(--color-muted); }
.scrubber__fill { background: var(--color-primary); transform-origin: left center; }
.scrubber__input {
  position: relative;
  width: 100%;
  height: 24px;
  margin: 0;
  background: transparent;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.scrubber__input:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.scrubber__input:disabled { opacity: 0.5; cursor: not-allowed; }
.scrubber__input::-webkit-slider-runnable-track { height: 24px; background: transparent; }
.scrubber__input::-webkit-slider-thumb {
  width: 16px;
  height: 16px;
  margin-top: 4px;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 20%, transparent);
  -webkit-appearance: none;
  appearance: none;
}
.scrubber__input::-moz-range-track { height: 24px; background: transparent; }
.scrubber__input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 999px; background: var(--color-primary); }
.scrubber__times {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  color: var(--color-fg-muted);
}
@media (prefers-reduced-motion: reduce) {
  .scrubber__fill, .ts-demo__play { transition: none; animation: none; }
}`,
    js: `// Barra de tempo: controle de intervalo nativo com o tempo falado e um botão de tocar (sem biblioteca).
(() => {
  const options = {
    tick: 1000, // ms entre um segundo e o próximo enquanto toca
    onChange: (seconds, root) => {}, // a posição nova, em segundos
  }
  const PLAY = '${PLAY}'
  const PAUSE = '${PAUSE}'

  function clock(total) {
    const s = Math.max(0, Math.floor(total))
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = String(s % 60).padStart(2, '0')
    return h > 0 ? h + ':' + String(m).padStart(2, '0') + ':' + sec : m + ':' + sec
  }
  function spoken(total) {
    const s = Math.max(0, Math.floor(total))
    const m = Math.floor(s / 60)
    const sec = s % 60
    const parts = []
    if (m > 0) parts.push(m + (m === 1 ? ' minuto' : ' minutos'))
    if (sec > 0 || m === 0) parts.push(sec + (sec === 1 ? ' segundo' : ' segundos'))
    return parts.join(' e ')
  }

  function scrubber(root) {
    const input = root.querySelector('.scrubber__input')
    const fill = root.querySelector('.scrubber__fill')
    const now = root.querySelector('[data-time-scrubber-now]')
    const end = root.querySelector('[data-time-scrubber-end]')
    const max = Number(input.max)
    const remaining = root.hasAttribute('data-remaining')

    // A posição fica aqui: o controle arredonda o valor pelo passo, e tocar avança de 1 em 1 segundo.
    let pos = Number(input.getAttribute('value'))
    function paint() {
      const v = Math.min(max, Math.max(0, pos))
      fill.style.transform = 'scaleX(' + v / max + ')'
      input.setAttribute('aria-valuetext', spoken(v) + ' de ' + spoken(max))
      now.textContent = clock(v)
      end.textContent = remaining ? '-' + clock(max - v) : clock(max)
    }
    function set(seconds) {
      pos = seconds
      input.value = String(seconds)
      paint()
      options.onChange(pos, root)
    }
    input.addEventListener('input', () => set(Number(input.value)))

    // O botão de tocar da demonstração: avança um segundo por vez e para no fim.
    const demo = root.closest('[data-time-scrubber-demo]')
    const play = demo && demo.querySelector('[data-time-scrubber-play]')
    if (!play) return
    const icon = play.querySelector('path')
    let timer = 0
    function setPlaying(on) {
      clearInterval(timer)
      play.setAttribute('aria-label', on ? 'Pausar' : 'Reproduzir')
      icon.setAttribute('d', on ? PAUSE : PLAY)
      if (!on) return
      timer = setInterval(() => {
        const next = pos + 1
        if (next >= max) {
          set(max)
          setPlaying(false)
        } else set(next)
      }, options.tick)
    }
    play.addEventListener('click', () => setPlaying(play.getAttribute('aria-label') === 'Reproduzir'))
  }

  document.querySelectorAll('[data-time-scrubber]').forEach(scrubber)
})()
`,
  }
}

export default port
