import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  QR_LEVELS,
  QrTooLongError,
  encodeQr,
  qrAlignmentPatterns,
  qrBlocks,
  qrCapacity,
  qrFunctionModules,
  qrPenalty,
  utf8Length,
  type QrLevel,
  type QrMatrix,
} from './qr-encoder'

/**
 * Three codes frozen as data. They were made by the qrcode-generator library 2.0.4 (MIT), with its UTF-8 text
 * mode, and they prove that this encoder writes the same modules. The matrix is row by row, 4 modules per hex
 * digit, the first module in the highest bit (the last digit is padded with zeros).
 * The same comparison was run beyond these three: 48 texts x levels, and the limit of every version, 1 to 40,
 * at the 4 levels (320 codes). All equal.
 */
const FROZEN = [
  {
    name: 'Oi, um código mínimo (versão 1)',
    text: 'Oi',
    level: 'Q',
    version: 1,
    /** The mask the reference library picked (its own penalty rule, which differs from the standard's). */
    referenceMask: 2,
    /** The mask this encoder picks with the penalty of ISO/IEC 18004. */
    isoMask: 6,
    hex: 'fecbfc13506e9abb7475dba82ec17d07faafe000007f2989cf485abb3d89d374fa4b804323faec505bc9baa925d5492ebd3905434fe54f0',
  },
  {
    name: 'Um link curto no nível H (versão 3)',
    text: 'https://thoth.dev/qr',
    level: 'H',
    version: 3,
    referenceMask: 4,
    isoMask: 4,
    hex: 'fe5473fc1482506e91debb745665dba7502ec14cdd07faaaafe0131c000f5fa3140598fce7e1432ac049c9b7b2e794e8c9a156fd929a7fbad96b1b5d5c0d249cb54999a46251bab0bfa3f6fd00665457fbce6a305c531bba991f95d36709ae9647170422cebfe21ba90',
  },
  {
    name: 'Texto com acento, cedilha e emoji (versão 8, com a informação de versão)',
    text: 'Olá, João! Café às 15h ☕ na rua São José, em Campinas. Traga o ingresso.',
    level: 'H',
    version: 8,
    referenceMask: 2,
    isoMask: 4,
    hex: 'fe9095edd8bfc159460455d06ea4b7b8b06bb7433579aba5dba5603f4942ec14b051bc7107faaaaaaaaafe01d54c6356003ad04be70df38adb6756e0fd3ba45d6ddcb62a86b543a8e92667516b59b133abd62d50032cae33f879ac1199971db642d09ae9c4cbfeced49d43219e3d1bc47622d790f83d6d06d4452b624cabbabee8273efe42e9e63fe12fababe73139945221115af1caaa09aec473171c86c723e1d4fd9bff2498464c1800e134c53b122897a83e31b1a3a09f2e51413cb6495061248c33ab6683e9c9ccea22641b488a09e60b4ef4dd7e8639ba52312a21eed80382e9e0a66de86ab11ad0a141f524e014868d8051e3bc03fd1ffe80545b14e6c57f9f35a882eb704576c718d15bae603ee9efcdd7adaefefd4eeb2c7629e19f04bcbe71c3e5fe01d3924f558',
  },
] as const

const toHex = (modules: Uint8Array) => {
  let out = ''
  for (let i = 0; i < modules.length; i += 4) {
    out += ((modules[i]! << 3) | ((modules[i + 1] ?? 0) << 2) | ((modules[i + 2] ?? 0) << 1) | (modules[i + 3] ?? 0)).toString(16)
  }
  return out
}

for (const frozen of FROZEN) {
  test(`igual ao código de referência: ${frozen.name}`, () => {
    const matrix = encodeQr(frozen.text, { level: frozen.level, mask: frozen.referenceMask })
    assert.equal(matrix.version, frozen.version)
    assert.equal(matrix.size, 17 + 4 * frozen.version)
    assert.equal(toHex(matrix.modules), frozen.hex)
  })

  test(`a máscara escolhida pela penalidade da norma é a de menor pontuação: ${frozen.name}`, () => {
    const free = encodeQr(frozen.text, { level: frozen.level })
    assert.equal(free.mask, frozen.isoMask)
    const scores = Array.from({ length: 8 }, (_, mask) => qrPenalty(encodeQr(frozen.text, { level: frozen.level, mask }).modules, free.size))
    assert.equal(scores.indexOf(Math.min(...scores)), free.mask, 'em caso de empate, vale a primeira máscara')
  })
}

