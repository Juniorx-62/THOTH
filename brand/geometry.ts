/**
 * THOTH — mark geometry (single source of truth).
 *
 * Every logo file in /brand/logo and the <ThothSymbol/> / <ThothLogo/> React
 * components are generated from these paths. Coordinates live on a 28-unit
 * grid.
 *
 * "Lua e amostra": a large crescent and a diamond sitting in its bite.
 * The crescent is the moon of Thoth, keeper of time and measure, and its
 * long curve echoes the ibis beak, without drawing a bird. The diamond is the
 * sample of a laboratory: the unit of an interface, a pixel turned on its
 * corner. One neutral shape and one coloured shape, built from two circular
 * arcs and four straight lines, so it holds at 16 px.
 */

/** Symbol viewBox: 28 × 28. */
export const SYMBOL_VIEWBOX = '0 0 28 28'

/** The crescent: circle r12.5 at (14,14) minus circle r10.2 at (19.5,8.5). */
export const MARK_BODY_PATH = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'

/** The sample: a diamond of half-diagonal 4.4 centred in the bite. */
export const MARK_ACCENT_PATH = 'M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z'

/** Favicon-optimised symbol (16–32 px): heavier crescent, larger diamond. */
export const MARK_BODY_PATH_SMALL = 'M13.24 1.22A13 13 0 1 0 26.98 14.96A9.8 9.8 0 0 1 13.24 1.22Z'
export const MARK_ACCENT_PATH_SMALL = 'M19.8 3.4L24.6 8.2L19.8 13L15 8.2Z'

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
