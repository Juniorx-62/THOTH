/**
 * QR code encoder, pure and dependency free (no DOM, no React).
 *
 * - Byte mode with UTF-8 text.
 * - Error correction levels L, M, Q and H.
 * - Versions 1 to 40 (21 to 177 modules per side). The largest text that fits
 *   (version 40) is 2953 bytes at L, 2331 at M, 1663 at Q and 1273 at H. Above
 *   that, `encodeQr` throws a `QrTooLongError` and nothing is drawn.
 * - The 8 mask patterns, picked by the penalty score of ISO/IEC 18004
 *   (rules N1 to N4). A mask can also be forced with `options.mask`.
 *
 * Coordinates: `x` is the column and `y` is the row, both from 0. A module
 * is dark when `modules[y * size + x] === 1`.
 */

export type QrLevel = 'L' | 'M' | 'Q' | 'H'

export const QR_LEVELS: readonly QrLevel[] = ['L', 'M', 'Q', 'H']
export const QR_MIN_VERSION = 1
export const QR_MAX_VERSION = 40

export interface QrMatrix {
  /** Modules per side: `17 + 4 * version`. */
  size: number
  version: number
  level: QrLevel
  /** The mask pattern (0 to 7) that was applied. */
  mask: number
  /** One byte per module, row by row. 1 is dark, 0 is light. */
  modules: Uint8Array
}

export interface QrOptions {
  /** Error correction level. Default `M`. */
  level?: QrLevel
  /** Smallest version to use (1 to 40). A bigger version only adds padding. Default 1. */
  minVersion?: number
  /** Forces one mask pattern (0 to 7) instead of picking the best by penalty. */
  mask?: number
}

/** Thrown when the text does not fit in version 40 at the chosen level. */
export class QrTooLongError extends Error {
  readonly bytes: number
  readonly capacity: number
  constructor(bytes: number, capacity: number, level: QrLevel) {
    super(`Text of ${bytes} bytes does not fit: version 40 at level ${level} holds ${capacity} bytes.`)
    this.name = 'QrTooLongError'
    this.bytes = bytes
    this.capacity = capacity
  }
}

// ---------------------------------------------------------------------------
// Tables (ISO/IEC 18004, tables 7 to 9). Index 0 is unused so the index is the version.
// ---------------------------------------------------------------------------

/** Error correction codewords in each block. */
const EC_PER_BLOCK: Record<QrLevel, readonly number[]> = {
  L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
}

/** Number of blocks. Block sizes differ by one codeword at most, so this is enough to split the data. */
const BLOCKS: Record<QrLevel, readonly number[]> = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
}

/** The two bits of the format information that name the level. */
const FORMAT_BITS: Record<QrLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

const sizeOf = (version: number) => 17 + 4 * version

/** Centres of the alignment patterns along one axis. */
function alignmentCentres(version: number): number[] {
  if (version === 1) return []
  const count = Math.floor(version / 7) + 2
  const size = sizeOf(version)
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2
  const centres = [6]
  for (let p = size - 7; centres.length < count; p -= step) centres.splice(1, 0, p)
  return centres
}

/**
 * Centre module `[x, y]` of each small alignment square of a symbol of `size`
 * modules per side (the three that would touch the big corner squares are left out).
 * Useful to draw the code in your own style.
 */
export function qrAlignmentPatterns(size: number): [number, number][] {
  const version = (size - 17) / 4
  if (!Number.isInteger(version) || version < 2) return []
  const centres = alignmentCentres(version)
  const last = centres.length - 1
  return centres.flatMap((y, i) =>
    centres.flatMap((x, j): [number, number][] => ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0) ? [] : [[x, y]])),
  )
}

/** Codewords (8 bits each) of a version, data and error correction together. */
function totalCodewords(version: number): number {
  let modules = (16 * version + 128) * version + 64
  if (version >= 2) {
    const count = Math.floor(version / 7) + 2
    modules -= (25 * count - 10) * count - 55
    if (version >= 7) modules -= 36
  }
  return Math.floor(modules / 8)
}

function dataCodewords(version: number, level: QrLevel): number {
  return totalCodewords(version) - EC_PER_BLOCK[level][version]! * BLOCKS[level][version]!
}

const countBits = (version: number) => (version < 10 ? 8 : 16)

/** How many bytes of text fit in a version at a level (byte mode). */
export function qrCapacity(version: number, level: QrLevel): number {
  return Math.floor((dataCodewords(version, level) * 8 - 4 - countBits(version)) / 8)
}

/** Length of the text in UTF-8 bytes, which is what the QR code actually stores. */
export function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length
}

// ---------------------------------------------------------------------------
// Reed-Solomon over GF(256), polynomial 0x11D
// ---------------------------------------------------------------------------

const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)
{
  let x = 1
  for (let i = 0; i < 255; i++) {
    EXP[i] = x
    LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]!
}

const gfMul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a]! + LOG[b]!]!)

