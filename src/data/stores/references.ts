import { useEffect, useState } from 'react'
import { getBackend } from '../persistence'
import { createPersistentStore, useStore } from '../store'
import type { Reference } from '../types'
import { addedReferenceIds, referenceSeed } from '../seed/references'
import { removeFavoritesFor } from './favorites'
import { isReferenceLogo } from '~/features/inspiration/logo'
import { createId, isValidUrl, nowIso } from '~/lib/utils'

interface ReferencesState {
  items: Reference[]
}

export const referencesStore = createPersistentStore<ReferencesState>({
  key: 'references',
  version: 5,
  initial: () => ({ items: referenceSeed() }),
  migrate: (data, from) => {
    const items = (data as ReferencesState)?.items
    if (!Array.isArray(items)) return undefined
    // Saved data and backups come from outside: the address is opened in a new
    // tab and the cover is fetched, so only http(s) gets through.
    const kept = items
        .filter((r: Reference) => !!r && typeof r.id === 'string' && typeof r.title === 'string' && typeof r.url === 'string' && isValidUrl(r.url) && Array.isArray(r.tags))
        .map((r) => {
          const img = r.image as Reference['image'] | undefined
          const okImage = img && ((img.kind === 'asset' && typeof img.assetId === 'string') || (img.kind === 'url' && typeof img.src === 'string' && isValidUrl(img.src)))
          const base = okImage || !img ? r : (({ image: _drop, ...rest }) => rest)(r)
          // Version 5 added `logo`: keep a valid one, drop anything else (data from outside).
          return base.logo === undefined || isReferenceLogo(base.logo) ? base : (({ logo: _l, ...rest }) => rest)(base)
        })
    // Versions 2 to 4 brought a larger starter list. A list saved before them gets the new ones once, at the end,
    // and never again: what the person deleted stays deleted.
    if (from < 4) {  // versions 2 to 4 only; 5 added the logo field and needs no new items
      const want = addedReferenceIds(from)
      const have = new Set(kept.map((r) => r.id))
      const added = referenceSeed().filter((r) => want.has(r.id) && !have.has(r.id))
      return { items: [...kept, ...added] }
    }
    return { items: kept }
  },
})

export type ReferenceInput = Omit<Reference, 'id' | 'createdAt' | 'updatedAt' | 'seeded'>

export function createReference(input: ReferenceInput): Reference {
  const now = nowIso()
  const ref: Reference = { ...input, id: createId('ref'), createdAt: now, updatedAt: now }
  referencesStore.set((s) => ({ items: [ref, ...s.items] }))
  return ref
}

export async function updateReference(id: string, input: ReferenceInput) {
  const previous = referencesStore.getSnapshot().data.items.find((r) => r.id === id)
  referencesStore.set((s) => ({
    items: s.items.map((r) => (r.id === id ? { ...r, ...input, updatedAt: nowIso() } : r)),
  }))
  // Drop the old screenshot if it was replaced.
  const oldAsset = previous?.image?.kind === 'asset' ? previous.image.assetId : null
  const newAsset = input.image?.kind === 'asset' ? input.image.assetId : null
  if (oldAsset && oldAsset !== newAsset) await deleteAsset(oldAsset)
}

export async function deleteReference(id: string) {
  const ref = referencesStore.getSnapshot().data.items.find((r) => r.id === id)
  referencesStore.set((s) => ({ items: s.items.filter((r) => r.id !== id) }))
  removeFavoritesFor('reference', id)
  if (ref?.image?.kind === 'asset') await deleteAsset(ref.image.assetId)
}

export function restoreReference(ref: Reference) {
  referencesStore.set((s) => ({ items: [ref, ...s.items.filter((r) => r.id !== ref.id)] }))
}

export function clearSeededReferences() {
  referencesStore.set((s) => ({ items: s.items.filter((r) => !r.seeded) }))
}

export function useReferences() {
  return useStore(referencesStore)
}

/* ---------------------------------------------------------------------- */
/* Screenshots                                                             */
/* ---------------------------------------------------------------------- */

