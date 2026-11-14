import type { PersistenceBackend } from './driver'
import { createLocalStorageDriver, createMemoryAssets, createMemoryDriver } from './fallbacks'
import { createIndexedDbAssets, createIndexedDbDriver, openDatabase } from './indexeddb'

export type { AssetStore, PersistenceBackend, PersistenceDriver } from './driver'

let backend: Promise<PersistenceBackend> | null = null

/**
 * Resolves the best available backend, once per page:
 * IndexedDB → localStorage (no images) → memory (nothing persists).
 *
 * To plug in a server, return a driver that implements PersistenceDriver
 * with fetch() calls here — stores and UI stay untouched.
 */
export function getBackend(): Promise<PersistenceBackend> {
  if (backend) return backend
  backend = (async () => {
    try {
      const db = await openDatabase()
      return { driver: createIndexedDbDriver(db), assets: createIndexedDbAssets(db), degraded: false }
    } catch {
      try {
        const probe = '__thoth_probe__'
        window.localStorage.setItem(probe, '1')
        window.localStorage.removeItem(probe)
        return { driver: createLocalStorageDriver(window.localStorage), assets: createMemoryAssets(), degraded: true }
      } catch {
        return { driver: createMemoryDriver(), assets: createMemoryAssets(), degraded: true }
      }
    }
  })()
  return backend
}