const generators = new Map<number, Uint8Array>()
/** Generator polynomial of the given degree, highest term first and without the leading 1. */
function generator(degree: number): Uint8Array {
  const cached = generators.get(degree)
  if (cached) return cached
  const poly = new Uint8Array(degree)
  poly[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      poly[j] = gfMul(poly[j]!, root)
      if (j + 1 < degree) poly[j]! ^= poly[j + 1]!
    }
    root = gfMul(root, 2)
  }
  generators.set(degree, poly)
  return poly
}

/** Error correction codewords of one block of data. */
function remainder(data: Uint8Array, degree: number): Uint8Array {
  const gen = generator(degree)
  const result = new Uint8Array(degree)
  for (const byte of data) {
    const factor = byte ^ result[0]!
    result.copyWithin(0, 1)
    result[degree - 1] = 0
    for (let i = 0; i < degree; i++) result[i]! ^= gfMul(gen[i]!, factor)
  }
  return result
}

// ---------------------------------------------------------------------------
// Data: bit stream, padding, blocks and interleaving
// ---------------------------------------------------------------------------

function buildDataCodewords(bytes: Uint8Array, version: number, capacity: number): Uint8Array {
  const bits: number[] = []
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
  }
  push(0b0100, 4) // byte mode
  push(bytes.length, countBits(version))
  for (const byte of bytes) push(byte, 8)
  push(0, Math.min(4, capacity * 8 - bits.length)) // terminator
  while (bits.length % 8 !== 0) bits.push(0)
  const out = new Uint8Array(capacity)
  for (let i = 0; i < bits.length; i++) out[i >> 3]! |= bits[i]! << (7 - (i & 7))
  for (let i = bits.length >> 3, pad = 0xec; i < capacity; i++, pad ^= 0xec ^ 0x11) out[i] = pad
  return out
}

/** How the codewords of a version are split in blocks: data and error correction codewords of each one. */
export function qrBlocks(version: number, level: QrLevel): { data: number; ec: number }[] {
  const blocks = BLOCKS[level][version]!
  const ec = EC_PER_BLOCK[level][version]!
  const total = totalCodewords(version)
  const shortBlocks = blocks - (total % blocks)
  const shortLength = Math.floor(total / blocks)
  return Array.from({ length: blocks }, (_, b) => ({ data: shortLength - ec + (b < shortBlocks ? 0 : 1), ec }))
}

function interleave(data: Uint8Array, version: number, level: QrLevel): Uint8Array {
  const blocks = BLOCKS[level][version]!
  const ec = EC_PER_BLOCK[level][version]!
  const total = totalCodewords(version)
  const shortBlocks = blocks - (total % blocks)
  const shortLength = Math.floor(total / blocks) // data and error correction
  const parts: { data: Uint8Array; ec: Uint8Array }[] = []
  for (let b = 0, offset = 0; b < blocks; b++) {
    const length = shortLength - ec + (b < shortBlocks ? 0 : 1)
    const chunk = data.subarray(offset, offset + length)
    offset += length
    parts.push({ data: chunk, ec: remainder(chunk, ec) })
  }
  const out = new Uint8Array(total)
  let n = 0
  for (let i = 0; i < shortLength - ec + 1; i++) {
    for (const part of parts) if (i < part.data.length) out[n++] = part.data[i]!
  }
  for (let i = 0; i < ec; i++) for (const part of parts) out[n++] = part.ec[i]!
  return out
}

// ---------------------------------------------------------------------------
// Matrix
// ---------------------------------------------------------------------------

/** Squares that follow the mask rule `mask` flip the data module under them. */
function inverts(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0: return (x + y) % 2 === 0
    case 1: return y % 2 === 0
    case 2: return x % 3 === 0
    case 3: return (x + y) % 3 === 0
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6: return ((((x * y) % 2) + ((x * y) % 3)) % 2) === 0
    default: return ((((x + y) % 2) + ((x * y) % 3)) % 2) === 0
  }
}

/** Fixed patterns of a version: which modules are not data, and the dark ones among them. */
function functionPatterns(version: number) {
  const size = sizeOf(version)
  const dark = new Uint8Array(size * size)
  const fixed = new Uint8Array(size * size)
  const set = (x: number, y: number, value: boolean | number) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    fixed[y * size + x] = 1
    dark[y * size + x] = value ? 1 : 0
  }
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        set(cx + dx, cy + dy, dist !== 2 && dist !== 4)
      }
    }
  }
  finder(3, 3)
  finder(size - 4, 3)
  finder(3, size - 4)
  const centres = alignmentCentres(version)
  const last = centres.length - 1
  centres.forEach((cy, i) => {
    centres.forEach((cx, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    })
  })
  // Reserve the format information (written per mask) and write the version information.
  for (let i = 0; i < 9; i++) {
    if (i === 6) continue // the timing pattern runs through here
    set(8, i, 0)
    set(i, 8, 0)
  }
  for (let i = 0; i < 8; i++) {
    set(size - 1 - i, 8, 0)
    set(8, size - 1 - i, 0)
  }
  set(8, size - 8, 1) // the module that is always dark
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const bit = (bits >>> i) & 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      set(a, b, bit)
      set(b, a, bit)
    }
  }
  return { dark, fixed }
}

