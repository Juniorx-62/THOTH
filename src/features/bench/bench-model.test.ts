/// <reference types="node" />
/** A bancada: geometria da vista, encaixe, redimensionamento, alinhamento e ordem das camadas. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  alignPositions,
  boundsOf,
  fitView,
  gridStep,
  MAX_SIZE,
  MIN_H,
  MIN_W,
  parseView,
  reorderToDisplayIndex,
  resizeRect,
  snapMove,
  snapResize,
  stepOrder,
  toScreen,
  toWorld,
  VIEW_MAX_ZOOM,
  VIEW_MIN_ZOOM,
  zoomAt,
} from './bench-model'

test('o zoom no ponteiro mantém o ponto do mundo debaixo do ponteiro', () => {
  const view = { x: 40, y: -20, zoom: 1 }
  const before = toWorld(view, 300, 200)
  const next = zoomAt(view, 2, 300, 200)
  assert.equal(next.zoom, 2)
  const after = toScreen(next, before.x, before.y)
  assert.ok(Math.abs(after.x - 300) < 1e-9 && Math.abs(after.y - 200) < 1e-9)
})

test('o zoom fica entre os limites da vista', () => {
  assert.equal(zoomAt({ x: 0, y: 0, zoom: 1 }, 99, 0, 0).zoom, VIEW_MAX_ZOOM)
  assert.equal(zoomAt({ x: 0, y: 0, zoom: 1 }, 0.001, 0, 0).zoom, VIEW_MIN_ZOOM)
})

test('ajustar tudo mostra a área inteira e nunca amplia além do limite', () => {
  const view = fitView({ x: 0, y: 0, w: 2000, h: 1000 }, 1000, 500, 50)
  assert.ok(view.zoom < 0.5)
  const a = toScreen(view, 0, 0)
  const b = toScreen(view, 2000, 1000)
  assert.ok(a.x >= 0 && a.y >= 0 && b.x <= 1000 && b.y <= 500)
  assert.equal(fitView({ x: 0, y: 0, w: 100, h: 50 }, 1000, 500).zoom, 1)
  assert.equal(fitView(null, 1000, 500).zoom, 1)
})

test('a grade de pontos nunca fica mais densa que 14 px na tela', () => {
  for (const z of [0.1, 0.25, 0.5, 1, 2, 4]) assert.ok(gridStep(z) >= 14)
})

test('encaixe: a peça gruda na borda ou no centro de outra quando está perto', () => {
  const other = { x: 100, y: 100, w: 200, h: 100 }
  const near = snapMove({ x: 103, y: 400, w: 50, h: 50 }, [other], 6)
  assert.equal(near.dx, -3)
  assert.equal(near.dy, 0)
  assert.deepEqual(near.guides.map((g) => [g.axis, g.pos]), [['x', 100]])
  const center = snapMove({ x: 170, y: 400, w: 60, h: 50 }, [other], 6)
  assert.equal(center.dx, 0)
  assert.equal(center.guides.some((g) => g.axis === 'x' && g.pos === 200), true)
  const far = snapMove({ x: 160, y: 400, w: 50, h: 50 }, [other], 6)
  assert.deepEqual([far.dx, far.dy, far.guides.length], [0, 0, 0])
})

test('redimensionar respeita o tamanho mínimo e ancora o lado oposto', () => {
  const start = { x: 100, y: 100, w: 300, h: 200 }
  assert.deepEqual(resizeRect(start, 'se', 50, 20), { x: 100, y: 100, w: 350, h: 220 })
  const nw = resizeRect(start, 'nw', 40, 30)
  assert.deepEqual(nw, { x: 140, y: 130, w: 260, h: 170 })
  const tiny = resizeRect(start, 'nw', 9999, 9999)
  assert.deepEqual([tiny.w, tiny.h], [MIN_W, MIN_H])
  assert.equal(tiny.x + tiny.w, 400)
  assert.equal(tiny.y + tiny.h, 300)
  assert.equal(resizeRect(start, 'e', 99999, 0).w, MAX_SIZE)
  assert.deepEqual(resizeRect(start, 'n', 999, 0), { ...start }, 'a ponta de cima só mexe na altura')
})

test('redimensionar também encaixa a borda que se move', () => {
  const other = { x: 500, y: 0, w: 100, h: 100 }
  const out = snapResize({ x: 100, y: 100, w: 397, h: 200 }, 'e', [other], 6)
  assert.equal(out.rect.w, 400)
  assert.equal(out.guides.some((g) => g.axis === 'x' && g.pos === 500), true)
})

test('alinhar usa a área que envolve todas as peças', () => {
  const rects = [
    { uid: 'a', x: 0, y: 0, w: 100, h: 50 },
    { uid: 'b', x: 300, y: 200, w: 60, h: 80 },
  ]
  assert.deepEqual(boundsOf(rects), { x: 0, y: 0, w: 360, h: 280 })
  assert.deepEqual(alignPositions(rects, 'left'), { a: { x: 0, y: 0 }, b: { x: 0, y: 200 } })
  assert.deepEqual(alignPositions(rects, 'right'), { a: { x: 260, y: 0 }, b: { x: 300, y: 200 } })
  assert.deepEqual(alignPositions(rects, 'hcenter'), { a: { x: 130, y: 0 }, b: { x: 150, y: 200 } })
  assert.deepEqual(alignPositions(rects, 'bottom'), { a: { x: 0, y: 230 }, b: { x: 300, y: 200 } })
  assert.deepEqual(alignPositions(rects, 'vmiddle'), { a: { x: 0, y: 115 }, b: { x: 300, y: 100 } })
})

test('a lista de camadas mostra a de cima primeiro, e reordenar muda o empilhamento', () => {
  const items = [{ uid: 'a' }, { uid: 'b' }, { uid: 'c' }]
  // Display order is c, b, a. Moving "a" to the top of the list puts it last (drawn on top).
  assert.deepEqual(reorderToDisplayIndex(items, 'a', 0).map((i) => i.uid), ['b', 'c', 'a'])
  assert.deepEqual(reorderToDisplayIndex(items, 'c', 2).map((i) => i.uid), ['c', 'a', 'b'])
  assert.equal(reorderToDisplayIndex(items, 'zz', 0), items)
})

test('trazer para frente e enviar para trás mantêm a ordem relativa da seleção', () => {
  const items = [{ uid: 'a' }, { uid: 'b' }, { uid: 'c' }, { uid: 'd' }]
  const ids = (l: typeof items) => l.map((i) => i.uid).join('')
  assert.equal(ids(stepOrder(items, new Set(['a', 'c']), 'front')), 'bdac')
  assert.equal(ids(stepOrder(items, new Set(['b', 'd']), 'back')), 'bdac')
  assert.equal(ids(stepOrder(items, new Set(['b']), 'forward')), 'acbd')
  assert.equal(ids(stepOrder(items, new Set(['d']), 'forward')), 'abcd')
  assert.equal(ids(stepOrder(items, new Set(['c']), 'backward')), 'acbd')
  assert.equal(ids(stepOrder(items, new Set(['a']), 'backward')), 'abcd')
})

test('a vista salva só é lida se tiver números; o resto vira o padrão', () => {
  assert.equal(parseView(null), null)
  assert.equal(parseView({ x: 'a', y: 0, zoom: 1 }), null)
  assert.equal(parseView({ x: 0, y: 0, zoom: Number.NaN }), null)
  assert.deepEqual(parseView({ x: 10, y: -5, zoom: 9 }), { x: 10, y: -5, zoom: VIEW_MAX_ZOOM, layers: true, props: true })
  assert.deepEqual(parseView({ x: 0, y: 0, zoom: 1, layers: false }), { x: 0, y: 0, zoom: 1, layers: false, props: true })
})
