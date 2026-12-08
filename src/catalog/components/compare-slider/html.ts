import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Antes e depois em HTML, CSS e JavaScript puro (porte de compare-slider/CompareSlider.tsx): duas versões da
 * mesma imagem, uma sobre a outra, separadas por um divisor que segue o ponteiro com uma mola. Qualquer ponto
 * da imagem pode ser clicado ou arrastado; a alça é um role="slider" (setas 2%, Shift 10%, Page Up e Page Down
 * 10%, Home e End), com as teclas na direção que se vê. Dois cliques voltam ao meio. Na primeira vez que
 * aparece, o divisor passeia de um lado ao outro. Com movimento reduzido, sem passeio nem mola.
 */
const PHOTO = '/fotos/viagens/lencois-maranhenses.webp'

const photoSide = (graded: boolean) =>
  `<img class="compare__photo${graded ? '' : ' compare__photo--raw'}" src="${PHOTO}" alt="${graded ? 'Lagoa azul entre dunas brancas nos Lençóis Maranhenses, com cores tratadas' : 'A mesma foto sem tratamento: cores apagadas e pouco contraste'}" width="1600" height="900" loading="lazy" decoding="async" draggable="false">`

/** A tela da demo de interface: o mesmo desenho de 640 × 400 em wireframe e pronto, com as cores do tema. */
function screenSide(wire: boolean): string {
  const out: string[] = []
  const box = (x: number, y: number, w: number, h: number, finished: string, r = 12) =>
    out.push(
      wire
        ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="cx-wire" stroke-width="1.5" stroke-dasharray="6 5"/>`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${finished}"/>`,
    )
  const text = (x: number, y: number, label: string, size: number, finished: string, weight = 400, anchor: 'start' | 'end' = 'start') => {
    const w = label.length * size * 0.56
    out.push(
      wire
        ? `<rect x="${(anchor === 'end' ? x - w : x).toFixed(1)}" y="${(y - size * 0.8).toFixed(1)}" width="${w.toFixed(1)}" height="${(size * 0.8).toFixed(1)}" rx="2" class="cx-wbar"/>`
        : `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" class="${finished}">${escapeHtml(label)}</text>`,
    )
  }
  const dot = (cx: number, cy: number, r: number, finished: string, dash: string) =>
    out.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" class="${wire ? 'cx-wire' : finished}" stroke-width="1.5"${wire ? ` stroke-dasharray="${dash}"` : ''}/>`,
    )
  if (wire) {
    const grid = [
      ...Array.from({ length: 21 }, (_, i) => `M${i * 32} 0V400`),
      ...Array.from({ length: 13 }, (_, i) => `M0 ${i * 32}H640`),
    ].join('')
    out.push('<rect width="640" height="400" class="cx-bg"/>', `<path d="${grid}" class="cx-line" stroke-width="1"/>`)
    out.push('<line x1="0" x2="640" y1="48" y2="48" class="cx-wire" stroke-width="1.5" stroke-dasharray="6 5"/>')
  } else {
    out.push('<rect width="640" height="400" class="cx-bg-subtle"/>', '<rect width="640" height="48" class="cx-surface"/>', '<line x1="0" x2="640" y1="48.5" y2="48.5" class="cx-line"/>')
  }
  dot(30, 24, 9, 'cx-primary', '4 3')
  text(48, 29, 'Vendas', 14, 'cx-fg', 600)
  box(424, 13, 150, 22, 'cx-muted', 11)
  text(446, 28, 'Buscar pedidos', 11, 'cx-fg-subtle')
  dot(604, 24, 11, 'cx-accent', '4 3')

  box(20, 68, 290, 140, 'cx-card')
  text(38, 96, 'Receita do mês', 12, 'cx-fg-muted')
  text(38, 130, 'R$ 48.920', 26, 'cx-fg', 600)
  box(38, 146, 62, 20, 'cx-success-soft', 10)
  text(48, 160, '+12,4%', 11, 'cx-success', 500)
  if (wire) {
    out.push(
      '<rect x="150" y="150" width="144" height="44" rx="4" class="cx-wire" stroke-width="1.5" stroke-dasharray="6 5"/>',
      '<path d="M150 150L294 194M294 150L150 194" class="cx-wire-50" stroke-width="1"/>',
    )
  } else {
    out.push(
      '<path d="M150 190 L174 182 L198 186 L222 170 L246 174 L270 158 L294 150 L294 196 L150 196Z" class="cx-primary-soft"/>',
      '<path d="M150 190 L174 182 L198 186 L222 170 L246 174 L270 158 L294 150" fill="none" class="cx-primary-line" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>',
    )
  }

  box(330, 68, 290, 140, 'cx-card')
  text(348, 96, 'Pedidos por dia', 12, 'cx-fg-muted')
  ;[40, 62, 48, 78, 56, 88, 70].forEach((h, i) => {
    out.push(
      wire
        ? `<rect x="${352 + i * 37}" y="${186 - h}" width="22" height="${h}" rx="3" class="cx-wire" stroke-width="1.5" stroke-dasharray="5 4"/>`
        : `<rect x="${352 + i * 37}" y="${186 - h}" width="22" height="${h}" rx="4" class="${i === 5 ? 'cx-primary' : 'cx-chart'}"/>`,
    )
    text(363 + i * 37, 200, 'STQQSSD'[i], 9, 'cx-fg-subtle', 500)
  })

  box(20, 228, 600, 152, 'cx-card')
  text(38, 256, 'Últimos pedidos', 13, 'cx-fg', 600)
  const orders: Array<[string, string, string]> = [
    ['Ana Souza', 'Pago', 'R$ 389,90'],
    ['Rafael Lima', 'Em separação', 'R$ 1.240,00'],
    ['Juliana Ribeiro', 'Pago', 'R$ 96,50'],
  ]
  orders.forEach(([who, status, total], i) => {
    const y = 286 + i * 32
    const paid = status === 'Pago'
    if (i > 0) out.push(`<line x1="38" x2="602" y1="${y - 16}" y2="${y - 16}" class="${wire ? 'cx-wire-40' : 'cx-line'}"${wire ? ' stroke-dasharray="4 4"' : ''}/>`)
    dot(50, y, 10, 'cx-muted', '3 3')
    if (!wire) out.push(`<text x="50" y="${y + 4}" font-size="10" font-weight="600" text-anchor="middle" class="cx-fg-muted">${who[0]}</text>`)
    text(70, y + 4, who, 12, 'cx-fg')
    box(300, y - 10, paid ? 44 : 92, 20, paid ? 'cx-success-soft' : 'cx-warning-soft', 10)
    text(310, y + 4, status, 11, paid ? 'cx-success' : 'cx-warning', 500)
    text(602, y + 4, total, 12, 'cx-fg cx-num', 500, 'end')
  })
  return `<svg class="compare__screen" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out.join('')}</svg>`
}

