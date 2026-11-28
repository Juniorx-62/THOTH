/**
 * The arithmetic behind the photo cropper, with no React and no DOM, so it can be
 * tested on its own. Every length is in pixels.
 *
 * The frame is fixed in the middle of the stage and the photo moves underneath it.
 * A "view" says which part of the photo is under the frame: `zoom` 1 makes the
 * shorter side of the photo fill the frame, and (`cx`, `cy`) is the point of the
 * photo, in photo pixels, that sits exactly at the centre of the frame.
 */

export interface Size {
  width: number
  height: number
}

export interface Point {
  x: number
  y: number
}

export interface CropView {
  zoom: number
  cx: number
  cy: number
}

/** The part of the photo inside the frame: a square with its top left corner at (x, y). */
export interface CropRect {
  x: number
  y: number
  size: number
}

/** Where to draw the whole photo on a square canvas so that only the framed part shows. */
export interface DrawParams {
  dx: number
  dy: number
  dw: number
  dh: number
}

/**
 * `cover`: the frame is always full, the photo never leaves an empty corner.
 * `contain`: the zoom can go down until the whole photo fits (a wide logo, for
 * example) and what is left over stays transparent.
 */
export type CropFit = 'cover' | 'contain'

export const MAX_ZOOM = 4
/** Share of the stage that the frame takes up (the rest is the dimmed border). */
export const FRAME_RATIO = 0.84
/** A photo bigger than this is reduced on opening: the result is small anyway and phones run out of memory. */
export const MAX_SOURCE_SIDE = 2048
/** How much each press of + or - changes the zoom. */
export const ZOOM_STEP = 1.1

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

const hasArea = (image: Size) => image.width > 0 && image.height > 0

/** The smallest zoom allowed. With `cover` it is 1, so the frame never shows empty space. */
export function minZoom(image: Size, fit: CropFit = 'cover'): number {
  if (!hasArea(image) || fit === 'cover') return 1
  return Math.min(image.width, image.height) / Math.max(image.width, image.height)
}

/** The side of the frame measured in photo pixels. */
export function frameSide(image: Size, zoom: number): number {
  return Math.min(image.width, image.height) / zoom
}

/** How many screen pixels one photo pixel takes up, given the side of the stage. */
export function screenScale(image: Size, zoom: number, stageSide: number): number {
  if (!hasArea(image)) return 1
  return ((stageSide * FRAME_RATIO) / Math.min(image.width, image.height)) * zoom
}

/**
 * Keeps the view legal: the zoom stays between the minimum and `MAX_ZOOM`, and
 * the centre only goes as far as the edge of the photo. On an axis where the
 * photo is smaller than the frame (zoom below 1), the photo stays in the middle.
 */
export function clampView(image: Size, view: CropView, min = 1): CropView {
  if (!hasArea(image)) return { zoom: 1, cx: 0, cy: 0 }
  const zoom = clamp(Number.isFinite(view.zoom) ? view.zoom : 1, min, MAX_ZOOM)
  const half = frameSide(image, zoom) / 2
  const axis = (centre: number, length: number) =>
    half * 2 >= length ? length / 2 : clamp(Number.isFinite(centre) ? centre : length / 2, half, length - half)
  return { zoom, cx: axis(view.cx, image.width), cy: axis(view.cy, image.height) }
}

/** The view a new photo starts with: centred, and with the whole photo in sight when the fit is `contain`. */
export function initialView(image: Size, fit: CropFit = 'cover'): CropView {
  return clampView(image, { zoom: minZoom(image, fit), cx: image.width / 2, cy: image.height / 2 }, minZoom(image, fit))
}

/** Drags the photo by (dx, dy) screen pixels: the photo follows the pointer, so the centre goes the other way. */
export function panBy(image: Size, view: CropView, dx: number, dy: number, scale: number, min = 1): CropView {
  if (!(scale > 0)) return view
  return clampView(image, { zoom: view.zoom, cx: view.cx - dx / scale, cy: view.cy - dy / scale }, min)
}

