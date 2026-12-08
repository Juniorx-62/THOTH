import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Controle de volume em HTML, CSS e JavaScript puro (porte de volume-control/VolumeControl.tsx): um botão de
 * alternância para silenciar (aria-pressed, nome que muda) e um input range nativo, então teclado, toque e
 * leitor de tela funcionam sem código a mais. Silenciar guarda o nível; mexer na barra com o som desligado
 * liga o som de novo. O alto-falante mostra mudo, baixo ou alto e a porcentagem aparece escrita.
 */
const speaker = `<svg viewBox="0 0 24 24" class="volume__icon" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none"/>
        <path class="volume__off" d="M16 9.5l5 5m0-5l-5 5"/>
        <path class="volume__low" d="M15.5 9a4 4 0 0 1 0 6"/>
        <path class="volume__high" d="M18.5 6.5a8 8 0 0 1 0 11"/>
      </svg>`

const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label.trim() : 'Volume do player'
  const value = Math.min(100, Math.max(0, Math.round(Number(p.start ?? 60)) || 0))
  const muted = p.startMuted === true
  const step = Math.min(20, Math.max(1, Math.round(Number(p.step ?? 5)) || 5))
  const disabled = p.disabled === true
  const shown = muted ? 0 : value
  const level = shown === 0 ? 'off' : shown < 50 ? 'low' : 'high'
  const name = escapeHtml(label)
  return {
    html: `<div class="volume-demo">
  <div class="volume" data-volume data-level="${level}" data-value="${value}"${muted ? ' data-muted' : ''}>
    <button type="button" class="volume__mute" aria-pressed="${muted}" aria-label="${muted ? 'Ativar o som' : 'Silenciar'}: ${name}"${disabled ? ' disabled' : ''}>
      ${speaker}
    </button>
    <div class="volume__track">
      <span class="volume__rail" aria-hidden="true"></span>
      <span class="volume__fill" aria-hidden="true" style="transform: scaleX(${shown / 100})"></span>
      <input type="range" class="volume__range" aria-label="${name}" min="0" max="100" step="${step}" value="${shown}" aria-valuetext="${muted ? 'Mudo' : `${value}%`}"${disabled ? ' disabled' : ''}>
    </div>
    <span class="volume__readout" aria-hidden="true">${muted ? 'Mudo' : `${value}%`}</span>
  </div>
</div>`,
    css: `.volume-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.volume { display: flex; width: 100%; align-items: center; gap: 12px; }
.volume__mute {
  display: grid;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-fg);
  cursor: pointer;
}
.volume__mute:hover:not(:disabled) { background: var(--color-muted); }
.volume__mute:focus-visible { outline: 2px solid var(--color-ring); }
.volume__mute:disabled { opacity: 0.5; cursor: not-allowed; }
@media (pointer: coarse) { .volume__mute { width: 44px; height: 44px; } }
.volume__icon { width: 20px; height: 20px; }
.volume__off, .volume__low, .volume__high { display: none; }
.volume[data-level='off'] .volume__off,
.volume[data-level='low'] .volume__low,
.volume[data-level='high'] .volume__low,
.volume[data-level='high'] .volume__high { display: inline; }
.volume__track { position: relative; display: flex; height: 24px; min-width: 0; flex: 1; align-items: center; }
.volume__rail, .volume__fill { position: absolute; left: 0; height: 6px; border-radius: 999px; }
.volume__rail { right: 0; background: var(--color-muted); }
.volume__fill { width: 100%; transform-origin: left; background: var(--color-primary); }
.volume__range {
  position: relative;
  width: 100%;
  height: 24px;
  margin: 0;
  background: transparent;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.volume__range:disabled { opacity: 0.5; cursor: not-allowed; }
.volume__range:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.volume__range::-webkit-slider-runnable-track { height: 24px; background: transparent; }
.volume__range::-webkit-slider-thumb {
  width: 16px;
  height: 16px;
  margin-top: 4px;
  border-radius: 999px;
  background: var(--color-primary);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 20%, transparent);
  -webkit-appearance: none;
  appearance: none;
}
.volume__range::-moz-range-track { background: transparent; }
.volume__range::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 999px; background: var(--color-primary); }
.volume__readout { width: 40px; flex-shrink: 0; text-align: right; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
@media (prefers-reduced-motion: reduce) {
  .volume__mute, .volume__fill { transition: none; }
}`,
    js: `// Controle de volume: botão de silenciar e barra nativa; o silêncio guarda o nível (sem biblioteca).
(() => {
  const options = {
    onChange: (value, muted, root) => {}, // o nível (0 a 100) e se está mudo
  }

  function volume(root) {
    const button = root.querySelector('.volume__mute')
    const range = root.querySelector('.volume__range')
    const fill = root.querySelector('.volume__fill')
    const readout = root.querySelector('.volume__readout')
    const label = range.getAttribute('aria-label')
    let value = Number(root.dataset.value)
    let muted = root.hasAttribute('data-muted')

    function paint() {
      const shown = muted ? 0 : value
      root.dataset.level = shown === 0 ? 'off' : shown < 50 ? 'low' : 'high'
      root.toggleAttribute('data-muted', muted)
      button.setAttribute('aria-pressed', String(muted))
      button.setAttribute('aria-label', (muted ? 'Ativar o som: ' : 'Silenciar: ') + label)
      range.value = String(shown)
      range.setAttribute('aria-valuetext', muted ? 'Mudo' : value + '%')
      fill.style.transform = 'scaleX(' + shown / 100 + ')'
      readout.textContent = muted ? 'Mudo' : value + '%'
      options.onChange(value, muted, root)
    }

    button.addEventListener('click', () => {
      muted = !muted
      paint()
    })
    range.addEventListener('input', () => {
      value = Number(range.value)
      if (muted && value > 0) muted = false
      paint()
    })
  }

  document.querySelectorAll('[data-volume]').forEach(volume)
})()
`,
  }
}

export default port
