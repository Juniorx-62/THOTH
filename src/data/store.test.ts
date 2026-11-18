/// <reference types="node" />
/**
 * The persistent store primitive. Runs on Node with the in-memory driver
 * (no IndexedDB or localStorage here): npm test.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'

// The store only loads and saves in a browser; a bare `window` is enough.
Object.assign(globalThis, { window: {} })
const { createPersistentStore } = await import('./store')
const { getBackend } = await import('./persistence')

let n = 0
const key = () => `test-${++n}`

interface List {
  items: string[]
}

function listStore(k: string) {
  return createPersistentStore<List>({
    key: k,
    version: 1,
    initial: () => ({ items: [] }),
    migrate: (data) => (Array.isArray((data as List)?.items) ? (data as List) : undefined),
  })
}

async function save(k: string, data: unknown, v = 1) {
  const { driver } = await getBackend()
  await driver.set(k, { v, data, updatedAt: new Date().toISOString() })
}

async function saved(k: string) {
  const { driver } = await getBackend()
  return (await driver.get<{ data: unknown }>(k))?.data
}

test('a write made before the store loads lands on top of what was saved (D1/D3)', async () => {
  const k = key()
  await save(k, { items: ['a', 'b'] })
  const store = listStore(k)
  // A detail page records the view before anything has read the store.
  store.set((s) => ({ items: ['c', ...s.items] }))
  await store.flush()
  assert.deepEqual(store.getSnapshot().data.items, ['c', 'a', 'b'])
  assert.deepEqual(await saved(k), { items: ['c', 'a', 'b'] })
})

test('a value written into a store nothing opened is saved (a restored backup)', async () => {
  const k = key()
  await save(k, { items: ['old'] })
  const store = listStore(k)
  store.set({ items: ['restored'] })
  await store.flush()
  assert.deepEqual(await saved(k), { items: ['restored'] })
})

test('a reload replays the writes still waiting for the debounce on top of the other tab', async () => {
  const k = key()
  await save(k, { items: ['a'] })
  const store = listStore(k)
  await store.ready()
  store.set((s) => ({ items: [...s.items, 'mine'] }))
  // Another tab saved meanwhile and announced it.
  await save(k, { items: ['a', 'theirs'] })
  await store.reload()
  assert.deepEqual(store.getSnapshot().data.items, ['a', 'theirs', 'mine'])
  await store.flush()
  assert.deepEqual(await saved(k), { items: ['a', 'theirs', 'mine'] })
})

test('flush saves at once and leaves nothing waiting', async () => {
  const k = key()
  const store = listStore(k)
  await store.ready()
  store.set({ items: ['x'] })
  assert.equal(await saved(k), undefined, 'still in the debounce')
  await store.flush()
  assert.deepEqual(await saved(k), { items: ['x'] })
})

test('accept reads outside values through migrate', () => {
  const store = listStore(key())
  assert.equal(store.accept({}, 1), undefined)
  assert.equal(store.accept(null, 1), undefined)
  assert.deepEqual(store.accept({ items: ['ok'] }, 1), { items: ['ok'] })
})

test('a stored value migrate rejects falls back to the initial value', async () => {
  const k = key()
  await save(k, { nope: true })
  const store = listStore(k)
  assert.deepEqual(await store.ready(), { items: [] })
})
