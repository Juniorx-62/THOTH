import type { VanillaPort } from '../../types'

const BARS = [42, 64, 50, 78, 58, 92, 70]
const MOON = '<path d="M21.5 14.08A9.5 9.5 0 0 1 9.92 2.5 9.5 9.5 0 1 0 21.5 14.08Z" />'
const SUN = '<circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />'

/**
 * Revelação de tema em HTML, CSS e JavaScript puro (porte de ThemeReveal.tsx): o tema do painel troca com um círculo
 * que se espalha a partir do clique. Sem biblioteca: a View Transitions API fotografa o painel antes e depois da
 * troca, e um círculo em clip-path revela a foto nova sobre a velha. Só o painel ganha um nome de transição, então o
 * resto da página fica parado. Sem a API, ou com movimento reduzido, o tema troca na hora. O tema é o atributo
 * data-theme do painel, com as cores dos dois temas do THOTH escritas no CSS.
 */
export const themeRevealPort: VanillaPort = (_p, t) => ({
  html: `<div class="theme-reveal">
  <div class="theme-reveal__panel" data-theme="light" data-theme-reveal>
    <div class="theme-reveal__bar">
      <span class="theme-reveal__title"><span class="theme-reveal__dot" aria-hidden="true"></span>Painel da loja</span>
      <button type="button" class="theme-reveal__button" aria-label="Usar o tema escuro">
        <svg class="theme-reveal__icon theme-reveal__icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MOON}</svg>
        <svg class="theme-reveal__icon theme-reveal__icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SUN}</svg>
      </button>
    </div>
    <div class="theme-reveal__body">
      <div class="theme-reveal__stat"><span class="theme-reveal__label">Pedidos hoje</span><span class="theme-reveal__value">128</span></div>
      <div class="theme-reveal__stat"><span class="theme-reveal__label">Faturamento</span><span class="theme-reveal__value">R$ 8.420</span></div>
      <div class="theme-reveal__chart" aria-hidden="true">
${BARS.map((h) => `        <span style="height: ${h}%"></span>`).join('\n')}
      </div>
    </div>
  </div>
  <p class="theme-reveal__fallback" hidden>Seu navegador não tem a View Transitions API, então o tema troca na hora.</p>
</div>`,
  css: `.theme-reveal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-family: system-ui, sans-serif;
}
/* Os dois temas do THOTH, escritos direto: a página exportada não carrega os tokens. */
.theme-reveal__panel[data-theme='light'] {
  --bg: #f7f6f0; --surface: #ffffff; --elevated: #ffffff; --muted: #e8e7dc; --border: #d9d8cb; --strong: #858479;
  --fg: #171717; --subtle: #62625b; --primary: #fff21a;
}
.theme-reveal__panel[data-theme='dark'] {
  --bg: #171717; --surface: #212121; --elevated: #2a2a2a; --muted: #333333; --border: #3a3a3a; --strong: #7a7a7a;
  --fg: #f6f6f0; --subtle: #9a9a94; --primary: #fff21a;
}
.theme-reveal__panel {
  box-sizing: border-box;
  width: min(300px, 90vw);
  max-width: 100%;
  overflow: hidden;
  border: 1px solid var(--strong);
  border-radius: 16px;
  background: var(--bg);
  color: var(--fg);
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 4px 6px -4px rgb(0 0 0 / 0.3);
}
.theme-reveal__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
}
.theme-reveal__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
}
.theme-reveal__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
}
.theme-reveal__button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--strong);
  border-radius: 8px;
  background: var(--elevated);
  color: var(--fg);
  cursor: pointer;
}
.theme-reveal__button:hover { background: var(--muted); }
.theme-reveal__button:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
.theme-reveal__icon { width: 16px; height: 16px; }
.theme-reveal__panel[data-theme='light'] .theme-reveal__icon--sun,
.theme-reveal__panel[data-theme='dark'] .theme-reveal__icon--moon { display: none; }
.theme-reveal__body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 12px;
}
.theme-reveal__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}
.theme-reveal__label { font-size: 11px; color: var(--subtle); }
.theme-reveal__value { font-size: 16px; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.theme-reveal__chart {
  grid-column: span 2;
  display: flex;
  align-items: flex-end;
  gap: 6px;
  box-sizing: border-box;
  height: 48px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}
.theme-reveal__chart span {
  flex: 1;
  border-radius: 2px;
  background: color-mix(in oklab, var(--primary) 70%, transparent);
}
.theme-reveal__fallback {
  max-width: 300px;
  margin: 0;
  font-size: 12px;
  text-align: center;
  color: #9a9a94;
}
/* A foto velha fica parada e a nova é revelada por cima; o resto da página não esmaece. */
::view-transition-old(theme-reveal-panel),
::view-transition-new(theme-reveal-panel) { animation: none; mix-blend-mode: normal; }
:root[data-theme-reveal-active]::view-transition-old(root),
:root[data-theme-reveal-active]::view-transition-new(root) { animation: none; }`,
  js: `// Revelação de tema: o tema novo se espalha em círculo a partir do clique (View Transitions API, sem biblioteca).
const options = {
  duration: ${t.duration}, // ms do círculo
  delay: ${t.delay}, // ms antes de começar
  easing: '${t.easing}', // curva do círculo
}

function themeReveal(panel, opts = options) {
  const button = panel.querySelector('.theme-reveal__button')
  const fallback = panel.parentElement.querySelector('.theme-reveal__fallback')
  const supported = typeof document.startViewTransition === 'function'
  if (!supported && fallback) fallback.hidden = false
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const name = 'theme-reveal-panel'
  let active = null // a transição em curso: um segundo clique rápido a substitui

  const apply = (next) => {
    panel.dataset.theme = next
    button.setAttribute('aria-label', next === 'dark' ? 'Usar o tema claro' : 'Usar o tema escuro')
  }

  button.addEventListener('click', (e) => {
    const next = panel.dataset.theme === 'dark' ? 'light' : 'dark'
    if (reduce() || !supported) return apply(next) // sem a API, ou com movimento reduzido: na hora
    // Ponto do clique dentro do painel, nos pixels dele. Pelo teclado (detail 0): o centro do botão.
    const r = panel.getBoundingClientRect()
    const scale = r.width / panel.offsetWidth || 1
    const b = button.getBoundingClientRect()
    const cx = e.detail === 0 ? b.left + b.width / 2 : e.clientX
    const cy = e.detail === 0 ? b.top + b.height / 2 : e.clientY
    const x = (cx - r.left) / scale
    const y = (cy - r.top) / scale
    const radius = Math.hypot(Math.max(x, panel.offsetWidth - x), Math.max(y, panel.offsetHeight - y))

    // Só o painel ganha o nome de transição (um painel por vez), então só ele se anima.
    document.querySelectorAll('[data-theme-reveal]').forEach((p) => p.style.removeProperty('view-transition-name'))
    panel.style.setProperty('view-transition-name', name)
    const root = document.documentElement
    root.setAttribute('data-theme-reveal-active', '')
    const transition = document.startViewTransition(() => apply(next))
    active = transition
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: 'both', pseudoElement: '::view-transition-new(' + name + ')' },
        )
      })
      .catch(() => {})
    transition.finished.finally(() => {
      if (active !== transition) return // uma transição mais nova é dona do nome agora
      active = null
      panel.style.removeProperty('view-transition-name')
      root.removeAttribute('data-theme-reveal-active')
    })
  })
}

document.querySelectorAll('[data-theme-reveal]').forEach((panel) => themeReveal(panel))
`,
})
