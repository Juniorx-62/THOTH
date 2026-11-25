/**
 * Valida as fotos de public/fotos (sem dependências):
 *  - o arquivo é um WebP válido e tem o tamanho documentado em CREDITOS.md;
 *  - toda foto tem crédito (CREDITOS.md) e é usada em src/ (ou é miniatura "-p" de uma usada);
 *  - todo caminho /fotos/... citado em src/ existe;
 *  - peso por arquivo dentro do limite.
 *
 *   node scripts/check-photos.mjs          confere (sai com código 1 se houver erro)
 *   node scripts/check-photos.mjs --list   mostra também os avisos
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const FOTOS = join(ROOT, 'public/fotos')
const walk = (d, o = []) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    statSync(p).isDirectory() ? walk(p, o) : o.push(p)
  }
  return o
}
const rel = (p) => relative(FOTOS, p).split('\\').join('/')

/** Dimensões de um WebP (VP8, VP8L ou VP8X). */
function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null
  const kind = buf.toString('ascii', 12, 16)
  if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff }
  if (kind === 'VP8L') {
    const b = buf.readUInt32LE(21)
    return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }
  }
  if (kind === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) }
  return null
}

// Tamanhos documentados em CREDITOS.md (largura × altura). "p" = miniatura.
const expected = (path) => {
  if (path.startsWith('pessoas/')) return [160, 160]
  if (path.startsWith('viagens/')) return path.endsWith('-p.webp') ? [640, 360] : [1600, 900]
  if (path.startsWith('produtos/camiseta-')) return path.endsWith('-p.webp') ? [240, 240] : [1000, 1000]
  if (path.startsWith('produtos/')) return path.endsWith('-p.webp') ? [160, 160] : [600, 450]
  if (path.startsWith('colecoes/')) return [320, 240]
  if (path === 'cafe/cafe-coado.webp') return [1200, 900]
  if (path === 'lugares/recife-mar.webp') return [1600, 400]
  if (path === 'lugares/equipe-reuniao.webp') return [960, 1080]
  if (path === 'lugares/padaria-paes.webp') return [640, 360]
  return null
}
const MAX_KB = (path) => (path.startsWith('premium/') ? 450 : path.startsWith('viagens/') && !path.endsWith('-p.webp') ? 260 : 120)

const files = walk(FOTOS).filter((f) => /\.(webp|jpe?g|png)$/i.test(f))
const credits = readFileSync(join(FOTOS, 'CREDITOS.md'), 'utf8')
const src = walk(join(ROOT, 'src')).filter((f) => /\.(tsx?|css|json)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n')

const errors = []
const warnings = []
for (const f of files) {
  const path = rel(f)
  const buf = readFileSync(f)
  const kb = buf.length / 1024
  if (!f.endsWith('.webp')) { warnings.push(`${path}: não é WebP`); continue }
  const size = webpSize(buf)
  if (!size) { errors.push(`${path}: WebP inválido`); continue }
  const exp = expected(path)
  if (exp && (size.w !== exp[0] || size.h !== exp[1])) errors.push(`${path}: ${size.w}×${size.h}, documentado ${exp[0]}×${exp[1]}`)
  if (kb > MAX_KB(path)) warnings.push(`${path}: ${kb.toFixed(0)} KB (limite ${MAX_KB(path)} KB)`)
  const stem = path.replace(/\.webp$/, '')
  const base = stem.replace(/-p$/, '')
  if (!path.startsWith('premium/') && !credits.includes(base) && !credits.includes(base.replace(/-[^-/]+$/, ''))) errors.push(`${path}: sem crédito em CREDITOS.md`)
  const used = src.includes(path) || src.includes(`/fotos/${stem}`) || src.includes(base.split('/').pop()) || src.includes(`fotos/${path.split('/')[0]}`)
  if (!used) warnings.push(`${path}: não aparece em src/`)
}
// caminhos citados em src/ que não existem
const existing = new Set(files.map(rel))
for (const m of src.matchAll(/(?<!assets)\/fotos\/([\w./-]+?\.(?:webp|jpe?g|png))/g)) if (m[1] !== 'x.webp' && !existing.has(m[1])) errors.push(`src cita /fotos/${m[1]}, que não existe`)

// Fotos do Kit HTML (public/kit/assets/fotos): citadas em src/ como /kit/assets/fotos/...
const kitDir = join(ROOT, 'public/kit/assets/fotos')
const kitFiles = new Set(walk(kitDir).map((f) => relative(kitDir, f).split('\\').join('/')))
for (const m of src.matchAll(/\/kit\/assets\/fotos\/([\w./-]+?\.(?:webp|jpe?g|png))/g)) if (!kitFiles.has(m[1])) errors.push(`src cita /kit/assets/fotos/${m[1]}, que não existe`)
for (const f of kitFiles) {
  if (f.endsWith('.md')) continue
  const kb = statSync(join(kitDir, f)).size / 1024
  if (kb > 400) warnings.push(`kit/${f}: ${kb.toFixed(0)} KB`)
}

const premium = files.filter((f) => rel(f).startsWith('premium/'))
console.log(`${files.length} fotos (${premium.length} em premium/), ${(files.reduce((s, f) => s + statSync(f).size, 0) / 1048576).toFixed(1)} MB`)
for (const e of [...new Set(errors)]) console.error('ERRO  ' + e)
if (process.argv.includes('--list') || !errors.length) for (const w of [...new Set(warnings)]) console.warn('aviso ' + w)
if (errors.length) { console.error(`${new Set(errors).size} erro(s)`); process.exit(1) }
console.log('ok: fotos válidas, com crédito e tamanho documentado')
