import { Bread01Icon, Building03Icon, Coffee02Icon, Dumbbell01Icon, FlowerIcon, GlassesIcon, StethoscopeIcon, TruckIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'

const LOGOS = [
  { name: 'Trigo Bom', icon: Bread01Icon },
  { name: 'Bem Viver', icon: StethoscopeIcon },
  { name: 'Visão Clara', icon: GlassesIcon },
  { name: 'Serra Azul', icon: Coffee02Icon },
  { name: 'Alicerce', icon: Building03Icon },
  { name: 'Ipê Flores', icon: FlowerIcon },
  { name: 'Movimento', icon: Dumbbell01Icon },
  { name: 'Rota Sul', icon: TruckIcon },
]

/**
 * Carrossel de logos em HTML, CSS e JavaScript puro (porte de LogoLoop.tsx): uma faixa de logos (ícone e nome) que
 * desliza sem parar, com as pontas esmaecidas. A fileira aparece duas vezes e desliza exatamente metade da largura
 * pela Web Animations API (só transform), então o laço não tem emenda; a cópia fica escondida dos leitores de tela.
 * O laço para fora da tela, desacelera com o mouse em cima e, com movimento reduzido, a faixa fica parada.
 */
export const logoLoopPort: VanillaPort = (p, t) => {
  const row = (hidden: boolean) => `    <ul${hidden ? ' aria-hidden="true"' : ''}>
${LOGOS.map((logo) => `      <li>${iconSvg(logo.icon, 'logo-loop__icon')}<span>${logo.name}</span></li>`).join('\n')}
    </ul>`
  return {
    html: `<div class="logo-loop" role="group" aria-label="Empresas que usam" data-logo-loop>
  <div class="logo-loop__track">
${row(false)}
${row(true)}
  </div>
</div>`,
    css: `.logo-loop {
  width: min(560px, 100%);
  max-width: 100%;
  overflow: hidden;
  padding: 16px 0;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent);
  font-family: system-ui, sans-serif;
}
.logo-loop__track {
  display: flex;
  width: max-content;
  will-change: transform;
}
.logo-loop ul {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 40px;
  margin: 0;
  padding: 0 40px 0 0;
  list-style: none;
}
.logo-loop li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #bdbdb6;
}
.logo-loop__icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}
.logo-loop li span {
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
  letter-spacing: -0.011em;
  white-space: nowrap;
}`,
    js: `// Carrossel de logos: a fileira dupla desliza metade da largura, sem emenda (Web Animations API, sem biblioteca).
const options = {
  duration: ${t.duration}, // ms de uma volta inteira
  direction: '${p.direction === 'right' ? 'right' : 'left'}', // 'left' ou 'right'
  slowOnHover: ${p.slowOnHover === false ? 'false' : 'true'}, // desacelera com o mouse em cima
}

function logoLoop(root, opts = options) {
  // Movimento reduzido: a faixa fica parada.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const track = root.querySelector('.logo-loop__track')
  const a = track.animate(
    { transform: opts.direction === 'left' ? ['translateX(0)', 'translateX(-50%)'] : ['translateX(-50%)', 'translateX(0)'] },
    { duration: opts.duration, iterations: Infinity, easing: 'linear' },
  )
  // Fora da tela, a faixa não vale a animação.
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? a.play() : a.pause())).observe(root)
  root.addEventListener('pointerenter', () => opts.slowOnHover && a.updatePlaybackRate(0.25))
  root.addEventListener('pointerleave', () => a.updatePlaybackRate(1))
}

document.querySelectorAll('[data-logo-loop]').forEach((root) => logoLoop(root))
`,
  }
}
