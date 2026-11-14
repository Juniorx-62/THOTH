/**
 * THOTH — mark geometry (single source of truth).
 *
 * Every logo file in /brand/logo and the <ThothSymbol/> / <ThothLogo/> React
 * components are generated from these paths. Coordinates live on a 28-unit
 * grid: the Egyptian royal cubit was divided into 28 digits, so one grid unit
 * equals one "digit".
 */

/** Symbol viewBox: one cubit (28 × 28 digits). */
export const SYMBOL_VIEWBOX = '0 0 28 28'

/**
 * The lunar disc — a ring (outer Ø 25, inner Ø 16, stroke 4.5 digits).
 * Even-odd fill.
 */
export const RING_PATH =
  'M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z'

/**
 * The stylus — the crossbar of the Θ drawn as a tapering reed pen / ibis
 * beak. Rooted in the right side of the ring (same 4.5-digit thickness as the
 * ring), it tapers to a point that stops short of the ring, leaving a gap.
 */
export const STYLUS_PATH =
  'M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z'

/** Favicon-optimised symbol (16–32 px): heavier ring and stylus. */
export const RING_PATH_SMALL =
  'M14 1a13 13 0 1 1 0 26a13 13 0 0 1 0-26Zm0 5.2a7.8 7.8 0 1 0 0 15.6a7.8 7.8 0 0 0 0-15.6Z'
export const STYLUS_PATH_SMALL =
  'M24 11.4V16.6H15.2C12.2 16.6 10 17 8.2 17.9C8.9 13.6 11.5 11.4 15.2 11.4Z'

/**
 * Wordmark — geometric capitals drawn on a 20-digit cap height with a
 * 3.2-digit stem. The O is a true circle with 0.6 overshoot and a slightly
 * heavier stroke (3.35) so it reads with the same weight as the stems.
 */
export const WORDMARK_VIEWBOX = '0 -0.6 103.6 21.2'
export const WORDMARK_WIDTH = 103.6
export const WORDMARK_HEIGHT = 21.2

const T = (x: number) => `M${x} 0h17v3.2h-6.9V20h-3.2V3.2H${x}Z`
const H = (x: number) =>
  `M${x} 0h3.2v8.45h10V0h3.2v20h-3.2v-8.45h-10V20H${x}Z`
const O = (cx: number) =>
  `M${cx} -0.6a10.6 10.6 0 1 1 0 21.2a10.6 10.6 0 0 1 0-21.2Zm0 3.35a7.25 7.25 0 1 0 0 14.5a7.25 7.25 0 0 0 0-14.5Z`

/** Letter positions after optical kerning (T·H 3.8, H·O 4.6, O·T 3.4). */
export const WORDMARK_PATHS = [T(0), H(20.8), O(52.4), T(66.4), H(87.2)] as const

export const WORDMARK_PATH = WORDMARK_PATHS.join('')
