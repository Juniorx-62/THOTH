import { MousePointerClickIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'
import { tone } from './tones'

/**
 * Faísca em HTML, CSS e JavaScript puro (porte de ClickSpark.tsx): linhas finas saem do ponto exato do clique
 * e se apagam rápido. Cada linha é um elemento descartável animado pela Web Animations API; cada rajada gira
 * num ângulo ao acaso, para dois cliques nunca saírem iguais. Pelo teclado, a rajada sai do centro. Com
 * movimento reduzido, não há faíscas.
 */
export const clickSparkPort: VanillaPort = (p, t) => ({
  html: `<button type="button" class="click-spark" data-click-spark>
  <span class="click-spark__hint">
    ${iconSvg(MousePointerClickIcon, 'click-spark__icon')}
    Clique em qualquer lugar
  </span>
  <span class="click-spark__layer" aria-hidden="true"></span>
</button>`,
  css: `.click-spark {
  position: relative;
  display: grid;
  place-items: center;
  width: 320px;
  max-width: 100%;
  height: 176px;
  padding: 0;
  overflow: hidden;
  border: 1px dashed #7a7a7a;
  border-radius: 16px;
  background: #212121;
  color: #bdbdb6;
  font: 14px/20px system-ui, sans-serif;
  cursor: pointer;
}
.click-spark:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.click-spark__hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.click-spark__icon {
  width: 20px;
  height: 20px;
  color: #9a9a94;
}
.click-spark__layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.click-spark__line {
  position: absolute;
  width: 2px;
  border-radius: 2px;
  transform-origin: 50% 100%;
  pointer-events: none;
}`,
  js: `// Faísca: linhas saem do ponto do clique e somem (Web Animations API, sem biblioteca).
const options = {
  count: ${Number(p.count ?? 8)}, // faíscas por clique
  radius: ${Number(p.radius ?? 26)}, // px que as faíscas percorrem
  size: ${Number(p.size ?? 12)}, // px de comprimento de cada faísca
  color: '${tone(p.color, 'fg')}',
  duration: ${t.duration}, // ms de vida de uma faísca
  delay: ${t.delay}, // ms antes de sair
  easing: '${t.easing}',
}

// Ponto do clique dentro do elemento, nos pixels dele (um pai com scale encolhe a caixa). Teclado: o centro.
function localPoint(el, e) {
  if (e.detail === 0) return { x: el.clientWidth / 2, y: el.clientHeight / 2 }
  const r = el.getBoundingClientRect()
  const scale = r.width / el.offsetWidth || 1
  return { x: (e.clientX - r.left) / scale - el.clientLeft, y: (e.clientY - r.top) / scale - el.clientTop }
}

function clickSpark(button, opts = options) {
  const layer = button.querySelector('.click-spark__layer')
  button.addEventListener('click', (e) => {
    // Movimento reduzido: nenhuma faísca.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { x, y } = localPoint(button, e)
    const turn = Math.random() * (360 / opts.count)
    for (let i = 0; i < opts.count; i++) {
      const angle = turn + (360 / opts.count) * i
      const line = document.createElement('span')
      line.className = 'click-spark__line'
      line.style.left = x - 1 + 'px'
      line.style.top = y - opts.size + 'px'
      line.style.height = opts.size + 'px'
      line.style.background = opts.color
      layer.append(line)
      line
        .animate(
          [
            { transform: 'rotate(' + angle + 'deg) translateY(0) scaleY(1)' },
            // A linha se afasta e encolhe até sumir na ponta.
            { transform: 'rotate(' + angle + 'deg) translateY(' + -opts.radius + 'px) scaleY(0)' },
          ],
          { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: 'both' },
        )
        .finished.then(() => line.remove(), () => line.remove())
    }
  })
}

document.querySelectorAll('[data-click-spark]').forEach((button) => clickSpark(button))
`,
})
