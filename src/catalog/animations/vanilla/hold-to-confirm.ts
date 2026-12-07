import { Delete02Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'
import { tone } from './tones'

/**
 * Segurar para confirmar em HTML, CSS e JavaScript puro (porte de HoldToConfirm.tsx): o botão se enche enquanto
 * está pressionado e soltar antes cancela (o preenchimento escoa). Funciona com mouse, toque e teclado (segure
 * Espaço ou Enter). A cópia cheia do texto é recortada pelo progresso (clip-path animado pela Web Animations API),
 * então o texto muda de cor junto com o preenchimento. O tempo segurando é a própria confirmação e continua com
 * movimento reduzido; só o escoamento, a volta e o leve afundar do botão deixam de se mover.
 */
export const holdToConfirmPort: VanillaPort = (p, t) => {
  const hold = Number(p.hold ?? 1500)
  const seconds = (hold / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  const label = 'Segure para excluir'
  const doneLabel = 'Projeto excluído'
  return {
    html: `<div class="hold" data-hold>
  <button type="button" class="hold__button" aria-describedby="hold-hint" aria-disabled="false">
    <span class="hold__content">${iconSvg(Delete02Icon, 'hold__icon')} ${label}</span>
    <span class="hold__content hold__fill" aria-hidden="true"><span data-hold-face="ready">${iconSvg(Delete02Icon, 'hold__icon')} ${label}</span><span data-hold-face="done" hidden>${iconSvg(Tick02Icon, 'hold__icon')} ${doneLabel}</span></span>
  </button>
  <p id="hold-hint" class="hold__hint">Mantenha pressionado por ${seconds} s. Soltar antes cancela.</p>
  <span class="hold__sr" role="status"></span>
</div>`,
    css: `.hold {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font-family: system-ui, sans-serif;
}
.hold__button {
  position: relative;
  width: min(260px, 80vw);
  max-width: 100%;
  height: 44px;
  padding: 0;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 12px;
  background: #2a2a2a;
  color: #f6f6f0;
  font: 500 14px/20px system-ui, sans-serif;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.3);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: none;
  transition: transform 150ms ease-out;
}
.hold__button[data-holding] {
  transform: scale(0.98);
}
.hold__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.hold__content,
.hold__content > span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.hold__fill {
  position: absolute;
  inset: 0;
  background: var(--hold-tone, ${tone(p.tone, 'error')});
  color: #171717;
  clip-path: inset(0 100% 0 0);
}
.hold__content > span[hidden] {
  display: none;
}
.hold__icon {
  width: 16px;
  height: 16px;
}
.hold__hint {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: #9a9a94;
  text-align: center;
}
.hold__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .hold__button {
    transition: none;
  }
  .hold__button[data-holding] {
    transform: none;
  }
}`,
    js: `// Segurar para confirmar: o botão se enche enquanto está pressionado; soltar antes escoa (sem biblioteca).
const options = {
  hold: ${hold}, // ms segurando para confirmar
  delay: ${t.delay}, // ms antes de o preenchimento começar
  resetAfter: 1800, // ms que a confirmação fica antes de o botão voltar (0 mantém)
  doneLabel: '${doneLabel}',
  onConfirm: () => {}, // a ação de verdade
}

function holdToConfirm(root, opts = options) {
  const button = root.querySelector('button')
  const fill = root.querySelector('.hold__fill')
  const ready = fill.querySelector('[data-hold-face="ready"]')
  const doneFace = fill.querySelector('[data-hold-face="done"]')
  const status = root.querySelector('[role="status"]')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const settle = (ms) => ({ duration: reduce() ? 0 : ms, easing: 'cubic-bezier(0.2, 0, 0, 1)' })
  let run = null
  let done = false

  // Quanto já está cheio (0 a 1), lido do recorte que está na tela agora.
  const progress = () => {
    const shape = getComputedStyle(fill).clipPath
    const m = /inset\\([^)]*?\\s([\\d.]+)%/.exec(shape)
    // inset(0px) sem porcentagem: nada recortado, ou seja, cheio.
    return m ? 1 - Number(m[1]) / 100 : /inset/.test(shape) ? 1 : 0
  }
  const clip = (v) => 'inset(0 ' + ((1 - v) * 100).toFixed(2) + '% 0 0)'
  function fillTo(to, timing) {
    const from = progress()
    run?.cancel()
    fill.style.clipPath = clip(to)
    run = fill.animate([{ clipPath: clip(from) }, { clipPath: clip(to) }], { ...timing, fill: 'backwards' })
    return run
  }

  function start() {
    if (done) return
    button.dataset.holding = ''
    // Continua do ponto em que está: apertar de novo retoma no mesmo ritmo.
    const left = opts.hold * (1 - progress())
    const a = fillTo(1, { duration: left, delay: opts.delay, easing: 'linear' })
    a.finished.then(finish, () => {})
  }
  function cancel() {
    delete button.dataset.holding
    if (done) return
    if (progress() > 0 || run) fillTo(0, settle(300))
  }
  function finish() {
    done = true
    delete button.dataset.holding
    button.setAttribute('aria-disabled', 'true')
    ready.hidden = true
    doneFace.hidden = false
    status.textContent = opts.doneLabel
    opts.onConfirm()
    if (!opts.resetAfter) return
    setTimeout(() => {
      done = false
      button.setAttribute('aria-disabled', 'false')
      ready.hidden = false
      doneFace.hidden = true
      status.textContent = ''
      fillTo(0, settle(400))
    }, opts.resetAfter)
  }

  button.addEventListener('pointerdown', (e) => e.button === 0 && start())
  button.addEventListener('pointerup', cancel)
  button.addEventListener('pointerleave', cancel)
  button.addEventListener('pointercancel', cancel)
  // Teclado: segure Espaço ou Enter. e.repeat ignora a repetição automática da tecla.
  button.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) start()
  })
  button.addEventListener('keyup', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    cancel()
  })
  button.addEventListener('blur', cancel)
  button.addEventListener('contextmenu', (e) => e.preventDefault()) // um toque longo não abre o menu
}

document.querySelectorAll('[data-hold]').forEach((root) => holdToConfirm(root))
`,
  }
}
