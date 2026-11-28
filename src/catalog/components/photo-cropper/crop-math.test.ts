import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MAX_ZOOM,
  clampView,
  cropRect,
  drawParams,
  fileProblem,
  frameSide,
  initialView,
  keyboardStep,
  minZoom,
  outputType,
  panBy,
  pinchZoom,
  reducedSize,
  rotateView,
  screenScale,
  wheelFactor,
  zoomAround,
  zoomPercent,
  type CropView,
  type Size,
} from './crop-math'

const portrait: Size = { width: 800, height: 1000 }
const wide: Size = { width: 1600, height: 400 }
const near = (actual: number, expected: number, epsilon = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} não chegou perto de ${expected}`)
const nearView = (a: CropView, b: CropView) => {
  near(a.zoom, b.zoom)
  near(a.cx, b.cx)
  near(a.cy, b.cy)
}

/** The four corners of the frame, in photo pixels, must be inside the photo. */
function frameInside(image: Size, view: CropView) {
  const r = cropRect(image, view)
  const e = 1e-9
  return r.x >= -e && r.y >= -e && r.x + r.size <= image.width + e && r.y + r.size <= image.height + e
}

test('o zoom mínimo enche a moldura; no modo "caber inteira" desce até a foto aparecer toda', () => {
  assert.equal(minZoom(portrait, 'cover'), 1)
  assert.equal(minZoom(wide, 'cover'), 1)
  assert.equal(minZoom(wide, 'contain'), 0.25)
  assert.equal(minZoom(portrait, 'contain'), 0.8)
  assert.equal(minZoom({ width: 0, height: 0 }, 'contain'), 1)
})

test('a foto nunca deixa a moldura vazia: o centro é preso à borda em qualquer zoom e posição', () => {
  for (const image of [portrait, wide, { width: 500, height: 500 }]) {
    for (const zoom of [1, 1.3, 2, 3.7, MAX_ZOOM]) {
      for (const [cx, cy] of [[-500, -500], [0, 0], [image.width / 2, image.height / 2], [image.width, image.height], [9999, -9999]]) {
        const v = clampView(image, { zoom, cx, cy })
        assert.ok(frameInside(image, v), `moldura vazada em ${image.width}x${image.height}, zoom ${zoom}, centro ${cx},${cy}`)
      }
    }
  }
})

test('o zoom pedido é limitado entre o mínimo e o máximo', () => {
  assert.equal(clampView(portrait, { zoom: 0.2, cx: 400, cy: 500 }).zoom, 1)
  assert.equal(clampView(portrait, { zoom: 99, cx: 400, cy: 500 }).zoom, MAX_ZOOM)
  assert.equal(clampView(wide, { zoom: 0.1, cx: 800, cy: 200 }, minZoom(wide, 'contain')).zoom, 0.25)
})

test('com zoom abaixo de 1 a foto fica no meio do lado em que é menor que a moldura', () => {
  const view = clampView(wide, { zoom: 0.25, cx: 10, cy: 10 }, 0.25)
  assert.equal(view.cx, 800)
  assert.equal(view.cy, 200)
  const half = clampView(wide, { zoom: 0.5, cx: 0, cy: 0 }, 0.25)
  assert.equal(half.cy, 200)
  assert.equal(half.cx, frameSide(wide, 0.5) / 2)
})

test('valores que não são número não quebram a conta', () => {
  const v = clampView(portrait, { zoom: Number.NaN, cx: Number.NaN, cy: Number.POSITIVE_INFINITY })
  assert.ok(Number.isFinite(v.zoom) && Number.isFinite(v.cx) && Number.isFinite(v.cy))
  assert.deepEqual(clampView({ width: 0, height: 10 }, { zoom: 2, cx: 1, cy: 1 }), { zoom: 1, cx: 0, cy: 0 })
})

test('a vista inicial é centrada e, no modo "caber inteira", mostra a foto toda', () => {
  assert.deepEqual(initialView(portrait), { zoom: 1, cx: 400, cy: 500 })
  const logo = initialView(wide, 'contain')
  assert.equal(logo.zoom, 0.25)
  assert.deepEqual(cropRect(wide, logo), { x: 0, y: -600, size: 1600 })
})

test('arrastar move a foto junto com o ponteiro e para na borda', () => {
  const view: CropView = { zoom: 2, cx: 400, cy: 500 }
  const scale = screenScale(portrait, 2, 400)
  const moved = panBy(portrait, view, 30, -20, scale)
  near(moved.cx, 400 - 30 / scale)
  near(moved.cy, 500 + 20 / scale)
  const far = panBy(portrait, view, 1e6, 1e6, scale)
  assert.ok(frameInside(portrait, far))
  assert.equal(panBy(portrait, view, 10, 10, 0), view)
})

test('a foto anda na tela exatamente o que o ponteiro andou', () => {
  const stage = 400
  const view: CropView = { zoom: 2, cx: 400, cy: 500 }
  const scale = screenScale(portrait, view.zoom, stage)
  const after = panBy(portrait, view, 12, 7, scale)
  // o ponto da foto que estava no centro agora está 12 px à direita e 7 px abaixo
  near((view.cx - after.cx) * scale, 12)
  near((view.cy - after.cy) * scale, 7)
})

test('o zoom em torno do ponteiro mantém o ponto sob o ponteiro no mesmo lugar', () => {
  const stage = 400
  const view: CropView = { zoom: 1.5, cx: 400, cy: 500 }
  const anchor = { x: 60, y: -40 }
  const under = (v: CropView) => ({
    x: v.cx + anchor.x / screenScale(portrait, v.zoom, stage),
    y: v.cy + anchor.y / screenScale(portrait, v.zoom, stage),
  })
  const before = under(view)
  const zoomed = zoomAround(portrait, view, 2.4, anchor, stage)
  assert.equal(zoomed.zoom, 2.4)
  near(under(zoomed).x, before.x, 1e-6)
  near(under(zoomed).y, before.y, 1e-6)
})

test('zoom em torno do centro não anda com a foto', () => {
  const view: CropView = { zoom: 1.2, cx: 380, cy: 520 }
  const zoomed = zoomAround(portrait, view, 3, { x: 0, y: 0 }, 400)
  near(zoomed.cx, 380)
  near(zoomed.cy, 520)
})

test('o zoom em torno do ponteiro respeita os limites e não vaza a moldura', () => {
  const stage = 360
  for (const anchor of [{ x: -150, y: -150 }, { x: 150, y: 150 }, { x: 0, y: 140 }]) {
    for (const next of [0.1, 1, 2.2, 10]) {
      const v = zoomAround(portrait, { zoom: 1, cx: 400, cy: 500 }, next, anchor, stage)
      assert.ok(v.zoom >= 1 && v.zoom <= MAX_ZOOM)
      assert.ok(frameInside(portrait, v))
    }
  }
  const contain = zoomAround(wide, initialView(wide, 'contain'), 0.01, { x: 50, y: 50 }, 360, minZoom(wide, 'contain'))
  assert.equal(contain.zoom, 0.25)
})

test('a roda do mouse: para cima aproxima, para baixo afasta, e um tranco enorme é limitado', () => {
  assert.ok(wheelFactor(-100) > 1)
  assert.ok(wheelFactor(100) < 1)
  assert.equal(wheelFactor(0), 1)
  assert.equal(wheelFactor(-100000), wheelFactor(-240))
  assert.equal(wheelFactor(-3, 1), wheelFactor(-48, 0))
  assert.equal(wheelFactor(-1, 2), wheelFactor(-100, 0))
})

test('a pinça acompanha a distância entre os dedos', () => {
  assert.equal(pinchZoom(2, 100, 150), 3)
  assert.equal(pinchZoom(2, 100, 50), 1)
  assert.equal(pinchZoom(2, 0, 50), 2)
})

test('o passo do teclado é maior com Shift', () => {
  assert.ok(keyboardStep(400, true) > keyboardStep(400, false))
  near(keyboardStep(400, false), 400 * 0.84 * 0.02)
})

test('girar um quarto de volta leva o mesmo pedaço da foto para baixo da moldura', () => {
  const view: CropView = { zoom: 2, cx: 300, cy: 700 }
  const turned = rotateView(portrait, view, 1)
  assert.deepEqual(turned.image, { width: 1000, height: 800 })
  // o centro (300, 700) de uma foto 800 x 1000, girada no sentido horário, cai em (1000 - 700, 300)
  assert.deepEqual(turned.view, { zoom: 2, cx: 300, cy: 300 })
  assert.ok(frameInside(turned.image, turned.view))
})

test('quatro giros no mesmo sentido, ou um giro e a volta, devolvem a vista original', () => {
  const view: CropView = { zoom: 1.7, cx: 333, cy: 641 }
  let image = portrait
  let current = view
  for (let i = 0; i < 4; i++) {
    const next = rotateView(image, current, 1)
    image = next.image
    current = next.view
  }
  assert.deepEqual(image, portrait)
  nearView(current, view)
  const there = rotateView(portrait, view, 1)
  const back = rotateView(there.image, there.view, -1)
  assert.deepEqual(back.image, portrait)
  nearView(back.view, view)
})

test('girar não deixa a moldura vazar nem muda o zoom mínimo', () => {
  const start = clampView(wide, { zoom: 2, cx: 200, cy: 100 })
  const turned = rotateView(wide, start, 1)
  assert.ok(frameInside(turned.image, turned.view))
  assert.equal(minZoom(turned.image, 'contain'), minZoom(wide, 'contain'))
})

test('o recorte final cobre exatamente o que está sob a moldura', () => {
  assert.deepEqual(cropRect(portrait, { zoom: 1, cx: 400, cy: 500 }), { x: 0, y: 100, size: 800 })
  assert.deepEqual(cropRect(portrait, { zoom: 2, cx: 400, cy: 500 }), { x: 200, y: 300, size: 400 })
})

test('o desenho no quadrado de saída põe a foto inteira na escala e na posição certas', () => {
  // zoom 2: o recorte é o quadrado 400 x 400 no meio; num canvas de 512 a escala é 1,28
  const rect = cropRect(portrait, { zoom: 2, cx: 400, cy: 500 })
  const d = drawParams(portrait, rect, 512)
  near(d.dw, 800 * 1.28)
  near(d.dh, 1000 * 1.28)
  near(d.dx, -200 * 1.28)
  near(d.dy, -300 * 1.28)
  // o canto do recorte (200, 300) cai na origem do canvas
  near(d.dx + 200 * 1.28, 0)
  near(d.dy + 300 * 1.28, 0)
  // e o canto oposto (600, 700) cai no último pixel
  near(d.dx + 600 * 1.28, 512)
  near(d.dy + 700 * 1.28, 512)
})

test('com a foto inteira em vista, a foto ocupa só o meio do quadrado e a sobra fica livre', () => {
  const logo = initialView(wide, 'contain')
  const d = drawParams(wide, cropRect(wide, logo), 512)
  near(d.dw, 512)
  near(d.dh, 128)
  near(d.dx, 0)
  near(d.dy, 192)
})

test('foto muito grande é reduzida na proporção e foto pequena não cresce', () => {
  assert.deepEqual(reducedSize({ width: 4096, height: 2048 }), { width: 2048, height: 1024 })
  assert.deepEqual(reducedSize({ width: 3000, height: 6000 }), { width: 1024, height: 2048 })
  assert.deepEqual(reducedSize({ width: 800, height: 1000 }), { width: 800, height: 1000 })
  assert.deepEqual(reducedSize({ width: 1, height: 5000 }, 2048), { width: 1, height: 2048 })
})

test('o tipo do arquivo de saída guarda a transparência só quando ela existe', () => {
  assert.equal(outputType('cover'), 'image/jpeg')
  assert.equal(outputType('contain'), 'image/png')
})

test('a escolha de arquivo recusa o que não é imagem comum e o que passa do limite', () => {
  assert.equal(fileProblem({ type: 'image/png', size: 1000 }, 15), null)
  assert.equal(fileProblem({ type: 'image/webp', size: 15 * 1024 * 1024 }, 15), null)
  assert.equal(fileProblem({ type: 'image/webp', size: 15 * 1024 * 1024 + 1 }, 15), 'size')
  assert.equal(fileProblem({ type: 'application/pdf', size: 10 }, 15), 'type')
  assert.equal(fileProblem({ type: '', size: 10 }, 15), 'type')
  assert.equal(fileProblem({ type: 'image/svg+xml', size: 10 }, 15), 'type')
})

test('o zoom aparece em porcentagem inteira', () => {
  assert.equal(zoomPercent(1), 100)
  assert.equal(zoomPercent(1.254), 125)
  assert.equal(zoomPercent(0.25), 25)
})
