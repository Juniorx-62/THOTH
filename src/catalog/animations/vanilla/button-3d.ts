import type { VanillaPort } from '../../types'

/** Cor e texto de cada tom do botão, no tema escuro. */
const TONES: Record<string, { bg: string; fg: string }> = {
  primary: { bg: '#FFF21A', fg: '#171717' },
  accent: { bg: '#A668FF', fg: '#14052E' },
  secondary: { bg: '#2A2A2A', fg: '#F6F6F0' },
}

/**
 * Botão 3D em HTML, CSS e JavaScript puro (porte de Button3D.tsx): um botão com a lateral à mostra, como uma tecla.
 * Ele sobe um pouco sob o mouse, afunda ao ser pressionado (inclinando para o ponto do clique) e volta com a curva
 * da página (a mola chega como linear()). O afundar é rápido (60 ms); a volta usa a curva. Espaço e Enter também
 * afundam o botão. Com movimento reduzido, as poses trocam sem percurso, sem subir nem inclinar.
 */
export const button3dPort: VanillaPort = (p, t) => {
  const depth = Number(p.depth ?? 6)
  const c = TONES[String(p.tone)] ?? TONES.primary
  return {
    html: `<button type="button" class="button-3d" data-button-3d>
  <span class="button-3d__shadow" aria-hidden="true"></span>
  <span class="button-3d__side" aria-hidden="true"></span>
  <span class="button-3d__face"><span class="button-3d__shine" aria-hidden="true"></span><span class="button-3d__label">Adicionar ao carrinho</span></span>
</button>`,
    css: `.button-3d {
  --tone: ${c.bg};
  --tone-fg: ${c.fg};
  --move: ${t.duration}ms ${t.easing};
  position: relative;
  margin-top: ${depth * 1.5}px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: none;
  font-family: system-ui, sans-serif;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  perspective: 600px;
}
.button-3d:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 4px;
}
.button-3d[data-pressed] {
  --move: 60ms cubic-bezier(0, 0, 0.58, 1);
}
.button-3d__shadow,
.button-3d__side {
  position: absolute;
  inset: 0;
  border-radius: 12px;
}
.button-3d__shadow {
  background: #000;
  filter: blur(4px);
  transition: transform var(--move), opacity var(--move);
}
.button-3d__side {
  background: color-mix(in oklab, var(--tone) 58%, black);
}
.button-3d__face {
  position: relative;
  display: block;
  overflow: hidden;
  padding: 12px 24px;
  border-radius: 12px;
  background: var(--tone);
  color: var(--tone-fg);
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  transition: transform var(--move);
}
.button-3d__shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgb(255 255 255 / 0.2), transparent 60%);
}
.button-3d__label {
  position: relative;
}
@media (prefers-reduced-motion: reduce) {
  .button-3d__shadow,
  .button-3d__face {
    transition: none;
  }
}`,
    js: `// Botão 3D: sobe sob o mouse, afunda ao apertar inclinando para o ponto do clique e volta (sem biblioteca).
const options = {
  depth: ${depth}, // px da lateral
  tilt: ${p.tilt === false ? 'false' : 'true'}, // inclina para o lado em que o dedo ou o mouse apertou
  lean: 9, // graus de inclinação máxima
}

function button3d(button, opts = options) {
  const face = button.querySelector('.button-3d__face')
  const shadow = button.querySelector('.button-3d__shadow')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  let hover = false
  let pressed = false
  let lean = { x: 0, y: 0 }

  // Em repouso, erguido sob o mouse ou empurrado quase até o fim.
  function render() {
    const rise = pressed ? 1 : hover && !reduce() ? opts.depth * 1.5 : opts.depth
    button.toggleAttribute('data-pressed', pressed)
    face.style.transform =
      'translateY(' + -rise + 'px) rotateX(' + (pressed ? lean.x : 0) + 'deg) rotateY(' + (pressed ? lean.y : 0) + 'deg)'
    shadow.style.transform = 'translateY(' + (pressed ? 1 : rise * 0.5 + 2) + 'px)'
    shadow.style.opacity = pressed ? '0.35' : '0.5'
  }
  function down(e) {
    if (e.button !== 0) return
    if (opts.tilt && !reduce()) {
      const r = button.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      // O lado apertado desce: apertar a borda direita vira a face para a direita.
      lean = { x: py * -2 * opts.lean, y: px * 2 * opts.lean }
    }
    pressed = true
    render()
  }
  function up() {
    pressed = false
    lean = { x: 0, y: 0 }
    render()
  }

  button.addEventListener('pointerdown', down)
  button.addEventListener('pointerup', up)
  button.addEventListener('pointercancel', up)
  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return
    hover = true
    render()
  })
  button.addEventListener('pointerleave', () => {
    hover = false
    up()
  })
  button.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      pressed = true
      render()
    }
  })
  button.addEventListener('keyup', up)
  button.addEventListener('blur', up)
  render()
}

document.querySelectorAll('[data-button-3d]').forEach((button) => button3d(button))
`,
  }
}
