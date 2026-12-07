import type { VanillaPort } from '../../types'

const PAGES = [
  { id: 'overview', title: 'Visão geral', lines: [80, 64, 72] },
  { id: 'tokens', title: 'Tokens', lines: [56, 88, 40] },
  { id: 'export', title: 'Exportar', lines: [70, 50, 84] },
]

const pageMarkup = (page: (typeof PAGES)[number]) =>
  `<span class="directional-page__heading">${page.title}</span>${page.lines.map((w) => `<span class="directional-page__line" style="width: ${w}%"></span>`).join('')}`

/**
 * Transição direcional em HTML, CSS e JavaScript puro (porte de DirectionalPages.tsx): a nova página entra pelo
 * lado da aba escolhida e a antiga sai pelo lado oposto, as duas ao mesmo tempo (Web Animations API, com a curva
 * da página; a mola chega como linear()). Com movimento reduzido, as páginas só se cruzam no lugar, sem deslocar.
 */
export const directionalPagePort: VanillaPort = (p, t) => {
  const distance = Number(p.distance ?? 40)
  return {
    html: `<div class="directional-page" data-directional-page>
  <div class="directional-page__tabs" role="tablist" aria-label="Páginas">
${PAGES.map((page, i) => `    <button type="button" role="tab" id="directional-tab-${page.id}" aria-selected="${i === 0}" aria-controls="directional-panel" data-page="${i}">${page.title}</button>`).join('\n')}
  </div>
  <div class="directional-page__panel" id="directional-panel" role="tabpanel" aria-labelledby="directional-tab-${PAGES[0].id}">
    <div class="directional-page__page">${pageMarkup(PAGES[0])}</div>
  </div>
${PAGES.map((page, i) => `  <template data-page-content="${i}">${pageMarkup(page)}</template>`).join('\n')}
</div>`,
    css: `.directional-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 288px;
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.directional-page__tabs {
  display: flex;
  gap: 4px;
  padding: 2px;
  border: 1px solid #3a3a3a;
  border-radius: 8px;
  background: #1a1a1a;
}
.directional-page__tabs button {
  flex: 1;
  padding: 4px 0;
  border: 0;
  border-radius: 6px;
  background: none;
  color: #bdbdb6;
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
}
.directional-page__tabs button[aria-selected='true'] {
  background: #2a2a2a;
  color: #f6f6f0;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
}
.directional-page__tabs button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.directional-page__panel {
  position: relative;
  height: 144px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #1f1f1f;
}
.directional-page__page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
}
.directional-page__heading {
  font-size: 14px;
  font-weight: 500;
  color: #f6f6f0;
}
.directional-page__line {
  height: 8px;
  border-radius: 999px;
  background: #333;
}`,
    js: `// Transição direcional: a página nova entra pelo lado escolhido e a antiga sai pelo outro (Web Animations API).
const options = {
  distance: ${distance}, // px que as páginas percorrem
  duration: ${t.duration}, // ms
  delay: ${t.delay}, // ms antes de começar
  easing: '${t.easing}', // uma mola já vem como linear()
}

function directionalPage(root, opts = options) {
  const tabs = [...root.querySelectorAll('[role="tab"]')]
  const panel = root.querySelector('[role="tabpanel"]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let index = 0

  function go(i) {
    if (i === index) return
    const dir = i > index ? 1 : -1
    const d = reduce.matches ? 0 : opts.distance
    index = i
    tabs.forEach((tab, n) => tab.setAttribute('aria-selected', String(n === i)))
    panel.setAttribute('aria-labelledby', tabs[i].id)
    const timing = { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: 'both' }

    // A página atual (e qualquer uma ainda saindo) sai pelo lado oposto, a partir de onde está agora.
    panel.querySelectorAll('.directional-page__page:not([data-leaving])').forEach((old) => {
      old.dataset.leaving = ''
      const from = getComputedStyle(old)
      old.getAnimations().forEach((a) => a.cancel())
      const out = old.animate(
        [{ transform: from.transform === 'none' ? 'none' : from.transform, opacity: from.opacity }, { transform: 'translateX(' + -dir * d + 'px)', opacity: 0 }],
        timing,
      )
      out.finished.then(() => old.remove(), () => {})
    })
    const page = document.createElement('div')
    page.className = 'directional-page__page'
    page.append(root.querySelector('[data-page-content="' + i + '"]').content.cloneNode(true))
    panel.append(page)
    page.animate([{ transform: 'translateX(' + dir * d + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], timing)
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => go(i)))
}

document.querySelectorAll('[data-directional-page]').forEach((root) => directionalPage(root))
`,
  }
}
