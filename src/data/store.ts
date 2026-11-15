import { useMemo, useSyncExternalStore } from 'react'
import { dataEvents } from './events'
import { getBackend } from './persistence'

export type StoreStatus = 'loading' | 'ready' | 'error'

export interface StoreSnapshot<T> {
  status: StoreStatus
  data: T
}

interface Envelope<T> {
  v: number
  data: T
  updatedAt: string
}

export interface PersistentStore<T> {
  readonly key: string
  getSnapshot(): StoreSnapshot<T>
  getServerSnapshot(): StoreSnapshot<T>
  subscribe(listener: () => void): () => void
  /** Update state; persisted after a short debounce. */
  set(updater: T | ((prev: T) => T)): void
  /** Resolves once the persisted value has been loaded. */
  ready(): Promise<T>
  /** Replace state with the initial value and persist it. */
  reset(): void
  /** Reload from the backend (used by cross-tab sync and imports). */
  reload(): Promise<void>
}

export interface StoreOptions<T> {
  key: string
  version: number
  initial: () => T
  /** Upgrade or sanitise a persisted value. Return undefined to discard it. */
  migrate?: (data: unknown, fromVersion: number) => T | undefined
}

const SAVE_DELAY = 120
const channel: BroadcastChannel | null =
  typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('thoth-sync') : null
const registry = new Map<string, PersistentStore<unknown>>()

if (channel) {
  channel.onmessage = (event: MessageEvent<{ key: string }>) => {
    void registry.get(event.data?.key)?.reload()
  }
}

export function createPersistentStore<T>(options: StoreOptions<T>): PersistentStore<T> {
  const { key, version, initial, migrate } = options
  const serverSnapshot: StoreSnapshot<T> = { status: 'loading', data: initial() }
  let snapshot: StoreSnapshot<T> = serverSnapshot
  const listeners = new Set<() => void>()
  let loading: Promise<T> | null = null
  let saveTimer: ReturnType<typeof setTimeout> | null = null
  let dirtyBeforeReady = false

  const emit = () => listeners.forEach((l) => l())

  const decode = (raw: unknown): T | undefined => {
    if (raw == null) return undefined
    const env = raw as Partial<Envelope<unknown>>
    if (typeof env !== 'object' || !('data' in env)) return undefined
    if (env.v === version && !migrate) return env.data as T
    return migrate ? migrate(env.data, env.v ?? 0) : undefined
  }

  const load = async (): Promise<T> => {
    try {
      const { driver } = await getBackend()
      const stored = decode(await driver.get<Envelope<unknown>>(key))
      // A write may have happened while we were loading — keep it.
      const data = dirtyBeforeReady ? snapshot.data : (stored ?? snapshot.data)
      snapshot = { status: 'ready', data }
      if (dirtyBeforeReady) schedulePersist()
      emit()
      return data
    } catch (cause) {
      snapshot = { status: 'error', data: snapshot.data }
      emit()
      dataEvents.emit('error', { message: `Não foi possível carregar os dados salvos neste navegador (${key}). Recarregue a página para tentar de novo.`, cause })
      return snapshot.data
    }
  }

  const persist = async () => {
    saveTimer = null
    try {
      const { driver } = await getBackend()
      const env: Envelope<T> = { v: version, data: snapshot.data, updatedAt: new Date().toISOString() }
      await driver.set(key, env)
      channel?.postMessage({ key })
    } catch (cause) {
      const quota = cause instanceof DOMException && cause.name === 'QuotaExceededError'
      dataEvents.emit('error', {
        message: quota
          ? 'O armazenamento do navegador está cheio e a última alteração não foi salva. Apague imagens ou trechos salvos que não usa mais.'
          : `Não foi possível salvar a última alteração (${key}). Tente de novo em instantes.`,
        cause,
      })
    }
  }

  function schedulePersist() {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => void persist(), SAVE_DELAY)
  }

  const store: PersistentStore<T> = {
    key,
    getSnapshot: () => snapshot,
    getServerSnapshot: () => serverSnapshot,
    subscribe(listener) {
      listeners.add(listener)
      if (!loading && typeof window !== 'undefined') loading = load()
      return () => listeners.delete(listener)
    },
    set(updater) {
      const next = typeof updater === 'function' ? (updater as (p: T) => T)(snapshot.data) : updater
      if (Object.is(next, snapshot.data)) return
      if (snapshot.status === 'loading') dirtyBeforeReady = true
      snapshot = { status: snapshot.status === 'loading' ? 'loading' : 'ready', data: next }
      emit()
      if (snapshot.status !== 'loading') schedulePersist()
    },
    ready() {
      if (!loading && typeof window !== 'undefined') loading = load()
      return loading ?? Promise.resolve(snapshot.data)
    },
    reset() {
      store.set(initial())
    },
    async reload() {
      dirtyBeforeReady = false
      loading = load()
      await loading
    },
  }
  registry.set(key, store as PersistentStore<unknown>)
  return store
}

/** Subscribe a component to a store. Returns the full snapshot. */
export function useStore<T>(store: PersistentStore<T>): StoreSnapshot<T> {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
}

/** Subscribe and derive. The selector re-runs only when the store changes. */
export function useStoreSelector<T, R>(store: PersistentStore<T>, selector: (data: T) => R, deps: unknown[] = []): R {
  const snap = useStore(store)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => selector(snap.data), [snap, ...deps])
}

export function allStores() {
  return [...registry.values()]
}
