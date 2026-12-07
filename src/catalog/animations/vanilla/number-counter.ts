import type { VanillaPort } from '../../types'

const LABEL = 'Pedidos entregues'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Contador em HTML, CSS e JavaScript puro (porte de NumberCounter.tsx): conta até um número escrevendo direto no
 * texto. A curva da página é aplicada pela própria Web Animations API (um efeito sem elemento, de onde se lê o
 * progresso já com a curva). Algarismos tabulares evitam que a largura trema; o leitor de tela recebe só o valor
 * final. Com movimento reduzido, o valor final aparece direto.
 */
export const numberCounterPort: VanillaPort = (p, t) => {
  const from = Number(p.from ?? 0)
  const to = Number(p.to ?? 2048)
  const prefix = String(p.prefix ?? '')
  const suffix = String(p.suffix ?? '')
  const format = (v: number) => `${prefix}${Math.round(v).toLocaleString('pt-BR')}${suffix}`
  return {
    html: `<div class="number-counter" data-number-counter>
  <span class="number-counter__sr">${escapeHtml(format(to))}</span>
  <span class="number-counter__value" aria-hidden="true">${escapeHtml(format(from))}</span>
  <span class="number-counter__label">${LABEL}</span>
</div>
<button type="button" class="replay" data-number-counter-replay>Repetir</button>`,
    css: `.number-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  color: #fafafa;
  font-family: system-ui, sans-serif;
}
/* Só para o leitor de tela. */
.number-counter__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.number-counter__value {
  font-size: 36px;
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.025em;
  font-variant-numeric: tabular-nums;
}
.number-counter__label {
  color: #a3a3a3;
  font: 500 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}`,
    js: `// Contador: o número sobe até o valor final escrito direto no texto (sem biblioteca).
const options = {
  from: ${from}, // valor inicial (maior que o final, conta para baixo)
  to: ${to}, // valor final
  prefix: ${JSON.stringify(prefix)}, // texto antes do número, como "R$ "
  suffix: ${JSON.stringify(suffix)}, // texto depois do número, como " %"
  locale: 'pt-BR', // separador de milhar
  delay: ${t.delay}, // ms antes de contar
  duration: ${t.duration}, // ms
  easing: '${t.easing}',
}

function countUp(root, opts = options) {
  const value = root.querySelector('.number-counter__value')
  const format = (v) => opts.prefix + Math.round(v).toLocaleString(opts.locale) + opts.suffix
  root.querySelector('.number-counter__sr').textContent = format(opts.to)
  root._counter?.cancel()
  cancelAnimationFrame(root._counterFrame)
  // Movimento reduzido: direto ao valor final.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    value.textContent = format(opts.to)
    return
  }
  value.textContent = format(opts.from)
  // Um efeito sem elemento só para medir o tempo: o progresso que ele dá já passou pela curva.
  const clock = new Animation(new KeyframeEffect(null, null, { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: 'both' }))
  root._counter = clock
  clock.play()
  const tick = () => {
    const progress = clock.effect.getComputedTiming().progress ?? 0
    value.textContent = format(opts.from + (opts.to - opts.from) * progress)
    if (clock.playState === 'finished') return
    root._counterFrame = requestAnimationFrame(tick)
  }
  root._counterFrame = requestAnimationFrame(tick)
}

document.querySelectorAll('[data-number-counter]').forEach((root) => countUp(root))

// Botão "Repetir" do exemplo (opcional): conta de novo.
document.querySelector('[data-number-counter-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-number-counter]').forEach((root) => countUp(root))
})
`,
  }
}
