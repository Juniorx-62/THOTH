import type { VanillaPort } from '../../types'

/**
 * Lente de revelação em HTML, CSS e JavaScript puro (porte de MaskReveal.tsx): a mesma paisagem em dois momentos.
 * Dentro de uma janela redonda que segue o mouse com um atraso suave e cresce quando ele chega, aparece a noite,
 * no mesmo enquadramento. A janela é um clip-path na foto de cima e o anel um transform, escritos direto no DOM
 * num laço de quadros que só roda enquanto eles se movem. Com movimento reduzido, a noite aparece parada na
 * metade direita.
 */
export const maskRevealPort: VanillaPort = (p) => {
  const radius = Number(p.radius ?? 65)
  return {
    html: `<div class="mask-reveal">
  <div class="mask-reveal__box" data-mask-reveal>
    <img src="/fotos/premium/lago-alpino.webp" alt="Lago de montanha ao entardecer, com o céu rosado refletido na água" draggable="false">
    <img class="mask-reveal__top" src="/fotos/premium/lago-alpino-noite.webp" alt="" draggable="false">
    <span class="mask-reveal__ring" aria-hidden="true"></span>
    <span class="mask-reveal__chip mask-reveal__chip--left"><span aria-hidden="true" style="background: #fcd34d"></span> Entardecer</span>
    <span class="mask-reveal__chip mask-reveal__chip--right">Passe o mouse para ver a noite <span aria-hidden="true" style="background: #a5b4fc"></span></span>
    <div class="mask-reveal__caption">
      <p class="mask-reveal__title">O mesmo lago, em dois momentos</p>
      <p class="mask-reveal__text">A lente mostra como ele fica depois que o sol se vai, com as estrelas.</p>
    </div>
  </div>
</div>`,
    css: `.mask-reveal {
  box-sizing: border-box;
  width: min(440px, 100%);
  max-width: 100%;
  padding: 8px;
  border-radius: 24px;
  background: #2a2a2a;
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.35), 0 0 0 1px rgb(246 246 240 / 0.1);
  font-family: system-ui, sans-serif;
}
.mask-reveal__box {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 16px;
  background: #2a2a2a;
}
.mask-reveal__box img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.mask-reveal__top {
  pointer-events: none;
  clip-path: circle(0px at 50% 50%);
}
.mask-reveal__ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  border: 1px solid rgb(255 255 255 / 0.8);
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25), 0 8px 30px rgb(0 0 0 / 0.35);
  opacity: 0;
  pointer-events: none;
  will-change: transform;
}
.mask-reveal__chip {
  position: absolute;
  top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.45);
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.2);
  color: #fff;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  pointer-events: none;
}
.mask-reveal__chip > span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.mask-reveal__chip--left {
  left: 12px;
}
.mask-reveal__chip--right {
  right: 12px;
}
.mask-reveal__caption {
  position: absolute;
  inset: auto 0 0;
  padding: 40px 16px 16px;
  background: linear-gradient(to top, rgb(0 0 0 / 0.75), rgb(0 0 0 / 0.25), transparent);
  color: #fff;
  pointer-events: none;
}
.mask-reveal__caption p {
  margin: 0;
}
.mask-reveal__title {
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
  letter-spacing: -0.011em;
}
.mask-reveal__caption .mask-reveal__text {
  margin-top: 2px;
  font-size: 12px;
  line-height: 16px;
  color: rgb(255 255 255 / 0.75);
}
@media (prefers-reduced-motion: reduce) {
  .mask-reveal__top {
    clip-path: inset(0 0 0 50%);
  }
}`,
    js: `// Lente de revelação: uma janela redonda segue o mouse e mostra a outra foto (laço de quadros, sem biblioteca).
const options = {
  radius: ${radius}, // px do raio da lente
  follow: ${Number(p.follow ?? 0.14)}, // quanto ela acompanha a cada quadro: baixo é preguiçoso, alto é colado
}

function maskReveal(box, opts = options) {
  const top = box.querySelector('.mask-reveal__top')
  const ring = box.querySelector('.mask-reveal__ring')
  const s = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, frame: 0 }
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  function run() {
    s.x += (s.tx - s.x) * opts.follow
    s.y += (s.ty - s.y) * opts.follow
    s.r += (s.tr - s.r) * 0.16
    const r = Math.max(0, s.r)
    top.style.clipPath = 'circle(' + r.toFixed(1) + 'px at ' + s.x.toFixed(1) + 'px ' + s.y.toFixed(1) + 'px)'
    // O anel sai do mesmo raio e centro da janela, no mesmo quadro: os dois ficam sempre juntos.
    ring.style.width = ring.style.height = (r * 2).toFixed(1) + 'px'
    ring.style.transform = 'translate(' + (s.x - r).toFixed(1) + 'px, ' + (s.y - r).toFixed(1) + 'px)'
    ring.style.opacity = s.r > 2 ? '1' : '0'
    const moving = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.tr - s.r) > 0.4
    s.frame = moving ? requestAnimationFrame(run) : 0
  }
  const kick = () => {
    if (!s.frame) s.frame = requestAnimationFrame(run)
  }

  box.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return
    // Ponto do mouse nos pixels da caixa (um pai com scale encolhe a caixa).
    const rect = box.getBoundingClientRect()
    const k = rect.width / (box.offsetWidth || rect.width)
    s.tx = (e.clientX - rect.left) / k
    s.ty = (e.clientY - rect.top) / k
    if (s.tr === 0) {
      s.x = s.tx
      s.y = s.ty
    }
    s.tr = opts.radius
    kick()
  })
  box.addEventListener('pointerleave', () => {
    if (reduce()) return
    s.tr = 0
    kick()
  })
}

document.querySelectorAll('[data-mask-reveal]').forEach((box) => maskReveal(box))
`,
  }
}