const MAX_IMAGE_BYTES = 15 * 1024 * 1024
const MAX_DIMENSION = 1600

/**
 * Downscales an uploaded screenshot (max 1600px, WebP) and stores it in the
 * asset store. Returns the asset id.
 */
export async function storeReferenceImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Esse arquivo não é uma imagem. Escolha um arquivo PNG, JPG, WebP, GIF ou SVG.')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('A imagem precisa ter menos de 15 MB. Reduza o tamanho ou escolha outra.')
  const blob = await downscale(file)
  const { assets, degraded } = await getBackend()
  if (degraded) throw new Error('Este navegador não permite guardar imagens agora (o IndexedDB não está disponível). Use a opção Link da imagem.')
  const id = createId('img')
  await assets.put(id, blob)
  return id
}

async function downscale(file: File): Promise<Blob> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('Não foi possível ler esta imagem. Tente outro arquivo.')
  })
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 600 * 1024) {
    bitmap.close()
    return file
  }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), 'image/webp', 0.86))
}

export async function deleteAsset(id: string) {
  try {
    const { assets } = await getBackend()
    await assets.delete(id)
  } catch {
    /* orphaned blobs are harmless */
  }
}

export interface AssetUrl {
  url: string | null
  status: 'idle' | 'loading' | 'ready' | 'missing'
}

const IDLE: AssetUrl = { url: null, status: 'idle' }
const LOADING: AssetUrl = { url: null, status: 'loading' }

/**
 * Object URLs of stored screenshots, shared by every cover that shows the same
 * image and kept for a while after the last one goes away. Switching between
 * grid and list, or a filter that hides a card and brings it back, reuses the
 * URL instead of reading the image from IndexedDB again and flashing a
 * placeholder in the meantime.
 */
interface AssetEntry {
  value: AssetUrl
  users: number
  listeners: Set<() => void>
  release?: ReturnType<typeof setTimeout>
}

const assetUrls = new Map<string, AssetEntry>()
/** How long an unused URL stays alive (the image stays in memory as long). */
const ASSET_KEEP_MS = 60_000

function acquireAsset(id: string): AssetEntry {
  let entry = assetUrls.get(id)
  if (!entry) {
    const e: AssetEntry = { value: LOADING, users: 0, listeners: new Set() }
    const settle = (value: AssetUrl) => {
      if (assetUrls.get(id) !== e) return
      e.value = value
      e.listeners.forEach((l) => l())
    }
    getBackend()
      .then(({ assets }) => assets.get(id))
      .then((blob) => settle(blob ? { url: URL.createObjectURL(blob), status: 'ready' } : { url: null, status: 'missing' }))
      .catch(() => settle({ url: null, status: 'missing' }))
    assetUrls.set(id, e)
    entry = e
  }
  clearTimeout(entry.release)
  entry.users++
  return entry
}

function releaseAsset(id: string, entry: AssetEntry) {
  entry.users--
  if (entry.users > 0) return
  entry.release = setTimeout(() => {
    if (entry.users > 0 || assetUrls.get(id) !== entry) return
    assetUrls.delete(id)
    if (entry.value.url) URL.revokeObjectURL(entry.value.url)
  }, ASSET_KEEP_MS)
}

/** Object URL for a stored asset, shared and cached (see assetUrls). */
export function useAssetUrl(assetId: string | undefined): AssetUrl {
  // A cover mounted again shows its image in the first frame when the URL is still cached.
  const [state, setState] = useState<AssetUrl>(() => (assetId ? (assetUrls.get(assetId)?.value ?? LOADING) : IDLE))
  useEffect(() => {
    if (!assetId) {
      setState(IDLE)
      return
    }
    const entry = acquireAsset(assetId)
    const sync = () => setState(entry.value)
    sync()
    entry.listeners.add(sync)
    return () => {
      entry.listeners.delete(sync)
      releaseAsset(assetId, entry)
    }
  }, [assetId])
  return state
}
