/**
 * THOTH — mark geometry (single source of truth).
 *
 * Every logo file in /brand/logo and the <ThothSymbol/> / <ThothLogo/> React
 * components are generated from these paths. Coordinates live on a 28-unit
 * grid.
 *
 * The mark is a "T" cut like a reed pen: a flat crossbar over a stem whose
 * foot is bevelled at 45°. The triangle that the cut removes is set aside in
 * the accent colour: the chip of a pen being shaped, the pixel of a lab
 * sample. Drawn only with straight lines, so it holds at 16 px.
 */

/** Symbol viewBox: 28 × 28. */
export const SYMBOL_VIEWBOX = '0 0 28 28'

/** The T: crossbar 22 × 5, stem 5 wide, foot bevelled. Spans 3–25 on both axes' centre. */
export const MARK_BODY_PATH = 'M3 4H25V9H16.5V19L11.5 24V9H3Z'

/** The chip: the triangle the bevel removes, moved 7 digits to the right. */
export const MARK_ACCENT_PATH = 'M23.5 19V24H18.5Z'

/** Favicon-optimised symbol (16–32 px): heavier crossbar and stem, larger chip. */
export const MARK_BODY_PATH_SMALL = 'M2 3H26V9.5H17V19.5L11 25.5V9.5H2Z'
export const MARK_ACCENT_PATH_SMALL = 'M24.5 19.5V25.5H18.5Z'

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
