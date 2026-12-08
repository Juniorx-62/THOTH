import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Seletor de cor em HTML, CSS e JavaScript puro (porte de color-picker/ColorPicker.tsx): área de saturação
 * e brilho, faixa de matiz e, se ligada, faixa de opacidade, todas como controles deslizantes (role="slider")
 * com mouse, toque e teclado; campo Hex, cores prontas e botão de copiar com aviso falado. O estado fica em
 * HSVA, então o matiz sobrevive aos cinzas e ao preto.
 */
interface Hsva {
  h: number
  s: number
  v: number
  a: number
}
function rgbToHsv(r: number, g: number, b: number) {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255]
  const max = Math.max(rr, gg, bb)
  const d = max - Math.min(rr, gg, bb)
  let h = 0
  if (d) h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? (d / max) * 100 : 0, v: max * 100 }
}
function hsvToRgb({ h, s, v }: Hsva): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return [f(5), f(3), f(1)]
}
function hexToHsva(hex: string): Hsva | null {
  const m = hex.trim().replace(/^#/, '')
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(m)) return null
  const full = m.length <= 4 ? m.replace(/./g, (c) => c + c) : m
  const n = (i: number) => parseInt(full.slice(i, i + 2), 16)
  return { ...rgbToHsv(n(0), n(2), n(4)), a: full.length === 8 ? n(6) / 255 : 1 }
}
function hsvaToHex(c: Hsva) {
  return `#${[...hsvToRgb(c), ...(c.a < 1 ? [Math.round(c.a * 255)] : [])].map((x) => x.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}
function hueName(h: number) {
  const names: Array<[number, string]> = [
    [15, 'vermelho'], [45, 'laranja'], [70, 'amarelo'], [160, 'verde'], [200, 'ciano'], [255, 'azul'], [290, 'roxo'], [335, 'rosa'], [361, 'vermelho'],
  ]
  return names.find(([max]) => h < max)?.[1] ?? 'vermelho'
}
const rgbCss = (c: Hsva, a = 1) => {
  const [r, g, b] = hsvToRgb(c)
  return a < 1 ? `rgb(${r} ${g} ${b} / ${a})` : `rgb(${r} ${g} ${b})`
}
const inkOn = (c: Hsva) => {
  const [r, g, b] = hsvToRgb(c)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 && c.a > 0.5 ? 'dark' : 'light'
}

/** Cores prontas: as duas da marca THOTH, tons dessaturados e terrosos e dois neutros. */
const PALETTE = [
  { value: '#FFF21A', label: 'Limão' },
  { value: '#A668FF', label: 'Lavanda' },
  { value: '#4F55C4', label: 'Índigo' },
  { value: '#5B7FA6', label: 'Ardósia' },
  { value: '#7E9C76', label: 'Sálvia' },
  { value: '#C99A3E', label: 'Ocre' },
  { value: '#C2643F', label: 'Terracota' },
  { value: '#F6F6F0', label: 'Osso' },
  { value: '#1D1D1B', label: 'Grafite' },
]

const port: VanillaPort = (p) => {
  const alpha = p.alpha === true
  const presets = p.presets !== false
  const copyable = p.copyable !== false
  const disabled = p.disabled === true
  const start = hexToHsva(typeof p.value === 'string' ? p.value : '#FFF21A') ?? { h: 226, s: 73, v: 90, a: 1 }
  const c = alpha ? start : { ...start, a: 1 }
  const hex = hsvaToHex(c)
  const [r, g, b] = hsvToRgb(c)
  const s = Math.round(c.s)
  const v = Math.round(c.v)
  const h = Math.round(c.h)
  const a = Math.round(c.a * 100)
  const tab = disabled ? '-1' : '0'
  const pure = `hsl(${c.h} 100% 50%)`
  const solid = rgbCss(c)
  const rgbText = alpha && c.a < 1 ? `rgba(${r}, ${g}, ${b}, ${c.a.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')})` : `rgb(${r}, ${g}, ${b})`
  const swatches = PALETTE.map((item) => {
    const sc = hexToHsva(item.value)!
    const itemHex = hsvaToHex(sc)
    const current = itemHex === hex
    const name = `${item.label}${item.label.toUpperCase() === itemHex ? '' : ` (${itemHex})`}${current ? ', cor atual' : ''}`
    return `<button type="button" class="cpick__swatch cpick__swatch--${inkOn(sc)}" title="${name}" aria-label="${name}" data-color="${itemHex}" data-label="${escapeHtml(item.label)}"${current ? ' data-current' : ''}${disabled ? ' disabled' : ''}><span class="cpick__swatch-color" style="background: ${rgbCss(sc)}"></span>${iconSvg(Tick02Icon, 'cpick__check', 3)}</button>`
  }).join('\n      ')
  return {
    html: `<div class="cpick${disabled ? ' cpick--disabled' : ''}" role="group" data-color-picker data-value="${hex}"${alpha ? ' data-alpha' : ''}${disabled ? ' aria-disabled="true"' : ''}>
  <div class="cpick__head">
    <span class="cpick__label">Cor da marca</span>
    <span class="cpick__rgb" data-cpick-rgb>${rgbText}</span>
  </div>
  <div class="cpick__area" role="slider" tabindex="${tab}" aria-label="Saturação e brilho" aria-roledescription="seletor bidimensional" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s}" aria-valuetext="Saturação ${s}%, brilho ${v}%" style="--cpick-pure: ${pure}" data-cpick-area>
    <span class="cpick__thumb" style="left: ${c.s}%; top: ${100 - c.v}%; background: ${solid}"></span>
  </div>
  <div class="cpick__sliders">
    <div class="cpick__bars">
      <div class="cpick__slider" role="slider" tabindex="${tab}" aria-label="Matiz" aria-valuemin="0" aria-valuemax="360" aria-valuenow="${h}" aria-valuetext="${h} graus, ${hueName(h)}" aria-orientation="horizontal" data-cpick-hue>
        <span class="cpick__rail cpick__rail--hue" aria-hidden="true"></span>
        <span class="cpick__thumb cpick__thumb--mid" style="left: ${(c.h / 360) * 100}%; background: ${pure}"></span>
      </div>${
        alpha
          ? `
      <div class="cpick__slider" role="slider" tabindex="${tab}" aria-label="Opacidade" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a}" aria-valuetext="${a}% de opacidade" aria-orientation="horizontal" data-cpick-alpha>
        <span class="cpick__rail cpick__checker" aria-hidden="true"><span class="cpick__fade" style="--cpick-solid: ${solid}"></span></span>
        <span class="cpick__thumb cpick__thumb--mid" style="left: ${c.a * 100}%; background: ${rgbCss(c, c.a)}"></span>
      </div>`
          : ''
      }
    </div>
    <span class="cpick__preview cpick__checker" aria-hidden="true"><span style="background: ${rgbCss(c, c.a)}"></span></span>
  </div>
  <div class="cpick__row">
    <div class="cpick__hex">
      <label class="cpick__small">Hex</label>
      <input class="cpick__input" value="${hex}" spellcheck="false" autocomplete="off" autocapitalize="characters" maxlength="${alpha ? 9 : 7}"${disabled ? ' disabled' : ''}>
    </div>${
      copyable
        ? `
    <button type="button" class="cpick__copy" data-cpick-copy${disabled ? ' disabled' : ''}>${iconSvg(Copy01Icon, 'cpick__icon cpick__icon--idle')}${iconSvg(Tick02Icon, 'cpick__icon cpick__icon--copied')}${iconSvg(Cancel01Icon, 'cpick__icon cpick__icon--failed')}<span data-cpick-copy-text>Copiar</span></button>`
        : ''
    }
    <span class="cpick__sr" aria-live="polite"></span>
  </div>${
    presets
      ? `
  <div class="cpick__presets">
    <span class="cpick__small">Cores prontas</span>
    <div class="cpick__swatches" role="group">
      ${swatches}
    </div>
  </div>`
      : ''
  }
</div>`,
    css: `.cpick {
  display: flex;
  box-sizing: border-box;
  width: min(288px, 100%);
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 6%, transparent);
  font-family: system-ui, sans-serif;
}
.cpick--disabled { pointer-events: none; opacity: 0.5; }
.cpick__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cpick__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.cpick__rgb { font: 12px/16px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; color: var(--color-fg-subtle); }
.cpick__area,
.cpick__slider { position: relative; touch-action: none; user-select: none; outline: none; }
.cpick__area:focus-visible,
.cpick__slider:focus-visible { box-shadow: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-ring); }
.cpick__area {
  height: 144px;
  border-radius: 14px;
  background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent), var(--cpick-pure);
  cursor: crosshair;
}
.cpick__sliders { display: flex; align-items: center; gap: 12px; }
.cpick__bars { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 6px; }
.cpick__slider { height: 24px; border-radius: 999px; cursor: pointer; }
.cpick__rail { position: absolute; inset: 50% 0 auto; height: 12px; overflow: hidden; border-radius: 999px; transform: translateY(-50%); }
.cpick__rail--hue {
  background: linear-gradient(to right, hsl(0 100% 50%) 0%, hsl(60 100% 50%) 16.7%, hsl(120 100% 50%) 33.3%, hsl(180 100% 50%) 50%, hsl(240 100% 50%) 66.7%, hsl(300 100% 50%) 83.3%, hsl(360 100% 50%) 100%);
}
.cpick__checker {
  background-image: repeating-conic-gradient(var(--color-muted) 0% 25%, var(--color-surface-elevated) 0% 50%);
  background-size: 10px 10px;
}
.cpick__fade { position: absolute; inset: 0; background: linear-gradient(to right, transparent, var(--cpick-solid)); }
/* Anel branco e um fino escuro: o cursor aparece sobre qualquer cor. */
.cpick__thumb {
  position: absolute;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border: 2px solid white;
  border-radius: 999px;
  box-shadow: 0 0 0 1px color-mix(in srgb, black 40%, transparent), 0 1px 2px color-mix(in srgb, black 20%, transparent);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.cpick__thumb--mid { top: 50%; }
.cpick__preview { position: relative; width: 40px; height: 40px; flex-shrink: 0; overflow: hidden; box-sizing: border-box; border: 1px solid var(--color-border-strong); border-radius: 14px; }
.cpick__preview span { position: absolute; inset: 0; }
.cpick__row { display: flex; align-items: flex-end; gap: 8px; }
.cpick__hex { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 4px; }
.cpick__small { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--color-fg-muted); }
.cpick__input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-background);
  color: var(--color-fg);
  font: 14px/20px ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  text-transform: uppercase;
}
@media (pointer: coarse) { .cpick__input { font-size: 16px; } }
.cpick__input:focus-visible { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); outline: none; }
.cpick__input[aria-invalid='true'] { border-color: var(--color-error); }
.cpick__copy {
  display: inline-flex;
  height: 32px;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-secondary);
  color: var(--color-secondary-fg);
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.cpick__copy:hover { background: var(--color-secondary-hover); }
.cpick__copy:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.cpick__copy[data-state='copied'] { color: var(--color-success); }
.cpick__copy[data-state='failed'] { color: var(--color-error); }
.cpick__icon { width: 16px; height: 16px; display: none; }
.cpick__copy:not([data-state]) .cpick__icon--idle,
.cpick__copy[data-state='copied'] .cpick__icon--copied,
.cpick__copy[data-state='failed'] .cpick__icon--failed { display: block; }
.cpick__presets { display: flex; flex-direction: column; gap: 6px; }
.cpick__swatches { display: flex; flex-wrap: wrap; gap: 6px; }
.cpick__swatch {
  position: relative;
  display: grid;
  box-sizing: border-box;
  width: 28px;
  height: 28px;
  place-items: center;
  overflow: hidden;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--color-fg) 20%, transparent);
  border-radius: 12px;
  background-image: repeating-conic-gradient(var(--color-muted) 0% 25%, var(--color-surface-elevated) 0% 50%);
  background-size: 10px 10px;
  cursor: pointer;
  transition: transform 150ms;
}
.cpick__swatch:hover { transform: scale(1.1); }
.cpick__swatch:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.cpick__swatch[data-current] { box-shadow: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-fg); }
.cpick__swatch-color { position: absolute; inset: 0; }
.cpick__check { position: relative; display: none; width: 14px; height: 14px; }
.cpick__swatch[data-current] .cpick__check { display: block; }
.cpick__swatch--dark .cpick__check { color: black; }
.cpick__swatch--light .cpick__check { color: white; }
${srOnlyCss('.cpick__sr')}
@media (prefers-reduced-motion: reduce) {
  .cpick__copy, .cpick__swatch { transition: none; }
  .cpick__swatch:hover { transform: none; }
}`,
    js: `// Seletor de cor: área e faixas como controles deslizantes, campo Hex, cores prontas e copiar (sem biblioteca).
(() => {
  const options = {
    copiedFor: 1600, // ms que o botão mostra "Copiado"
    onChange: (hex, root) => {}, // #RRGGBB, ou #RRGGBBAA com transparência
  }
  let uid = 0
  const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n))

  function rgbToHsv(r, g, b) {
    const rr = r / 255, gg = g / 255, bb = b / 255
    const max = Math.max(rr, gg, bb)
    const d = max - Math.min(rr, gg, bb)
    let h = 0
    if (d) h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4
    return { h: (h * 60 + 360) % 360, s: max ? (d / max) * 100 : 0, v: max * 100 }
  }
  function hsvToRgb(c) {
    const f = (n) => {
      const k = (n + c.h / 60) % 6
      return Math.round((c.v / 100) * (1 - (c.s / 100) * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
    }
    return [f(5), f(3), f(1)]
  }
  function hexToHsva(hex) {
    const m = hex.trim().replace(/^#/, '')
    if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(m)) return null
    const full = m.length <= 4 ? m.replace(/./g, (ch) => ch + ch) : m
    const n = (i) => parseInt(full.slice(i, i + 2), 16)
    return { ...rgbToHsv(n(0), n(2), n(4)), a: full.length === 8 ? n(6) / 255 : 1 }
  }
  function hsvaToHex(c) {
    const parts = hsvToRgb(c).concat(c.a < 1 ? [Math.round(c.a * 255)] : [])
    return ('#' + parts.map((x) => x.toString(16).padStart(2, '0')).join('')).toUpperCase()
  }
  function hueName(h) {
    const names = [[15, 'vermelho'], [45, 'laranja'], [70, 'amarelo'], [160, 'verde'], [200, 'ciano'], [255, 'azul'], [290, 'roxo'], [335, 'rosa'], [361, 'vermelho']]
    const hit = names.find(([max]) => h < max)
    return hit ? hit[1] : 'vermelho'
  }

  // Arrastar na área ou numa faixa: x e y de 0 a 1 enquanto o ponteiro está preso ao elemento.
  function drag(el, onMove) {
    const track = (e) => {
      const r = el.getBoundingClientRect()
      onMove(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1))
    }
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      el.focus({ preventScroll: true })
      track(e)
    })
    el.addEventListener('pointermove', (e) => {
      if (el.hasPointerCapture(e.pointerId)) track(e)
    })
  }
  // Setas (Shift = ×10), PageUp e PageDown (×10), Home e End: o mesmo nas faixas.
  function stepFromKey(e) {
    const big = e.shiftKey ? 10 : 1
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') return { delta: big }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') return { delta: -big }
    if (e.key === 'PageUp') return { delta: 10 }
    if (e.key === 'PageDown') return { delta: -10 }
    if (e.key === 'Home') return { to: 'min' }
    if (e.key === 'End') return { to: 'max' }
    return null
  }

  function colorPicker(root) {
    const alpha = root.hasAttribute('data-alpha')
    const disabled = root.getAttribute('aria-disabled') === 'true'
    const id = 'cpick-' + ++uid
    const label = root.querySelector('.cpick__label')
    label.id = id + '-label'
    root.setAttribute('aria-labelledby', label.id)
    const rgbText = root.querySelector('[data-cpick-rgb]')
    const area = root.querySelector('[data-cpick-area]')
    const hueEl = root.querySelector('[data-cpick-hue]')
    const alphaEl = root.querySelector('[data-cpick-alpha]')
    const preview = root.querySelector('.cpick__preview span')
    const input = root.querySelector('.cpick__input')
    const hexLabel = root.querySelector('.cpick__hex label')
    input.id = id + '-hex'
    hexLabel.htmlFor = input.id
    const copyBtn = root.querySelector('[data-cpick-copy]')
    const copyText = root.querySelector('[data-cpick-copy-text]')
    const live = root.querySelector('.cpick__sr')
    const presetsTitle = root.querySelector('.cpick__presets .cpick__small')
    const presetsGroup = root.querySelector('.cpick__swatches')
    if (presetsTitle) {
      presetsTitle.id = id + '-presets'
      presetsGroup.setAttribute('aria-labelledby', presetsTitle.id)
    }
    const swatches = [...root.querySelectorAll('.cpick__swatch')]
    let hsva = hexToHsva(root.dataset.value) || { h: 226, s: 73, v: 90, a: 1 }
    let lastHex = hsvaToHex(alpha ? hsva : { ...hsva, a: 1 })
    let editing = false
    let copyTimer = 0

    const color = () => (alpha ? hsva : { ...hsva, a: 1 })
    function paint() {
      const c = color()
      const hex = hsvaToHex(c)
      const [r, g, b] = hsvToRgb(c)
      const solid = 'rgb(' + r + ' ' + g + ' ' + b + ')'
      const withAlpha = 'rgb(' + r + ' ' + g + ' ' + b + ' / ' + c.a + ')'
      const pure = 'hsl(' + hsva.h + ' 100% 50%)'
      const s = Math.round(hsva.s), v = Math.round(hsva.v), h = Math.round(hsva.h), a = Math.round(c.a * 100)
      rgbText.textContent = alpha && c.a < 1 ? 'rgba(' + r + ', ' + g + ', ' + b + ', ' + c.a.toFixed(2).replace(/0+$/, '').replace(/\\.$/, '') + ')' : 'rgb(' + r + ', ' + g + ', ' + b + ')'
      area.style.setProperty('--cpick-pure', pure)
      area.setAttribute('aria-valuenow', String(s))
      area.setAttribute('aria-valuetext', 'Saturação ' + s + '%, brilho ' + v + '%')
      Object.assign(area.firstElementChild.style, { left: hsva.s + '%', top: 100 - hsva.v + '%', background: solid })
      hueEl.setAttribute('aria-valuenow', String(h))
      hueEl.setAttribute('aria-valuetext', h + ' graus, ' + hueName(h))
      Object.assign(hueEl.querySelector('.cpick__thumb').style, { left: (hsva.h / 360) * 100 + '%', background: pure })
      if (alphaEl) {
        alphaEl.setAttribute('aria-valuenow', String(a))
        alphaEl.setAttribute('aria-valuetext', a + '% de opacidade')
        alphaEl.querySelector('.cpick__fade').style.setProperty('--cpick-solid', solid)
        Object.assign(alphaEl.querySelector('.cpick__thumb').style, { left: c.a * 100 + '%', background: withAlpha })
      }
      preview.style.background = withAlpha
      if (!editing) {
        input.value = hex
        input.removeAttribute('aria-invalid')
      }
      swatches.forEach((sw) => {
        const current = sw.dataset.color === hex
        const name = sw.dataset.label + (sw.dataset.label.toUpperCase() === sw.dataset.color ? '' : ' (' + sw.dataset.color + ')') + (current ? ', cor atual' : '')
        sw.toggleAttribute('data-current', current)
        sw.setAttribute('aria-label', name)
        sw.title = name
      })
    }
    function update(next) {
      if (disabled) return
      hsva = next
      paint()
      const out = hsvaToHex(color())
      if (out === lastHex) return
      lastHex = out
      root.dataset.value = out
      options.onChange(out, root)
    }

    if (disabled) {
      paint()
      return
    }
    drag(area, (x, y) => update({ ...hsva, s: x * 100, v: (1 - y) * 100 }))
    drag(hueEl, (x) => update({ ...hsva, h: x * 360 }))
    if (alphaEl) drag(alphaEl, (x) => update({ ...hsva, a: Math.round(x * 100) / 100 }))

    area.addEventListener('keydown', (e) => {
      const big = e.shiftKey ? 10 : 1
      const moves = {
        ArrowLeft: { s: hsva.s - big }, ArrowRight: { s: hsva.s + big }, ArrowUp: { v: hsva.v + big }, ArrowDown: { v: hsva.v - big },
        PageUp: { v: hsva.v + 10 }, PageDown: { v: hsva.v - 10 }, Home: { s: 0 }, End: { s: 100 },
      }
      const m = moves[e.key]
      if (!m) return
      e.preventDefault()
      update({ ...hsva, s: clamp(Math.round(m.s ?? hsva.s)), v: clamp(Math.round(m.v ?? hsva.v)) })
    })
    hueEl.addEventListener('keydown', (e) => {
      const step = stepFromKey(e)
      if (!step) return
      e.preventDefault()
      update({ ...hsva, h: step.to ? (step.to === 'min' ? 0 : 360) : clamp(Math.round(hsva.h) + step.delta, 0, 360) })
    })
    alphaEl?.addEventListener('keydown', (e) => {
      const step = stepFromKey(e)
      if (!step) return
      e.preventDefault()
      const pct = step.to ? (step.to === 'min' ? 0 : 100) : clamp(Math.round(hsva.a * 100) + step.delta)
      update({ ...hsva, a: pct / 100 })
    })

    // Campo Hex: aplica assim que o código fica completo; as formas curtas (#FFF) aplicam no Enter ou ao sair.
    function commit() {
      editing = false
      const c = hexToHsva(input.value)
      if (c) update(alpha ? c : { ...c, a: 1 })
      else paint()
    }
    input.addEventListener('focus', () => {
      editing = true
      input.select()
    })
    input.addEventListener('input', () => {
      const text = input.value.toUpperCase()
      input.value = text
      if (/[^#0-9A-F]/i.test(text)) input.setAttribute('aria-invalid', 'true')
      else input.removeAttribute('aria-invalid')
      const digits = text.replace(/^#/, '')
      if (digits.length === 6 || (alpha && digits.length === 8)) {
        const c = hexToHsva(text)
        if (c) update(alpha ? c : { ...c, a: 1 })
      }
    })
    input.addEventListener('blur', commit)
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit()
      if (e.key === 'Escape') {
        editing = false
        paint()
      }
    })

    swatches.forEach((sw) =>
      sw.addEventListener('click', () => {
        const c = hexToHsva(sw.dataset.color)
        if (c) update(alpha ? c : { ...c, a: 1 })
      }),
    )

    copyBtn?.addEventListener('click', async () => {
      const hex = hsvaToHex(color())
      let ok = true
      try {
        await navigator.clipboard.writeText(hex)
      } catch {
        ok = false
      }
      copyBtn.dataset.state = ok ? 'copied' : 'failed'
      copyText.textContent = ok ? 'Copiado' : 'Falhou'
      live.textContent = ok ? hex + ' copiado para a área de transferência' : 'Não foi possível copiar. Selecione o código e copie manualmente.'
      clearTimeout(copyTimer)
      copyTimer = setTimeout(() => {
        delete copyBtn.dataset.state
        copyText.textContent = 'Copiar'
        live.textContent = ''
      }, options.copiedFor)
    })
    paint()
  }

  document.querySelectorAll('[data-color-picker]').forEach(colorPicker)
})()
`,
  }
}

export default port
