import { dataLabel } from './events'
import { getBackend } from './persistence'
import { allStores, type PersistentStore } from './store'
import { benchStore } from './stores/bench'
import { favoritesStore } from './stores/favorites'
import { historyStore } from './stores/history'
import { promptVersionsStore } from './stores/prompt-versions'
import { referencesStore } from './stores/references'
import { clearThemeMirror, mirrorTheme, settingsStore } from './stores/settings'
import { snippetsStore } from './stores/snippets'
import { tokenSetsStore } from './stores/token-sets'

/**
 * Everything the user owns, in one portable JSON document.
 *
 * Version 2 keeps each store's own version next to its data, so a backup made
 * today still goes through `migrate` after the stored shape changes. Version 1
 * files (data only) are read as written by the current store versions.
 */
export interface BackupFile {
  app: 'thoth'
  version: 2
  exportedAt: string
  stores: Record<string, { v: number; data: unknown }>
  assets: Record<string, string>
}

const stores: PersistentStore<unknown>[] = [benchStore, favoritesStore, historyStore, promptVersionsStore, referencesStore, settingsStore, snippetsStore, tokenSetsStore] as PersistentStore<unknown>[]

/** Erro com texto já escrito para a pessoa; qualquer outro erro vira texto fixo. */
export class BackupError extends Error {}
export const RESTORE_FALLBACK = 'Não foi possível ler o arquivo. Escolha uma cópia de segurança exportada pelo THOTH e tente de novo.'
export const restoreErrorText = (e: unknown) => (e instanceof BackupError ? e.message : RESTORE_FALLBACK)

const NOT_A_BACKUP = 'Este arquivo não é uma cópia de segurança do THOTH. Escolha o arquivo thoth-backup (.json) que você baixou em Configurações.'

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function createBackup(): Promise<BackupFile> {
  await Promise.all(stores.map((s) => s.ready()))
  const { assets } = await getBackend()
  const assetEntries: Record<string, string> = {}
  for (const id of await assets.keys()) {
    const blob = await assets.get(id)
    if (blob) assetEntries[id] = await blobToDataUrl(blob)
  }
  return {
    app: 'thoth',
    version: 2,
    exportedAt: new Date().toISOString(),
    stores: Object.fromEntries(stores.map((s) => [s.key, { v: s.version, data: s.getSnapshot().data }])),
    assets: assetEntries,
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** Only images embedded in the file itself: a backup never makes THOTH fetch an address. */
const isImageDataUrl = (v: unknown) => typeof v === 'string' && /^data:image\/[\w.+-]+(;[\w=-]+)*;base64,/.test(v)

/**
 * Checks the whole file first and applies it only if every part is valid, so a
 * hand-edited or truncated file changes nothing. Resolves once everything is
 * saved in this browser.
 */
export async function restoreBackup(file: unknown): Promise<void> {
  if (!isObject(file) || file.app !== 'thoth' || !isObject(file.stores)) throw new BackupError(NOT_A_BACKUP)
  if (file.version !== 1 && file.version !== 2) {
    throw new BackupError('Esta cópia de segurança foi feita por uma versão mais nova do THOTH. Atualize a página e tente de novo.')
  }
  const assets = file.assets ?? {}
  if (!isObject(assets) || !Object.values(assets).every(isImageDataUrl)) {
    throw new BackupError('As imagens desta cópia de segurança estão num formato que o THOTH não aceita. Nada foi alterado.')
  }

  const accepted: Array<[PersistentStore<unknown>, unknown]> = []
  for (const store of stores) {
    if (!(store.key in file.stores)) continue
    const entry = file.stores[store.key]
    const raw = file.version === 2 && isObject(entry) && 'v' in entry ? entry : { v: store.version, data: entry }
    const value = typeof raw.v === 'number' ? store.accept(raw.data, raw.v) : undefined
    if (value === undefined) throw new BackupError(`A parte de ${dataLabel(store.key)} desta cópia de segurança está danificada. Nada foi alterado.`)
    accepted.push([store, value])
  }

  const backend = await getBackend()
  for (const [id, dataUrl] of Object.entries(assets)) {
    const blob = await (await fetch(dataUrl as string)).blob()
    await backend.assets.put(id, blob)
  }
  await Promise.all(stores.map((s) => s.ready()))
  for (const [store, value] of accepted) store.set(value)
  await Promise.all(stores.map((s) => s.flush()))
  mirrorTheme(settingsStore.getSnapshot().data.theme)
}

export async function resetAllData(): Promise<void> {
  const { driver, assets } = await getBackend()
  for (const id of await assets.keys()) await assets.delete(id)
  for (const key of await driver.keys()) await driver.delete(key)
  for (const store of allStores()) store.reset()
  await Promise.all(allStores().map((s) => s.flush()))
  clearThemeMirror()
}

export async function estimateStorage(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null
  const { usage = 0, quota = 0 } = await navigator.storage.estimate()
  return { usage, quota }
}
