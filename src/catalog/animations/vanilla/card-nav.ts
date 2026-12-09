import type { VanillaPort } from '../../types'

const GROUPS = [
  { title: 'Produtos', tone: '#fff21a', photo: '/fotos/premium/costa-turquesa.webp', links: ['Painel', 'Relatórios', 'Integrações'] },
  { title: 'Empresa', tone: '#a668ff', photo: '/fotos/premium/cidade-neon.webp', links: ['Sobre', 'Carreiras', 'Imprensa'] },
  { title: 'Ajuda', tone: '#5eead4', photo: '/fotos/premium/lago-alpino.webp', links: ['Guias', 'Contato', 'Status'] },
]

const BAR = 56
const OPEN = 268

/**
 * Navegação em cartões em HTML, CSS e JavaScript puro (porte de CardNav.tsx): a barra se desdobra numa gaveta
 * de cartões, cada um com foto, título e links. A superfície tem tamanho fixo e é revelada por clip-path (nunca
 * pela altura), então abrir não empurra nada; os cartões chegam um depois do outro (opacidade e transform, por
 * transições CSS). O botão diz o estado com aria-expanded e, fechada, a gaveta sai da ordem do teclado (inert).
 * Com movimento reduzido, a gaveta troca sem deslocamento.
 */
export const cardNavPort: VanillaPort = (p) => ({
  html: `<div class="card-nav" data-card-nav>
  <nav class="card-nav__nav" aria-label="Principal">
    <div class="card-nav__surface">
      <div class="card-nav__bar">
        <span class="card-nav__brand"><span class="card-nav__mark" aria-hidden="true"></span>Aurora</span>
        <button type="button" class="card-nav__toggle" aria-expanded="false" aria-controls="card-nav-drawer">Explorar</button>
      </div>
      <div class="card-nav__drawer" id="card-nav-drawer" inert>
${GROUPS.map(
  (g, i) => `        <div class="card-nav__card" style="--tone: ${g.tone}; --i: ${i}">
          <img src="${g.photo}" alt="" draggable="false">
          <h3>${g.title}</h3>
          <ul>
${g.links.map((l) => `            <li><a href="#">${l}<span aria-hidden="true">↗</span></a></li>`).join('\n')}
          </ul>
        </div>`,
).join('\n')}
      </div>
    </div>
  </nav>
</div>`,
  css: `.card-nav {
  position: relative;
  width: 580px;
  max-width: 100%;
  height: 320px;
  border: 1px solid #3a3a3a;
  border-radius: 24px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.card-nav__nav {
  position: absolute;
  left: 12px;
  right: 12px;
  top: 50%;
  z-index: 10;
  height: ${OPEN}px;
  transform: translateY(-50%);
}
.card-nav__surface {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: ${OPEN}px;
  box-sizing: border-box;
  border-radius: 20px;
  background: #2a2a2a;
  box-shadow: 0 28px 64px -12px rgb(0 0 0 / 0.75), 0 8px 16px -8px rgb(0 0 0 / 0.5);
  /* Fechada, só a barra aparece: o resto é recortado, sem mudar a altura. */
  clip-path: inset(0px 0px ${OPEN - BAR}px 0px round 20px);
  transition: clip-path var(--card-nav-duration, 500ms) cubic-bezier(0.16, 1, 0.3, 1);
}
.card-nav--open .card-nav__surface {
  clip-path: inset(0px 0px 0px 0px round 20px);
}
/* A borda é uma camada própria, da altura do que aparece: na superfície recortada, o recorte cortava a borda de baixo. */
.card-nav__nav::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: ${BAR}px;
  box-sizing: border-box;
  border: 1px solid #7a7a7a;
  border-radius: 20px;
  pointer-events: none;
  transition: height var(--card-nav-duration, 500ms) cubic-bezier(0.16, 1, 0.3, 1);
}
.card-nav--open .card-nav__nav::after {
  height: ${OPEN}px;
}
.card-nav__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: ${BAR}px;
  padding: 0 16px;
}
.card-nav__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #f6f6f0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.card-nav__mark {
  width: 20px;
  height: 20px;
  border-radius: 12px;
  background: #fff21a;
}
.card-nav__toggle {
  height: 32px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: #fff21a;
  color: #171717;
  font: 500 14px/1 system-ui, sans-serif;
  cursor: pointer;
}
.card-nav__toggle:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.card-nav__drawer {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 0 8px 8px;
}
.card-nav__card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border-radius: 18px;
  background: color-mix(in oklab, var(--tone) 22%, #212121);
  opacity: 0;
  transform: translateY(18px);
  /* Ao fechar, todos saem juntos; ao abrir, um depois do outro. */
  transition:
    opacity var(--card-nav-card, 400ms) cubic-bezier(0.16, 1, 0.3, 1),
    transform var(--card-nav-card, 400ms) cubic-bezier(0.16, 1, 0.3, 1);
}
.card-nav--open .card-nav__card {
  opacity: 1;
  transform: none;
  transition-delay: calc(140ms + var(--i) * var(--card-nav-stagger, 80ms));
}
.card-nav__card img {
  width: 100%;
  height: 72px;
  border-radius: 14px;
  object-fit: cover;
  outline: 1px solid rgb(246 246 240 / 0.1);
  outline-offset: -1px;
}
.card-nav__card h3 {
  margin: 0;
  padding: 0 4px;
  color: #f6f6f0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}
.card-nav__card ul {
  margin: 0;
  padding: 0 4px;
  list-style: none;
}
.card-nav__card a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  overflow: hidden;
  padding: 2px 0;
  color: #bdbdb6;
  font-size: 12px;
  line-height: 16px;
  text-decoration: none;
  white-space: nowrap;
}
.card-nav__card a:hover {
  color: #f6f6f0;
}
.card-nav__card a:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 1px;
}
@media (prefers-reduced-motion: reduce) {
  .card-nav__nav::after,
  .card-nav__surface,
  .card-nav__card,
  .card-nav--open .card-nav__card {
    transition: none;
  }
}`,
  js: `// Navegação em cartões: o botão desdobra a gaveta; o CSS revela e faz os cartões chegarem (sem biblioteca).
const options = {
  stagger: ${Number(p.stagger ?? 0.08) * 1000}, // ms entre um cartão e o próximo
  duration: 500, // ms do recorte que abre a gaveta
  cardDuration: 400, // ms de cada cartão
}

function cardNav(root, opts = options) {
  const button = root.querySelector('[aria-expanded]')
  const drawer = root.querySelector('#' + button.getAttribute('aria-controls'))
  root.style.setProperty('--card-nav-stagger', opts.stagger + 'ms')
  root.style.setProperty('--card-nav-duration', opts.duration + 'ms')
  root.style.setProperty('--card-nav-card', opts.cardDuration + 'ms')
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true'
    button.setAttribute('aria-expanded', String(open))
    button.textContent = open ? 'Fechar' : 'Explorar'
    root.classList.toggle('card-nav--open', open)
    // Fechada, os links saem da ordem do teclado e da leitura.
    drawer.inert = !open
  })
  // Os links do exemplo não levam a lugar nenhum.
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()))
}

document.querySelectorAll('[data-card-nav]').forEach((root) => cardNav(root))
`,
})
