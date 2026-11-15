import type { AssetStore, PersistenceDriver } from './driver'

const DB_NAME = 'thoth'
const DB_VERSION = 1
const KV = 'kv'
const ASSETS = 'assets'

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Não foi possível acessar o armazenamento do navegador (IndexedDB).'))
  })
}

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('O IndexedDB não está disponível neste navegador.'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(KV)) db.createObjectStore(KV)
      if (!db.objectStoreNames.contains(ASSETS)) db.createObjectStore(ASSETS)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Não foi possível abrir o armazenamento do navegador (IndexedDB).'))
    req.onblocked = () => reject(new Error('Outra aba do THOTH está impedindo a atualização do armazenamento. Feche as outras abas e recarregue a página.'))
  })
}

function storeApi(db: IDBDatabase, name: string) {
  const tx = (mode: IDBTransactionMode) => db.transaction(name, mode).objectStore(name)
  return {
    get: <T>(key: string) => request<T | undefined>(tx('readonly').get(key)),
    set: async (key: string, value: unknown) => {
      await request(tx('readwrite').put(value, key))
    },
    delete: async (key: string) => {
      await request(tx('readwrite').delete(key))
    },
    keys: async () => (await request(tx('readonly').getAllKeys())).map(String),
  }
}

export function createIndexedDbDriver(db: IDBDatabase): PersistenceDriver {
  const kv = storeApi(db, KV)
  return { name: 'indexeddb', ...kv, get: kv.get }
}

export function createIndexedDbAssets(db: IDBDatabase): AssetStore {
  const s = storeApi(db, ASSETS)
  return {
    put: (id, blob) => s.set(id, blob),
    get: (id) => s.get<Blob>(id),
    delete: s.delete,
    keys: s.keys,
  }
}
