import type { VanillaPort } from '../../types'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Máquina de escrever em HTML, CSS e JavaScript puro (porte de Typewriter.tsx): os caracteres aparecem num ritmo
 * fixo (temporizadores), com um cursor piscando em CSS; o leitor de tela recebe a linha inteira de uma vez. Com
 * outras frases, elas se revezam: digitada, mantida, apagada (duas vezes mais rápido), a próxima. Com movimento
 * reduzido, a linha simplesmente está lá (e a próxima vem depois do dobro do tempo mantido) e o cursor não pisca.
 */
export const typewriterPort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'bun create thoth-lab')
  const more = String(p.more ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return {
    html: `<p class="typewriter" data-typewriter>
  <span class="typewriter__sr">${escapeHtml(text)}</span>
  <span class="typewriter__text" aria-hidden="true">${escapeHtml(text)}</span><span class="typewriter__caret" aria-hidden="true"></span>
</p>
<button type="button" class="replay" data-typewriter-replay>Repetir</button>`,
    css: `.typewriter {
  max-width: 100%;
  margin: 0;
  color: #fafafa;
  font: 18px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow-wrap: anywhere;
}
/* Só para o leitor de tela. */
.typewriter__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.typewriter__text {
  white-space: pre-wrap;
}
.typewriter__caret {
  display: inline-block;
  width: 8px;
  height: 20px;
  margin-left: 2px;
  vertical-align: -3px;
  background: #fff21a;
  animation: typewriter-blink 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes typewriter-blink {
  50% {
    opacity: 0.5;
  }
}
/* Movimento reduzido: o cursor não pisca. */
@media (prefers-reduced-motion: reduce) {
  .typewriter__caret {
    animation: none;
  }
}`,
    js: `// Máquina de escrever: digita a frase caractere a caractere, com temporizadores (sem biblioteca).
const options = {
  lines: ${JSON.stringify([text, ...more])}, // com mais de uma, elas se revezam
  speed: ${Number(p.speed ?? 45)}, // ms por caractere (apagar é duas vezes mais rápido)
  delay: ${t.delay}, // ms antes do primeiro caractere
  hold: ${Number(p.hold ?? 1600)}, // ms com a frase pronta antes de apagar (com mais de uma)
}

function typewriter(root, opts = options) {
  const sr = root.querySelector('.typewriter__sr')
  const typed = root.querySelector('.typewriter__text')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let line = 0
  let count = 0
  clearTimeout(root._typeTimer)

  const current = () => opts.lines[line % opts.lines.length]
  const show = () => {
    sr.textContent = current()
    typed.textContent = current().slice(0, count)
  }
  const later = (fn, ms) => { root._typeTimer = setTimeout(fn, ms) }

  // Movimento reduzido: a linha simplesmente está lá (e a próxima, depois do dobro do tempo mantido).
  if (reduce) {
    const next = () => {
      count = current().length
      show()
      if (opts.lines.length < 2) return
      later(() => { line++; next() }, opts.hold * 2)
    }
    return next()
  }

  const type = () => {
    if (count < current().length) {
      later(() => { count++; show(); type() }, count === 0 ? opts.delay : opts.speed)
    } else if (opts.lines.length > 1) later(erase, opts.hold)
  }
  const erase = () => {
    if (count === 0) {
      line++
      show()
      return type()
    }
    later(() => { count--; show(); erase() }, opts.speed / 2)
  }
  show()
  type()
}

document.querySelectorAll('[data-typewriter]').forEach((root) => typewriter(root))

// Botão "Repetir" do exemplo (opcional): digita de novo desde a primeira frase.
document.querySelector('[data-typewriter-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-typewriter]').forEach((root) => typewriter(root))
})
`,
  }
}
