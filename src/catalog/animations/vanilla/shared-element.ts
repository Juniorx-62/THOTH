import type { VanillaPort } from '../../types'

const ITEMS = ['Cores', 'Tipografia', 'Espaço']

/**
 * Elemento compartilhado em HTML, CSS e JavaScript puro (porte de ExpandingCards.tsx, que usa layoutId): o cartão
 * cresce até virar a própria tela de detalhe, saindo da caixa dele, e o título viaja junto até o topo; o conteúdo
 * chega logo depois e sai primeiro. A caixa anima posição e tamanho de verdade (Web Animations API), então nada
 * se deforma. Escape ou Fechar desfaz e devolve o foco ao cartão. Com movimento reduzido, a troca é imediata.
 */
export const sharedElementPort: VanillaPort = (_p, t) => ({
  html: `<div class="shared-element" data-shared-element>
${ITEMS.map((item) => `  <button type="button" class="shared-element__card" data-item="${item}"><span class="shared-element__title">${item}</span></button>`).join('\n')}
</div>`,
  css: `.shared-element {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  width: 320px;
  max-width: 100%;
  height: 224px;
  font-family: system-ui, sans-serif;
}
.shared-element__card {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 12px;
  border: 1px solid #3a3a3a;
  border-radius: 12px;
  background: #2a2a2a;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.shared-element__card:focus-visible,
.shared-element__close:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.shared-element__title {
  display: inline-block;
  font-size: 14px;
  font-weight: 500;
  color: #f6f6f0;
  transform-origin: 0 0;
}
.shared-element__dialog {
  position: absolute;
  z-index: 10;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  padding: 16px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 12px;
  background: #333;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4);
}
.shared-element__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.shared-element__dialog .shared-element__title {
  font-size: 16px;
}
.shared-element__close {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: #bdbdb6;
  font: 12px/16px system-ui, sans-serif;
  cursor: pointer;
}
.shared-element__close:hover {
  background: #444;
}
.shared-element__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.shared-element__body span {
  height: 8px;
  border-radius: 999px;
  background: #4a4a4a;
}`,
  js: `// Elemento compartilhado: o cartão cresce até virar o detalhe e o título viaja junto (Web Animations API).
const options = {
  duration: ${t.duration}, // ms da transformação
  delay: ${t.delay}, // ms antes de começar
  easing: '${t.easing}', // uma mola já vem como linear()
}

function sharedElement(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let dialog = null
  let opener = null

  // A caixa de um elemento em relação à grade.
  const box = (el) => {
    const a = el.getBoundingClientRect()
    const b = root.getBoundingClientRect()
    return { top: a.top - b.top, left: a.left - b.left, width: a.width, height: a.height }
  }
  // Retângulo em relação à grade (as caixas acima estão nesse referencial).
  const rel = (el) => {
    const a = el.getBoundingClientRect()
    const b = root.getBoundingClientRect()
    return { top: a.top - b.top, left: a.left - b.left, height: a.height }
  }
  const px = (b) => ({ top: b.top + 'px', left: b.left + 'px', width: b.width + 'px', height: b.height + 'px', inset: 'auto' })
  const timing = () => ({ duration: reduce.matches ? 0 : opts.duration, delay: reduce.matches ? 0 : opts.delay, easing: opts.easing, fill: 'both' })

  // O título sai de onde estava o do cartão e assenta no lugar novo. As medidas são locais (dentro de cada caixa),
  // porque a caixa do detalhe também se move: no início ela está sobre o cartão, no fim ocupa a grade.
  function titleOffset(cardBox, cardTitle, dialogBox, dialogTitle) {
    const dx = cardTitle.left - cardBox.left - (dialogTitle.left - dialogBox.left)
    const dy = cardTitle.top - cardBox.top - (dialogTitle.top - dialogBox.top)
    return 'translate(' + dx + 'px, ' + dy + 'px) scale(' + cardTitle.height / dialogTitle.height + ')'
  }

  function open(card) {
    if (dialog) return
    opener = card
    const item = card.dataset.item
    const from = box(card)
    const fromTitle = rel(card.querySelector('.shared-element__title'))
    dialog = document.createElement('div')
    dialog.className = 'shared-element__dialog'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-label', item)
    dialog.innerHTML =
      '<div class="shared-element__head"><span class="shared-element__title"></span><button type="button" class="shared-element__close">Fechar</button></div>' +
      '<div class="shared-element__body"><span style="width: 90%"></span><span style="width: 70%"></span><span style="width: 80%"></span></div>'
    dialog.querySelector('.shared-element__title').textContent = item
    root.append(dialog)
    card.style.visibility = 'hidden' // o cartão "vira" o detalhe
    const to = box(dialog)
    const title = dialog.querySelector('.shared-element__title')
    // Medido antes de a animação começar, com a caixa ainda no tamanho final.
    const moved = titleOffset(from, fromTitle, to, rel(title))
    dialog.animate([px(from), px(to)], timing())
    title.animate([{ transform: moved }, { transform: 'none' }], timing())
    dialog.querySelector('.shared-element__body').animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce.matches ? 0 : 200, delay: reduce.matches ? 0 : 120 + opts.delay, fill: 'backwards' })
    dialog.querySelector('.shared-element__close').addEventListener('click', close)
    dialog.addEventListener('keydown', (e) => e.key === 'Escape' && close())
    dialog.querySelector('.shared-element__close').focus({ preventScroll: true })
  }

  function close() {
    if (!dialog) return
    const leaving = dialog
    const card = opener
    dialog = null
    leaving.getAnimations().forEach((a) => a.cancel())
    const title = leaving.querySelector('.shared-element__title')
    title.getAnimations().forEach((a) => a.cancel())
    const from = box(leaving)
    const to = box(card)
    const moved = titleOffset(to, rel(card.querySelector('.shared-element__title')), from, rel(title))
    leaving.querySelector('.shared-element__body').animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce.matches ? 0 : 80, fill: 'forwards' })
    const shrink = leaving.animate([px(from), px(to)], timing())
    title.animate([{ transform: 'none' }, { transform: moved }], timing())
    card.style.visibility = '' // por baixo do detalhe, que encolhe até cobri-lo; assim ele recebe o foco
    card.focus({ preventScroll: true })
    shrink.finished.then(
      () => {
        leaving.remove()
      },
      () => {},
    )
  }

  root.querySelectorAll('.shared-element__card').forEach((card) => card.addEventListener('click', () => open(card)))
}

document.querySelectorAll('[data-shared-element]').forEach((root) => sharedElement(root))
`,
})
