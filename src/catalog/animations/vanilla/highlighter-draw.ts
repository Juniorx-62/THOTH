import type { VanillaPort } from '../../types'
import { tone } from './tones'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** A frase partida nos asteriscos: as partes ímpares levam o traço. */
const parts = (text: string) => text.split('*').map((part, i) => ({ part, mark: i % 2 === 1 && part.length > 0 }))

/**
 * Marca-texto em HTML, CSS e JavaScript puro (porte de Highlighter.tsx): um traço de marca-texto (um degradê na
 * parte de baixo da linha) é desenhado atrás das palavras importantes, uma depois da outra, quando a frase aparece
 * na tela; o traço cresce animando background-size pela Web Animations API. Em várias linhas, cada linha ganha o
 * seu traço (box-decoration-break). Sem JavaScript, e com movimento reduzido, os traços já estão desenhados.
 */
export const highlighterDrawPort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'Animações boas *guiam a atenção* e *nunca atrasam* quem tem pressa.')
  return {
    html: `<p class="highlighter" data-highlighter>${parts(text)
      .map((s) => (s.mark ? `<mark>${escape(s.part)}</mark>` : escape(s.part)))
      .join('')}</p>
<button type="button" class="replay" data-highlighter-replay>Repetir</button>`,
    css: `.highlighter {
  --hl: ${tone(p.color, 'accent')};
  max-width: 384px;
  margin: 0;
  font: 600 32px/1.375 system-ui, sans-serif;
  letter-spacing: -0.022em;
  text-align: center;
  text-wrap: balance;
  color: #f6f6f0;
}
.highlighter mark {
  padding: 0 0.2em;
  margin: 0 -0.05em;
  border-radius: 0.4em 0.25em;
  background-color: transparent;
  color: inherit;
  background-image: linear-gradient(
    100deg,
    color-mix(in oklab, var(--hl) 26%, transparent),
    color-mix(in oklab, var(--hl) 50%, transparent) 8%,
    color-mix(in oklab, var(--hl) 38%, transparent) 92%,
    color-mix(in oklab, var(--hl) 22%, transparent)
  );
  background-repeat: no-repeat;
  background-position: 0 85%;
  background-size: 100% 70%;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}`,
    js: `// Marca-texto: os traços são desenhados atrás dos trechos marcados, um depois do outro (sem biblioteca).
const options = {
  duration: ${t.duration}, // ms de cada traço
  delay: ${t.delay}, // ms antes do primeiro
  stagger: ${Number(p.stagger ?? 450)}, // ms entre um traço e o próximo
  easing: '${t.easing}',
}

function drawHighlights(paragraph, opts = options) {
  // Movimento reduzido: os traços simplesmente estão lá.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return []
  return [...paragraph.querySelectorAll('mark')].map((mark, i) =>
    mark.animate([{ backgroundSize: '0% 70%' }, { backgroundSize: '100% 70%' }], {
      duration: opts.duration,
      delay: opts.delay + i * opts.stagger,
      easing: opts.easing,
      fill: 'backwards',
    }),
  )
}

// Começa quando a frase aparece na tela, uma vez só; até lá, os traços ficam escondidos.
document.querySelectorAll('[data-highlighter]').forEach((paragraph) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const marks = [...paragraph.querySelectorAll('mark')]
  marks.forEach((mark) => (mark.style.backgroundSize = '0% 70%'))
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    io.disconnect()
    marks.forEach((mark) => (mark.style.backgroundSize = ''))
    drawHighlights(paragraph)
  })
  io.observe(paragraph)
})

// Botão "Repetir" do exemplo (opcional): desenha os traços de novo.
document.querySelector('[data-highlighter-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-highlighter]').forEach((paragraph) => drawHighlights(paragraph))
})
`,
  }
}
