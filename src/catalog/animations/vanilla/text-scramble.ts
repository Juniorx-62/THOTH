import type { VanillaPort } from '../../types'
import { escapeHtml, jsString, srOnlyCss } from './html-text'

const CHARSETS: Record<string, string> = {
  glyphs: '!<>-_\\/[]{}=+*^?#ΘΔΣΩ',
  binary: '01',
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
}

/**
 * Texto embaralhado em HTML, CSS e JavaScript puro (porte de TextScramble.tsx): os caracteres passam por
 * símbolos aleatórios e se fixam um a um, a partir do início, do fim, do centro ou fora de ordem. A página
 * abre com o texto final, e o leitor de tela lê só o texto real. Com movimento reduzido, o texto fica como está.
 */
export const textScramblePort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'Decifrando o THOTH')
  const revealFrom = ['start', 'end', 'center', 'random'].includes(String(p.revealFrom)) ? String(p.revealFrom) : 'start'
  return {
    html: `<p class="text-scramble" data-text-scramble>
  <span class="text-scramble__sr">${escapeHtml(text)}</span>
  <span class="text-scramble__shown" aria-hidden="true">${escapeHtml(text)}</span>
</p>
<button type="button" class="replay" data-text-scramble-replay>Repetir</button>`,
    css: `.text-scramble {
  max-width: 100%;
  margin: 0;
  font: 600 24px/32px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: -0.025em;
  color: #fafafa;
  overflow-wrap: anywhere;
}
${srOnlyCss('.text-scramble__sr')}`,
    js: `// Texto embaralhado: as letras passam por caracteres ao acaso e se fixam uma a uma (sem biblioteca).
const options = {
  characters: ${jsString(CHARSETS[String(p.charset)] ?? CHARSETS.glyphs)}, // caracteres do embaralhamento
  revealFrom: '${revealFrom}', // 'start', 'end', 'center' ou 'random'
  duration: ${t.duration}, // ms até o texto inteiro se fixar
}

// A vez de cada letra se fixar (0 primeiro), conforme o ponto de partida. "random" é fixo por texto.
function revealOrder(n, from) {
  return Array.from({ length: n }, (_, i) =>
    from === 'end' ? n - 1 - i : from === 'center' ? Math.abs(i - (n - 1) / 2) * 2 : from === 'random' ? (i * 7919) % n : i,
  )
}

function playScramble(root, opts = options) {
  const shown = root.querySelector('.text-scramble__shown')
  const text = root.querySelector('.text-scramble__sr').textContent
  cancelAnimationFrame(root._scrambleFrame)
  shown.textContent = text
  // Movimento reduzido: o texto fica como está.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const chars = [...text]
  const turn = revealOrder(chars.length, opts.revealFrom)
  const start = performance.now()
  const tick = (now) => {
    const progress = (now - start) / Math.max(1, opts.duration)
    shown.textContent = chars
      .map((ch, i) => (ch === ' ' || progress >= (turn[i] + 1) / chars.length ? ch : opts.characters[Math.floor(Math.random() * opts.characters.length)]))
      .join('')
    if (progress < 1) root._scrambleFrame = requestAnimationFrame(tick)
  }
  root._scrambleFrame = requestAnimationFrame(tick)
}

document.querySelectorAll('[data-text-scramble]').forEach((root) => playScramble(root))

// Botão "Repetir" do exemplo (opcional): embaralha de novo.
document.querySelector('[data-text-scramble-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-text-scramble]').forEach((root) => playScramble(root))
})
`,
  }
}
