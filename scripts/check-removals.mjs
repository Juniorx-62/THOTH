/**
 * Impede exclusões silenciosas no catálogo (docs/recovery e archive/).
 *
 * `docs/recovery/catalogo-snapshot.txt` lista os arquivos de src/catalog conhecidos.
 * Se um deles sumir da árvore, ele precisa estar arquivado em
 * `archive/recuperados/<qualquer pasta>/<mesmo caminho>`; senão a verificação falha.
 *
 *   node scripts/check-removals.mjs          confere
 *   node scripts/check-removals.mjs --write  atualiza o snapshot (arquivos NOVOS entram; nada some sozinho)
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SNAP = join(ROOT, 'docs/recovery/catalogo-snapshot.txt')
const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    statSync(p).isDirectory() ? walk(p, out) : out.push(p)
  }
  return out
}
const rel = (p) => p.slice(ROOT.length + 1).replaceAll(String.fromCharCode(92), '/')
const current = new Set(walk(join(ROOT, 'src/catalog')).map(rel))
const known = existsSync(SNAP) ? readFileSync(SNAP, 'utf8').split(/\r?\n/).filter(Boolean) : []

if (process.argv.includes('--write')) {
  writeFileSync(SNAP, [...new Set([...known, ...current])].sort().join('\n') + '\n')
  console.log(`snapshot: ${new Set([...known, ...current]).size} arquivos`)
  process.exit(0)
}

const arch = join(ROOT, 'archive/recuperados')
const folders = existsSync(arch) ? readdirSync(arch).map((d) => join(arch, d)) : []
const missing = known.filter((f) => !current.has(f) && !folders.some((d) => existsSync(join(d, f))))
if (missing.length) {
  console.error(`${missing.length} arquivo(s) do catálogo sumiram sem estar em archive/recuperados:`)
  for (const f of missing.slice(0, 20)) console.error(`  ${f}`)
  console.error('Arquive o arquivo (git show <commit>^:<caminho>), registre em docs/recovery/INVENTARIO-REMOVIDOS.md e rode --write.')
  process.exit(1)
}
console.log(`ok: ${known.length} arquivos conhecidos, nenhum sumiu sem arquivo`)
