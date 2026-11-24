/// <reference types="node" />
/**
 * Backup and restore (Settings → Data), on Node with the in-memory driver:
 * npm test.
 */
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

Object.assign(globalThis, { window: {} })
const { createBackup, resetAllData, restoreBackup } = await import('./backup')
const { getBackend } = await import('./persistence')
const { favoritesStore } = await import('./stores/favorites')
const { snippetsStore } = await import('./stores/snippets')
const { historyStore } = await import('./stores/history')

const now = '2026-11-18T10:00:00.000Z'
const snippet = { id: 'snp_1', title: 'Trecho', mode: 'html' as const, files: [{ name: 'index.html', content: '<p>oi</p>' }], createdAt: now, updatedAt: now }

async function saved(key: string) {
  const { driver } = await getBackend()
  return (await driver.get<{ v: number; data: unknown }>(key))?.data
}

beforeEach(async () => {
  await resetAllData()
})

test('restoring saves every store, also the ones no page opened', async () => {
  await restoreBackup({
    app: 'thoth',
    version: 2,
    exportedAt: now,
    stores: {
      snippets: { v: 1, data: { items: [snippet], draft: null } },
      favorites: { v: 1, data: { items: [{ kind: 'component', id: 'tabs', createdAt: now }] } },
    },
    assets: {},
  })
  assert.deepEqual((await saved('snippets')) as unknown, { items: [snippet], draft: null })
  assert.deepEqual(((await saved('favorites')) as { items: unknown[] }).items.length, 1)
})

test('a damaged part rejects the whole file and changes nothing', async () => {
  favoritesStore.set({ items: [{ kind: 'component', id: 'button', createdAt: now }] })
  await favoritesStore.flush()
  await assert.rejects(
    restoreBackup({ app: 'thoth', version: 2, exportedAt: now, stores: { favorites: { v: 1, data: {} }, snippets: { v: 1, data: { items: [snippet] } } }, assets: {} }),
    /favoritos/,
  )
  assert.deepEqual(favoritesStore.getSnapshot().data.items.map((f) => f.id), ['button'])
  assert.equal(snippetsStore.getSnapshot().data.items.length, 0)
})

test('version 1 files (data only) still restore', async () => {
  await restoreBackup({ app: 'thoth', version: 1, exportedAt: now, stores: { history: { entries: [{ kind: 'kit', id: 'dialog', viewedAt: now, count: 2 }] } }, assets: {} })
  assert.equal(historyStore.getSnapshot().data.entries[0]?.id, 'dialog')
})

test('files that are not backups, or point images to an address, are refused', async () => {
  await assert.rejects(restoreBackup({ hello: 'world' }), /não é uma cópia de segurança/)
  await assert.rejects(restoreBackup({ app: 'thoth', version: 9, stores: {} }), /versão mais nova/)
  await assert.rejects(restoreBackup({ app: 'thoth', version: 2, stores: {}, assets: { img: 'https://example.com/x.png' } }), /imagens/)
})

test('a backup restores to the same data', async () => {
  snippetsStore.set({ items: [snippet], draft: null })
  await snippetsStore.flush()
  const file = await createBackup()
  assert.equal(file.version, 2)
  assert.deepEqual(file.stores.snippets, { v: 1, data: { items: [snippet], draft: null } })
  await resetAllData()
  assert.equal(snippetsStore.getSnapshot().data.items.length, 0)
  await restoreBackup(JSON.parse(JSON.stringify(file)))
  assert.deepEqual(snippetsStore.getSnapshot().data.items, [snippet])
})

test('invalid entries inside a valid list are dropped, not kept', async () => {
  await restoreBackup({ app: 'thoth', version: 2, stores: { favorites: { v: 1, data: { items: [{ kind: 'component', id: 'ok', createdAt: now }, { nope: 1 }, null] } } }, assets: {} })
  assert.deepEqual(favoritesStore.getSnapshot().data.items.map((f) => f.id), ['ok'])
})

test('F13: erro da restauração mostra só texto fixo em português', async () => {
  const { restoreErrorText, RESTORE_FALLBACK } = await import('./backup')
  await assert.rejects(restoreBackup({ app: 'outro' }), (e) => restoreErrorText(e).startsWith('Este arquivo não é'))
  assert.equal(restoreErrorText(new SyntaxError('Unexpected token < in JSON')), RESTORE_FALLBACK)
  assert.equal(restoreErrorText('x'), RESTORE_FALLBACK)
})
