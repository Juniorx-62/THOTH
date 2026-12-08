import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Mensagem de voz em HTML, CSS e JavaScript puro (porte de voice-note/VoiceNote.tsx): botão de tocar
 * (alternância com aria-pressed e o nome da mensagem), onda que se preenche conforme toca e o tempo que
 * falta. Por cima da onda há um controle de intervalo nativo, então Tab, setas e toque mudam o ponto.
 */
const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
/** As mesmas barras da demonstração (sem Math.random). */
const makeWave = (n: number) => Array.from({ length: n }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)))
const num = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}

const PLAY = 'M8 5.5v13l11-6.5z'
const PAUSE = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'

const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label : 'mensagem de voz de Ana'
  const duration = num(p.duration, 24, 5, 120)
  const bars = num(p.bars, 40, 16, 64)
  const autoplay = p.autoplay === true
  const name = escapeHtml(label)
  const wave = makeWave(bars)
    .map((h) => `<span class="voice__bar" style="height: ${Math.max(12, Math.round(h * 100))}%"></span>`)
    .join('')
  return {
    html: `<div class="voice" data-voice-note data-duration="${duration}"${autoplay ? ' data-autoplay' : ''}>
  <button type="button" class="voice__play" aria-label="Reproduzir: ${name}" aria-pressed="false" data-label="${name}">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${PLAY}"/></svg>
  </button>
  <div class="voice__wave">
    <div class="voice__bars" aria-hidden="true">${wave}</div>
    <input type="range" class="voice__seek" aria-label="Posição de ${name}" min="0" max="${duration}" step="1" value="0" aria-valuetext="0:00 de ${clockOf(duration)}">
  </div>
  <span class="voice__time" aria-hidden="true">${clockOf(duration)}</span>
</div>`,
    css: `.voice {
  display: flex;
  box-sizing: border-box;
  width: min(384px, 100%);
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  font-family: system-ui, sans-serif;
}
.voice__play {
  display: grid;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  cursor: pointer;
}
@media (pointer: coarse) { .voice__play { width: 44px; height: 44px; } }
.voice__play svg { width: 16px; height: 16px; }
.voice__play:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.voice__wave { position: relative; display: flex; height: 36px; min-width: 0; flex: 1; align-items: center; }
.voice__bars { display: flex; width: 100%; height: 100%; align-items: center; gap: 2px; }
.voice__bar { width: 100%; min-width: 1px; border-radius: 999px; background: var(--color-border-strong); }
.voice__bar--lit { background: var(--color-primary); }
.voice__seek {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
  opacity: 0;
}
.voice__seek:focus-visible { opacity: 1; outline: 2px solid var(--color-ring); outline-offset: 2px; }
.voice__time {
  width: 36px;
  flex-shrink: 0;
  text-align: right;
  font-size: 12px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  color: var(--color-fg-muted);
}
@media (prefers-reduced-motion: reduce) {
  .voice__bar, .voice__play { transition: none; animation: none; }
}`,
    js: `// Mensagem de voz: tocar, onda que se preenche e controle de posição nativo por cima (sem biblioteca).
(() => {
  const options = {
    tick: 1000, // ms entre um segundo e o próximo enquanto toca
    onPlayingChange: (playing, root) => {},
    onSeek: (seconds, root) => {},
  }
  const PLAY = '${PLAY}'
  const PAUSE = '${PAUSE}'
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

  function voiceNote(root) {
    const play = root.querySelector('.voice__play')
    const icon = play.querySelector('path')
    const seek = root.querySelector('.voice__seek')
    const bars = [...root.querySelectorAll('.voice__bar')]
    const time = root.querySelector('.voice__time')
    const label = play.dataset.label
    const duration = Number(root.dataset.duration)
    let position = 0
    let playing = false
    let timer = 0

    function paint() {
      const lit = Math.round((duration > 0 ? position / duration : 0) * bars.length)
      bars.forEach((bar, i) => bar.classList.toggle('voice__bar--lit', i < lit))
      seek.value = String(Math.min(position, duration))
      seek.setAttribute('aria-valuetext', clock(position) + ' de ' + clock(duration))
      time.textContent = clock(playing || position > 0 ? duration - position : duration)
      play.setAttribute('aria-pressed', String(playing))
      play.setAttribute('aria-label', (playing ? 'Pausar: ' : 'Reproduzir: ') + label)
      icon.setAttribute('d', playing ? PAUSE : PLAY)
    }
    function setPlaying(on) {
      playing = on
      clearInterval(timer)
      if (on)
        timer = setInterval(() => {
          if (position + 1 >= duration) {
            position = 0
            setPlaying(false)
            return
          }
          position += 1
          paint()
        }, options.tick)
      paint()
      options.onPlayingChange(on, root)
    }

    play.addEventListener('click', () => setPlaying(!playing))
    seek.addEventListener('input', () => {
      position = Number(seek.value)
      paint()
      options.onSeek(position, root)
    })
    if (root.hasAttribute('data-autoplay')) setPlaying(true)
  }

  document.querySelectorAll('[data-voice-note]').forEach(voiceNote)
})()
`,
  }
}

export default port
