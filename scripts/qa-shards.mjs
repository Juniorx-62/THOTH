/**
 * Roda o QA no navegador em fatias paralelas (cada uma com o próprio Chrome) e grava um arquivo por fatia.
 * Serve para o QA completo terminar em uma fração do tempo e para dar para acompanhar o andamento.
 *
 *   BASE=http://localhost:3000 node scripts/qa-shards.mjs components 4 .qa-visual/shards
 *   BASE=http://localhost:3000 node scripts/qa-shards.mjs animations 4 .qa-visual/shards
 *
 * Grava <pasta>/<tipo>-<n>.txt (saída de check-pieces) e <pasta>/<tipo>-<n>.exit. Não edite src enquanto roda:
 * o servidor recarregaria as páginas no meio do teste.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [kind, nStr, outDir = '.qa-visual/shards'] = process.argv.slice(2)
const n = Number(nStr)
if (!['components', 'animations'].includes(kind) || !(n > 0)) {
  console.error('Uso: node scripts/qa-shards.mjs <components|animations> <fatias> [pasta]')
  process.exit(2)
}
const index = JSON.parse(readFileSync(join(ROOT, 'src/catalog/catalog-index.json'), 'utf8'))
const ids = index[kind].map((x) => x.id)
mkdirSync(join(ROOT, outDir), { recursive: true })

const jobs = Array.from({ length: n }, (_, k) => ids.filter((_, i) => i % n === k)).map(
  (part, k) =>
    new Promise((done) => {
      const out = join(ROOT, outDir, `${kind}-${k + 1}.txt`)
      const chunks = []
      const p = spawn(process.execPath, ['scripts/check-pieces.mjs', kind, ...part], { cwd: ROOT, env: process.env })
      p.stdout.on('data', (d) => chunks.push(d))
      p.stderr.on('data', (d) => chunks.push(d))
      p.on('close', (code) => {
        writeFileSync(out, Buffer.concat(chunks))
        writeFileSync(out.replace(/\.txt$/, '.exit'), String(code))
        console.log(`${kind} fatia ${k + 1}/${n}: ${part.length} peças, saída ${code}`)
        done(code)
      })
    }),
)
const codes = await Promise.all(jobs)
console.log(`${kind}: ${codes.every((c) => c === 0) ? 'sem problemas' : 'há problemas (veja os arquivos)'}`)