const TONES: Record<string, string> = { primary: 'var(--color-primary)', accent: 'var(--color-accent)', neutral: 'white' }

const port: VanillaPort = (p) => {
  const photo = p.content !== 'interface'
  const vertical = p.orientation === 'vertical'
  const tone = p.tone === 'accent' || p.tone === 'neutral' ? p.tone : 'primary'
  const start = Math.min(100, Math.max(0, Number(p.start ?? 50) || 0))
  const intro = p.introSweep !== false
  const showLabels = p.showLabels !== false
  const snap = p.snap !== false
  const stiffness = Math.min(400, Math.max(40, Number(p.stiffness ?? 140) || 140))
  const damping = Math.min(60, Math.max(4, Number(p.damping ?? 18) || 18))
  const labels = photo ? ['Sem tratamento', 'Tratada'] : ['Wireframe', 'Interface']
  const rounded = Math.round(start)
  const clip = vertical ? `inset(0 0 ${100 - start}% 0)` : `inset(0 ${100 - start}% 0 0)`
  const before = photo ? photoSide(false) : screenSide(true)
  const after = photo ? photoSide(true) : screenSide(false)
  const chips = showLabels
    ? labels
        .map(
          (label, i) =>
            `\n    <span class="compare__chip compare__chip--${i === 0 ? 'first' : 'second'}" aria-hidden="true" style="opacity: ${(i === 0 ? start > 12 : start < 88) ? 1 : 0}">${label}</span>`,
        )
        .join('')
    : ''
  return {
    html: `<div class="compare-demo${vertical ? ' compare-demo--vertical' : ''}">
  <div class="compare compare--${vertical ? 'vertical' : 'horizontal'}" role="group" aria-label="Comparação: ${labels[0]} e ${labels[1]}" style="--compare-tone: ${TONES[tone]}" data-compare data-value="${start}" data-stiffness="${stiffness}" data-damping="${damping}"${intro ? ' data-intro' : ''}${snap ? ' data-snap="50"' : ''}>
    <div class="compare__side">${after}</div>
    <div class="compare__side compare__before" style="clip-path: ${clip}">${before}</div>${chips}
    <div class="compare__divider" style="${vertical ? 'top' : 'left'}: ${start}%">
      <div class="compare__handle" role="slider" tabindex="0" aria-label="Divisor entre ${labels[0]} e ${labels[1]}" aria-orientation="${vertical ? 'vertical' : 'horizontal'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rounded}" aria-valuetext="${labels[0]} ${rounded}%, ${labels[1]} ${100 - rounded}%" data-labels="${labels.join('|')}">
        <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
          <path d="M6 1 L1 7 L6 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 1 L17 7 L12 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
  </div>
</div>`,
    css: `.compare-demo { width: min(768px, 100%); margin: 0 auto; font-family: system-ui, sans-serif; }
.compare-demo--vertical { width: min(384px, 100%); }
.compare {
  position: relative;
  isolation: isolate;
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  user-select: none;
  -webkit-user-select: none;
}
.compare--horizontal { aspect-ratio: 16 / 10; cursor: ew-resize; touch-action: pan-y; }
.compare--vertical { aspect-ratio: 4 / 5; cursor: ns-resize; touch-action: pan-x; }
.compare__side { position: absolute; inset: 0; }
.compare__before { will-change: clip-path; }
.compare__photo { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 55% 50%; }
.compare__photo--raw { filter: saturate(0.3) contrast(0.82) brightness(1.04); }
.compare__screen { display: block; width: 100%; height: 100%; font-family: system-ui, sans-serif; }
.compare__chip {
  position: absolute;
  z-index: 10;
  top: 16px;
  padding: 6px 12px;
  border: 1px solid color-mix(in srgb, white 25%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, black 55%, transparent);
  color: white;
  font: 500 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  pointer-events: none;
  backdrop-filter: blur(4px);
  transition: opacity 300ms;
}
.compare__chip--first { left: 16px; }
.compare--horizontal .compare__chip--second { right: 16px; }
.compare--vertical .compare__chip--second { top: auto; bottom: 16px; left: 16px; }
.compare__divider {
  position: absolute;
  z-index: 20;
  pointer-events: none;
  background: color-mix(in oklab, var(--compare-tone) 85%, white);
}
.compare--horizontal .compare__divider { top: 0; bottom: 0; width: 2px; margin-left: -1px; will-change: left; }
.compare--vertical .compare__divider { right: 0; left: 0; height: 2px; margin-top: -1px; will-change: top; }
.compare__handle {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  box-sizing: border-box;
  width: 46px;
  height: 46px;
  place-items: center;
  border: 2px solid var(--compare-tone);
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-surface-elevated) 80%, transparent);
  color: var(--compare-tone);
  pointer-events: auto;
  transform: translate(-50%, -50%);
  backdrop-filter: blur(4px);
  box-shadow: 0 0 0 6px color-mix(in oklab, var(--compare-tone) 18%, transparent), 0 0 26px color-mix(in oklab, var(--compare-tone) 45%, transparent);
  outline-offset: 2px;
  transition: box-shadow 200ms;
}
.compare--horizontal .compare__handle { cursor: ew-resize; }
.compare--vertical .compare__handle { cursor: ns-resize; }
.compare--vertical .compare__handle svg { transform: rotate(90deg); }
.compare__handle:focus { outline: none; }
.compare__handle:focus-visible:not([data-pointer-focus]) { outline: 2px solid var(--color-ring); }
/* A tela de interface: as cores do tema nas duas versões. */
.cx-bg { fill: var(--color-background); }
.cx-bg-subtle { fill: var(--color-background-subtle); }
.cx-surface { fill: var(--color-surface); }
.cx-card { fill: var(--color-surface); stroke: var(--color-border); }
.cx-line { fill: none; stroke: var(--color-border); }
.cx-wire { fill: none; stroke: var(--color-primary-emphasis); }
.cx-wire-50 { fill: none; stroke: color-mix(in srgb, var(--color-primary-emphasis) 50%, transparent); }
.cx-wire-40 { fill: none; stroke: color-mix(in srgb, var(--color-primary-emphasis) 40%, transparent); }
.cx-wbar { fill: color-mix(in srgb, var(--color-primary-emphasis) 35%, transparent); }
.cx-primary { fill: var(--color-primary); }
.cx-primary-soft { fill: color-mix(in srgb, var(--color-primary) 15%, transparent); }
.cx-primary-line { stroke: var(--color-primary); }
.cx-accent { fill: var(--color-accent); }
.cx-muted { fill: var(--color-muted); }
.cx-chart { fill: color-mix(in srgb, var(--color-chart-1) 45%, transparent); }
.cx-fg { fill: var(--color-fg); }
.cx-fg-muted { fill: var(--color-fg-muted); }
.cx-fg-subtle { fill: var(--color-fg-subtle); }
.cx-success { fill: var(--color-success); }
.cx-success-soft { fill: color-mix(in srgb, var(--color-success) 15%, transparent); }
.cx-warning { fill: var(--color-warning); }
.cx-warning-soft { fill: color-mix(in srgb, var(--color-warning) 15%, transparent); }
.cx-num { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .compare__chip, .compare__handle { transition: none; }
}`,
    js: `// Antes e depois: divisor com mola, alça de teclado, dois cliques no meio e um passeio inicial (sem biblioteca).
(() => {
  const options = {
    sweepSeconds: 2.6, // duração do passeio inicial
    step: 2, // setas, em %
    bigStep: 10, // Shift + setas, Page Up e Page Down
    labelRoom: 12, // um rótulo some quando o lado dele fica mais estreito que isto (em %)
    onChange: (value, root) => {}, // a posição do divisor, de 0 a 100
  }
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (v) => Math.min(100, Math.max(0, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
  // Passeio: até 96%, atravessa até 4% e volta para onde descansa.
  function sweepAt(t, rest) {
    if (t < 0.38) return lerp(rest, 96, ease(t / 0.38))
    if (t < 0.78) return lerp(96, 4, ease((t - 0.38) / 0.4))
    return lerp(4, rest, ease((t - 0.78) / 0.22))
  }

  function compare(root) {
    const vertical = root.classList.contains('compare--vertical')
    const before = root.querySelector('.compare__before')
    const divider = root.querySelector('.compare__divider')
    const handle = root.querySelector('.compare__handle')
    const first = root.querySelector('.compare__chip--first')
    const second = root.querySelector('.compare__chip--second')
    const labels = handle.dataset.labels.split('|')
    const k = Number(root.dataset.stiffness)
    const c = Number(root.dataset.damping)
    const snap = root.dataset.snap
    const s = { x: Number(root.dataset.value), v: 0, target: Number(root.dataset.value), pointer: null, introStart: -1, introDone: false, frame: 0, last: 0 }
    let rest = s.target

    function paint() {
      const x = clamp(s.x)
      const hidden = (100 - x).toFixed(3)
      before.style.clipPath = vertical ? 'inset(0 0 ' + hidden + '% 0)' : 'inset(0 ' + hidden + '% 0 0)'
      divider.style[vertical ? 'top' : 'left'] = x.toFixed(3) + '%'
      if (first) first.style.opacity = x > options.labelRoom ? '1' : '0'
      if (second) second.style.opacity = x < 100 - options.labelRoom ? '1' : '0'
    }
    function stop() {
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - s.last) / 1000))
      s.last = now
      if (s.introStart >= 0) {
        const t = (now / 1000 - s.introStart) / options.sweepSeconds
        if (t >= 1) {
          s.introStart = -1
          s.introDone = true
          s.target = rest
        } else s.target = sweepAt(t, rest)
      }
      s.v += ((s.target - s.x) * k - s.v * c) * dt
      s.x += s.v * dt
      if (s.x < 0 || s.x > 100) {
        s.x = clamp(s.x)
        s.v = 0
      }
      const settled = s.introStart < 0 && Math.abs(s.target - s.x) < 0.01 && Math.abs(s.v) < 0.01
      if (settled) s.x = s.target
      paint()
      s.frame = settled ? 0 : requestAnimationFrame(tick)
    }
    // Vai até o alvo: na mola, ou direto com movimento reduzido.
    function kick() {
      if (reducedQuery.matches) {
        stop()
        s.introStart = -1
        s.x = s.target
        s.v = 0
        paint()
        return
      }
      if (s.frame) return
      s.last = performance.now()
      s.frame = requestAnimationFrame(tick)
    }
    // Qualquer interação encerra o passeio de vez e move o divisor.
    function commit(next) {
      s.introStart = -1
      s.introDone = true
      rest = clamp(next)
      s.target = rest
      const r = Math.round(rest)
      handle.setAttribute('aria-valuenow', String(r))
      handle.setAttribute('aria-valuetext', labels[0] + ' ' + r + '%, ' + labels[1] + ' ' + (100 - r) + '%')
      root.dataset.value = String(rest)
      kick()
      options.onChange(rest, root)
    }
    function fromPointer(e) {
      const r = root.getBoundingClientRect()
      return vertical ? ((e.clientY - r.top) / Math.max(1, r.height)) * 100 : ((e.clientX - r.left) / Math.max(1, r.width)) * 100
    }

    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      s.pointer = e.pointerId
      root.setPointerCapture?.(e.pointerId)
      // A alça recebe o foco, como num range nativo, para as setas funcionarem logo depois do clique.
      e.preventDefault()
      handle.dataset.pointerFocus = ''
      handle.focus({ preventScroll: true })
      commit(fromPointer(e))
    })
    root.addEventListener('pointermove', (e) => {
      if (s.pointer === e.pointerId) commit(fromPointer(e))
    })
    const endDrag = (e) => {
      if (s.pointer === e.pointerId) s.pointer = null
    }
    root.addEventListener('pointerup', endDrag)
    root.addEventListener('pointercancel', endDrag)
    if (snap !== undefined) root.addEventListener('dblclick', () => commit(Number(snap)))
    handle.addEventListener('blur', () => delete handle.dataset.pointerFocus)
    handle.addEventListener('keydown', (e) => {
      delete handle.dataset.pointerFocus
      const base = rest
      const step = e.shiftKey ? options.bigStep : options.step
      // As teclas movem o divisor do jeito que ele aparece: direita e baixo crescem o primeiro lado.
      const forward = vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowUp']
      const backward = vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowDown']
      let next
      if (forward.includes(e.key)) next = base + step
      else if (backward.includes(e.key)) next = base - step
      else if (e.key === 'PageUp') next = base + (vertical ? -options.bigStep : options.bigStep)
      else if (e.key === 'PageDown') next = base + (vertical ? options.bigStep : -options.bigStep)
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = 100
      else return
      e.preventDefault()
      commit(next)
    })
    reducedQuery.addEventListener('change', () => {
      if (reducedQuery.matches) kick()
    })

    // O passeio roda uma vez, quando um quinto da peça aparece; se ela sai da tela no meio, volta na próxima.
    if (root.hasAttribute('data-intro') && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (reducedQuery.matches || s.introDone) return
          if (entry.isIntersecting && s.introStart < 0 && s.pointer === null) {
            s.introStart = performance.now() / 1000
            kick()
          } else if (!entry.isIntersecting && s.introStart >= 0) {
            stop()
            s.introStart = -1
            s.x = s.target = rest
            s.v = 0
            paint()
          }
        },
        { threshold: 0.2 },
      )
      io.observe(root)
    }
  }

  document.querySelectorAll('[data-compare]').forEach(compare)
})()
`,
  }
}

export default port
