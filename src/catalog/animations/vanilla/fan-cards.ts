import type { VanillaPort } from '../../types'

const CARDS = [
  { file: 'montanha-neblina', title: 'Neblina' },
  { file: 'floresta-luz', title: 'Floresta' },
  { file: 'baloes', title: 'Capadócia' },
  { file: 'atitlan', title: 'Atitlán' },
  { file: 'arvore-lago', title: 'Árvore no lago' },
]

/**
 * Leque de cartões em HTML, CSS e JavaScript puro (porte de FanCards.tsx): uma pilha de fotos se abre em leque
 * quando o mouse (ou o foco do teclado) chega; o cartão sob o mouse sobe na sua direção e os vizinhos abrem
 * espaço. Clique para escolher a capa do álbum, que volta para o topo da pilha. No toque, o primeiro toque abre o
 * leque. Cada pose é um transform com transição CSS na curva da página (a mola chega como linear()). Com
 * movimento reduzido, as poses trocam sem percurso.
 */
export const fanCardsPort: VanillaPort = (p, t) => {
  const cover = Math.floor(CARDS.length / 2)
  return {
    html: `<div class="fan-cards">
  <div class="fan-cards__box" role="group" aria-label="Fotos do álbum" data-fan-cards>
${CARDS.map(
  (c, i) => `    <button type="button" class="fan-cards__card" aria-pressed="${i === cover}">
      <img src="/kit/assets/fotos/${c.file}-v.jpg" alt="" draggable="false">
      <span class="fan-cards__title">${c.title}</span>
      <span class="fan-cards__badge">Capa</span>
    </button>`,
).join('\n')}
  </div>
  <p class="fan-cards__sr" aria-live="polite">Capa do álbum: ${CARDS[cover].title}</p>
</div>`,
    css: `.fan-cards {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(340px, 88vw);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.fan-cards__box {
  position: relative;
  width: 100%;
  height: 194px;
  perspective: 900px;
}
.fan-cards__card {
  --w: 92px;
  --h: 124px;
  position: absolute;
  bottom: 24px;
  left: 50%;
  width: var(--w);
  height: var(--h);
  margin-left: calc(var(--w) / -2);
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 12px;
  background: #2a2a2a;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3), 0 0 0 1px rgb(0 0 0 / 0.1);
  outline: none;
  cursor: pointer;
  transition: transform ${t.duration}ms ${t.easing};
}
.fan-cards__box[data-small] .fan-cards__card {
  --w: 78px;
  --h: 106px;
}
.fan-cards__card:focus-visible {
  box-shadow: 0 0 0 2px #fff21a;
}
.fan-cards__card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
}
.fan-cards__title {
  position: absolute;
  inset: auto 0 0;
  padding: 24px 8px 6px;
  background: linear-gradient(to top, rgb(0 0 0 / 0.7), transparent);
  color: #fff;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  text-align: left;
}
.fan-cards__badge {
  position: absolute;
  top: 6px;
  left: 6px;
  display: none;
  padding: 2px 6px;
  border-radius: 999px;
  background: #fff21a;
  color: #171717;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
}
.fan-cards__card[aria-pressed='true'] .fan-cards__badge {
  display: block;
}
.fan-cards__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .fan-cards__card {
    transition: none;
  }
}`,
    js: `// Leque de cartões: a pilha se abre em leque e o cartão sob o mouse sobe (transições CSS, sem biblioteca).
const options = {
  spread: ${Number(p.spread ?? 36)}, // graus entre o primeiro e o último cartão aberto
  lift: ${Number(p.lift ?? 18)}, // px que o cartão sob o mouse sobe
  twist: ${Number(p.twist ?? 8)}, // graus que cada cartão vira de lado em 3D
}

function fanCards(box, opts = options) {
  const cards = [...box.querySelectorAll('.fan-cards__card')]
  const live = box.parentElement.querySelector('[aria-live]')
  const n = cards.length
  let open = false
  let hot = null
  let cover = cards.findIndex((c) => c.getAttribute('aria-pressed') === 'true')
  let pointerType = 'mouse'

  function render() {
    // O leque gira em torno de um ponto abaixo dos cartões, tão baixo quanto a largura deixa:
    // o canto de cima do último cartão tem de ficar dentro da caixa.
    const width = box.offsetWidth
    const small = width < 320
    box.toggleAttribute('data-small', small)
    const [cardW, cardH] = small ? [78, 106] : [92, 124]
    box.style.height = cardH + opts.lift + 52 + 'px'
    const half = ((opts.spread / 2) * Math.PI) / 180
    const reach = (width / 2 - 8 - (cardW / 2) * Math.cos(half)) / Math.max(0.05, Math.sin(half))
    const origin = Math.min(4, Math.max(1.6, reach / cardH))
    cards.forEach((card, i) => {
      const c = i - (n - 1) / 2
      let pose = { rotate: c * 0.9, x: 0, y: 0, z: 0, rotateY: 0, scale: 1 }
      if (open) {
        const isHot = hot === i
        pose = {
          rotate: n > 1 ? (c * opts.spread) / (n - 1) : 0,
          x: hot === null || isHot ? 0 : Math.sign(i - hot) * 10,
          y: isHot ? -opts.lift : Math.abs(c) * 2,
          z: isHot ? 40 : -Math.abs(c) * 12,
          rotateY: isHot ? 0 : -c * opts.twist,
          scale: isHot ? 1.05 : 1,
        }
      }
      card.style.transformOrigin = '50% ' + origin * 100 + '%'
      card.style.transform =
        'translate3d(' + pose.x + 'px, ' + pose.y + 'px, ' + pose.z + 'px) scale(' + pose.scale + ') rotate(' + pose.rotate + 'deg) rotateY(' + pose.rotateY + 'deg)'
      card.style.zIndex = String(open ? (hot === i ? 50 : i) : cover === i ? 50 : i)
      card.setAttribute('aria-pressed', String(cover === i))
    })
    live.textContent = 'Capa do álbum: ' + cards[cover].querySelector('.fan-cards__title').textContent
  }
  const close = () => {
    open = false
    hot = null
    render()
  }

  box.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return
    open = true
    render()
  })
  box.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && close())
  box.addEventListener('pointerdown', (e) => {
    pointerType = e.pointerType
    // Toque: tocar na área vazia fecha o leque aberto.
    if (e.pointerType !== 'mouse' && open && e.target === box) close()
  })
  box.addEventListener('focusout', (e) => {
    if (!box.contains(e.relatedTarget)) close()
  })
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      close()
    }
  })
  cards.forEach((card, i) => {
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return
      hot = i
      render()
    })
    card.addEventListener('focus', () => {
      open = true
      if (card.matches(':focus-visible')) hot = i
      render()
    })
    card.addEventListener('click', () => {
      // Toque: o primeiro toque só abre o leque.
      if (pointerType !== 'mouse' && !open) {
        open = true
        return render()
      }
      cover = i
      if (pointerType !== 'mouse') hot = i
      render()
    })
  })
  new ResizeObserver(render).observe(box)
  render()
}

document.querySelectorAll('[data-fan-cards]').forEach((box) => fanCards(box))
`,
  }
}