/**
 * Changes the zoom keeping the photo point under `anchor` where it was (the
 * pointer, the pinch midpoint). `anchor` is in screen pixels, measured from the
 * centre of the stage; (0, 0) zooms around the centre of the frame.
 */
export function zoomAround(image: Size, view: CropView, nextZoom: number, anchor: Point, stageSide: number, min = 1): CropView {
  if (!hasArea(image)) return view
  const zoom = clamp(nextZoom, min, MAX_ZOOM)
  const before = screenScale(image, view.zoom, stageSide)
  const after = screenScale(image, zoom, stageSide)
  const pointX = view.cx + anchor.x / before
  const pointY = view.cy + anchor.y / before
  return clampView(image, { zoom, cx: pointX - anchor.x / after, cy: pointY - anchor.y / after }, min)
}

/** The zoom factor for one mouse wheel tick. Wheels that count in lines or pages are converted to pixels first. */
export function wheelFactor(deltaY: number, deltaMode = 0): number {
  const pixels = deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 100 : deltaY
  return Math.exp(-clamp(pixels, -240, 240) * 0.0015)
}

/** The zoom for a two-finger pinch: it follows how far the fingers moved apart or together. */
export function pinchZoom(startZoom: number, startDistance: number, distance: number): number {
  return startDistance > 0 ? (startZoom * distance) / startDistance : startZoom
}

/** The distance, in screen pixels, that an arrow key moves the photo. Shift makes it bigger. */
export function keyboardStep(stageSide: number, big: boolean): number {
  return stageSide * FRAME_RATIO * (big ? 0.1 : 0.02)
}

/**
 * Turns the photo a quarter turn and moves the view with it, so the same part of
 * the photo stays under the frame. `1` is clockwise, `-1` counter-clockwise.
 * The zoom does not change: the shorter side of the photo is the same after the turn.
 */
export function rotateView(image: Size, view: CropView, direction: 1 | -1 = 1): { image: Size; view: CropView } {
  const turned: Size = { width: image.height, height: image.width }
  const next: CropView =
    direction === 1
      ? { zoom: view.zoom, cx: image.height - view.cy, cy: view.cx }
      : { zoom: view.zoom, cx: view.cy, cy: image.width - view.cx }
  return { image: turned, view: next }
}

/** The framed part of the photo, in photo pixels. With a zoom below 1 it goes past the edges of the photo. */
export function cropRect(image: Size, view: CropView): CropRect {
  const size = frameSide(image, view.zoom)
  return { x: view.cx - size / 2, y: view.cy - size / 2, size }
}

/**
 * Where to draw the whole photo on a square canvas of `output` pixels so that
 * the framed part fills it. This is the argument list of `drawImage(photo, dx, dy, dw, dh)`.
 * Drawing the whole photo, and not a slice of it, is what lets the leftover
 * space stay transparent when the zoom is below 1.
 */
export function drawParams(image: Size, rect: CropRect, output: number): DrawParams {
  const scale = output / rect.size
  return { dx: -rect.x * scale, dy: -rect.y * scale, dw: image.width * scale, dh: image.height * scale }
}

/** The size a photo is reduced to when its longer side passes `maxSide` (it never grows). */
export function reducedSize(image: Size, maxSide = MAX_SOURCE_SIDE): Size {
  const factor = Math.min(1, maxSide / Math.max(image.width, image.height, 1))
  return { width: Math.max(1, Math.round(image.width * factor)), height: Math.max(1, Math.round(image.height * factor)) }
}

/** The file type of the result. PNG keeps the transparent leftovers of `contain`; JPEG is lighter for photos. */
export function outputType(fit: CropFit): 'image/png' | 'image/jpeg' {
  return fit === 'contain' ? 'image/png' : 'image/jpeg'
}

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/** What is wrong with a chosen file, or `null` when it can be opened. */
export function fileProblem(file: { type: string; size: number }, maxMegabytes: number): 'type' | 'size' | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'type'
  if (file.size > maxMegabytes * 1024 * 1024) return 'size'
  return null
}

/** The zoom as a whole percentage for the readout: 1.25 becomes 125. */
export function zoomPercent(zoom: number): number {
  return Math.round(zoom * 100)
}
