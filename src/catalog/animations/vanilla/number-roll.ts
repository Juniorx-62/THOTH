import type { VanillaPort } from '../../types'

const FORMATS = {
  currency: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }),
  number: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }),
}

/**
 * Número rolante em HTML, CSS e JavaScript puro (porte de NumberRoll.tsx): cada algarismo gira como num contador
 * mecânico (uma fita com 0–9 duas vezes, para dar uma volta inteira) até parar no valor, já no formato brasileiro,
 * um depois do outro, quando o número aparece na tela. Algarismos de largura fixa (tabular-nums) evitam que o
 * número trema. Sem JavaScript, e com movimento reduzido, o valor final aparece parado.
 */
export const numberRollPort: VanillaPort = (p, t) => {
  const value = Number(p.value ?? 12847.9)
  const format = p.format === 'number' ? 'number' : 'currency'
  const text = FORMATS[format].format(value).replace(/ /g, ' ')
  return {
    html: `<div class="number-roll" data-number-roll>
  <span class="number-roll__value">${text}</span>
  <span class="number-roll__label">Faturamento de novembro</span>
</div>
<button type="button" class="replay" data-number-roll-replay>Repetir</button>`,
    css: `.number-roll {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-family: system-ui, sans-serif;
}
.number-roll__value {
  display: inline-flex;
  align-items: flex-start;
  font-size: 48px;
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.032em;
  color: #f6f6f0;
  font-variant-numeric: tabular-nums;
}
.number-roll__char {
  display: inline-block;
  height: 1.1em;
  white-space: pre;
}
/* A janela de cada algarismo esmaece nas bordas: os números entram e saem como num tambor. */
.number-roll__digit {
  position: relative;
  display: inline-block;
  height: 1.1em;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent);
  mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent);
}
.number-roll__digit > i {
  visibility: hidden;
  font-style: normal;
}
.number-roll__strip {
  position: absolute;
  inset: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.number-roll__strip span {
  display: block;
  height: 1.1em;
}
.number-roll__label {
  font: 600 11px/1 ui-monospace, monospace;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #9a9a94;
}
.number-roll__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}`,
    js: `// Número rolante: cada algarismo gira até parar no valor, um depois do outro (Web Animations API, sem biblioteca).
const options = {
  value: ${value},
  format: '${format}', // 'currency' escreve reais (R$ 12.847,90); 'number', um número inteiro (12.848)
  duration: ${t.duration}, // ms de cada algarismo
  delay: ${t.delay}, // ms antes do primeiro
  stagger: ${Number(p.stagger ?? 70)}, // ms entre um algarismo e o próximo
  easing: '${t.easing}',
}

const FORMATS = {
  currency: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }),
  number: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }),
}

// Monta o número: cada algarismo vira uma janela com uma fita de 20 algarismos (0–9 duas vezes).
function build(root, opts) {
  const text = FORMATS[opts.format].format(opts.value)
  const value = root.querySelector('.number-roll__value')
  value.textContent = ''
  const sr = document.createElement('span')
  sr.className = 'number-roll__sr'
  sr.textContent = text
  const shown = document.createElement('span')
  shown.setAttribute('aria-hidden', 'true')
  shown.style.display = 'inline-flex'
  shown.style.alignItems = 'flex-start'
  for (const ch of text) {
    if (!/\\d/.test(ch)) {
      const c = document.createElement('span')
      c.className = 'number-roll__char'
      c.textContent = ch
      shown.append(c)
      continue
    }
    const digit = document.createElement('span')
    digit.className = 'number-roll__digit'
    digit.innerHTML = '<i>0</i><span class="number-roll__strip">' + Array.from({ length: 20 }, (_, n) => '<span>' + (n % 10) + '</span>').join('') + '</span>'
    digit.dataset.value = ch
    // Parado no valor final (cada algarismo ocupa 5% da fita).
    digit.lastChild.style.transform = 'translateY(' + -(10 + Number(ch)) * 5 + '%)'
    shown.append(digit)
  }
  value.append(sr, shown)
  return [...shown.querySelectorAll('.number-roll__digit')]
}

function playNumberRoll(root, opts = options) {
  const digits = build(root, opts)
  // Movimento reduzido: o valor final, parado.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  digits.forEach((digit, i) => {
    const end = 'translateY(' + -(10 + Number(digit.dataset.value)) * 5 + '%)'
    digit.lastChild.animate([{ transform: 'translateY(0%)' }, { transform: end }], {
      duration: opts.duration,
      delay: opts.delay + i * opts.stagger,
      easing: opts.easing,
      fill: 'backwards',
    })
  })
}

// Começa quando o número aparece na tela, uma vez só.
document.querySelectorAll('[data-number-roll]').forEach((root) => {
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    io.disconnect()
    playNumberRoll(root)
  })
  io.observe(root)
})

// Botão "Repetir" do exemplo (opcional): gira os algarismos de novo.
document.querySelector('[data-number-roll-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-number-roll]').forEach((root) => playNumberRoll(root))
})
`,
  }
}
