import type { VanillaPort } from '../../types'
import { TONES } from './tones'

const ITEMS = ['Início', 'Projetos', 'Estúdio', 'Contato']
const NOTES = ['Começo de tudo', 'Ensaios e filmes', 'Quem somos', 'Vamos conversar']

/**
 * Menu em camadas em HTML, CSS e JavaScript puro (porte de StaggeredMenu.tsx): um botão abre um painel de altura
 * total; duas folhas coloridas entram varrendo, o painel vem atrás e os links sobem um a um, numerados, com as redes
 * e um e-mail no pé. Tudo por transições de CSS (só transform e opacity), com os atrasos escritos em variáveis. É
 * uma divulgação: o botão alterna aria-expanded, Esc fecha e devolve o foco ao botão, e o painel fecha também para
 * leitores de tela (visibility). Com movimento reduzido, o painel só aparece.
 */
export const staggeredMenuPort: VanillaPort = (p) => {
  const stagger = Number(p.stagger ?? 0.08)
  const side = p.side === 'left' ? 'left' : 'right'
  return {
    html: `<div class="staggered-menu" data-side="${side}" data-staggered-menu>
  <div class="staggered-menu__top">
    <span class="staggered-menu__brand"><span class="staggered-menu__logo" aria-hidden="true"><span></span></span>Estúdio Aurora</span>
    <button type="button" class="staggered-menu__toggle" aria-expanded="false" aria-controls="staggered-menu-nav">
      <span data-label>Menu</span>
      <span class="staggered-menu__bars" aria-hidden="true"><span></span><span></span></span>
    </button>
  </div>
  <span class="staggered-menu__sheet" aria-hidden="true" style="--i: 0; background: ${TONES['chart-2']}"></span>
  <span class="staggered-menu__sheet" aria-hidden="true" style="--i: 1; background: ${TONES['chart-1']}"></span>
  <nav id="staggered-menu-nav" class="staggered-menu__panel" aria-label="Menu principal">
    <ul class="staggered-menu__list">
${ITEMS.map((label, i) => `      <li style="--i: ${i}"><a href="#"><span class="staggered-menu__num">${String(i + 1).padStart(2, '0')}</span><span class="staggered-menu__label">${label}</span><span class="staggered-menu__note">${NOTES[i % NOTES.length]}</span></a></li>`).join('\n')}
    </ul>
    <div class="staggered-menu__foot" style="--i: ${ITEMS.length}">
      <span class="staggered-menu__social"><span>Instagram</span><span>Behance</span><span>Vimeo</span></span>
      <span>ola@estudioaurora.com.br</span>
    </div>
  </nav>
</div>`,
    css: `.staggered-menu {
  --stagger: ${stagger}s;
  --from: 100%;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  box-sizing: border-box;
  width: min(480px, 100%);
  max-width: 100%;
  height: 320px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
  container-type: inline-size;
}
.staggered-menu[data-side='left'] { --from: -100%; }
.staggered-menu__top {
  position: relative;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
}
.staggered-menu__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #f6f6f0;
}
.staggered-menu__logo {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  border: 2px solid currentColor;
  border-radius: 50%;
}
.staggered-menu__logo span { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.staggered-menu__toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid #7a7a7a;
  border-radius: 999px;
  background: rgb(42 42 42 / 0.8);
  color: #f6f6f0;
  font: 500 14px/1 system-ui, sans-serif;
  cursor: pointer;
}
.staggered-menu__toggle:focus-visible { outline: 2px solid #fff21a; outline-offset: 2px; }
.staggered-menu__bars { display: grid; gap: 3px; }
.staggered-menu__bars span { display: block; width: 16px; height: 2px; border-radius: 999px; background: currentColor; transition: transform 150ms; }
.staggered-menu[data-open] .staggered-menu__bars span:first-child { transform: translateY(2.5px) rotate(45deg); }
.staggered-menu[data-open] .staggered-menu__bars span:last-child { transform: translateY(-2.5px) rotate(-45deg); }
.staggered-menu__sheet,
.staggered-menu__panel {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 72%;
  transform: translateX(var(--from));
  visibility: hidden;
  transition: transform 500ms var(--ease) var(--d, 0s), visibility 0s linear calc(500ms + var(--d, 0s));
}
.staggered-menu[data-side='right'] :is(.staggered-menu__sheet, .staggered-menu__panel) { right: 0; }
.staggered-menu[data-side='left'] :is(.staggered-menu__sheet, .staggered-menu__panel) { left: 0; }
.staggered-menu__sheet { z-index: 10; --d: calc(var(--i) * 0.07s); }
.staggered-menu__panel {
  z-index: 20;
  --d: 0.14s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 80px 0 20px;
  background: #171717;
  box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.5);
}
.staggered-menu[data-open] :is(.staggered-menu__sheet, .staggered-menu__panel) {
  transform: translateX(0);
  visibility: visible;
  transition: transform 500ms var(--ease) var(--d, 0s), visibility 0s;
}
.staggered-menu__list { display: flex; flex-direction: column; margin: 0; padding: 0 28px; list-style: none; }
.staggered-menu__list li {
  border-bottom: 1px solid #3a3a3a;
  opacity: 0;
  transform: translateY(28px);
  transition: transform 450ms var(--ease), opacity 450ms var(--ease);
}
.staggered-menu[data-open] .staggered-menu__list li {
  opacity: 1;
  transform: translateY(0);
  transition-delay: calc(0.35s + var(--i) * var(--stagger));
}
.staggered-menu__list a { display: flex; align-items: baseline; gap: 12px; padding: 10px 0; color: #f6f6f0; text-decoration: none; }
.staggered-menu__list a:focus-visible { outline: 2px solid #fff21a; outline-offset: 2px; }
.staggered-menu__num { font: 11px/1 ui-monospace, monospace; color: #9a9a94; font-variant-numeric: tabular-nums; }
.staggered-menu__label { font-size: 26px; line-height: 1; font-weight: 600; letter-spacing: -0.025em; transition: transform 300ms, color 300ms; }
.staggered-menu__list a:hover .staggered-menu__label { transform: translateX(6px); color: #fff21a; }
.staggered-menu__note { display: none; margin-left: auto; font-size: 12px; color: #9a9a94; }
@container (min-width: 24rem) { .staggered-menu__note { display: inline; } }
.staggered-menu__foot {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 28px;
  font-size: 12px;
  color: #9a9a94;
  opacity: 0;
  transition: opacity 400ms;
}
.staggered-menu[data-open] .staggered-menu__foot { opacity: 1; transition-delay: calc(0.35s + var(--i) * var(--stagger)); }
.staggered-menu__social { display: flex; gap: 16px; color: #bdbdb6; }
@media (prefers-reduced-motion: reduce) {
  .staggered-menu *,
  .staggered-menu[data-open] * { transition: none !important; }
}`,
    js: `// Menu em camadas: folhas coloridas varrem, o painel entra e os links sobem um a um (transições de CSS, sem biblioteca).
const options = {
  stagger: ${stagger}, // s entre um link e o próximo
  side: '${side}', // 'right' ou 'left': de que lado o painel abre
}

function staggeredMenu(root, opts = options) {
  const button = root.querySelector('.staggered-menu__toggle')
  const label = button.querySelector('[data-label]')
  root.style.setProperty('--stagger', opts.stagger + 's')
  root.dataset.side = opts.side
  const setOpen = (open) => {
    if (open) root.dataset.open = ''
    else delete root.dataset.open
    button.setAttribute('aria-expanded', String(open))
    label.textContent = open ? 'Fechar' : 'Menu'
  }
  button.addEventListener('click', () => setOpen(!root.hasAttribute('data-open')))
  root.querySelectorAll('.staggered-menu__list a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()))
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !root.hasAttribute('data-open')) return
    setOpen(false)
    button.focus() // Esc fecha e devolve o foco ao botão
  })
}

document.querySelectorAll('[data-staggered-menu]').forEach((root) => staggeredMenu(root))
`,
  }
}
