import type { VanillaPort } from '../../types'

/**
 * Superfície de vidro em HTML, CSS e JavaScript puro (porte de GlassSurface.tsx, com a foto de fundo da
 * demonstração): um painel de vidro fosco, com o fundo desfocado e mais saturado, a borda pegando luz em cima e à
 * esquerda e um brilho que segue o mouse. O desfoque fica parado no painel; só o brilho, uma camada à parte, anda
 * por duas variáveis CSS. O texto continua texto comum. Com movimento reduzido, o brilho fica no lugar.
 */
export const glassSurfacePort: VanillaPort = (p) => {
  const blur = Number(p.blur ?? 14)
  const shine = Number(p.shine ?? 0.5)
  return {
    html: `<div class="glass-backdrop">
  <img class="glass-backdrop__photo" src="/fotos/viagens/fernando-de-noronha.webp" alt="" draggable="false">
  <div class="glass-surface" data-glass-surface style="--glass-blur: ${blur}px; --glass-shine: ${shine * 0.35}">
    <span class="glass-surface__shine" aria-hidden="true"></span>
    <div class="glass-surface__content">
      <p class="glass-surface__title">Vidro fosco</p>
      <p class="glass-surface__text">Tudo o que passa por trás fica desfocado e brilha.</p>
    </div>
  </div>
</div>`,
    css: `/* A foto de fundo da demonstração: o vidro precisa de algo para desfocar. */
.glass-backdrop {
  position: relative;
  display: grid;
  place-items: center;
  width: 480px;
  max-width: 100%;
  min-height: 240px;
  box-sizing: border-box;
  padding: 24px;
  overflow: hidden;
  border-radius: 24px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.glass-backdrop__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.glass-surface {
  position: relative;
  width: 420px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 24px;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 0.18);
  border-radius: 24px;
  background: color-mix(in oklab, #212121 45%, transparent);
  box-shadow: inset 1px 1px 0 rgb(255 255 255 / 0.45), inset -1px -1px 0 rgb(255 255 255 / 0.08), 0 12px 32px rgb(0 0 0 / 0.25);
  -webkit-backdrop-filter: blur(var(--glass-blur, 14px)) saturate(1.5);
  backdrop-filter: blur(var(--glass-blur, 14px)) saturate(1.5);
}
.glass-surface__shine {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at var(--gx, 30%) var(--gy, 20%), rgb(255 255 255 / var(--glass-shine, 0.175)), transparent 55%);
}
.glass-surface__content {
  position: relative;
}
.glass-surface__title {
  margin: 0;
  color: #f6f6f0;
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
}
.glass-surface__text {
  margin: 4px 0 0;
  color: #bdbdb6;
  font-size: 14px;
  line-height: 20px;
}`,
    js: `// Superfície de vidro: um brilho segue o mouse sobre o vidro fosco (sem biblioteca).
const options = {
  blur: ${blur}, // px de desfoque atrás do vidro
  shine: ${shine}, // força do brilho que segue o mouse, de 0 a 1
}

function glassSurface(box, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  box.style.setProperty('--glass-blur', opts.blur + 'px')
  box.style.setProperty('--glass-shine', String(opts.shine * 0.35))
  // Só o centro do brilho muda: a camada desfocada não é redesenhada a cada movimento.
  box.addEventListener('pointermove', (e) => {
    if (reduce.matches || e.pointerType !== 'mouse') return
    const r = box.getBoundingClientRect()
    box.style.setProperty('--gx', ((e.clientX - r.left) / r.width) * 100 + '%')
    box.style.setProperty('--gy', ((e.clientY - r.top) / r.height) * 100 + '%')
  })
}

document.querySelectorAll('[data-glass-surface]').forEach((box) => glassSurface(box))
`,
  }
}
