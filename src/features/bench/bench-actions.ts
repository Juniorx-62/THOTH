import { benchStore, MAX_ITEMS } from '~/data/stores/bench'
import { clampH, clampPos, clampW, DEFAULT_W, reorderToDisplayIndex, stepOrder, type OrderMove, type Piece } from './bench-model'

/**
 * Changes to the pieces on the bench. They write through `benchStore.set`, the
 * same store the "Adicionar à bancada" button uses, so the pieces live in one
 * place and old saved benches keep opening (the extras are optional fields).
 * Every function leaves the objects it did not change as they were, so a piece
 * that did not change does not render again.
 */

type Patch = Partial<Pick<Piece, 'x' | 'y' | 'w' | 'h' | 'name' | 'hidden' | 'locked'>>

function update(fn: (items: Piece[]) => Piece[]) {
  benchStore.set((s) => {
    const next = fn(s.items as Piece[])
    return next === (s.items as Piece[]) ? s : { ...s, items: next }
  })
}

/** Applies a patch per piece uid; geometry is kept inside the limits and a locked piece does not move or resize. */
export function patchPieces(patches: Record<string, Patch>) {
  update((items) => {
    let changed = false
    const next = items.map((p) => {
      const patch = patches[p.uid]
      if (!patch) return p
      const out: Piece = { ...p }
      const geometry = 'x' in patch || 'y' in patch || 'w' in patch || 'h' in patch
      if (geometry && p.locked) return p
      if (patch.x !== undefined) out.x = clampPos(patch.x)
      if (patch.y !== undefined) out.y = clampPos(patch.y)
      if (patch.w !== undefined) out.w = clampW(patch.w)
      if (patch.h !== undefined) out.h = clampH(patch.h)
      if ('name' in patch) {
        const name = patch.name?.trim()
        if (name) out.name = name.slice(0, 60)
        else delete out.name
      }
      if (patch.hidden !== undefined) {
        if (patch.hidden) out.hidden = true
        else delete out.hidden
      }
      if (patch.locked !== undefined) out.locked = patch.locked
      const same = (['x', 'y', 'w', 'h', 'name', 'hidden', 'locked'] as const).every((k) => out[k] === p[k])
      if (same) return p
      changed = true
      return out
    })
    return changed ? next : items
  })
}

/** Goes back to the size the piece had before it was resized: the default width, and a height that follows the content. */
export function resetPieceSize(uids: string[]) {
  const set = new Set(uids)
  update((items) =>
    items.map((p) => {
      if (!set.has(p.uid) || p.locked || (p.w === undefined && p.h === undefined)) return p
      const out: Piece = { ...p }
      delete out.w
      delete out.h
      return out
    }),
  )
}

export function removePieces(uids: string[]) {
  const set = new Set(uids)
  update((items) => (items.some((p) => set.has(p.uid)) ? items.filter((p) => !set.has(p.uid)) : items))
}

let counter = 0
const newUid = (id: string) => `${id}-${Date.now().toString(36)}-${(counter++).toString(36)}`

/**
 * Puts catalog components on the bench with their top-left corners at `at`,
 * side by side. Returns the new uids, or null when the bench would pass its limit.
 */
export function addPieces(ids: string[], at: { x: number; y: number }): string[] | null {
  const items = benchStore.getSnapshot().data.items as Piece[]
  if (ids.length === 0 || items.length + ids.length > MAX_ITEMS) return null
  const made: Piece[] = []
  let x = at.x
  let y = at.y
  // A single piece dropped where another one already is slides down and right until it is free.
  while (ids.length === 1 && items.some((p) => Math.abs(p.x - x) < 12 && Math.abs(p.y - y) < 12)) {
    x += 32
    y += 32
  }
  for (const id of ids) {
    made.push({ uid: newUid(id), id, x: clampPos(x), y: clampPos(y), locked: false })
    x += DEFAULT_W + 40
  }
  update((list) => [...list, ...made])
  return made.map((p) => p.uid)
}

/** Copies pieces just above the originals, a little to the side. Returns the new uids (fewer if the bench fills up). */
export function duplicatePieces(uids: string[]): string[] {
  const set = new Set(uids)
  const items = benchStore.getSnapshot().data.items as Piece[]
  const room = MAX_ITEMS - items.length
  const source = items.filter((p) => set.has(p.uid)).slice(0, Math.max(0, room))
  const copies = source.map((p): Piece => {
    const copy: Piece = { ...p, uid: newUid(p.id), x: clampPos(p.x + 24), y: clampPos(p.y + 24), locked: false }
    if (p.name) copy.name = `${p.name} cópia`.slice(0, 60)
    return copy
  })
  if (copies.length) update((list) => [...list, ...copies])
  return copies.map((p) => p.uid)
}

export function reorderPiece(uid: string, displayIndex: number) {
  update((items) => {
    const next = reorderToDisplayIndex(items, uid, displayIndex)
    return next.every((p, i) => p === items[i]) ? items : next
  })
}

export function orderPieces(uids: string[], move: OrderMove) {
  const set = new Set(uids)
  update((items) => {
    const next = stepOrder(items, set, move)
    return next.every((p, i) => p === items[i]) ? items : next
  })
}
