import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ImageAdd01Icon } from '@hugeicons/core-free-icons'
import { isTypingTarget, isValidUrl } from '~/lib/utils'
import type { ReferenceDraft } from './ReferenceForm'

/** A link and/or an image from the clipboard or a drop; null when it holds neither. */
function draftFrom(data: DataTransfer | null): ReferenceDraft | null {
  if (!data) return null
  const file =
    [...data.files].find((f) => f.type.startsWith('image/')) ??
    [...data.items].find((i) => i.kind === 'file' && i.type.startsWith('image/'))?.getAsFile() ??
    undefined
  // text/uri-list may hold comments (lines starting with #) and several links: take the first.
  const text = data.getData('text/uri-list') || data.getData('text/plain')
  const first = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('#'))
  const url = first && isValidUrl(first) ? first : undefined
  return file || url ? { file, url } : null
}

/** Something a drop could become a reference from: files, or a link dragged from another tab. */
const carriesReference = (data: DataTransfer | null) => !!data && (data.types.includes('Files') || data.types.includes('text/uri-list'))

/** A dialog is open (the form itself, a confirmation): paste and drop belong to it. */
const dialogOpen = () => !!document.querySelector('dialog[open]')

/**
 * Saving an inspiration should take one gesture: copy a link or take a
 * screenshot, then paste it (Ctrl V / ⌘ V) anywhere on the board, or drag a
 * link or an image onto it. Either opens the form already filled. Pasting
 * into a text field keeps working as usual. Returns whether something is
 * being dragged over the page, for the drop overlay.
 */
export function useQuickAdd(onDraft: (draft: ReferenceDraft) => void, enabled = true) {
  const [dragging, setDragging] = useState(false)
  const handler = useRef(onDraft)
  handler.current = onDraft

  useEffect(() => {
    if (!enabled) return
    let depth = 0
    const onPaste = (e: ClipboardEvent) => {
      if (isTypingTarget(e.target) || dialogOpen()) return
      const draft = draftFrom(e.clipboardData)
      if (!draft) return
      e.preventDefault()
      handler.current(draft)
    }
    const onDragEnter = (e: DragEvent) => {
      if (!carriesReference(e.dataTransfer) || dialogOpen()) return
      depth++
      setDragging(true)
    }
    const onDragOver = (e: DragEvent) => {
      if (!carriesReference(e.dataTransfer) || dialogOpen()) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
    }
    const onDragLeave = (e: DragEvent) => {
      if (!carriesReference(e.dataTransfer)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const onDrop = (e: DragEvent) => {
      depth = 0
      setDragging(false)
      if (dialogOpen()) return
      const draft = draftFrom(e.dataTransfer)
      if (!draft) return
      e.preventDefault()
      handler.current(draft)
    }
    // The drag left the window (Esc, or dropped elsewhere): nothing else says so.
    const onDragEnd = () => {
      depth = 0
      setDragging(false)
    }
    window.addEventListener('paste', onPaste)
    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    window.addEventListener('dragend', onDragEnd)
    return () => {
      window.removeEventListener('paste', onPaste)
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
      window.removeEventListener('dragend', onDragEnd)
    }
  }, [enabled])

  return dragging
}

/** Shown while a link or an image is dragged over the board. */
export function DropOverlay({ active }: { active: boolean }) {
  if (!active) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 grid animate-fade-in place-items-center bg-background/70 p-6">
      <div className="flex max-w-sm flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/60 bg-surface-overlay px-8 py-7 text-center shadow-lg">
        <HugeiconsIcon icon={ImageAdd01Icon} aria-hidden className="size-6 text-primary-emphasis" />
        <p className="text-md font-medium text-fg">Solte para salvar uma referência</p>
        <p className="text-sm text-fg-muted">Uma imagem vira a capa; um link vira o endereço.</p>
      </div>
    </div>
  )
}
