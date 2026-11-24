import type { AssetStore, PersistenceDriver } from './driver'

const PREFIX = 'thoth:'

export function createLocalStorageDriver(storage: Storage): PersistenceDriver {
  return {
    name: 'localstorage',
    async get<T>(key: string) {
      const raw = storage.getItem(PREFIX + key)
      if (raw == null) return undefined
      try {
        return JSON.parse(raw) as T
      } catch {
        // Cut off or edited by hand: treated as nothing saved, so the page opens with the defaults.
        return undefined
      }
    },
    async set(key, value) {
      storage.setItem(PREFIX + key, JSON.stringify(value))
    },
    async delete(key) {
      storage.removeItem(PREFIX + key)
    },
    async keys() {
      return Object.keys(storage)
        .filter((k) => k.startsWith(PREFIX))
        .map((k) => k.slice(PREFIX.length))
    },
  }
}

export function createMemoryDriver(): PersistenceDriver {
  const map = new Map<string, unknown>()
  return {
    name: 'memory',
    async get<T>(key: string) {
      return structuredClone(map.get(key)) as T | undefined
    },
    async set(key, value) {
      map.set(key, structuredClone(value))
    },
    async delete(key) {
      map.delete(key)
    },
    async keys() {
      return [...map.keys()]
    },
  }
}

export function createMemoryAssets(): AssetStore {
  const map = new Map<string, Blob>()
  return {
    async put(id, blob) {
      map.set(id, blob)
    },
    async get(id) {
      return map.get(id)
    },
    async delete(id) {
      map.delete(id)
    },
    async keys() {
      return [...map.keys()]
    },
  }
}
