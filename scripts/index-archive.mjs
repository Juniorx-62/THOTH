/**
 * Gera src/features/recovery/archive-index.generated.ts a partir de archive/recuperados.
 * Só metadados (caminho, nome, grupo, commit, data): o código arquivado NUNCA entra no bundle.
 *   npm run recovery:index
 */
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = join(ROOT, 'archive/recuperados')
const walk = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p, o) : o.push(p) } return o }
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
const entries = []
for (const folder of readdirSync(BASE).sort()) {
  const m = /^([0-9a-f]+)-(\d{4}-\d{2}-\d{2})$/.exec(folder)
  if (!m) continue
  for (const file of walk(join(BASE, folder))) {
    const path = file.slice(join(BASE, folder).length + 1).split(String.fromCharCode(92)).join('/')
    const base = path.split('/').pop().replace(/\.(tsx|ts)$/, '')
    const group = path.includes('/sites/') ? 'Modelos de site' : path.includes('/sources/') ? 'Fontes do catálogo' : path.includes('/animations/') ? 'Animações' : 'Outros'
    entries.push({ id: `${m[1]}:${path}`, name: kebab(base), group, commit: m[1], date: m[2], path, bytes: statSync(file).size })
  }
}
const out = join(ROOT, 'src/features/recovery/archive-index.generated.ts')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, `// Gerado por scripts/index-archive.mjs: não edite à mão.\nexport interface ArchivedPiece { id: string; name: string; group: string; commit: string; date: string; path: string; bytes: number }\nexport const archivedPieces: ArchivedPiece[] = ${JSON.stringify(entries, null, 2)}\n`)
console.log(`${entries.length} peças indexadas`)
