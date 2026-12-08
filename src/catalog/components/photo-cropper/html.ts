import { AlertCircleIcon, ImageUploadIcon, RotateClockwiseIcon, Undo02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Recorte de foto em HTML, CSS e JavaScript puro (porte de photo-cropper/PhotoCropper.tsx e crop-math.ts):
 * moldura fixa, redonda ou quadrada, com a foto andando por baixo. Arrastar, roda do mouse, pinça com dois
 * dedos, setas (Shift anda mais), + e - e um controle deslizante movem e dão zoom; um botão gira um quarto de
 * volta; três prévias em <canvas> (nítidas pelo devicePixelRatio) mostram o resultado; "Usar esta foto" entrega
 * um quadrado desenhado num canvas. Em "Em janela", o recorte abre num <dialog> nativo.
 */
const SAMPLES = {
  portrait: { src: '/fotos/premium/retrato-ana.webp', person: 'Ana Souza' },
  landscape: { src: '/fotos/premium/lago-alpino.webp', person: 'Lago alpino' },
  wide: { src: '/fotos/lugares/recife-mar.webp', person: 'Recife' },
} as const
type Sample = keyof typeof SAMPLES
const PREVIEWS = [
  { size: 96, label: 'Perfil' },
  { size: 48, label: 'Lista' },
  { size: 32, label: 'Topo' },
]

const port: VanillaPort = (p) => {
  const shape = p.shape === 'square' ? 'square' : 'circle'
  const fit = p.fit === 'contain' ? 'contain' : 'cover'
  const dialog = p.presentation === 'dialog'
  const broken = p.photo === 'broken'
  const sampleId: Sample = p.photo === 'landscape' || p.photo === 'wide' ? p.photo : 'portrait'
  const sample = SAMPLES[sampleId]
  const sizeRaw = Math.round(Number(p.outputSize ?? 512))
  const outputSize = Number.isFinite(sizeRaw) ? Math.min(1024, Math.max(128, sizeRaw)) : 512
  const round = shape === 'circle'
  const tip = fit === 'contain' ? 'Dica: diminua o zoom para caber a imagem inteira. A sobra fica transparente.' : 'Dica: arraste a foto, use a roda do mouse ou dois dedos para dar zoom.'
  const avatar = `<img class="pcrop-avatar pcrop-avatar--${shape}" src="${sample.src}" alt="${sample.person}" width="64" height="64" data-pcrop-avatar>`
  const cropper = `<div class="pcrop pcrop--${shape}" data-photo-cropper data-fit="${fit}" data-output="${outputSize}"${broken ? ' data-broken' : ` data-src="${sample.src}"`}>
    <div class="pcrop__grid">
      <div class="pcrop__main">
        <div class="pcrop__stage" tabindex="-1" role="group" aria-roledescription="área de recorte" aria-label="Foto para enquadrar">
          <p class="pcrop__message" role="status" data-pcrop-loading>Abrindo a foto…</p>
          <p class="pcrop__message pcrop__message--error" role="alert" data-pcrop-error hidden>Não deu para abrir esta imagem. Escolha outra foto em JPG, PNG ou WebP.</p>
          <span class="pcrop__frame" aria-hidden="true" hidden>
            <span class="pcrop__thirds"><span></span><span></span><span></span><span></span></span>
          </span>
        </div>
        <p class="pcrop__sr" data-pcrop-help>Arraste a foto ou use as setas para movê-la. Use + e - para o zoom e 0 para recomeçar.</p>
        <div class="pcrop__slider">
          <div class="pcrop__slider-head">
            <label class="pcrop__slider-label">Zoom</label>
            <output class="pcrop__slider-value">100%</output>
          </div>
          <input class="pcrop__range" type="range" min="1" max="4" step="0.01" value="1" aria-valuetext="100%" disabled>
        </div>
      </div>
      <div class="pcrop__side">
        <div class="pcrop__previews">
          <span class="pcrop__previews-title">Como vai aparecer</span>
          <ul class="pcrop__preview-list">
${PREVIEWS.map((v) => `            <li><canvas class="pcrop__preview${!round && v.size <= 40 ? ' pcrop__preview--small' : ''}" aria-hidden="true" data-size="${v.size}" style="width: ${v.size}px; height: ${v.size}px"></canvas><span>${v.label}</span></li>`).join('\n')}
          </ul>
        </div>
        <div class="pcrop__tools">
          <button type="button" class="pcrop__button pcrop__button--outline" data-pcrop-rotate disabled>${iconSvg(RotateClockwiseIcon)} Girar</button>
          <button type="button" class="pcrop__button pcrop__button--outline" data-pcrop-reset disabled>${iconSvg(Undo02Icon)} Recomeçar</button>
          <button type="button" class="pcrop__button pcrop__button--ghost" data-pcrop-choose>${iconSvg(ImageUploadIcon)} Escolher outra foto</button>
        </div>
        <p class="pcrop__tip">${tip}</p>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
      </div>
    </div>
    <p class="pcrop__sr" role="status" aria-live="polite" data-pcrop-announce></p>
    <p class="pcrop__notice" role="alert" hidden>${iconSvg(AlertCircleIcon)}<span></span></p>
    <div class="pcrop__actions">${dialog ? '\n      <button type="button" class="pcrop__button pcrop__button--ghost pcrop__button--md" data-pcrop-cancel>Cancelar</button>' : ''}
      <button type="button" class="pcrop__button pcrop__button--primary pcrop__button--md" data-pcrop-apply disabled>Usar esta foto</button>
    </div>
  </div>`
  const html = dialog
    ? `<div class="pcrop-demo pcrop-demo--dialog" data-pcrop-demo>
  ${avatar}
  <div class="pcrop-demo__aside">
    <p class="pcrop-demo__text" aria-live="polite" data-pcrop-result>Esta é a foto atual.</p>
    <button type="button" class="pcrop__button pcrop__button--outline" data-pcrop-open>Trocar a foto</button>
  </div>
  <dialog class="pcrop-dialog">
    <h2 class="pcrop-dialog__title">Ajustar a foto</h2>
    <p class="pcrop-dialog__description">Arraste a foto para enquadrar e use o zoom. O resultado aparece no seu perfil.</p>
    ${cropper}
  </dialog>
</div>`
    : `<div class="pcrop-demo" data-pcrop-demo>
  ${cropper}
  <div class="pcrop-demo__result">
    ${avatar}
    <p class="pcrop-demo__text" aria-live="polite" data-pcrop-result>Enquadre a foto e clique em "Usar esta foto" para ver o resultado aqui.</p>
  </div>
</div>`
  return {
    html,
    css: `.pcrop-demo { display: flex; box-sizing: border-box; width: min(672px, 100%); flex-direction: column; gap: 20px; font-family: system-ui, sans-serif; color: var(--color-fg); }
.pcrop-demo--dialog { width: min(384px, 100%); flex-direction: row; align-items: center; gap: 16px; }
.pcrop-demo__aside { display: flex; min-width: 0; flex-direction: column; align-items: flex-start; gap: 8px; }
.pcrop-demo__result { display: flex; align-items: center; gap: 16px; padding-top: 16px; border-top: 1px solid var(--color-border); }
.pcrop-demo__text { margin: 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.pcrop-avatar { flex-shrink: 0; width: 64px; height: 64px; object-fit: cover; background: var(--color-muted); box-shadow: 0 0 0 2px var(--color-background); }
.pcrop-avatar--circle { border-radius: 999px; }
.pcrop-avatar--square { border-radius: 14px; }
.pcrop-dialog {
  box-sizing: border-box;
  width: min(672px, calc(100% - 32px));
  max-height: calc(100% - 32px);
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface-elevated);
  color: var(--color-fg);
}
.pcrop-dialog::backdrop { background: color-mix(in srgb, var(--color-black) 50%, transparent); }
.pcrop-dialog__title { margin: 0; font-size: 18px; line-height: 28px; font-weight: 600; }
.pcrop-dialog__description { margin: 4px 0 20px; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.pcrop { container-type: inline-size; display: flex; width: 100%; flex-direction: column; gap: 16px; }
.pcrop__grid { display: grid; gap: 20px; }
@container (min-width: 448px) { .pcrop__grid { grid-template-columns: minmax(0, 1fr) 224px; } }
.pcrop__main, .pcrop__side { display: flex; min-width: 0; flex-direction: column; gap: 12px; }
.pcrop__side { gap: 16px; }
.pcrop__stage {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 448px;
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: repeating-conic-gradient(var(--color-muted) 0 25%, var(--color-surface) 0 50%) 0 0 / 20px 20px;
  touch-action: none;
  user-select: none;
  outline-offset: 2px;
}
.pcrop__stage:focus-visible { outline: 2px solid var(--color-ring); }
.pcrop[data-ready] .pcrop__stage { cursor: grab; }
.pcrop[data-dragging] .pcrop__stage { cursor: grabbing; }
.pcrop__photo { position: absolute; top: 0; left: 0; max-width: none; pointer-events: none; }
.pcrop__message { position: absolute; inset: 0; display: grid; margin: 0; padding: 24px; place-items: center; font-size: 14px; line-height: 20px; text-align: center; color: var(--color-fg-muted); }
.pcrop__message--error { color: var(--color-error); }
.pcrop__message[hidden], .pcrop__frame[hidden], .pcrop__notice[hidden] { display: none; }
.pcrop__frame {
  position: absolute;
  inset: 8%;
  overflow: hidden;
  pointer-events: none;
  box-shadow: 0 0 0 2px var(--color-accent), 0 0 0 9999px color-mix(in oklab, var(--color-background) 72%, transparent);
}
.pcrop--circle .pcrop__frame { border-radius: 999px; }
.pcrop--square .pcrop__frame { border-radius: 16px; }
.pcrop__thirds { position: absolute; inset: 0; opacity: 0; transition: opacity 150ms; }
.pcrop[data-dragging] .pcrop__thirds { opacity: 1; }
.pcrop__thirds span { position: absolute; background: color-mix(in srgb, var(--color-fg) 45%, transparent); }
.pcrop__thirds span:nth-child(1), .pcrop__thirds span:nth-child(2) { top: 0; bottom: 0; width: 1px; }
.pcrop__thirds span:nth-child(1) { left: 33.333%; }
.pcrop__thirds span:nth-child(2) { left: 66.666%; }
.pcrop__thirds span:nth-child(3), .pcrop__thirds span:nth-child(4) { right: 0; left: 0; height: 1px; }
.pcrop__thirds span:nth-child(3) { top: 33.333%; }
.pcrop__thirds span:nth-child(4) { top: 66.666%; }
.pcrop__slider { display: flex; width: 100%; max-width: 448px; flex-direction: column; gap: 8px; }
.pcrop__slider:has(:disabled) { opacity: 0.5; }
.pcrop__slider-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pcrop__slider-label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.pcrop__slider-value { font: 14px/20px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
.pcrop__range { width: 100%; height: 20px; margin: 0; background: transparent; cursor: pointer; appearance: none; }
.pcrop__range:disabled { cursor: not-allowed; }
.pcrop__range:focus-visible { outline: none; }
.pcrop__range::-webkit-slider-runnable-track { height: 6px; border-radius: 999px; background: linear-gradient(to right, var(--color-primary) var(--pct, 0%), var(--color-muted) var(--pct, 0%)); }
.pcrop__range::-moz-range-track { height: 6px; border-radius: 999px; background: var(--color-muted); }
.pcrop__range::-moz-range-progress { height: 6px; border-radius: 999px; background: var(--color-primary); }
.pcrop__range::-webkit-slider-thumb { width: 16px; height: 16px; margin-top: -5px; border: 2px solid var(--color-primary); border-radius: 999px; background: var(--color-surface-elevated); appearance: none; box-sizing: border-box; }
.pcrop__range::-moz-range-thumb { width: 16px; height: 16px; border: 2px solid var(--color-primary); border-radius: 999px; background: var(--color-surface-elevated); box-sizing: border-box; }
.pcrop__range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-ring) 40%, transparent); }
.pcrop__range:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-ring) 40%, transparent); }
@media (pointer: coarse) { .pcrop__range { height: 36px; } }
.pcrop__previews { display: flex; flex-direction: column; gap: 8px; }
.pcrop__previews-title { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg-muted); }
.pcrop__preview-list { display: flex; margin: 0; padding: 0; flex-wrap: wrap; align-items: flex-end; gap: 8px 12px; list-style: none; }
.pcrop__preview-list li { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.pcrop__preview { display: block; max-width: 100%; border-radius: 14px; background: var(--color-muted); box-shadow: 0 0 0 1px var(--color-border); }
.pcrop__preview--small { border-radius: 12px; }
.pcrop--circle .pcrop__preview { border-radius: 999px; }
.pcrop__tools, .pcrop__actions { display: flex; flex-wrap: wrap; gap: 8px; }
.pcrop__actions { justify-content: flex-end; }
.pcrop__tip { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.pcrop__button {
  display: inline-flex;
  box-sizing: border-box;
  height: 28px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: 500 14px/20px system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms, border-color 150ms, color 150ms;
}
.pcrop__button svg { width: 14px; height: 14px; flex-shrink: 0; }
.pcrop__button--md { height: 32px; padding: 0 12px; }
.pcrop__button--outline { border-color: var(--color-border-strong); }
.pcrop__button--outline:hover:not(:disabled) { border-color: var(--color-fg-subtle); background: var(--color-muted); }
.pcrop__button--ghost { color: var(--color-fg-muted); }
.pcrop__button--ghost:hover:not(:disabled) { background: var(--color-muted); color: var(--color-fg); }
.pcrop__button--primary { background: var(--color-primary); color: var(--color-primary-fg); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-black) 15%, transparent); }
.pcrop__button--primary:hover:not(:disabled) { background: var(--color-primary-hover); }
.pcrop__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.pcrop__button:disabled { opacity: 0.5; cursor: not-allowed; }
.pcrop__notice { display: flex; margin: 0; align-items: flex-start; gap: 8px; font-size: 14px; line-height: 20px; color: var(--color-error); }
.pcrop__notice svg { width: 16px; height: 16px; margin-top: 2px; flex-shrink: 0; }
${srOnlyCss('.pcrop__sr')}
@media (prefers-reduced-motion: reduce) {
  .pcrop__thirds, .pcrop__button { transition: none; }
}`,
    js: `// Recorte de foto: moldura fixa com a foto andando por baixo, zoom, giro e prévias em canvas (sem biblioteca).
(() => {
  const options = {
    maxFileMb: 15,
    texts: {
      zoomed: 'Zoom em {percent}%.', rotated: 'Foto girada.', restarted: 'Enquadramento refeito.', applying: 'Salvando…', apply: 'Usar esta foto',
      typeError: 'Escolha uma imagem JPG, PNG ou WebP.', sizeError: 'A imagem passou de {max} MB. Escolha uma menor.', applyError: 'Não deu para preparar a foto. Tente de novo.',
      ready: 'Foto pronta: {size} × {size} px, {kb}.',
    },
    // Recebe o quadrado pronto (Blob). Troque pelo envio ao servidor.
    onApply: (blob, root) => {},
  }
  const MAX_ZOOM = 4
  const FRAME_RATIO = 0.84
  const MAX_SOURCE_SIDE = 2048
  const ZOOM_STEP = 1.1
  const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  let uid = 0

  // A aritmética do recorte (crop-math.ts): zoom 1 faz o lado menor da foto encher a moldura; (cx, cy) é o
  // ponto da foto, em pixels da foto, que fica no centro da moldura.
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
  const minZoom = (img, fit) => (fit === 'cover' ? 1 : Math.min(img.width, img.height) / Math.max(img.width, img.height))
  const frameSide = (img, zoom) => Math.min(img.width, img.height) / zoom
  const screenScale = (img, zoom, side) => ((side * FRAME_RATIO) / Math.min(img.width, img.height)) * zoom
  function clampView(img, view, min) {
    const zoom = clamp(Number.isFinite(view.zoom) ? view.zoom : 1, min, MAX_ZOOM)
    const half = frameSide(img, zoom) / 2
    const axis = (c, len) => (half * 2 >= len ? len / 2 : clamp(Number.isFinite(c) ? c : len / 2, half, len - half))
    return { zoom, cx: axis(view.cx, img.width), cy: axis(view.cy, img.height) }
  }
  const initialView = (img, fit) => clampView(img, { zoom: minZoom(img, fit), cx: img.width / 2, cy: img.height / 2 }, minZoom(img, fit))
  function zoomAround(img, view, next, anchor, side, min) {
    const zoom = clamp(next, min, MAX_ZOOM)
    const before = screenScale(img, view.zoom, side)
    const after = screenScale(img, zoom, side)
    return clampView(img, { zoom, cx: view.cx + anchor.x / before - anchor.x / after, cy: view.cy + anchor.y / before - anchor.y / after }, min)
  }
  function drawParams(img, view, out) {
    const size = frameSide(img, view.zoom)
    const scale = out / size
    return { dx: -(view.cx - size / 2) * scale, dy: -(view.cy - size / 2) * scale, dw: img.width * scale, dh: img.height * scale }
  }
  const wheelFactor = (dy, mode) => Math.exp(-clamp(mode === 1 ? dy * 16 : mode === 2 ? dy * 100 : dy, -240, 240) * 0.0015)

  // Desenha a foto (girada um quarto quando pedido, reduzida quando grande) num canvas novo: é ele que vai ao palco.
  function bake(from, w, h, quarterTurn) {
    const canvas = document.createElement('canvas')
    canvas.width = quarterTurn ? h : w
    canvas.height = quarterTurn ? w : h
    const g = canvas.getContext('2d')
    g.imageSmoothingQuality = 'high'
    if (quarterTurn) {
      g.translate(canvas.width / 2, canvas.height / 2)
      g.rotate(Math.PI / 2)
      g.drawImage(from, -w / 2, -h / 2, w, h)
    } else g.drawImage(from, 0, 0, w, h)
    canvas.className = 'pcrop__photo'
    canvas.setAttribute('aria-hidden', 'true')
    return canvas
  }
  function openPhoto(src) {
    return new Promise((done, fail) => {
      const img = new Image()
      if (/^https?:/i.test(src) && new URL(src).origin !== location.origin) img.crossOrigin = 'anonymous'
      img.onload = () => {
        const f = Math.min(1, MAX_SOURCE_SIDE / Math.max(img.naturalWidth, img.naturalHeight, 1))
        done(bake(img, Math.max(1, Math.round(img.naturalWidth * f)), Math.max(1, Math.round(img.naturalHeight * f)), false))
      }
      img.onerror = () => fail(new Error('image'))
      img.src = src
    })
  }

  function photoCropper(root) {
    const demo = root.closest('[data-pcrop-demo]')
    const stage = root.querySelector('.pcrop__stage')
    const loading = root.querySelector('[data-pcrop-loading]')
    const error = root.querySelector('[data-pcrop-error]')
    const frame = root.querySelector('.pcrop__frame')
    const help = root.querySelector('[data-pcrop-help]')
    const range = root.querySelector('.pcrop__range')
    const rangeLabel = root.querySelector('.pcrop__slider-label')
    const readout = root.querySelector('.pcrop__slider-value')
    const previews = [...root.querySelectorAll('.pcrop__preview')]
    const rotateButton = root.querySelector('[data-pcrop-rotate]')
    const resetButton = root.querySelector('[data-pcrop-reset]')
    const chooseButton = root.querySelector('[data-pcrop-choose]')
    const fileInput = root.querySelector('input[type="file"]')
    const announce = root.querySelector('[data-pcrop-announce]')
    const notice = root.querySelector('.pcrop__notice')
    const applyButton = root.querySelector('[data-pcrop-apply]')
    const cancelButton = root.querySelector('[data-pcrop-cancel]')
    const avatar = demo?.querySelector('[data-pcrop-avatar]')
    const result = demo?.querySelector('[data-pcrop-result]')
    const dialog = root.closest('dialog')
    const opener = demo?.querySelector('[data-pcrop-open]')
    const fit = root.dataset.fit === 'contain' ? 'contain' : 'cover'
    const output = Number(root.dataset.output) || 512
    const id = ++uid
    help.id = 'pcrop-help-' + id
    stage.setAttribute('aria-describedby', help.id)
    range.id = 'pcrop-zoom-' + id
    rangeLabel.htmlFor = range.id
    readout.htmlFor = range.id
    let photo = null
    let view = { zoom: 1, cx: 0, cy: 0 }
    let side = 320
    let turning = false
    let lastUrl = null
    let source = 0 // conta as aberturas: uma foto antiga que termina de abrir depois de outra é descartada
    const pointers = new Map()
    let pinch = null

    const percent = (z) => Math.round(z * 100)
    const say = (text) => (announce.textContent = text)
    function setNotice(text) {
      notice.hidden = !text
      notice.querySelector('span').textContent = text || ''
    }
    function flag(name, on) {
      if (on) root.dataset[name] = ''
      else delete root.dataset[name]
    }
    function paint() {
      const ready = !!photo
      flag('ready', ready)
      frame.hidden = !ready
      stage.tabIndex = ready ? 0 : -1
      range.disabled = rotateButton.disabled = resetButton.disabled = applyButton.disabled = !ready
      if (!photo) return
      const scale = screenScale(photo, view.zoom, side)
      photo.style.width = photo.width * scale + 'px'
      photo.style.height = photo.height * scale + 'px'
      photo.style.transform = 'translate(' + (side / 2 - view.cx * scale) + 'px, ' + (side / 2 - view.cy * scale) + 'px)'
      const low = minZoom(photo, fit)
      range.min = String(low)
      range.value = String(view.zoom)
      range.setAttribute('aria-valuetext', percent(view.zoom) + '%')
      range.style.setProperty('--pct', ((view.zoom - low) / (MAX_ZOOM - low || 1)) * 100 + '%')
      readout.textContent = percent(view.zoom) + '%'
      const density = Math.min(3, window.devicePixelRatio || 1)
      previews.forEach((c) => {
        const px = Math.round(Number(c.dataset.size) * density)
        if (c.width !== px) c.width = c.height = px
        const g = c.getContext('2d')
        const d = drawParams(photo, view, px)
        g.imageSmoothingQuality = 'high'
        g.clearRect(0, 0, px, px)
        g.drawImage(photo, d.dx, d.dy, d.dw, d.dh)
      })
    }
    function setView(next) {
      if (!photo) return
      view = clampView(photo, next, minZoom(photo, fit))
      paint()
    }
    function commit(next) {
      photo?.remove()
      photo = next
      if (next) stage.prepend(next)
    }
    const zoomTo = (next, anchor = { x: 0, y: 0 }) => photo && setView(zoomAround(photo, view, next, anchor, side, minZoom(photo, fit)))
    const moveBy = (dx, dy, base = view) => {
      if (!photo) return base
      const s = screenScale(photo, base.zoom, side)
      return clampView(photo, { zoom: base.zoom, cx: base.cx - dx / s, cy: base.cy - dy / s }, minZoom(photo, fit))
    }
    const restart = () => photo && setView(initialView(photo, fit))

    function load(src) {
      const ticket = ++source
      setNotice('')
      commit(null)
      loading.hidden = false
      error.hidden = true
      paint()
      openPhoto(src).then(
        (canvas) => {
          if (ticket !== source) return
          loading.hidden = true
          commit(canvas)
          view = initialView(canvas, fit)
          paint()
        },
        () => {
          if (ticket !== source) return
          loading.hidden = true
          error.hidden = false
          paint()
        },
      )
    }
    function choose(file) {
      if (!file) return
      if (!ACCEPTED.includes(file.type)) return setNotice(options.texts.typeError)
      if (file.size > options.maxFileMb * 1024 * 1024) return setNotice(options.texts.sizeError.replace('{max}', String(options.maxFileMb)))
      const url = URL.createObjectURL(file)
      load(url)
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    }

    stage.addEventListener('pointerdown', (e) => {
      if (!photo || (e.pointerType === 'mouse' && e.button !== 0)) return
      stage.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: view.zoom, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
      }
      flag('dragging', true)
    })
    stage.addEventListener('pointermove', (e) => {
      const last = pointers.get(e.pointerId)
      if (!last || !photo) return
      const now = { x: e.clientX, y: e.clientY }
      pointers.set(e.pointerId, now)
      if (pointers.size >= 2 && pinch) {
        const [a, b] = [...pointers.values()]
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const next = (pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.distance
        const box = stage.getBoundingClientRect()
        const moved = moveBy(mid.x - pinch.mid.x, mid.y - pinch.mid.y)
        pinch.mid = mid
        // Os dedos arrastam a foto e abrem em volta do ponto do meio, no mesmo gesto.
        setView(zoomAround(photo, moved, next, { x: mid.x - box.left - box.width / 2, y: mid.y - box.top - box.height / 2 }, side, minZoom(photo, fit)))
        return
      }
      setView(moveBy(now.x - last.x, now.y - last.y))
    })
    const end = (e) => {
      pointers.delete(e.pointerId)
      if (pointers.size < 2) pinch = null
      if (pointers.size === 0) flag('dragging', false)
    }
    stage.addEventListener('pointerup', end)
    stage.addEventListener('pointercancel', end)
    stage.addEventListener(
      'wheel',
      (e) => {
        if (!photo) return
        e.preventDefault()
        const box = stage.getBoundingClientRect()
        zoomTo(view.zoom * wheelFactor(e.deltaY, e.deltaMode), { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top - box.height / 2 })
      },
      { passive: false },
    )
    stage.addEventListener('keydown', (e) => {
      if (!photo || e.ctrlKey || e.metaKey || e.altKey) return
      const step = side * FRAME_RATIO * (e.shiftKey ? 0.1 : 0.02)
      const zoomBy = (factor) => {
        const next = clamp(view.zoom * factor, minZoom(photo, fit), MAX_ZOOM)
        zoomTo(next)
        say(options.texts.zoomed.replace('{percent}', String(percent(next))))
      }
      const actions = {
        ArrowLeft: () => setView(moveBy(-step, 0)),
        ArrowRight: () => setView(moveBy(step, 0)),
        ArrowUp: () => setView(moveBy(0, -step)),
        ArrowDown: () => setView(moveBy(0, step)),
        '+': () => zoomBy(ZOOM_STEP),
        '=': () => zoomBy(ZOOM_STEP),
        '-': () => zoomBy(1 / ZOOM_STEP),
        0: () => {
          restart()
          say(options.texts.restarted)
        },
      }
      const run = actions[e.key]
      if (run) {
        e.preventDefault()
        run()
      }
    })
    stage.addEventListener('dragover', (e) => e.preventDefault())
    stage.addEventListener('drop', (e) => {
      e.preventDefault()
      choose(e.dataTransfer.files?.[0])
    })
    range.addEventListener('input', () => zoomTo(Number(range.value)))
    resetButton.addEventListener('click', restart)
    rotateButton.addEventListener('click', () => {
      if (!photo || turning) return
      turning = true
      try {
        const from = photo
        const turned = bake(from, from.width, from.height, true)
        const next = { zoom: view.zoom, cx: from.height - view.cy, cy: view.cx }
        commit(turned)
        view = clampView(turned, next, minZoom(turned, fit))
        paint()
        say(options.texts.rotated)
      } catch {
        setNotice(options.texts.applyError)
      } finally {
        turning = false
      }
    })
    chooseButton.addEventListener('click', () => fileInput.click())
    fileInput.addEventListener('change', () => {
      choose(fileInput.files?.[0])
      fileInput.value = ''
    })
    applyButton.addEventListener('click', async () => {
      if (!photo) return
      applyButton.disabled = true
      applyButton.textContent = options.texts.applying
      setNotice('')
      try {
        const type = fit === 'contain' ? 'image/png' : 'image/jpeg'
        const size = Math.min(2048, Math.max(64, Math.round(output)))
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = size
        const g = canvas.getContext('2d')
        // JPEG não tem transparência: a foto vai sobre branco antes.
        if (type === 'image/jpeg') {
          g.fillStyle = 'white'
          g.fillRect(0, 0, size, size)
        }
        const d = drawParams(photo, view, size)
        g.imageSmoothingQuality = 'high'
        g.drawImage(photo, d.dx, d.dy, d.dw, d.dh)
        const blob = await new Promise((done) => canvas.toBlob(done, type, 0.9))
        if (!blob) throw new Error('blob')
        await options.onApply(blob, root)
        if (lastUrl) URL.revokeObjectURL(lastUrl)
        lastUrl = URL.createObjectURL(blob)
        if (avatar) avatar.src = lastUrl
        if (result) result.textContent = options.texts.ready.replaceAll('{size}', String(size)).replace('{kb}', Math.max(1, Math.round(blob.size / 1024)) + ' KB')
        if (dialog?.open) dialog.close()
      } catch {
        setNotice(options.texts.applyError)
      } finally {
        applyButton.textContent = options.texts.apply
        applyButton.disabled = !photo
      }
    })
    cancelButton?.addEventListener('click', () => dialog?.close())
    if (dialog && opener) {
      opener.addEventListener('click', () => dialog.showModal())
      dialog.addEventListener('close', () => opener.focus())
      dialog.addEventListener('click', (e) => e.target === dialog && dialog.close()) // clicar no fundo fecha
    }
    new ResizeObserver(() => {
      side = stage.clientWidth || 320
      paint()
    }).observe(stage)

    if (root.hasAttribute('data-broken')) {
      // O exemplo "Arquivo com defeito": um arquivo que diz ser PNG e não é.
      const url = URL.createObjectURL(new Blob(['isto não é uma imagem'], { type: 'image/png' }))
      load(url)
    } else if (root.dataset.src) load(root.dataset.src)
  }

  document.querySelectorAll('[data-photo-cropper]').forEach(photoCropper)
})()
`,
  }
}

export default port
