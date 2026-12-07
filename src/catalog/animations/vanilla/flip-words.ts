import type { VanillaPort } from '../../types'
import { escapeHtml } from './html-text'

const EFFECTS = ['flip', 'slide', 'blur']

/**
 * Palavras giratórias em HTML, CSS e JavaScript puro (porte de FlipWords.tsx): uma palavra da frase gira em 3D
 * (ou desliza, ou se desfaz num desfoque) e dá lugar à próxima da lista (Web Animations API). A palavra que sai
 * deixa o fluxo na hora, como o popLayout do React, e a nova entra no lugar. Com movimento reduzido, as
 * palavras só trocam num esmaecer.
 */
export const flipWordsPort: VanillaPort = (p, t) => {
  const words = String(p.words ?? 'mais rápidas, acessíveis, mais calmas, bonitas')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean)
  const effect = EFFECTS.includes(String(p.effect)) ? String(p.effect) : 'flip'
  return {
    html: `<p class="flip-words" data-flip-words>
  Interfaces <span class="flip-words__slot"><span class="flip-words__word">${escapeHtml(words[0] ?? '')}</span></span> de verdade
</p>`,
    css: `.flip-words {
  max-width: 100%;
  margin: 0;
  font: 600 24px/32px system-ui, sans-serif;
  letter-spacing: -0.025em;
  color: #fafafa;
  text-align: center;
}
.flip-words__slot {
  position: relative;
  display: inline-block;
  vertical-align: bottom;
  perspective: 600px;
}
.flip-words__word {
  display: inline-block;
  color: #e6d800;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform-origin: 50% 50% -0.5em;
}
.flip-words__word.is-leaving {
  position: absolute;
  top: 0;
  left: 0;
  white-space: nowrap;
  pointer-events: none;
}`,
    js: `// Palavras giratórias: a palavra destacada dá lugar à próxima da lista (Web Animations API, sem biblioteca).
const options = {
  words: ${JSON.stringify(words)}, // as palavras que se revezam
  interval: ${Number(p.interval ?? 1800)}, // ms de cada palavra
  effect: '${effect}', // 'flip' (girar), 'slide' (deslizar) ou 'blur' (desfocar)
  duration: ${t.duration}, // ms de cada troca
  easing: '${t.easing}',
}

// De onde cada palavra entra e para onde sai, por efeito.
const MOVES = {
  flip: {
    enter: { transform: 'translateY(30%) rotateX(90deg)', opacity: 0 },
    exit: { transform: 'translateY(-30%) rotateX(-90deg)', opacity: 0 },
  },
  slide: {
    enter: { transform: 'translateY(100%)', opacity: 0 },
    exit: { transform: 'translateY(-100%)', opacity: 0 },
  },
  blur: {
    enter: { filter: 'blur(8px)', opacity: 0 },
    exit: { filter: 'blur(8px)', opacity: 0 },
  },
}
const REST = { flip: { transform: 'none', opacity: 1 }, slide: { transform: 'none', opacity: 1 }, blur: { filter: 'blur(0px)', opacity: 1 } }

function flipWords(root, opts = options) {
  const words = opts.words
  const slot = root.querySelector('.flip-words__slot')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  if (words.length < 2) return
  let index = 0

  const next = () => {
    index = (index + 1) % words.length
    const still = reduce.matches
    const move = MOVES[opts.effect] ?? MOVES.flip
    const rest = REST[opts.effect] ?? REST.flip
    const timing = { duration: opts.duration, easing: opts.easing }
    // A palavra que sai deixa o fluxo e some; a nova entra no lugar.
    const old = slot.querySelector('.flip-words__word:not(.is-leaving)')
    if (old) {
      old.classList.add('is-leaving')
      const out = old.animate(still ? [{ opacity: 1 }, { opacity: 0 }] : [rest, move.exit], { ...timing, fill: 'forwards' })
      out.onfinish = out.oncancel = () => old.remove()
    }
    const word = document.createElement('span')
    word.className = 'flip-words__word'
    word.textContent = words[index]
    slot.append(word)
    word.animate(still ? [{ opacity: 0 }, { opacity: 1 }] : [move.enter, rest], timing)
  }
  setInterval(next, opts.interval)
}

document.querySelectorAll('[data-flip-words]').forEach((root) => flipWords(root))
`,
  }
}
