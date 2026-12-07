import { DatabaseIcon, ServerStack01Icon, SmartPhone01Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'
import { tone } from './tones'

const W = 360
const H = 150
const BEAM_Y = 62
const BAND = 72

const NODES = [
  { id: 'app', label: 'App', icon: SmartPhone01Icon, x: 50 },
  { id: 'api', label: 'API', icon: ServerStack01Icon, x: 180 },
  { id: 'db', label: 'Banco de dados', icon: DatabaseIcon, x: 310 },
]
const SEGMENTS = [
  { from: 50, to: 180, bend: -1 },
  { from: 180, to: 310, bend: 1 },
]
const restHead = (s: (typeof SEGMENTS)[number]) => s.from + (s.to - s.from) * 0.6
const n1 = (v: number) => +v.toFixed(1)
const path = (s: (typeof SEGMENTS)[number], curve: number) => {
  const y = BEAM_Y + s.bend * curve
  const third = (s.to - s.from) / 3
  return `M${s.from} ${BEAM_Y} C ${n1(s.from + third)} ${y}, ${n1(s.to - third)} ${y}, ${s.to} ${BEAM_Y}`
}

/**
 * Feixe animado em HTML, CSS e JavaScript puro (porte de AnimatedBeam.tsx): um pulso de luz corre pelas linhas
 * do app até a API e dela ao banco de dados, e cada nó pulsa quando a luz chega. O degradê de cada linha tem uma
 * faixa clara; mover os x1/x2 do degradê ao longo do caminho faz a faixa andar. Um laço de quadros calcula a
 * posição com a curva da página (lida pela própria Web Animations API, então cubic-bezier e linear() valem) e
 * repete enquanto a peça está na tela. Com movimento reduzido, fica o quadro de descanso (feixes no meio).
 */
export const animatedBeamPort: VanillaPort = (p, t) => {
  const curve = Number(p.curve ?? 36)
  const color = tone(p.color)
  return {
    html: `<div class="beam" data-beam>
  <div class="beam__stage">
    <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
      <defs>
${SEGMENTS.map(
  (s, i) => `        <linearGradient id="beam-g${i}" data-grad="${i}" gradientUnits="userSpaceOnUse" x1="${restHead(s)}" x2="${restHead(s) - BAND}" y1="0" y2="0">
          <stop offset="0" stop-opacity="0" stop-color="${color}" />
          <stop offset="0.12" style="stop-color: color-mix(in oklab, ${color}, white 35%)" />
          <stop offset="0.45" stop-color="${color}" />
          <stop offset="1" stop-opacity="0" stop-color="${color}" />
        </linearGradient>`,
).join('\n')}
        <filter id="beam-glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
${SEGMENTS.map(
  (s, i) => `      <g fill="none" stroke-linecap="round">
        <path d="${path(s, curve)}" stroke="#7a7a7a" stroke-width="2" />
        <path d="${path(s, curve)}" stroke="url(#beam-g${i})" stroke-width="6" opacity="0.55" filter="url(#beam-glow)" />
        <path d="${path(s, curve)}" stroke="url(#beam-g${i})" stroke-width="2.5" />
      </g>`,
).join('\n')}
    </svg>
${NODES.map(
  (n) => `    <div class="beam__node${n.id === 'api' ? ' beam__node--hub' : ''}" data-node="${n.id}" style="left: ${(n.x / W) * 100}%; top: ${(BEAM_Y / H) * 100}%">
      ${iconSvg(n.icon, 'beam__icon')}
      <span>${n.label}</span>
    </div>`,
).join('\n')}
  </div>
</div>`,
    css: `.beam {
  width: min(360px, 90vw);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.beam__stage {
  position: relative;
  width: 100%;
  aspect-ratio: ${W} / ${H};
}
.beam__stage svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.beam__node {
  position: absolute;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 48px;
  height: 48px;
  border: 1px solid #7a7a7a;
  border-radius: 50%;
  background: #2a2a2a;
  color: #f6f6f0;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  transform: translate(-50%, -50%);
}
.beam__node--hub {
  border-color: color-mix(in oklab, #fff21a 60%, transparent);
}
.beam__icon {
  width: 20px;
  height: 20px;
}
.beam__node span {
  position: absolute;
  top: 100%;
  left: 50%;
  margin-top: 6px;
  transform: translateX(-50%);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  color: #bdbdb6;
}`,
    js: `// Feixe animado: um pulso de luz corre pelas linhas entre os nós (laço de quadros, sem biblioteca).
const options = {
  duration: ${t.duration}, // ms para o pulso cruzar uma linha
  delay: ${t.delay}, // ms antes de cada rodada
  easing: '${t.easing}',
  pause: 500, // ms entre duas rodadas
}

const SEGMENTS = ${JSON.stringify(SEGMENTS.map(({ from, to }) => ({ from, to })))}
const BAND = ${BAND} // comprimento da faixa clara, em unidades do SVG

// A curva da página como função de 0 a 1, calculada pela própria Web Animations API (vale qualquer curva CSS).
function easingFunction(easing) {
  const effect = new KeyframeEffect(null, null, { duration: 1000, easing, fill: 'both' })
  const probe = new Animation(effect)
  return (x) => {
    probe.currentTime = Math.min(1, Math.max(0, x)) * 1000
    return effect.getComputedTiming().progress ?? x
  }
}

function animatedBeam(root, opts = options) {
  const grads = [...root.querySelectorAll('[data-grad]')]
  const api = root.querySelector('[data-node="api"]')
  const db = root.querySelector('[data-node="db"]')
  const ease = easingFunction(opts.easing)
  const d = opts.duration
  // A segunda linha sai quando a primeira chega a 70%; cada nó pulsa quando a luz chega nele.
  const round = Math.max(opts.delay + d * 1.7, opts.delay + d * 1.3 + 450) + opts.pause
  let elapsed = 0
  let last = 0
  let frame = 0
  let visible = true

  function draw(time) {
    SEGMENTS.forEach((s, i) => {
      const local = (time - opts.delay - i * d * 0.7) / d
      const k = ease(local)
      const head = local < 0 ? s.from : s.from + (s.to + BAND - s.from) * k
      grads[i].setAttribute('x1', head.toFixed(1))
      grads[i].setAttribute('x2', (head - BAND).toFixed(1))
    })
    // Pulso de escala 1 → 1,1 → 1 em 450 ms.
    const pulse = (node, at) => {
      const k = (time - at) / 450
      const s = k > 0 && k < 1 ? 1 + 0.1 * Math.sin(Math.PI * k) : 1
      node.style.transform = 'translate(-50%, -50%) scale(' + s.toFixed(3) + ')'
    }
    pulse(api, opts.delay + d * 0.6)
    pulse(db, opts.delay + d * 1.3)
  }
  function rest() {
    SEGMENTS.forEach((s, i) => {
      const head = s.from + (s.to - s.from) * 0.6
      grads[i].setAttribute('x1', String(head))
      grads[i].setAttribute('x2', String(head - BAND))
    })
    api.style.transform = db.style.transform = ''
  }
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  function tick(now) {
    elapsed = (elapsed + Math.min(100, now - last)) % round
    last = now
    draw(elapsed)
    frame = visible && !document.hidden && !reduce() ? requestAnimationFrame(tick) : 0
  }
  function wake() {
    if (frame || !visible || document.hidden || reduce()) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  // Fora da tela (e em abas escondidas) o laço para e retoma de onde estava.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  }).observe(root)
  document.addEventListener('visibilitychange', wake)
  // Movimento reduzido: o quadro de descanso.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => (reduce() ? rest() : wake()))
}

document.querySelectorAll('[data-beam]').forEach((root) => animatedBeam(root))
`,
  }
}
