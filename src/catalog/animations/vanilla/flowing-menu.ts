import type { VanillaPort } from '../../types'

const ITEMS = ['Projetos', 'Estúdio', 'Jornal', 'Contato']
const PHOTOS = ['/fotos/premium/lago-dolomitas.webp', '/fotos/premium/cidade-neon.webp', '/fotos/premium/costa-turquesa.webp', '/fotos/premium/aurora-montanhas.webp']
const NOTES = ['24 projetos', 'Quem somos', '12 artigos', 'Vamos conversar']

/**
 * Menu fluido em HTML, CSS e JavaScript puro (porte de FlowingMenu.tsx): uma faixa colorida entra pela borda por
 * onde o mouse chegou (em cima ou embaixo), com o nome repetido em letreiro e uma foto redonda entre as palavras, e
 * sai pela borda por onde ele saiu. A faixa se move pela Web Animations API, saindo de onde está; o letreiro é um
 * @keyframes que só roda com a faixa à mostra. O nome continua um link comum e a faixa é enfeite, escondida dos
 * leitores de tela; o foco do teclado também mostra a faixa. Com movimento reduzido, ela aparece sem deslizar e o
 * letreiro fica parado.
 */
export const flowingMenuPort: VanillaPort = () => ({
  html: `<nav class="flowing-menu" aria-label="Menu" data-flowing-menu>
  <ul class="flowing-menu__list">
${ITEMS.map((label, i) => `    <li class="flowing-menu__row">
      <a href="#" class="flowing-menu__link">
        <span class="flowing-menu__num">${String(i + 1).padStart(2, '0')}</span>
        <span class="flowing-menu__label">${label}</span>
        <span class="flowing-menu__note">${NOTES[i % NOTES.length]}</span>
        <span class="flowing-menu__arrow" aria-hidden="true">↗</span>
      </a>
      <span class="flowing-menu__strip" aria-hidden="true">
        <span class="flowing-menu__track">
${Array.from({ length: 12 }, (_, k) => `          <span class="flowing-menu__item">${label}<img src="${PHOTOS[(i + k) % PHOTOS.length]}" alt="" width="64" height="36" loading="lazy" decoding="async" draggable="false"></span>`).join('\n')}
        </span>
      </span>
    </li>`).join('\n')}
  </ul>
</nav>`,
  css: `.flowing-menu {
  box-sizing: border-box;
  width: min(560px, 100%);
  max-width: 100%;
  height: 320px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.flowing-menu__list {
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.flowing-menu__row {
  position: relative;
  flex: 1;
  min-height: 56px;
  overflow: hidden;
}
.flowing-menu__row + .flowing-menu__row { border-top: 1px solid #3a3a3a; }
.flowing-menu__link {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 100%;
  padding: 0 24px;
  color: #f6f6f0;
  text-decoration: none;
}
.flowing-menu__link:focus-visible { outline: 2px solid #fff21a; outline-offset: -2px; }
.flowing-menu__num { width: 24px; font: 12px/1 ui-monospace, monospace; color: #9a9a94; font-variant-numeric: tabular-nums; }
.flowing-menu__label,
.flowing-menu__item { font-size: 34px; line-height: 1; font-weight: 600; letter-spacing: -0.025em; }
.flowing-menu__note { display: none; margin-left: auto; font-size: 12px; color: #9a9a94; }
.flowing-menu__arrow { margin-left: auto; font-size: 18px; color: #9a9a94; }
@media (min-width: 640px) {
  .flowing-menu__note { display: inline; }
  .flowing-menu__arrow { margin-left: 0; }
}
.flowing-menu__strip {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  overflow: hidden;
  pointer-events: none;
  background: #fff21a;
  color: #171717;
  transform: translateY(-101%);
  visibility: hidden;
}
.flowing-menu__row[data-open] .flowing-menu__strip { visibility: visible; }
.flowing-menu__track {
  display: flex;
  align-items: center;
  width: max-content;
  white-space: nowrap;
}
.flowing-menu__row[data-open] .flowing-menu__track { animation: flowing-menu-marquee 9s linear infinite; }
.flowing-menu__item { display: flex; align-items: center; gap: 24px; padding-right: 24px; }
.flowing-menu__item img {
  width: 64px;
  height: 36px;
  border-radius: 999px;
  object-fit: cover;
  box-shadow: 0 0 0 2px rgb(255 255 255 / 0.4);
}
@keyframes flowing-menu-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .flowing-menu__row[data-open] .flowing-menu__track { animation: none; }
}`,
  js: `// Menu fluido: a faixa entra pela borda por onde o mouse chegou e sai pela borda por onde ele saiu (sem biblioteca).
const options = {
  duration: 500, // ms da faixa, fixo como no React
  easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
}

function flowingMenu(nav, opts = options) {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  nav.querySelectorAll('.flowing-menu__row').forEach((row) => {
    const strip = row.querySelector('.flowing-menu__strip')
    const link = row.querySelector('a')
    const offset = (edge) => (edge === 'top' ? 'translateY(-101%)' : 'translateY(101%)')
    const edgeOf = (e) => {
      const r = row.getBoundingClientRect()
      return e.clientY - r.top < r.height / 2 ? 'top' : 'bottom'
    }
    // Leva a faixa de onde ela está até o alvo; ao sair, só a esconde quando termina.
    function slide(to, show) {
      const from = getComputedStyle(strip).transform
      strip.getAnimations().forEach((a) => a.cancel())
      if (show) row.dataset.open = ''
      strip.style.transform = to
      const done = () => {
        if (!show) delete row.dataset.open
      }
      if (reduce()) return done()
      strip.animate([{ transform: from === 'none' ? 'none' : from }, { transform: to }], { duration: opts.duration, easing: opts.easing }).finished.then(done, () => {})
    }
    const open = (edge) => {
      if (!row.hasAttribute('data-open')) strip.style.transform = offset(edge) // entra pela borda certa
      slide('translateY(0)', true)
    }
    const close = (edge) => row.hasAttribute('data-open') && slide(offset(edge), false)

    row.addEventListener('pointerenter', (e) => open(edgeOf(e)))
    row.addEventListener('pointerleave', (e) => close(edgeOf(e)))
    link.addEventListener('focus', () => open('top'))
    link.addEventListener('blur', () => close('bottom'))
    link.addEventListener('click', (e) => e.preventDefault())
  })
}

document.querySelectorAll('[data-flowing-menu]').forEach((nav) => flowingMenu(nav))
`,
})