/** Which modules of a version are fixed patterns (corners, timing, alignment, format and version areas) instead of data. 1 is fixed. */
export function qrFunctionModules(version: number): Uint8Array {
  return functionPatterns(version).fixed
}

function writeFormat(modules: Uint8Array, size: number, level: QrLevel, mask: number) {
  const data = (FORMAT_BITS[level] << 3) | mask
  let rem = data
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  const bits = ((data << 10) | rem) ^ 0x5412
  const bit = (i: number) => (bits >>> i) & 1
  const put = (x: number, y: number, value: number) => { modules[y * size + x] = value }
  for (let i = 0; i <= 5; i++) put(8, i, bit(i))
  put(8, 7, bit(6))
  put(8, 8, bit(7))
  put(7, 8, bit(8))
  for (let i = 9; i < 15; i++) put(14 - i, 8, bit(i))
  for (let i = 0; i < 8; i++) put(size - 1 - i, 8, bit(i))
  for (let i = 8; i < 15; i++) put(8, size - 15 + i, bit(i))
  put(8, size - 8, 1)
}

/** Penalty score of ISO/IEC 18004, 7.8.3: the lower, the easier to read. */
export function qrPenalty(modules: Uint8Array, size: number): number {
  let score = 0
  const at = (x: number, y: number) => modules[y * size + x]!
  // N1: runs of five or more equal modules in a row or column.
  // N3: the 1:1:3:1:1 pattern with four light modules on one side (the edge counts as light).
  for (const horizontal of [true, false]) {
    for (let a = 0; a < size; a++) {
      let run = 1
      let history = 0 // last 11 modules as bits, light before the first one
      for (let b = 0; b < size + 4; b++) {
        const value = b < size ? (horizontal ? at(b, a) : at(a, b)) : 0
        if (b > 0 && b < size) {
          const before = horizontal ? at(b - 1, a) : at(a, b - 1)
          if (value === before) {
            run++
            if (run === 5) score += 3
            else if (run > 5) score += 1
          } else run = 1
        }
        history = ((history << 1) | value) & 0x7ff
        if (b >= 6 && (history === 0b10111010000 || history === 0b00001011101)) score += 40
      }
    }
  }
  // N2: blocks of 2 x 2 equal modules.
  let dark = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = at(x, y)
      dark += v
      if (x + 1 < size && y + 1 < size && v === at(x + 1, y) && v === at(x, y + 1) && v === at(x + 1, y + 1)) score += 3
    }
  }
  // N4: balance between dark and light, in steps of 5%.
  const total = size * size
  score += Math.max(0, Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
  return score
}

/**
 * Encodes the text as a QR code matrix.
 * Throws `QrTooLongError` when it does not fit in version 40 at the level.
 */
export function encodeQr(text: string, options: QrOptions = {}): QrMatrix {
  const level = options.level ?? 'M'
  const bytes = new TextEncoder().encode(text)
  const first = Math.min(QR_MAX_VERSION, Math.max(QR_MIN_VERSION, Math.floor(options.minVersion ?? 1)))
  let version = first
  while (version <= QR_MAX_VERSION && bytes.length > qrCapacity(version, level)) version++
  if (version > QR_MAX_VERSION) throw new QrTooLongError(bytes.length, qrCapacity(QR_MAX_VERSION, level), level)

  const size = sizeOf(version)
  const codewords = interleave(buildDataCodewords(bytes, version, dataCodewords(version, level)), version, level)
  const { dark, fixed } = functionPatterns(version)

  // Data modules, zig-zag from the bottom right, two columns at a time, skipping the vertical timing column.
  const data = Uint8Array.from(dark)
  let bit = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++) {
      const upward = ((right + 1) & 2) === 0
      const y = upward ? size - 1 - step : step
      for (let j = 0; j < 2; j++) {
        const x = right - j
        if (fixed[y * size + x] || bit >= codewords.length * 8) continue
        data[y * size + x] = (codewords[bit >> 3]! >>> (7 - (bit & 7))) & 1
        bit++
      }
    }
  }

  const masks = options.mask === undefined ? [0, 1, 2, 3, 4, 5, 6, 7] : [options.mask & 7]
  let best: Uint8Array | null = null
  let bestMask = 0
  let bestScore = Infinity
  for (const mask of masks) {
    const modules = Uint8Array.from(data)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!fixed[y * size + x] && inverts(mask, x, y)) modules[y * size + x]! ^= 1
      }
    }
    writeFormat(modules, size, level, mask)
    const score = masks.length === 1 ? 0 : qrPenalty(modules, size)
    if (score < bestScore) {
      best = modules
      bestMask = mask
      bestScore = score
    }
  }
  return { size, version, level, mask: bestMask, modules: best! }
}
