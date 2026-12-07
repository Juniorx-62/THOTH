import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** As mesmas letras "ao acaso" do React. */
const glyph = (i: number, k: number) => GLYPHS[(i * 7 + k * 13 + 5) % GLYPHS.length]

/**
 * Roleta de letras em HTML, CSS e JavaScript puro (porte de LetterShuffle.tsx): cada letra é um rolo que
 * desce por algumas letras ao acaso e para na certa, uma depois da outra (Web Animations API). Toca ao abrir
 * e de novo com o mouse em cima. A curva é a do React, fixa (cubic-bezier(0.16, 1, 0.3, 1)). Com movimento
 * reduzido, o texto só aparece.
 */
export const letterShufflePort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'SORTE GRANDE')
  const spins = Math.max(1, Math.round(Number(p.spins ?? 5)))
  const letters = [...text].map((ch, i) =>
    ch === ' '
      ? `  <span class="letter-shuffle__space" aria-hidden="true"> </span>`
      : `  <span class="letter-shuffle__reel" aria-hidden="true"><span><span>${escapeHtml(ch)}</span>${Array.from({ length: spins }, (_, k) => `<span class="letter-shuffle__glyph">${glyph(i, k)}</span>`).join('')}</span></span>`,
  )
  return {
    html: `<p class="letter-shuffle" data-letter-shuffle>
  <span class="letter-shuffle__sr">${escapeHtml(text)}</span>
${letters.join('\n')}
</p>
<button type="button" class="replay" data-letter-shuffle-replay>Repetir</button>`,
    css: `.letter-shuffle {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 100%;
  margin: 0;
  font: 600 30px/36px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #fafafa;
}
${srOnlyCss('.letter-shuffle__sr')}
.letter-shuffle__space {
  display: inline-block;
  white-space: pre;
}
.letter-shuffle__reel {
  position: relative;
  display: inline-block;
  height: 1.2em;
  overflow: hidden;
  line-height: 1.2;
}
.letter-shuffle__reel > span {
  display: flex;
  flex-direction: column;
}
.letter-shuffle__glyph {
  color: #e6d800;
}`,
    js: `// Roleta de letras: cada rolo desce até a letra certa, um depois do outro (Web Animations API, sem biblioteca).
const options = {
  spins: ${spins}, // letras ao acaso em cada rolo (as mesmas da marcação)
  duration: ${t.duration}, // ms de cada rolo
  interval: ${Number(p.stagger ?? 40)}, // ms entre uma letra e a próxima
  easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
  replayOnHover: true, // toca de novo com o mouse em cima
}

function playShuffle(root, opts = options) {
  // Movimento reduzido: o texto simplesmente está lá.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return []
  // O índice conta os espaços, como no React, para o intervalo bater.
  return [...root.children].flatMap((cell, i) => {
    if (!cell.classList.contains('letter-shuffle__reel')) return []
    const strip = cell.firstElementChild
    strip.getAnimations().forEach((a) => a.cancel())
    // A letra certa está no topo: o rolo começa embaixo e desce até ela.
    return [
      strip.animate([{ transform: 'translateY(-' + opts.spins * 1.2 + 'em)' }, { transform: 'translateY(0)' }], {
        duration: opts.duration,
        delay: (i - 1) * opts.interval,
        easing: opts.easing,
        fill: 'backwards',
      }),
    ]
  })
}

document.querySelectorAll('[data-letter-shuffle]').forEach((root) => {
  playShuffle(root)
  root.addEventListener('pointerenter', (e) => {
    if (options.replayOnHover && e.pointerType === 'mouse') playShuffle(root)
  })
})

// Botão "Repetir" do exemplo (opcional): sorteia de novo.
document.querySelector('[data-letter-shuffle-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-letter-shuffle]').forEach((root) => playShuffle(root))
})
`,
  }
}
