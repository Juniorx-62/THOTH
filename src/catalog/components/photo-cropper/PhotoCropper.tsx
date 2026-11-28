import { useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, ImageUploadIcon, RotateClockwiseIcon, Undo02Icon } from '@hugeicons/core-free-icons'
import { Button } from '../button/Button'
import { Slider } from '../slider/Slider'
import {
  ACCEPTED_TYPES,
  MAX_ZOOM,
  ZOOM_STEP,
  clampView,
  cropRect,
  drawParams,
  fileProblem,
  initialView,
  keyboardStep,
  minZoom,
  outputType,
  panBy,
  pinchZoom,
  reducedSize,
  rotateView,
  screenScale,
  wheelFactor,
  zoomAround,
  zoomPercent,
  type CropFit,
  type CropView,
  type Point,
  type Size,
} from './crop-math'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type PhotoCropperShape = 'circle' | 'square'

export interface PhotoPreview {
  /** Side of the little preview, in CSS pixels. */
  size: number
  label: string
}

/** The sizes where a profile photo usually shows up. */
const DEFAULT_PREVIEWS: PhotoPreview[] = [
  { size: 96, label: 'Perfil' },
  { size: 48, label: 'Lista' },
  { size: 32, label: 'Topo' },
]

const DEFAULT_LABELS = {
  stage: 'Foto para enquadrar',
  stageHelp: 'Arraste a foto ou use as setas para movê-la. Use + e - para o zoom e 0 para recomeçar.',
  zoom: 'Zoom',
  previewTitle: 'Como vai aparecer',
  rotate: 'Girar',
  reset: 'Recomeçar',
  choose: 'Escolher outra foto',
  tip: 'Dica: arraste a foto, use a roda do mouse ou dois dedos para dar zoom.',
  tipContain: 'Dica: diminua o zoom para caber a imagem inteira. A sobra fica transparente.',
  apply: 'Usar esta foto',
  applying: 'Salvando…',
  cancel: 'Cancelar',
  opening: 'Abrindo a foto…',
  empty: 'Escolha uma foto para começar.',
  loadError: 'Não deu para abrir esta imagem. Escolha outra foto em JPG, PNG ou WebP.',
  typeError: 'Escolha uma imagem JPG, PNG ou WebP.',
  sizeError: 'A imagem passou de {max} MB. Escolha uma menor.',
  applyError: 'Não deu para preparar a foto. Tente de novo.',
  rotated: 'Foto girada.',
  zoomed: 'Zoom em {percent}%.',
  restarted: 'Enquadramento refeito.',
}

export type PhotoCropperLabels = typeof DEFAULT_LABELS

export interface PhotoCropperProps {
  /** The photo to frame: an address (same site or one that allows it) or a file the person picked. `null` shows the empty state. */
  source: string | Blob | null
  /** Receives the finished square photo. May be async: the button waits and shows an error if it throws. */
  onApply: (photo: Blob) => void | Promise<void>
  /** Shows a Cancel button when given (inside a dialog, for example). */
  onCancel?: () => void
  /** Gives the "Escolher outra foto" button and drop-a-file-on-the-photo. Receives a file already checked for type and size. */
  onChangeSource?: (file: File) => void
  /** The shape of the frame. The saved photo is always square: whoever shows it applies the circle. */
  shape?: PhotoCropperShape
  /**
   * `cover` keeps the frame full (the photo never leaves an empty corner) and saves a JPEG.
   * `contain` lets the zoom go down until the whole image fits, for logos, and saves a PNG with a transparent leftover.
   */
  fit?: CropFit
  /** Side of the saved photo, in pixels. */
  outputSize?: number
  /** Biggest file accepted, in MB. */
  maxFileMb?: number
  /** The small previews. Pass `[]` to hide them. */
  previews?: PhotoPreview[]
  labels?: Partial<PhotoCropperLabels>
  disabled?: boolean
  className?: string
}

interface Photo extends Size {
  /** The photo ready to draw: already reduced and turned. The result is drawn from here. */
  canvas: HTMLCanvasElement
  /** The same photo as an address, to show it on the stage. */
  url: string
}