test('a capacidade em bytes bate com a tabela da norma', () => {
  assert.deepEqual(QR_LEVELS.map((level) => qrCapacity(1, level)), [17, 14, 11, 7])
  assert.deepEqual(QR_LEVELS.map((level) => qrCapacity(40, level)), [2953, 2331, 1663, 1273])
})

test('texto grande demais falha com um erro que diz o limite, e o limite exato cabe', () => {
  for (const level of QR_LEVELS) {
    const limit = qrCapacity(40, level)
    assert.equal(encodeQr('a'.repeat(limit), { level }).version, 40)
    assert.throws(
      () => encodeQr('a'.repeat(limit + 1), { level }),
      (error: unknown) => error instanceof QrTooLongError && error.capacity === limit && error.bytes === limit + 1,
    )
  }
})

test('o texto é guardado em UTF-8: acento, cedilha e emoji ocupam mais de um byte', () => {
  assert.equal(utf8Length('abc'), 3)
  assert.equal(utf8Length('é'), 2)
  assert.equal(utf8Length('☕'), 3)
  assert.equal(utf8Length('🌙'), 4)
})

test('a versão mínima só acrescenta enchimento, e o texto vazio também vira um código', () => {
  assert.equal(encodeQr('Oi', { level: 'Q' }).version, 1)
  assert.equal(encodeQr('Oi', { level: 'Q', minVersion: 6 }).size, 41)
  assert.equal(encodeQr('', { level: 'L' }).version, 1)
  assert.equal(encodeQr('a'.repeat(110), { level: 'L', minVersion: 2 }).version, 6)
})

test('os quadrados de alinhamento ficam onde a norma manda', () => {
  const axes = (version: number) => [...new Set(qrAlignmentPatterns(17 + 4 * version).map(([x]) => x))].sort((a, b) => a - b)
  assert.deepEqual(axes(1), [])
  assert.deepEqual(axes(2), [18]) // os outros três cruzamentos caem nos quadrados dos cantos
  assert.deepEqual(axes(7), [6, 22, 38])
  assert.deepEqual(axes(14), [6, 26, 46, 66])
  assert.deepEqual(axes(32), [6, 34, 60, 86, 112, 138])
  assert.deepEqual(axes(40), [6, 30, 58, 86, 114, 142, 170])
})

test('os padrões fixos estão no lugar: cantos, trilhas de temporização e o módulo escuro', () => {
  const m = encodeQr('THOTH', { level: 'H', minVersion: 7 })
  const at = (x: number, y: number) => m.modules[y * m.size + x]
  for (const [cx, cy] of [[0, 0], [m.size - 7, 0], [0, m.size - 7]] as const) {
    assert.deepEqual([at(cx, cy), at(cx + 1, cy + 1), at(cx + 3, cy + 3), at(cx + 6, cy + 6)], [1, 0, 1, 1])
  }
  for (let i = 8; i < m.size - 8; i++) {
    assert.equal(at(i, 6), i % 2 === 0 ? 1 : 0, `temporização em ${i},6`)
    assert.equal(at(6, i), i % 2 === 0 ? 1 : 0, `temporização em 6,${i}`)
  }
  assert.equal(at(8, m.size - 8), 1)
})

/* ---- Leitura de volta, sem usar o código que escreve: vários textos, todos os níveis e todas as versões ---- */

const GF_EXP: number[] = []
const GF_LOG: number[] = []
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x
  GF_LOG[x] = i
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0)
}
const gfMul = (a: number, b: number) => (a && b ? GF_EXP[(GF_LOG[a]! + GF_LOG[b]!) % 255]! : 0)

/** A valid format word: level and mask, five bits, with their BCH(15,5) check made by long division. */
function formatWord(level: QrLevel, mask: number): number {
  const data = ({ L: 1, M: 0, Q: 3, H: 2 } as const)[level] * 8 + mask
  let rest = data << 10
  for (let bit = 14; bit >= 10; bit--) if (rest & (1 << bit)) rest ^= 0x537 << (bit - 10)
  return ((data << 10) | rest) ^ 0x5412
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => ((((x + y) % 2) + ((x * y) % 3)) % 2) === 0,
]

