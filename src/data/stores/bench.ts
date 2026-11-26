import { createPersistentStore, useStore } from '../store'

/** One piece placed on the bench: which component, where, and whether it is pinned in place. */
export interface BenchItem {
  uid: string
  /** Id of the component in the catalog. */
  id: string
  x: number
  y: number
  locked: boolean
}

interface BenchState {
  items: BenchItem[]
  /** 0.5 to 1.5 */
  zoom: number
}

export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 1.5
export const MAX_ITEMS = 24

/** Reads saved or restored data: drops broken items and keeps the zoom inside its limits. */
export function migrateBench(data: unknown): BenchState | undefined {
  const d = data as Partial<BenchState> | null
  if (!d || !Array.isArray(d.items)) return undefined
  const zoom = typeof d.zoom === 'number' ? Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, d.zoom)) : 1
  return { items: d.items.filter(isItem).slice(0, MAX_ITEMS), zoom }
}

export const benchStore = createPersistentStore<BenchState>({
  key: 'bench',
  version: 1,
  initial: () => ({ items: [], zoom: 1 }),
  migrate: migrateBench,
})

/** A saved item this version understands (a backup may bring anything). */
function isItem(i: unknown): i is BenchItem {
  const b = i as BenchItem
  return !!b && typeof b.uid === 'string' && typeof b.id === 'string' && Number.isFinite(b.x) && Number.isFinite(b.y) && typeof b.locked === 'boolean'
}

const clampPos = (n: number) => Math.min(4000, Math.max(0, Math.round(n)))

/** Places a piece in the next free spot (a loose diagonal, so new pieces never hide each other). */
export function addToBench(id: string): boolean {
  const { items } = benchStore.getSnapshot().data
  if (items.length >= MAX_ITEMS) return false
  const n = items.length
  const uid = `${id}-${Date.now().toString(36)}-${n}`
  benchStore.set((s) => ({ ...s, items: [...s.items, { uid, id, x: clampPos(24 + (n % 6) * 36), y: clampPos(24 + (n % 6) * 36 + Math.floor(n / 6) * 12), locked: false }] }))
  return true
}

export function moveBenchItem(uid: string, x: number, y: number) {
  benchStore.set((s) => ({ ...s, items: s.items.map((i) => (i.uid === uid && !i.locked ? { ...i, x: clampPos(x), y: clampPos(y) } : i)) }))
}

/** Moves a piece by an amount from where it is now (reads the store, so quick repeats add up). */
export function nudgeBenchItem(uid: string, dx: number, dy: number) {
  benchStore.set((s) => ({ ...s, items: s.items.map((i) => (i.uid === uid && !i.locked ? { ...i, x: clampPos(i.x + dx), y: clampPos(i.y + dy) } : i)) }))
}

export function toggleBenchLock(uid: string) {
  benchStore.set((s) => ({ ...s, items: s.items.map((i) => (i.uid === uid ? { ...i, locked: !i.locked } : i)) }))
}

export function removeFromBench(uid: string) {
  benchStore.set((s) => ({ ...s, items: s.items.filter((i) => i.uid !== uid) }))
}

export function clearBench() {
  benchStore.set((s) => ({ ...s, items: [] }))
}

export function setBenchZoom(zoom: number) {
  benchStore.set((s) => ({ ...s, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 100) / 100)) }))
}

export function useBench() {
  return useStore(benchStore)
}
