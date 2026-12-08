import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Reprodutor de etapas em HTML, CSS e JavaScript puro (porte de step-player/StepPlayer.tsx): barras de
 * progresso clicáveis (aria-current="step" no passo atual), Anterior, Reproduzir e Próximo, e um resumo do
 * passo numa região aria-live educada. A reprodução avança a cada intervalo e para sozinha no último passo.
 */
const STEPS = [
  { title: 'Conta', description: 'Crie o acesso com e-mail e senha.' },
  { title: 'Equipe', description: 'Convide quem vai trabalhar com você.' },
  { title: 'Projeto', description: 'Importe os arquivos e escolha o tema.' },
  { title: 'Publicar', description: 'Revise e coloque no ar.' },
]

const port: VanillaPort = (p) => {
  const last = STEPS.length - 1
  const index = Math.min(last, Math.max(0, Math.round(Number(p.start ?? 0)) || 0))
  const interval = Math.min(6000, Math.max(800, Math.round(Number(p.interval ?? 2500)) || 2500))
  const showPlay = p.showPlay !== false
  const playing = showPlay && p.autoplay === true
  const bars = STEPS.map(
    (s, i) => `      <li class="steps__item">
        <button type="button" class="steps__bar"${i === index ? ' aria-current="step"' : ''} aria-label="Passo ${i + 1} de ${STEPS.length}: ${escapeHtml(s.title)}" data-step="${i}" data-description="${escapeHtml(s.description)}">
          <span class="steps__track" aria-hidden="true"><span class="steps__fill"></span></span>
          <span class="steps__name">${escapeHtml(s.title)}</span>
        </button>
      </li>`,
  ).join('\n')
  const current = STEPS[index]
  return {
    html: `<div class="steps-demo">
  <section class="steps" aria-label="Passo a passo" data-step-player data-index="${index}" data-interval="${interval}"${playing ? ' data-playing' : ''}>
    <ol class="steps__list">
${bars}
    </ol>
    <div class="steps__live" aria-live="polite">
      <p class="steps__title" data-steps-title>${index + 1}. ${escapeHtml(current.title)}</p>
      <p class="steps__desc" data-steps-desc>${escapeHtml(current.description)}</p>
    </div>
    <div class="steps__controls">
      <button type="button" class="steps__btn" data-steps-prev${index <= 0 ? ' disabled' : ''}>Anterior</button>${
        showPlay ? `\n      <button type="button" class="steps__btn" data-steps-play aria-pressed="${playing}">${playing ? 'Pausar' : 'Reproduzir'}</button>` : ''
      }
      <button type="button" class="steps__btn" data-steps-next${index >= last ? ' disabled' : ''}>Próximo</button>
      <span class="steps__count" data-steps-count>${index + 1} / ${STEPS.length}</span>
    </div>
  </section>
</div>`,
    css: `.steps-demo { width: min(448px, 100%); font-family: system-ui, sans-serif; }
.steps { display: flex; flex-direction: column; gap: 16px; }
.steps__list { display: flex; gap: 6px; margin: 0; padding: 0; list-style: none; }
.steps__item { flex: 1; min-width: 0; }
.steps__bar {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.steps__bar:focus-visible { outline: 2px solid var(--color-ring); }
.steps__track { position: relative; display: block; width: 100%; height: 4px; overflow: hidden; border-radius: 999px; background: var(--color-muted); }
.steps__fill {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--color-primary);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 300ms;
}
.steps__bar[data-done] .steps__fill { transform: scaleX(1); }
.steps__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.steps__bar:hover .steps__name { color: var(--color-fg-muted); }
.steps__bar[aria-current='step'] .steps__name { font-weight: 500; color: var(--color-fg); }
.steps__live {
  min-height: 56px;
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}
.steps__title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.steps__desc { margin: 4px 0 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.steps__desc:empty { display: none; }
.steps__controls { display: flex; align-items: center; gap: 8px; }
.steps__btn {
  display: inline-flex;
  height: 32px;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-fg-muted);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.steps__btn:hover:not(:disabled) { border-color: var(--color-border-strong); color: var(--color-fg); }
.steps__btn:focus-visible { outline: 2px solid var(--color-ring); }
.steps__btn:disabled { opacity: 0.4; cursor: default; }
@media (pointer: coarse) { .steps__btn { height: 44px; } }
.steps__count { margin-left: auto; flex-shrink: 0; white-space: nowrap; font-size: 12px; color: var(--color-fg-subtle); font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .steps__fill { transition: none; }
}`,
    js: `// Reprodutor de etapas: barras clicáveis, anterior e próximo, e reprodução que para no último passo (sem biblioteca).
(() => {
  const options = {
    texts: { play: 'Reproduzir', pause: 'Pausar' },
    onIndexChange: (index, root) => {},
  }

  function player(root) {
    const bars = [...root.querySelectorAll('[data-step]')]
    const title = root.querySelector('[data-steps-title]')
    const desc = root.querySelector('[data-steps-desc]')
    const count = root.querySelector('[data-steps-count]')
    const prev = root.querySelector('[data-steps-prev]')
    const next = root.querySelector('[data-steps-next]')
    const play = root.querySelector('[data-steps-play]')
    const interval = Number(root.dataset.interval) || 2500
    const last = bars.length - 1
    let index = Number(root.dataset.index) || 0
    let playing = root.hasAttribute('data-playing') && !!play
    let timer = 0

    function schedule() {
      clearTimeout(timer)
      if (!playing) return
      if (index >= last) return setPlaying(false)
      timer = setTimeout(() => go(index + 1), interval)
    }
    function setPlaying(on) {
      playing = on
      if (play) {
        play.setAttribute('aria-pressed', String(on))
        play.textContent = on ? options.texts.pause : options.texts.play
      }
      schedule()
    }
    function go(i) {
      index = Math.max(0, Math.min(last, i))
      root.dataset.index = String(index)
      bars.forEach((b, k) => {
        if (k === index) b.setAttribute('aria-current', 'step')
        else b.removeAttribute('aria-current')
        b.toggleAttribute('data-done', k <= index)
      })
      title.textContent = index + 1 + '. ' + bars[index].querySelector('.steps__name').textContent
      desc.textContent = bars[index].dataset.description || ''
      count.textContent = index + 1 + ' / ' + bars.length
      prev.disabled = index <= 0
      next.disabled = index >= last
      options.onIndexChange(index, root)
      schedule()
    }

    bars.forEach((b, k) => {
      b.toggleAttribute('data-done', k <= index)
      b.addEventListener('click', () => {
        setPlaying(false)
        go(k)
      })
    })
    prev.addEventListener('click', () => go(index - 1))
    next.addEventListener('click', () => go(index + 1))
    play?.addEventListener('click', () => {
      if (!playing && index >= last) go(0)
      setPlaying(!playing)
    })
    schedule()
  }

  document.querySelectorAll('[data-step-player]').forEach(player)
})()
`,
  }
}

export default port
