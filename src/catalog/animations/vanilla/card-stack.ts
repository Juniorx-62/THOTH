import type { VanillaPort } from '../../types'
import { tone } from './tones'

const CARDS = [
  { title: 'Reunião de alinhamento', when: 'Hoje, 14:00', who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', tone: 'primary' },
  { title: 'Revisar a proposta', when: 'Amanhã, 10:30', who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', tone: 'accent' },
  { title: 'Enviar o orçamento', when: '18/11, 9:00', who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', tone: 'success' },
  { title: 'Publicar a nova versão', when: '20/11, 16:00', who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', tone: 'info' },
]

/**
 * Pilha de cartões em HTML, CSS e JavaScript puro (porte de CardStack.tsx): um clique (ou Enter, ou Espaço) faz
 * o cartão da frente descer em metade do tempo, ir para o fim da pilha e os outros avançarem. Cada movimento sai
 * da posição em que o cartão está, pela Web Animations API, com a curva da página (a mola chega como linear()).
 * Com movimento reduzido, os cartões trocam de lugar sem se mover.
 */
export const cardStackPort: VanillaPort = (p, t) => {
  const gap = Number(p.gap ?? 10)
  const shrink = Number(p.shrink ?? 0.05)
  const n = CARDS.length
  return {
    html: `<div class="card-stack" data-card-stack style="padding-top: ${gap * (n - 1)}px">
  <button type="button" class="card-stack__button">
    <span class="card-stack__sr" data-card-stack-label>Mostrar o próximo cartão. Na frente agora: ${CARDS[0].title}</span>
${CARDS.map(
  (card, i) => `    <span class="card-stack__card" aria-hidden="true" data-card="${i}">
      <span class="card-stack__top">
        <span class="card-stack__tag" style="color: ${tone(card.tone)}">Tarefa</span>
        <span class="card-stack__count">${i + 1}/${n}</span>
      </span>
      <span class="card-stack__title">${card.title}</span>
      <span class="card-stack__meta">
        <img src="${card.photo}" alt="" width="24" height="24" loading="lazy" decoding="async" draggable="false">
        ${card.who} · ${card.when}
      </span>
    </span>`,
).join('\n')}
  </button>
  <span class="card-stack__sr" role="status" data-card-stack-status>Cartão 1 de ${n}: ${CARDS[0].title}</span>
</div>`,
    css: `.card-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 48px;
  font-family: system-ui, sans-serif;
}
.card-stack__button {
  position: relative;
  width: min(280px, 85vw);
  max-width: 100%;
  height: 132px;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.card-stack__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 4px;
}
.card-stack__card {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #2a2a2a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 4px 6px -4px rgb(0 0 0 / 0.3);
  transform-origin: 50% 0%;
}
.card-stack__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-stack__tag {
  font: 600 11px/1 ui-monospace, monospace;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.card-stack__count {
  font: 12px/16px ui-monospace, monospace;
  color: #9a9a94;
}
.card-stack__title {
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
  letter-spacing: -0.011em;
  color: #f6f6f0;
}
.card-stack__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 16px;
  color: #bdbdb6;
}
.card-stack__meta img {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #2a2a2a;
  object-fit: cover;
}
.card-stack__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Pilha de cartões: o da frente desce e vai para o fim; os outros avançam (Web Animations API, sem biblioteca).
const options = {
  gap: ${gap}, // px que cada cartão de trás aparece acima do da frente
  shrink: ${shrink}, // quanto cada cartão de trás é menor (0.05 = 5% por cartão)
  duration: ${t.duration}, // ms do avanço; a descida leva a metade
  delay: ${t.delay}, // ms antes de começar
  easing: '${t.easing}',
}

function cardStack(root, opts = options) {
  const button = root.querySelector('button')
  const cards = [...root.querySelectorAll('[data-card]')]
  const titles = cards.map((card) => card.querySelector('.card-stack__title').textContent)
  const label = root.querySelector('[data-card-stack-label]')
  const status = root.querySelector('[data-card-stack-status]')
  const n = cards.length
  let order = cards.map((_, i) => i) // order[0] é o cartão da frente
  let leaving = false
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  // Leva o cartão até a pose, saindo de onde ele está agora (inclusive no meio de outro movimento).
  function moveTo(card, transform, duration) {
    const from = getComputedStyle(card).transform
    card.getAnimations().forEach((a) => a.cancel())
    card.style.transform = transform
    if (reduce() || !duration) return Promise.resolve()
    return card
      .animate([{ transform: from === 'none' ? 'none' : from }, { transform }], { duration, delay: opts.delay, easing: opts.easing })
      .finished.catch(() => {})
  }
  const pose = (i) => 'translateY(' + -i * opts.gap + 'px) rotate(0deg) scale(' + (1 - i * opts.shrink) + ')'
  function layout(duration) {
    cards.forEach((card, id) => {
      const i = order.indexOf(id)
      card.style.zIndex = String(n - i)
      moveTo(card, pose(i), duration)
    })
    const front = titles[order[0]]
    label.textContent = 'Mostrar o próximo cartão. Na frente agora: ' + front
    status.textContent = 'Cartão ' + (order[0] + 1) + ' de ' + n + ': ' + front
  }

  layout(0)
  button.addEventListener('click', () => {
    if (leaving) return
    leaving = true
    // Passo 1, mais rápido: o cartão da frente só sai do caminho.
    moveTo(cards[order[0]], 'translateY(52px) rotate(-3deg) scale(1)', opts.duration / 2).then(() => {
      // Passo 2: ele vai para o fim da pilha e os outros avançam.
      order = [...order.slice(1), order[0]]
      leaving = false
      layout(opts.duration)
    })
  })
}

document.querySelectorAll('[data-card-stack]').forEach((root) => cardStack(root))
`,
  }
}
