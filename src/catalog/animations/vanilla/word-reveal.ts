import type { VanillaPort } from '../../types'

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Revelação de palavras em HTML, CSS e JavaScript puro (porte de WordReveal.tsx): as palavras (ou as letras)
 * sobem e saem do desfoque, uma de cada vez (Web Animations API). O leitor de tela recebe a frase inteira de uma
 * vez, numa cópia escondida. Com movimento reduzido, elas só esmaecem, na mesma ordem.
 */
export const wordRevealPort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'Conhecimento, criatividade e engenharia.')
  const letters = p.split === 'letters'
  const words = text.split(' ').map((word) =>
    letters
      ? // As letras entram uma a uma; a palavra fica inteira quando a linha quebra.
        `  <span class="word-reveal__word" aria-hidden="true">${[...word].map((ch) => `<span data-word>${escapeHtml(ch)}</span>`).join('')}</span>`
      : `  <span class="word-reveal__word" data-word aria-hidden="true">${escapeHtml(word)}</span>`,
  )
  return {
    html: `<p class="word-reveal" data-word-reveal>
  <span class="word-reveal__sr">${escapeHtml(text)}</span>
${words.join('\n')}
</p>
<button type="button" class="replay" data-word-reveal-replay>Repetir</button>`,
    css: `.word-reveal {
  max-width: 384px;
  margin: 0;
  color: #fafafa;
  font: 600 24px/1.33 system-ui, sans-serif;
  letter-spacing: -0.025em;
  text-align: center;
}
/* Só para o leitor de tela. */
.word-reveal__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.word-reveal__word {
  display: inline-block;
  margin-right: 0.25em;
  white-space: nowrap;
}
.word-reveal [data-word] {
  display: inline-block;
}`,
    js: `// Revelação de palavras: cada palavra (ou letra) sobe e sai do desfoque, uma depois da outra (Web Animations API).
const options = {
  interval: ${Number(p.stagger ?? 70)}, // ms entre uma palavra (ou letra) e a próxima
  delay: ${t.delay}, // ms antes da primeira
  duration: ${t.duration}, // ms de cada uma
  easing: '${t.easing}',
}

function wordReveal(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  return [...root.querySelectorAll('[data-word]')].map((word, i) => {
    word.getAnimations().forEach((a) => a.cancel())
    const delay = opts.delay + i * opts.interval
    // Movimento reduzido: só esmaecem, na mesma ordem.
    if (reduce) return word.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay, fill: 'backwards' })
    return word.animate(
      [
        { opacity: 0, transform: 'translateY(0.5em)', filter: 'blur(6px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
      ],
      { duration: opts.duration, delay, easing: opts.easing, fill: 'backwards' },
    )
  })
}

document.querySelectorAll('[data-word-reveal]').forEach((root) => wordReveal(root))

// Botão "Repetir" do exemplo (opcional): revela a frase de novo.
document.querySelector('[data-word-reveal-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-word-reveal]').forEach((root) => wordReveal(root))
})
`,
  }
}
