/// <reference types="node" />
/** A bancada: leitura de dados salvos ou restaurados, e o movimento das peças. */
import assert from 'node:assert/strict'
import { test } from 'node:test'

Object.assign(globalThis, { window: {} })
const { migrateBench, MAX_ITEMS, MAX_ZOOM, MIN_ZOOM, benchStore, addToBench, nudgeBenchItem, toggleBenchLock, removeFromBench } = await import('./bench')

const item = { uid: 'a', id: 'button', x: 10, y: 20, locked: false }

test('dados válidos passam e o zoom fica entre os limites', () => {
  assert.deepEqual(migrateBench({ items: [item], zoom: 1.2 }), { items: [item], zoom: 1.2 })
  assert.equal(migrateBench({ items: [], zoom: 9 })?.zoom, MAX_ZOOM)
  assert.equal(migrateBench({ items: [], zoom: -3 })?.zoom, MIN_ZOOM)
  assert.equal(migrateBench({ items: [] })?.zoom, 1)
})

test('o que não tem a forma esperada é recusado ou filtrado', () => {
  assert.equal(migrateBench(null), undefined)
  assert.equal(migrateBench({ items: 'x' }), undefined)
  const out = migrateBench({ items: [item, { uid: 'b' }, null, { ...item, uid: 'c', x: Number.NaN }], zoom: 1 })
  assert.deepEqual(out?.items.map((i) => i.uid), ['a'])
})

test('uma bancada restaurada nunca passa do máximo de peças', () => {
  const many = Array.from({ length: MAX_ITEMS + 10 }, (_, n) => ({ ...item, uid: `u${n}` }))
  assert.equal(migrateBench({ items: many })?.items.length, MAX_ITEMS)
})

test('empurrões seguidos se somam; peça travada não anda; limites do palco valem', () => {
  benchStore.set({ items: [], zoom: 1 })
  assert.equal(addToBench('tabs'), true)
  const { uid, x, y } = benchStore.getSnapshot().data.items[0]!
  nudgeBenchItem(uid, 8, 0)
  nudgeBenchItem(uid, 0, 40)
  assert.deepEqual([benchStore.getSnapshot().data.items[0]!.x, benchStore.getSnapshot().data.items[0]!.y], [x + 8, y + 40])
  toggleBenchLock(uid)
  nudgeBenchItem(uid, 100, 100)
  assert.equal(benchStore.getSnapshot().data.items[0]!.x, x + 8)
  toggleBenchLock(uid)
  nudgeBenchItem(uid, -99999, -99999)
  assert.deepEqual([benchStore.getSnapshot().data.items[0]!.x, benchStore.getSnapshot().data.items[0]!.y], [0, 0])
  removeFromBench(uid)
  assert.equal(benchStore.getSnapshot().data.items.length, 0)
})

test('depois do máximo, adicionar recusa', () => {
  benchStore.set({ items: [], zoom: 1 })
  for (let n = 0; n < MAX_ITEMS; n++) assert.equal(addToBench('tabs'), true)
  assert.equal(addToBench('tabs'), false)
  benchStore.set({ items: [], zoom: 1 })
})
