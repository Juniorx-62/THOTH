import { getBackend } from './persistence'
import { allStores } from './store'
import { favoritesStore } from './stores/favorites'
import { historyStore } from './stores/history'
import { referencesStore } from './stores/references'
import { settingsStore } from './stores/settings'
import { snippetsStore } from './stores/snippets'
import { tokenSetsStore } from './stores/token-sets'

/** Everything the user owns, in one portable JSON document. */
export interface BackupFile {
  app: 'thoth'
  version: 1
  exportedAt: string
  stores: Record<string, unknown>
  assets: Record<string, string>
}

const stores = [favoritesStore, historyStore, referencesStore, settingsStore, snippetsStore, tokenSetsStore]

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
    version: 1,
    exportedAt: new Date().toISOString(),
    stores: Object.fromEntries(stores.map((s) => [s.key, s.getSnapshot().data])),
    assets: assetEntries,
  }
}

export async function restoreBackup(file: unknown): Promise<void> {
  const backup = file as BackupFile
  if (!backup || backup.app !== 'thoth' || typeof backup.stores !== 'object') {
    throw new Error('Este arquivo não é uma cópia de segurança do THOTH. Escolha o arquivo thoth-backup (.json) que você baixou em Configurações.')
  }
  const { assets } = await getBackend()
  for (const [id, dataUrl] of Object.entries(backup.assets ?? {})) {
    const blob = await (await fetch(dataUrl)).blob()
    await assets.put(id, blob)
  }
  for (const store of stores) {
    if (store.key in backup.stores) (store.set as (v: unknown) => void)(backup.stores[store.key])
  }
}

export async function resetAllData(): Promise<void> {
  const { driver, assets } = await getBackend()
  for (const id of await assets.keys()) await assets.delete(id)
  for (const key of await driver.keys()) await driver.delete(key)
  for (const store of allStores()) store.reset()
}

export async function estimateStorage(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null
  const { usage = 0, quota = 0 } = await navigator.storage.estimate()
  return { usage, quota }
}
