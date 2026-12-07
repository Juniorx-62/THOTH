import { BubbleChatIcon, Calendar03Icon, Camera01Icon, Home01Icon, MusicNote03Icon, Settings01Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'

const APPS = [
  { label: 'Início', icon: Home01Icon },
  { label: 'Mensagens', icon: BubbleChatIcon },
  { label: 'Agenda', icon: Calendar03Icon },
  { label: 'Fotos', icon: Camera01Icon },
  { label: 'Música', icon: MusicNote03Icon },
  { label: 'Ajustes', icon: Settings01Icon },
]

/**
 * Dock em HTML, CSS e JavaScript puro (porte de Dock.tsx): os ícones crescem conforme o cursor se aproxima, como
 * no dock do macOS, e os vizinhos acompanham. O tamanho de cada ícone segue uma mola (massa 0,1, rigidez 170,
 * amortecimento 12, como no React), um passo por quadro. O foco pelo teclado faz o papel do cursor e mostra o
 * nome do ícone. Com movimento reduzido, os ícones ainda crescem (diz onde você está), sem o balanço da mola.
 */
export const dockMagnifyPort: VanillaPort = (p) => {
  const base = Number(p.base ?? 36)
  return {
    html: `<div class="dock">
  <div class="dock__bar" role="group" aria-label="Dock de aplicativos" data-dock style="height: ${base + 20}px">
${APPS.map(
  (app) => `    <button type="button" class="dock__icon" aria-label="${app.label}" style="width: ${base}px; height: ${base}px">
      <span class="dock__tip" aria-hidden="true">${app.label}</span>
      <span class="dock__glyph" aria-hidden="true" style="width: ${base * 0.46}px; height: ${base * 0.46}px">${iconSvg(app.icon, '', 1.75)}</span>
    </button>`,
).join('\n')}
  </div>
</div>`,
    css: `.dock {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 176px;
  max-width: 100%;
  padding: 0 8px 16px;
  box-sizing: border-box;
  font-family: system-ui, sans-serif;
}
.dock__bar {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 0 10px 10px;
  box-sizing: border-box;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: rgb(33 33 33 / 0.8);
  box-shadow: 0 16px 40px -8px rgb(0 0 0 / 0.65), 0 4px 10px -4px rgb(0 0 0 / 0.4);
  backdrop-filter: blur(12px);
  touch-action: pan-y;
}
.dock__icon {
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 1px solid #7a7a7a;
  border-radius: 28%;
  background: #333;
  color: #f6f6f0;
  box-shadow: 0 6px 16px -4px rgb(0 0 0 / 0.55), 0 2px 4px -2px rgb(0 0 0 / 0.4);
  outline: none;
  cursor: pointer;
}
.dock__icon:focus-visible {
  box-shadow: 0 0 0 2px #171717, 0 0 0 4px #fff21a;
}
.dock__glyph {
  display: grid;
}
.dock__glyph svg {
  width: 100%;
  height: 100%;
}
/* O nome aparece acima do ícone com o mouse em cima ou com o foco do teclado. */
.dock__tip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  margin-bottom: 8px;
  padding: 2px 8px;
  border: 1px solid #7a7a7a;
  border-radius: 6px;
  background: #333;
  color: #f6f6f0;
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.5);
  pointer-events: none;
  opacity: 0;
  translate: -50% 4px;
  transition: opacity 150ms, translate 150ms;
}
.dock__icon:hover .dock__tip,
.dock__icon:focus-visible .dock__tip {
  opacity: 1;
  translate: -50% 0;
}
@media (prefers-reduced-motion: reduce) {
  .dock__tip,
  .dock__icon:hover .dock__tip,
  .dock__icon:focus-visible .dock__tip {
    translate: -50% 0;
  }
}`,
    js: `// Dock: os ícones crescem perto do cursor; uma mola por ícone segue o tamanho (sem biblioteca).
const options = {
  base: ${base}, // px do ícone em repouso
  max: ${Number(p.max ?? 64)}, // px do ícone bem embaixo do cursor
  range: ${Number(p.range ?? 130)}, // px de distância em que os ícones começam a crescer
  spring: { mass: 0.1, stiffness: 170, damping: 12 },
}

function dock(bar, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const icons = [...bar.querySelectorAll('.dock__icon')].map((el) => ({ el, glyph: el.querySelector('.dock__glyph'), size: opts.base, velocity: 0, target: opts.base }))
  // Posição horizontal do cursor (ou do ícone em foco); Infinity quando está longe.
  let pointerX = Infinity
  let frame = 0
  let last = 0

  const paint = (icon) => {
    const s = icon.size.toFixed(2) + 'px'
    icon.el.style.width = s
    icon.el.style.height = s
    const g = (icon.size * 0.46).toFixed(2) + 'px'
    icon.glyph.style.width = g
    icon.glyph.style.height = g
  }
  // O tamanho-alvo de cada ícone, pela distância até o cursor: max no centro, base a partir de range.
  const aim = () => {
    for (const icon of icons) {
      const r = icon.el.getBoundingClientRect()
      const d = Number.isFinite(pointerX) ? Math.abs(pointerX - (r.left + r.width / 2)) : Infinity
      icon.target = d >= opts.range ? opts.base : opts.max - (opts.max - opts.base) * (d / opts.range)
    }
  }
  // Um passo da mola por quadro, em subpassos de 4 ms (a massa pequena deixa a mola rápida).
  const step = (now) => {
    let dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { mass, stiffness, damping } = opts.spring
    let moving = false
    for (const icon of icons) {
      for (let left = dt; left > 0; left -= 0.004) {
        const h = Math.min(0.004, left)
        icon.velocity += ((-stiffness * (icon.size - icon.target) - damping * icon.velocity) / mass) * h
        icon.size += icon.velocity * h
      }
      if (Math.abs(icon.size - icon.target) < 0.01 && Math.abs(icon.velocity) < 0.01) {
        icon.size = icon.target
        icon.velocity = 0
      } else moving = true
      paint(icon)
    }
    frame = moving ? requestAnimationFrame(step) : 0
  }
  const update = () => {
    aim()
    // Movimento reduzido: o tamanho vai direto ao alvo, sem balanço.
    if (reduce.matches) {
      cancelAnimationFrame(frame)
      frame = 0
      for (const icon of icons) {
        icon.size = icon.target
        icon.velocity = 0
        paint(icon)
      }
      return
    }
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }

  bar.addEventListener('pointermove', (e) => {
    pointerX = e.clientX
    update()
  })
  bar.addEventListener('pointerleave', () => {
    pointerX = Infinity
    update()
  })
  for (const { el } of icons) {
    // O foco pelo teclado faz o papel do cursor: este ícone e os vizinhos crescem.
    el.addEventListener('focus', () => {
      if (!el.matches(':focus-visible')) return
      const r = el.getBoundingClientRect()
      pointerX = r.left + r.width / 2
      update()
    })
    el.addEventListener('blur', () => {
      pointerX = Infinity
      update()
    })
  }
}

document.querySelectorAll('[data-dock]').forEach((bar) => dock(bar))
`,
  }
}
