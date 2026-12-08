import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Barra de chamada em HTML, CSS e JavaScript puro (porte de huddle-bar/HuddleBar.tsx): avatares sobrepostos
 * (um anel marca quem fala), silenciar como botão de alternância com nome que muda e sair da chamada. Quem
 * fala também vai num texto de aviso, então o anel nunca é o único sinal.
 */
const PEOPLE = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Alves', 'Elisa Pinto', 'Fábio Reis', 'Gabi Nunes']
const MAX_VISIBLE = 4
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
const num = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}

const MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'
const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`

const port: VanillaPort = (p) => {
  const title = typeof p.title === 'string' && p.title.trim() ? p.title : 'Revisão do lançamento'
  const count = num(p.count, 3, 1, 7)
  const speaking = num(p.speaking, 1, 0, 3)
  const muted = p.startMuted === true
  const people = PEOPLE.slice(0, count)
  const talking = people.slice(0, speaking)
  const shown = people.slice(0, MAX_VISIBLE)
  const extra = people.length - shown.length
  const status = talking.length
    ? `${talking.join(', ')} ${talking.length === 1 ? 'está falando' : 'estão falando'}`
    : `${people.length} ${people.length === 1 ? 'pessoa' : 'pessoas'} na chamada`
  const avatars = shown
    .map((name, i) => `<span class="huddle__avatar huddle__avatar--${i % 4}${i < speaking ? ' huddle__avatar--speaking' : ''}" title="${escapeHtml(name)}">${initials(name)}</span>`)
    .join('\n      ')
  const t = escapeHtml(title)
  return {
    html: `<div class="hb-demo" data-huddle-bar>
  <section class="huddle" aria-label="Chamada: ${t}">
    <div class="huddle__avatars" aria-hidden="true">
      ${avatars}${extra > 0 ? `\n      <span class="huddle__avatar huddle__avatar--extra">+${extra}</span>` : ''}
    </div>
    <div class="huddle__text">
      <p class="huddle__title" title="${t}">${t}</p>
      <p class="huddle__status" aria-live="polite">${status}</p>
    </div>
    <button type="button" class="huddle__button huddle__mute" aria-pressed="${muted}" aria-label="${muted ? 'Ativar o microfone' : 'Silenciar o microfone'}" data-huddle-mute>
      ${svg(`${MIC}<path class="huddle__slash" d="M4 4l16 16"/>`)}
    </button>
    <button type="button" class="huddle__button huddle__leave" aria-label="Sair da chamada" data-huddle-leave>
      ${svg('<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>')}
    </button>
  </section>
  <div class="hb-demo__left" hidden>
    Você saiu da chamada.
    <button type="button" class="hb-demo__rejoin" data-huddle-rejoin>Entrar de novo</button>
  </div>
</div>`,
    css: `.hb-demo { display: flex; box-sizing: border-box; width: min(448px, 100%); flex-direction: column; gap: 8px; font-family: system-ui, sans-serif; }
.huddle {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  align-items: center;
  gap: 12px;
  padding: 10px 10px 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
}
.huddle[hidden], .hb-demo__left[hidden] { display: none; }
.huddle__avatars { display: flex; flex-shrink: 0; }
.huddle__avatar {
  position: relative;
  display: grid;
  box-sizing: border-box;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 2px solid var(--color-surface);
  border-radius: 999px;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
}
.huddle__avatar + .huddle__avatar { margin-left: -8px; }
.huddle__avatar--0 { background: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface)); color: var(--color-primary-emphasis); }
.huddle__avatar--1 { background: color-mix(in srgb, var(--color-chart-3) 25%, var(--color-surface)); color: var(--color-fg); }
.huddle__avatar--2 { background: color-mix(in srgb, var(--color-accent) 25%, var(--color-surface)); color: var(--color-fg); }
.huddle__avatar--3 { background: var(--color-muted); color: var(--color-fg); }
.huddle__avatar--extra { background: var(--color-muted); color: var(--color-fg-muted); }
.huddle__avatar--speaking { box-shadow: 0 0 0 1px var(--color-surface), 0 0 0 3px var(--color-primary); z-index: 1; }
.huddle__text { min-width: 0; flex: 1; }
.huddle__title,
.huddle__status { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.huddle__title { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.huddle__status { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.huddle__button {
  display: grid;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 150ms, opacity 150ms;
}
@media (pointer: coarse) { .huddle__button { width: 44px; height: 44px; } }
.huddle__button svg { width: 16px; height: 16px; }
.huddle__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.huddle__mute { background: var(--color-muted); color: var(--color-fg); }
.huddle__mute:hover { background: var(--color-border); }
.huddle__mute[aria-pressed='true'] { background: color-mix(in srgb, var(--color-error) 15%, transparent); color: var(--color-error); }
.huddle__slash { display: none; }
.huddle__mute[aria-pressed='true'] .huddle__slash { display: inline; }
.huddle__leave { background: var(--color-error); color: var(--color-primary-fg); }
.huddle__leave:hover { opacity: 0.9; }
.hb-demo__left {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border: 1px dashed var(--color-border);
  border-radius: 16px;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-fg-muted);
}
.hb-demo__rejoin {
  padding: 4px 8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-primary-emphasis);
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
}
.hb-demo__rejoin:focus-visible { outline: 2px solid var(--color-ring); }
@media (prefers-reduced-motion: reduce) {
  .huddle__button { transition: none; }
}`,
    js: `// Barra de chamada: silenciar (alternância), sair e entrar de novo (sem biblioteca).
(() => {
  const options = {
    onMutedChange: (muted, root) => {},
    onLeave: (root) => {},
    onRejoin: (root) => {},
  }

  function huddle(root) {
    const bar = root.querySelector('.huddle')
    const mute = root.querySelector('[data-huddle-mute]')
    const leave = root.querySelector('[data-huddle-leave]')
    const left = root.querySelector('.hb-demo__left')
    const rejoin = root.querySelector('[data-huddle-rejoin]')

    mute.addEventListener('click', () => {
      const muted = mute.getAttribute('aria-pressed') !== 'true'
      mute.setAttribute('aria-pressed', String(muted))
      mute.setAttribute('aria-label', muted ? 'Ativar o microfone' : 'Silenciar o microfone')
      options.onMutedChange(muted, root)
    })
    // Sair troca a barra pelo aviso; o foco vai para "Entrar de novo", e de lá volta para o microfone.
    leave.addEventListener('click', () => {
      bar.hidden = true
      if (left) left.hidden = false
      rejoin?.focus()
      options.onLeave(root)
    })
    rejoin?.addEventListener('click', () => {
      left.hidden = true
      bar.hidden = false
      mute.focus()
      options.onRejoin(root)
    })
  }

  document.querySelectorAll('[data-huddle-bar]').forEach(huddle)
})()
`,
  }
}

export default port