/**
 * Draws a picture (turned a quarter when asked) on a new canvas and makes the
 * address the stage shows. WebP keeps transparency and is light; a browser that
 * cannot write WebP falls back to PNG on its own.
 */
async function bake(from: CanvasImageSource, size: Size, quarterTurn: boolean): Promise<Photo> {
  const canvas = document.createElement('canvas')
  canvas.width = quarterTurn ? size.height : size.width
  canvas.height = quarterTurn ? size.width : size.height
  const g = canvas.getContext('2d')
  if (!g) throw new Error('canvas')
  g.imageSmoothingQuality = 'high'
  if (quarterTurn) {
    g.translate(canvas.width / 2, canvas.height / 2)
    g.rotate(Math.PI / 2)
    g.drawImage(from, -size.width / 2, -size.height / 2, size.width, size.height)
  } else {
    g.drawImage(from, 0, 0, size.width, size.height)
  }
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.92))
  if (!blob) throw new Error('blob')
  return { canvas, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height }
}

async function openPhoto(source: string | Blob): Promise<Photo> {
  const objectUrl = typeof source === 'string' ? null : URL.createObjectURL(source)
  try {
    const img = await new Promise<HTMLImageElement>((done, fail) => {
      const el = new Image()
      // Without this, a photo from another site would taint the canvas and could not be saved.
      if (typeof source === 'string' && /^https?:/i.test(source)) el.crossOrigin = 'anonymous'
      el.onload = () => done(el)
      el.onerror = () => fail(new Error('image'))
      el.src = objectUrl ?? (source as string)
    })
    return await bake(img, reducedSize({ width: img.naturalWidth, height: img.naturalHeight }), false)
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}

const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

/**
 * Photo cropper: a fixed frame (round or square) with the photo moving
 * underneath. Drag, mouse wheel, two-finger pinch, arrow keys and a zoom slider
 * move and zoom it; a button turns it a quarter turn; live previews show the
 * result at three sizes; and "Usar esta foto" hands over a square image
 * drawn on a canvas (512 px by default).
 */
export function PhotoCropper({
  source,
  onApply,
  onCancel,
  onChangeSource,
  shape = 'circle',
  fit = 'cover',
  outputSize = 512,
  maxFileMb = 15,
  previews = DEFAULT_PREVIEWS,
  labels: labelOverrides,
  disabled,
  className,
}: PhotoCropperProps) {
  const t = { ...DEFAULT_LABELS, ...labelOverrides }
  const helpId = useId()
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [status, setStatus] = useState<'empty' | 'loading' | 'ready' | 'error'>(source ? 'loading' : 'empty')
  const [view, setView] = useState<CropView>({ zoom: 1, cx: 0, cy: 0 })
  const [stageSide, setStageSide] = useState(320)
  const [dragging, setDragging] = useState(false)
  const [applying, setApplying] = useState(false)
  const [notice, setNotice] = useState('')
  const [announcement, setAnnouncement] = useState('')

  const stage = useRef<HTMLDivElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const previewCanvases = useRef<Array<HTMLCanvasElement | null>>([])
  const pointers = useRef(new Map<number, Point>())
  const pinch = useRef<{ distance: number; zoom: number; mid: Point } | null>(null)
  const photoRef = useRef<Photo | null>(null)
  const turning = useRef(false)
  // The latest values for handlers that outlive a render (wheel, pointer, async work).
  const live = useRef({ photo, view, stageSide, fit, disabled })
  live.current = { photo, view, stageSide, fit, disabled }

  /** Swaps the photo on stage and frees the address of the previous one. */
  const commitPhoto = (next: Photo | null) => {
    if (photoRef.current) URL.revokeObjectURL(photoRef.current.url)
    photoRef.current = next
    setPhoto(next)
  }
  useEffect(
    () => () => {
      if (photoRef.current) URL.revokeObjectURL(photoRef.current.url)
      photoRef.current = null
    },
    [],
  )

  // A new source: open it, reduce it and start with the frame centred.
  useEffect(() => {
    setNotice('')
    if (!source) {
      commitPhoto(null)
      setStatus('empty')
      return
    }
    let alive = true
    setStatus('loading')
    openPhoto(source).then(
      (opened) => {
        if (!alive) return URL.revokeObjectURL(opened.url)
        commitPhoto(opened)
        setView(initialView(opened, live.current.fit))
        setStatus('ready')
      },
      () => {
        if (!alive) return
        commitPhoto(null)
        setStatus('error')
      },
    )
    return () => {
      alive = false
    }
  }, [source])

  // The fit changed (cover <-> contain): the allowed zoom changed with it.
  useEffect(() => {
    const current = photoRef.current
    if (current) setView((v) => clampView(current, v, minZoom(current, fit)))
  }, [fit])

  // The stage shrinks on a phone, and the wheel needs a listener that may cancel the page scroll.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => setStageSide(el.clientWidth || 320)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const onWheel = (e: WheelEvent) => {
      const { photo: p, disabled: off } = live.current
      if (!p || off) return
      e.preventDefault()
      const box = el.getBoundingClientRect()
      zoomTo(live.current.view.zoom * wheelFactor(e.deltaY, e.deltaMode), { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top - box.height / 2 })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      observer.disconnect()
      el.removeEventListener('wheel', onWheel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The previews, redrawn at every change and at the density of the screen so they stay sharp.
  useEffect(() => {
    if (!photo) return
    const density = Math.min(3, window.devicePixelRatio || 1)
    previews.forEach((p, i) => {
      const canvas = previewCanvases.current[i]
      const g = canvas?.getContext('2d')
      if (!canvas || !g) return
      const px = Math.round(p.size * density)
      if (canvas.width !== px) {
        canvas.width = px
        canvas.height = px
      }
      const d = drawParams(photo, cropRect(photo, view), px)
      g.imageSmoothingQuality = 'high'
      g.clearRect(0, 0, px, px)
      g.drawImage(photo.canvas, d.dx, d.dy, d.dw, d.dh)
    })
  }, [photo, view, previews])

  const zoomTo = (next: number, anchor: Point = { x: 0, y: 0 }) =>
    setView((v) => {
      const { photo: p, stageSide: side, fit: f } = live.current
      return p ? zoomAround(p, v, next, anchor, side, minZoom(p, f)) : v
    })
  const moveBy = (dx: number, dy: number) =>
    setView((v) => {
      const { photo: p, stageSide: side, fit: f } = live.current
      return p ? panBy(p, v, dx, dy, screenScale(p, v.zoom, side), minZoom(p, f)) : v
    })
  const restart = () => {
    if (photo) setView(initialView(photo, fit))
  }
  const say = (text: string) => setAnnouncement(text)

  const stageCentre = (): Point => {
    const box = stage.current?.getBoundingClientRect()
    return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: 0, y: 0 }
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!photo || disabled || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: view.zoom, mid: middle(a, b) }
    }
    setDragging(true)
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const last = pointers.current.get(e.pointerId)
    if (!last) return
    const now = { x: e.clientX, y: e.clientY }
    pointers.current.set(e.pointerId, now)
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const mid = middle(a, b)
      const start = pinch.current
      const next = pinchZoom(start.zoom, start.distance, Math.hypot(a.x - b.x, a.y - b.y))
      const shift = { x: mid.x - start.mid.x, y: mid.y - start.mid.y }
      const centre = stageCentre()
      start.mid = mid
      // The fingers drag the photo and spread around their midpoint, in the same gesture.
      setView((v) => {
        const { photo: p, stageSide: side, fit: f } = live.current
        if (!p) return v
        const min = minZoom(p, f)
        return zoomAround(p, panBy(p, v, shift.x, shift.y, screenScale(p, v.zoom, side), min), next, { x: mid.x - centre.x, y: mid.y - centre.y }, side, min)
      })
      return
    }
    moveBy(now.x - last.x, now.y - last.y)
  }
  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 0) setDragging(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!photo || disabled || e.ctrlKey || e.metaKey || e.altKey) return
    const step = keyboardStep(stageSide, e.shiftKey)
    const zoomBy = (factor: number) => {
      const next = Math.min(MAX_ZOOM, Math.max(minZoom(photo, fit), view.zoom * factor))
      zoomTo(next)
      say(t.zoomed.replace('{percent}', String(zoomPercent(next))))
    }
    const actions: Record<string, () => void> = {
      ArrowLeft: () => moveBy(-step, 0),
      ArrowRight: () => moveBy(step, 0),
      ArrowUp: () => moveBy(0, -step),
      ArrowDown: () => moveBy(0, step),
      '+': () => zoomBy(ZOOM_STEP),
      '=': () => zoomBy(ZOOM_STEP),
      '-': () => zoomBy(1 / ZOOM_STEP),
      '0': () => {
        restart()
        say(t.restarted)
      },
    }
    const run = actions[e.key]
    if (run) {
      e.preventDefault()
      run()
    }
  }

  async function rotate() {
    const from = photo
    if (!from || turning.current) return
    turning.current = true
    try {
      const turned = await bake(from.canvas, from, true)
      if (photoRef.current !== from) {
        URL.revokeObjectURL(turned.url)
        return
      }
      const next = rotateView(from, live.current.view, 1)
      commitPhoto(turned)
      setView(clampView(next.image, next.view, minZoom(next.image, fit)))
      say(t.rotated)
    } catch {
      setNotice(t.applyError)
    } finally {
      turning.current = false
    }
  }

  function choose(file: File | undefined | null) {
    if (!file || !onChangeSource) return
    const problem = fileProblem(file, maxFileMb)
    if (problem) return setNotice(problem === 'type' ? t.typeError : t.sizeError.replace('{max}', String(maxFileMb)))
    setNotice('')
    onChangeSource(file)
  }
  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    if (!disabled) choose(e.dataTransfer.files?.[0])
  }

  async function apply() {
    if (!photo) return
    setApplying(true)
    setNotice('')
    try {
      const type = outputType(fit)
      const size = Math.min(2048, Math.max(64, Math.round(outputSize)))
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const g = canvas.getContext('2d')
      if (!g) throw new Error('canvas')
      // A JPEG has no transparency: a transparent photo would turn black, so it is laid on white first.
      if (type === 'image/jpeg') {
        g.fillStyle = '#fff'
        g.fillRect(0, 0, size, size)
      }
      const d = drawParams(photo, cropRect(photo, view), size)
      g.imageSmoothingQuality = 'high'
      g.drawImage(photo.canvas, d.dx, d.dy, d.dw, d.dh)
      const result = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.9))
      if (!result) throw new Error('blob')
      await onApply(result)
    } catch {
      setNotice(t.applyError)
    } finally {
      setApplying(false)
    }
  }

  const scale = photo ? screenScale(photo, view.zoom, stageSide) : 1
  const lowest = photo ? minZoom(photo, fit) : 1
  const ready = status === 'ready' && !!photo
  const round = shape === 'circle'

  return (
    <div className={cx('@container flex w-full flex-col gap-4', className)}>
      <div className="grid gap-5 @md:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="flex min-w-0 flex-col gap-3">
          <div
            ref={stage}
            tabIndex={ready && !disabled ? 0 : -1}
            role="group"
            aria-roledescription="área de recorte"
            aria-label={t.stage}
            aria-describedby={helpId}
            data-dragging={dragging || undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
            onDragOver={(e) => onChangeSource && e.preventDefault()}
            onDrop={onDrop}
            className={cx(
              'group relative aspect-square w-full max-w-md touch-none overflow-hidden rounded-xl border border-border select-none',
              'bg-[repeating-conic-gradient(var(--color-muted)_0_25%,var(--color-surface)_0_50%)] bg-size-[20px_20px]',
              'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
              ready && !disabled && 'cursor-grab data-dragging:cursor-grabbing',
              disabled && 'opacity-60',
            )}
          >
            {photo && (
              <img
                src={photo.url}
                alt=""
                width={photo.width}
                height={photo.height}
                draggable={false}
                className="pointer-events-none absolute top-0 left-0 max-w-none"
                // Size and position come from the crop arithmetic (data, not design), so they are inline.
                style={{
                  width: photo.width * scale,
                  height: photo.height * scale,
                  transform: `translate(${stageSide / 2 - view.cx * scale}px, ${stageSide / 2 - view.cy * scale}px)`,
                }}
              />
            )}
            {status === 'loading' && (
              <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-fg-muted">
                {t.opening}
              </p>
            )}
            {status === 'empty' && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-fg-muted">{t.empty}</p>}
            {status === 'error' && (
              <p role="alert" className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-error">
                {t.loadError}
              </p>
            )}
            {/* The frame: 8% of margin on each side is what FRAME_RATIO (84%) leaves. The shadow dims everything outside it. */}
            {ready && (
              <span
                aria-hidden
                className={cx(
                  'pointer-events-none absolute inset-[8%] overflow-hidden ring-2 ring-accent',
                  'shadow-[0_0_0_9999px_color-mix(in_oklab,var(--color-background)_72%,transparent)]',
                  round ? 'rounded-full' : 'rounded-xl',
                )}
              >
                {/* Thirds guide, only while the photo is being dragged. */}
                <span className="absolute inset-0 opacity-0 transition-opacity duration-150 group-data-dragging:opacity-100 motion-reduce:transition-none">
                  <span className="absolute inset-y-0 left-1/3 w-px bg-fg/45" />
                  <span className="absolute inset-y-0 left-2/3 w-px bg-fg/45" />
                  <span className="absolute inset-x-0 top-1/3 h-px bg-fg/45" />
                  <span className="absolute inset-x-0 top-2/3 h-px bg-fg/45" />
                </span>
              </span>
            )}
          </div>
          <p id={helpId} className="sr-only">
            {t.stageHelp}
          </p>
          <div className="w-full max-w-md">
            <Slider
              label={t.zoom}
              value={Math.min(MAX_ZOOM, Math.max(lowest, view.zoom))}
              min={lowest}
              max={MAX_ZOOM}
              step={0.01}
              format={(v) => `${zoomPercent(v)}%`}
              onValueChange={(v) => zoomTo(v)}
              disabled={!ready || disabled}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {previews.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-fg-muted">{t.previewTitle}</span>
              <ul className="flex flex-wrap items-end gap-x-3 gap-y-2">
                {previews.map((p, i) => (
                  <li key={p.label} className="flex flex-col items-center gap-1.5">
                    <canvas
                      ref={(el) => {
                        previewCanvases.current[i] = el
                      }}
                      aria-hidden
                      // The preview is drawn at the real size it will have, so the size is data and goes inline.
                      style={{ width: p.size, height: p.size }}
                      className={cx('block max-w-full bg-muted ring-1 ring-border', round ? 'rounded-full' : p.size > 40 ? 'rounded-lg' : 'rounded-md')}
                    />
                    <span className="text-xs text-fg-subtle">{p.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={!ready || disabled} onClick={rotate} leftIcon={<HugeiconsIcon icon={RotateClockwiseIcon} aria-hidden />}>
              {t.rotate}
            </Button>
            <Button variant="outline" size="sm" disabled={!ready || disabled} onClick={restart} leftIcon={<HugeiconsIcon icon={Undo02Icon} aria-hidden />}>
              {t.reset}
            </Button>
            {onChangeSource && (
              <Button variant="ghost" size="sm" disabled={disabled} onClick={() => fileInput.current?.click()} leftIcon={<HugeiconsIcon icon={ImageUploadIcon} aria-hidden />}>
                {t.choose}
              </Button>
            )}
          </div>
          <p className="text-xs text-fg-subtle">{fit === 'contain' ? t.tipContain : t.tip}</p>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            hidden
            onChange={(e) => {
              choose(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {notice && (
        <p role="alert" className="flex items-start gap-2 text-sm text-error">
          <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" aria-hidden />
          {notice}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <Button onClick={apply} loading={applying} disabled={!ready || disabled}>
          {applying ? t.applying : t.apply}
        </Button>
      </div>
    </div>
  )
}
