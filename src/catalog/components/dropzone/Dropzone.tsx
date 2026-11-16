import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CloudUploadIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface RejectedFile {
  file: File
  reason: string
}

export interface DropzoneProps {
  onFiles: (accepted: File[], rejected: RejectedFile[]) => void
  /** Same syntax as <input accept>: ".png,.jpg" or "image/*". */
  accept?: string
  /** Bytes. */
  maxSize?: number
  multiple?: boolean
  label?: ReactNode
  hint?: ReactNode
  disabled?: boolean
  className?: string
}

const formatBytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',')} MB` : `${Math.round(n / 1e3)} KB`)

function matches(file: File, accept?: string) {
  if (!accept) return true
  return accept.split(',').some((rule) => {
    const r = rule.trim().toLowerCase()
    if (r.startsWith('.')) return file.name.toLowerCase().endsWith(r)
    if (r.endsWith('/*')) return file.type.startsWith(r.slice(0, -1))
    return file.type === r
  })
}

/**
 * Drop area backed by a real file input: click, Enter/Space or drop files.
 * Files are checked against `accept` and `maxSize`, and rejections come back
 * with a reason so the page can say what went wrong.
 */
export function Dropzone({ onFiles, accept, maxSize, multiple = true, label = 'Arraste os arquivos para cá ou clique para escolher', hint, disabled, className }: DropzoneProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const depth = useRef(0)

  const handle = (list: FileList | null) => {
    if (!list) return
    const files = Array.from(list).slice(0, multiple ? undefined : 1)
    const accepted: File[] = []
    const rejected: RejectedFile[] = []
    for (const f of files) {
      if (!matches(f, accept)) rejected.push({ file: f, reason: `Tipo de arquivo não aceito (${accept})` })
      else if (maxSize && f.size > maxSize) rejected.push({ file: f, reason: `Maior que ${formatBytes(maxSize)}` })
      else accepted.push(f)
    }
    onFiles(accepted, rejected)
  }

  // Counting enter/leave avoids flicker when the pointer crosses child elements.
  const onDragEnter = (e: DragEvent) => {
    e.preventDefault()
    if (disabled || !e.dataTransfer.types.includes('Files')) return
    depth.current++
    setOver(true)
  }
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setOver(false)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    depth.current = 0
    setOver(false)
    if (!disabled) handle(e.dataTransfer.files)
  }

  return (
    <div
      onDragEnter={onDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cx(
        'relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors',
        over ? 'border-primary bg-primary/8' : 'border-border-strong bg-background-subtle',
        disabled ? 'opacity-50' : 'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
        className,
      )}
    >
      <span aria-hidden className={cx('grid size-10 place-items-center rounded-xl border bg-surface transition-transform', over ? 'scale-110 border-primary text-primary-emphasis' : 'border-border-strong text-fg-muted')}>
        <HugeiconsIcon icon={CloudUploadIcon} aria-hidden className="size-5" />
      </span>
      <label htmlFor={id} className={cx('text-sm font-medium text-fg', !disabled && 'cursor-pointer after:absolute after:inset-0')}>
        {over ? 'Solte para enviar' : label}
      </label>
      {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          handle(e.target.files)
          e.target.value = '' // allow choosing the same file again
        }}
        className="sr-only"
      />
    </div>
  )
}
