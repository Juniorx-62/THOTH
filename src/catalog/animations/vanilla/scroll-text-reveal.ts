import type { VanillaPort } from '../../types'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Revelação de texto em HTML, CSS e JavaScript puro (porte de ScrollTextReveal.tsx): as palavras se acendem uma
 * a uma conforme a caixa rola, no ritmo da leitura, e se apagam de novo quando ela volta. O progresso é a rolagem
 * da própria caixa (para a rolagem da página, troque a caixa por window); uma transição CSS suaviza cada troca.
 * Com movimento reduzido, as palavras continuam seguindo a rolagem, sem o esmaecimento nem o desfoque.
 */
export const scrollTextRevealPort: VanillaPort = (p, t) => {
  const text = String(p.text ?? 'Cada palavra acende quando chega a vez dela. Role devagar e veja o texto ganhar vida, uma ideia de cada vez.')
  const words = text.split(/\s+/).filter(Boolean)
  return {
    html: `<div class="scroll-text" data-scroll-text tabindex="0" aria-label="Texto com rolagem. Role para revelar as palavras.">
  <div class="scroll-text__track">
    <div class="scroll-text__pin">
      <p>${words.map((w) => `<span>${escape(w)}</span>`).join(' ')}</p>
    </div>
  </div>
</div>`,
    css: `.scroll-text {
  --dim: ${Number(p.dim ?? 0.18)};
  --blur: ${Number(p.blur ?? 0)}px;
  box-sizing: border-box;
  width: min(340px, 90vw);
  max-width: 100%;
  height: 192px;
  overflow-y: auto;
  border: 1px solid #7a7a7a;
  border-radius: 16px;
  background: #212121;
  outline: none;
  font-family: system-ui, sans-serif;
}
.scroll-text:focus-visible {
  box-shadow: 0 0 0 2px #fff21a;
}
/* Uma trilha alta para rolar; o texto fica preso enquanto isso. */
.scroll-text__track {
  height: 340%;
}
.scroll-text__pin {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: 192px;
  padding: 0 24px;
}
.scroll-text p {
  margin: 0;
  font-size: 18px;
  line-height: 1.375;
  font-weight: 600;
  letter-spacing: -0.014em;
  color: #f6f6f0;
}
.scroll-text span {
  opacity: var(--dim);
  filter: blur(var(--blur));
  transition: opacity ${t.duration}ms ${t.easing} ${t.delay}ms, filter ${t.duration}ms ${t.easing} ${t.delay}ms;
}
.scroll-text span[data-lit] {
  opacity: 1;
  filter: blur(0px);
}
@media (prefers-reduced-motion: reduce) {
  .scroll-text span {
    filter: none;
    transition: none;
  }
}`,
    js: `// Revelação de texto: cada palavra acende quando a rolagem da caixa passa pelo lugar dela (sem biblioteca).
const options = {
  start: 0, // onde a caixa começa, de 0 (topo) a 1 (fim da rolagem)
}

function scrollTextReveal(box, opts = options) {
  const words = [...box.querySelectorAll('p span')]
  // Cada palavra tem o seu ponto na rolagem, entre 5% e 95%.
  const spots = words.map((_, i) => 0.05 + (i / words.length) * 0.9)
  const update = () => {
    const room = box.scrollHeight - box.clientHeight
    const progress = room > 0 ? box.scrollTop / room : 0
    words.forEach((word, i) => word.toggleAttribute('data-lit', progress >= spots[i]))
  }
  if (opts.start) box.scrollTop = Math.round((box.scrollHeight - box.clientHeight) * opts.start)
  box.addEventListener('scroll', update, { passive: true })
  update()
}

document.querySelectorAll('[data-scroll-text]').forEach((box) => scrollTextReveal(box))
`,
  }
}
