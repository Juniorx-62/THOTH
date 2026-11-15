import { useEffect, useState } from 'react'
import { getBackend } from '../persistence'
import { createPersistentStore, useStore } from '../store'
import type { Reference } from '../types'
import { referenceSeed } from '../seed/references'
import { removeFavoritesFor } from './favorites'
import { createId, nowIso } from '~/lib/utils'

interface ReferencesState {
  items: Reference[]
}

export const referencesStore = createPersistentStore<ReferencesState>({
  key: 'references',
  version: 1,
  initial: () => ({ items: referenceSeed() }),
  migrate: (data) => (Array.isArray((data as ReferencesState)?.items) ? (data as ReferencesState) : undefined),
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

/** Object URL for a stored asset; revoked on unmount. */
export function useAssetUrl(assetId: string | undefined): { url: string | null; status: 'idle' | 'loading' | 'ready' | 'missing' } {
  const [state, setState] = useState<{ url: string | null; status: 'idle' | 'loading' | 'ready' | 'missing' }>({
    url: null,
    status: assetId ? 'loading' : 'idle',
  })
  useEffect(() => {
    if (!assetId) {
      setState({ url: null, status: 'idle' })
      return
    }
    let url: string | null = null
    let cancelled = false
    setState({ url: null, status: 'loading' })
    getBackend()
      .then(({ assets }) => assets.get(assetId))
      .then((blob) => {
        if (cancelled) return
        if (!blob) return setState({ url: null, status: 'missing' })
        url = URL.createObjectURL(blob)
        setState({ url, status: 'ready' })
      })
      .catch(() => !cancelled && setState({ url: null, status: 'missing' }))
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [assetId])
  return state
}
