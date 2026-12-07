import type { VanillaPort } from '../../types'

const CARDS = [
  { title: 'Escolha a peça', text: 'Navegue pela biblioteca e veja cada uma funcionando de verdade.', tone: '#fff21a', photo: '/fotos/premium/costa-turquesa.webp' },
  { title: 'Ajuste ao seu jeito', text: 'Mude as propriedades e acompanhe o código mudando junto.', tone: '#a668ff', photo: '/fotos/premium/lago-alpino.webp' },
  { title: 'Teste em qualquer tela', text: 'Confira em celular, tablet e computador, nos dois temas.', tone: '#5eead4', photo: '/fotos/premium/cidade-neon.webp' },
  { title: 'Exporte o código', text: 'Leve só os arquivos de que precisa para o seu projeto.', tone: '#ff8ab3', photo: '/fotos/premium/aurora-montanhas.webp' },
  { title: 'Publique', text: 'Tudo pronto para ir ao ar, sem retrabalho.', tone: '#9a9a94', photo: '/fotos/premium/toquio-neon.webp' },
]

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Pilha na rolagem em HTML, CSS e JavaScript puro (porte de ScrollStack.tsx): os cartões grudam perto do topo
 * da área (position: sticky, CSS puro) e os que ficam por baixo encolhem um pouco, como um baralho; só o encolher
 * é escrito, um quadro por vez, durante a rolagem. Cada cartão tem o número da etapa, título, texto e foto. Com
 * movimento reduzido, os cartões se empilham sem encolher.
 */
export const scrollStackPort: VanillaPort = (p) => {
  const cards = CARDS.slice(0, Math.max(2, Math.min(5, Number(p.count ?? 5))))
  const height = Number(p.height ?? 320)
  return {
    html: `<div class="scroll-stack" data-scroll-stack tabindex="0" role="region" aria-label="Etapas" style="height: ${height}px">
  <ul class="scroll-stack__list">
${cards
  .map(
    (c, i) => `    <li class="scroll-stack__card" data-card style="top: ${16 + i * 14}px; --tone: ${c.tone}">
      <div class="scroll-stack__body">
        <span class="scroll-stack__step">${pad(i + 1)} / ${pad(cards.length)}</span>
        <div>
          <h3>${c.title}</h3>
          <p>${c.text}</p>
        </div>
      </div>
      <img src="${c.photo}" alt="" draggable="false">
    </li>`,
  )
  .join('\n')}
  </ul>
  <div class="scroll-stack__tail" aria-hidden="true" style="height: ${height * 0.6}px"></div>
</div>`,
    css: `.scroll-stack {
  width: 480px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 0 16px;
  overflow-y: auto;
  border: 1px solid #3a3a3a;
  border-radius: 24px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.scroll-stack:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.scroll-stack__list {
  margin: 0;
  padding: 16px 0 0;
  list-style: none;
}
.scroll-stack__card {
  position: sticky;
  display: grid;
  grid-template-columns: 1fr 38%;
  gap: 16px;
  height: 176px;
  box-sizing: border-box;
  margin-bottom: 24px;
  padding: 16px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 24px;
  background: linear-gradient(150deg, color-mix(in oklab, var(--tone) 38%, #2a2a2a), #2a2a2a 70%);
  box-shadow: 0 28px 64px -12px rgb(0 0 0 / 0.75), 0 8px 16px -8px rgb(0 0 0 / 0.5);
  transform-origin: top;
}
.scroll-stack__body {
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: space-between;
}
.scroll-stack__step {
  color: #9a9a94;
  font: 12px/16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.1em;
}
.scroll-stack__card h3 {
  margin: 0;
  color: #f6f6f0;
  font-size: 18px;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.scroll-stack__card p {
  margin: 6px 0 0;
  color: #bdbdb6;
  font-size: 14px;
  line-height: 20px;
}
.scroll-stack__card img {
  width: 100%;
  height: 100%;
  border-radius: 18px;
  object-fit: cover;
  outline: 1px solid rgb(246 246 240 / 0.1);
  outline-offset: -1px;
}`,
    js: `// Pilha na rolagem: os cartões grudam (CSS) e os de baixo encolhem conforme são cobertos (sem biblioteca).
const options = {
  shrink: ${Number(p.shrink ?? 0.04)}, // quanto cada cartão coberto encolhe, de 0 a 0.1
  height: ${height}, // px da área com rolagem
}

function scrollStack(area, opts = options) {
  const cards = [...area.querySelectorAll('[data-card]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  area.style.height = opts.height + 'px'
  area.querySelector('.scroll-stack__tail').style.height = opts.height * 0.6 + 'px'

  // Um cartão encolhe um degrau para cada cartão de depois dele que já grudou no topo.
  const update = () => {
    frame = 0
    if (reduce.matches) return
    const top = area.getBoundingClientRect().top
    cards.forEach((card, i) => {
      let covers = 0
      for (let j = i + 1; j < cards.length; j++) {
        if (cards[j].getBoundingClientRect().top - top <= 16 + j * 14 + 4) covers++
      }
      card.style.transform = 'scale(' + (1 - covers * opts.shrink) + ')'
    })
  }
  area.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(update)
  }, { passive: true })
}

document.querySelectorAll('[data-scroll-stack]').forEach((area) => scrollStack(area))
`,
  }
}
