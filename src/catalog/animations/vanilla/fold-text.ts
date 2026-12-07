import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from './html-text'

/**
 * Texto dobrável em HTML, CSS e JavaScript puro (porte de FoldText.tsx): cada letra se abre a partir da base,
 * como papel dobrado, uma depois da outra, com uma sombra que some ao abrir (Web Animations API). A curva vem
 * da página; uma mola chega aqui já convertida em linear(). Com movimento reduzido, as letras só aparecem
 * num esmaecer, sem girar.
 */
export const foldTextPort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'Desdobrar')
  return {
    html: `<p class="fold-text" data-fold-text>
  <span class="fold-text__sr">${escapeHtml(text)}</span>
  <span class="fold-text__letters" aria-hidden="true">${[...text].map((ch) => `<span>${escapeHtml(ch)}</span>`).join('')}</span>
</p>
<button type="button" class="replay" data-fold-text-replay>Repetir</button>`,
    css: `.fold-text {
  max-width: 100%;
  margin: 0;
  font: 600 36px/40px system-ui, sans-serif;
  letter-spacing: -0.025em;
  color: #fafafa;
  perspective: 700px;
}
${srOnlyCss('.fold-text__sr')}
.fold-text__letters {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
}
.fold-text__letters span {
  display: inline-block;
  transform-origin: bottom;
  white-space: pre;
}`,
    js: `// Texto dobrável: as letras se desdobram da base, uma depois da outra (Web Animations API, sem biblioteca).
const options = {
  angle: ${Number(p.angle ?? 92)}, // graus da dobra inicial
  interval: ${Number(p.stagger ?? 50)}, // ms entre uma letra e a próxima
  delay: ${t.delay}, // ms antes da primeira
  duration: ${t.duration}, // ms de cada letra
  easing: '${t.easing}',
}

function playFold(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const letters = [...root.querySelectorAll('.fold-text__letters > span')]
  letters.forEach((el) => el.getAnimations().forEach((a) => a.cancel()))
  // Movimento reduzido: só um esmaecer.
  const frames = reduce
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [
        { transform: 'rotateX(' + opts.angle + 'deg)', opacity: 0, filter: 'brightness(0.4)' },
        { transform: 'rotateX(0deg)', opacity: 1, filter: 'brightness(1)' },
      ]
  return letters.map((el, i) =>
    el.animate(frames, { duration: opts.duration, delay: opts.delay + i * opts.interval, easing: opts.easing, fill: 'backwards' }),
  )
}

document.querySelectorAll('[data-fold-text]').forEach((root) => playFold(root))

// Botão "Repetir" do exemplo (opcional): desdobra de novo.
document.querySelector('[data-fold-text-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-fold-text]').forEach((root) => playFold(root))
})
`,
  }
}