/** Reads a matrix back: format, unmasking, blocks, error check and the text. */
function read(matrix: QrMatrix): { text: string; level: QrLevel; mask: number } {
  const { size, version, modules } = matrix
  const at = (x: number, y: number) => modules[y * size + x]!
  // The two copies of the format information must agree and be a valid word.
  const copyA = [0, 1, 2, 3, 4, 5].map((i) => at(8, i)).concat([at(8, 7), at(8, 8), at(7, 8)], [5, 4, 3, 2, 1, 0].map((x) => at(x, 8)))
  const copyB = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(size - 1 - i, 8)).concat([0, 1, 2, 3, 4, 5, 6].map((i) => at(8, size - 7 + i)))
  const wordOf = (bits: number[]) => bits.reduce((acc, bit, i) => acc | (bit << i), 0)
  const word = wordOf(copyA)
  assert.equal(wordOf(copyB), word, 'as duas cópias da informação de formato são iguais')
  const found = QR_LEVELS.flatMap((level) => [0, 1, 2, 3, 4, 5, 6, 7].map((mask) => ({ level, mask }))).find((c) => formatWord(c.level, c.mask) === word)
  assert.ok(found, 'a informação de formato é uma palavra válida')

  // The data modules, in the zig-zag order, with the mask taken off.
  const fixed = qrFunctionModules(version)
  const bits: number[] = []
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - step : step
      for (const x of [right, right - 1]) {
        if (!fixed[y * size + x]) bits.push(at(x, y) ^ (MASKS[found.mask]!(x, y) ? 1 : 0))
      }
    }
  }
  const codewords = Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => (a << 1) | b, 0))

  // Undo the interleaving: data first, round by round, then the error correction.
  const layout = qrBlocks(version, found.level)
  const blocks = layout.map(() => ({ data: [] as number[], ec: [] as number[] }))
  let next = 0
  for (let i = 0; i < Math.max(...layout.map((b) => b.data)); i++) layout.forEach((b, j) => { if (i < b.data) blocks[j]!.data.push(codewords[next++]!) })
  for (let i = 0; i < layout[0]!.ec; i++) blocks.forEach((b) => b.ec.push(codewords[next++]!))
  assert.equal(next, codewords.length, 'todas as palavras do código foram usadas')

  // Error check: each block, read as a polynomial, is zero at the roots of the generator.
  blocks.forEach((block, index) => {
    for (let root = 0; root < layout[0]!.ec; root++) {
      let value = 0
      for (const coefficient of [...block.data, ...block.ec]) value = gfMul(value, GF_EXP[root]!) ^ coefficient
      assert.equal(value, 0, `o bloco ${index} não passa na verificação de erros (raiz ${root})`)
    }
  })

  // The data: mode, length, bytes.
  const payload = blocks.flatMap((b) => b.data).flatMap((byte) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (byte >> (7 - i)) & 1))
  const take = (from: number, length: number) => payload.slice(from, from + length).reduce((a, b) => (a << 1) | b, 0)
  assert.equal(take(0, 4), 0b0100, 'modo byte')
  const countBits = version < 10 ? 8 : 16
  const bytes = Uint8Array.from({ length: take(4, countBits) }, (_, i) => take(4 + countBits + i * 8, 8))
  return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), level: found.level, mask: found.mask }
}

const SAMPLES = [
  'A',
  'https://exemplo.com.br/convite/ana-souza',
  'Olá, João! Café às 15h ☕ 🌙',
  'Rua das Palmeiras, 1234. Tel: (11) 91234-5678. '.repeat(4),
  '0123456789'.repeat(30),
  'x'.repeat(700),
]

test('lê de volta o mesmo texto, com a verificação de erros certa, em todos os níveis', () => {
  const versions = new Set<number>()
  for (const text of SAMPLES) {
    for (const level of QR_LEVELS) {
      const matrix = encodeQr(text, { level })
      const back = read(matrix)
      assert.equal(back.text, text)
      assert.equal(back.level, level)
      assert.equal(back.mask, matrix.mask)
      versions.add(matrix.version)
    }
  }
  assert.ok(versions.size >= 12, `só ${versions.size} versões diferentes foram testadas`)
})

test('lê de volta o limite de cada versão, de 1 a 40, nos 4 níveis', () => {
  for (const level of QR_LEVELS) {
    for (let version = 1; version <= 40; version++) {
      const text = 'é'.repeat(Math.floor(qrCapacity(version, level) / 2))
      const matrix = encodeQr(text, { level })
      assert.equal(matrix.version, version)
      assert.equal(read(matrix).text, text)
    }
  }
})
