import type { VanillaPort } from '../../types'
import { tone } from './tones'

const STAR = 'M12 0C12.7 6.4 17.6 11.3 24 12C17.6 12.7 12.7 17.6 12 24C11.3 17.6 6.4 12.7 0 12C6.4 11.3 11.3 6.4 12 0Z'

/** Onde as estrelas descansam (porcentagem da caixa do texto, escala): o quadro de repouso, igual ao do React. */
const RESTING = [
  { x: 2, y: -18, s: 0.85 },
  { x: 24, y: 126, s: 0.55 },
  { x: 41, y: -34, s: 0.7 },
  { x: 61, y: 130, s: 0.8 },
  { x: 80, y: -24, s: 1 },
  { x: 99, y: 98, s: 0.6 },
  { x: 106, y: 12, s: 0.75 },
  { x: -6, y: 72, s: 0.5 },
  { x: 47, y: 46, s: 0.4 },
  { x: 88, y: 140, s: 0.5 },
  { x: 11, y: 116, s: 0.6 },
  { x: 69, y: 40, s: 0.35 },
]

/**
 * Brilhos em HTML, CSS e JavaScript puro (porte de SparklesText.tsx): pequenas estrelas surgem e somem em volta
 * de um título, cada vez num lugar diferente. A página abre com as estrelas de repouso; elas se apagam uma a uma
 * enquanto novas tomam o lugar, uma por intervalo, cada uma vivendo um piscar (Web Animations API). Para fora da
 * tela. Com movimento reduzido, as estrelas ficam paradas.
 */
export const sparklesTextPort: VanillaPort = (p, t) => {
  const count = Number(p.count ?? 12)
  const size = Number(p.size ?? 24)
  return {
    html: `<span class="sparkles" data-sparkles>
  <span class="sparkles__text">Plano Pro ativado</span>
${RESTING.slice(0, count)
  .map(
    (s, i) =>
      `  <svg class="sparkles__star${i % 3 === 1 ? ' sparkles__star--light' : ''}" viewBox="0 0 24 24" aria-hidden="true" style="left: ${s.x}%; top: ${s.y}%; width: ${+(s.s * size).toFixed(2)}px; height: ${+(s.s * size).toFixed(2)}px; --glow: ${Math.round((s.s * size) / 4)}px"><path d="${STAR}" fill="currentColor" /></svg>`,
  )
  .join('\n')}
</span>`,
    css: `.sparkles {
  --tone: ${tone(p.color, 'accent')};
  position: relative;
  display: inline-block;
  max-width: 100%;
  margin: 40px 24px;
  color: #f6f6f0;
  font: 600 24px/32px system-ui, sans-serif;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
.sparkles__text {
  position: relative;
  display: block;
  text-align: center;
}
.sparkles__star {
  position: absolute;
  color: var(--tone);
  filter: drop-shadow(0 0 var(--glow) color-mix(in oklab, var(--tone) 70%, transparent));
  pointer-events: none;
  translate: -50% -50%;
}
.sparkles__star--light {
  color: color-mix(in oklab, var(--tone), white 55%);
}`,
    js: `// Brilhos: estrelas surgem e somem em volta do título (Web Animations API, sem biblioteca).
const options = {
  count: ${count}, // mais ou menos quantas estrelas ficam na tela ao mesmo tempo
  size: ${size}, // px da maior estrela
  duration: ${t.duration}, // ms de um piscar (a vida de cada estrela)
  delay: ${t.delay}, // ms antes de as estrelas novas começarem a surgir
  easing: '${t.easing}',
}

const STAR = '${STAR}'
const rand = (min, max) => min + Math.random() * (max - min)

function sparkles(root, opts = options) {
  // Movimento reduzido: as estrelas de repouso ficam paradas.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const life = Math.max(300, opts.duration)
  const every = life / opts.count
  let visible = true
  let timer = 0

  // As estrelas de repouso se apagam uma a uma, enquanto as novas tomam o lugar.
  root.querySelectorAll('.sparkles__star').forEach((star, i) => {
    star
      .animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(0) rotate(90deg)' }], { duration: life / 2, delay: i * every, easing: opts.easing, fill: 'forwards' })
      .finished.then(() => star.remove(), () => {})
  })

  // Uma estrela nova por intervalo; cada uma vive um piscar, então ficam umas count na tela.
  const spawn = () => {
    if (!visible || document.hidden) return
    const s = rand(0.5, 1) * opts.size
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    star.setAttribute('class', 'sparkles__star' + (Math.random() < 0.35 ? ' sparkles__star--light' : ''))
    star.setAttribute('viewBox', '0 0 24 24')
    star.setAttribute('aria-hidden', 'true')
    star.style.cssText = 'left:' + rand(-6, 106).toFixed(1) + '%;top:' + rand(-40, 140).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;--glow:' + Math.round(s / 4) + 'px'
    star.innerHTML = '<path d="' + STAR + '" fill="currentColor" />'
    root.append(star)
    // Só a escala esconde a estrela nas duas pontas; a curva vale para cada metade, como no React.
    star
      .animate(
        [
          { transform: 'scale(0) rotate(0deg)', easing: opts.easing },
          { transform: 'scale(1) rotate(90deg)', easing: opts.easing },
          { transform: 'scale(0) rotate(180deg)' },
        ],
        { duration: life, fill: 'forwards' },
      )
      .finished.then(() => star.remove(), () => {})
  }

  setTimeout(() => {
    spawn()
    timer = setInterval(spawn, every)
  }, opts.delay)

  // Fora da tela (ou com a aba escondida), nenhuma estrela nova nasce.
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(root)
}

document.querySelectorAll('[data-sparkles]').forEach((root) => sparkles(root))
`,
  }
}
