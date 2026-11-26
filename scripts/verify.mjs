/**
 * O portão rápido antes de cada push (a Vercel publica cada push na main e o
 * build não confere tipos): typecheck, testes, regras de dependência, marca,
 * catálogo e exemplos de uso. Leva menos de um minuto.
 *
 *   npm run verify
 *
 * As verificações lentas (check:pages, check:exports, check:seo) continuam
 * manuais; veja docs/TESTING.md.
 */
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const node = process.execPath
const TS = ['--import', './scripts/lib/register-ts.mjs']

const steps = [
  ['Tipos (tsc --noEmit)', [node, 'node_modules/typescript/bin/tsc', '--noEmit']],
  ['Testes', [node, ...TS, '--test', 'src/**/*.test.ts']],
  ['Dependências', [node, 'scripts/check-deps.mjs']],
  ['Marca', [node, ...TS, 'scripts/generate-brand.ts', '--check']],
  ['Catálogo', [node, 'scripts/check-catalog.mjs']],
  ['Exclusões', [node, 'scripts/check-removals.mjs']],
  ['Contraste', [node, 'scripts/check-contrast.mjs']],
  ['Fotos', [node, 'scripts/check-photos.mjs']],
  ['Índice da documentação', [node, 'scripts/docs-index.mjs', '--check']],
  ['Exemplos de uso', [node, 'scripts/check-snippets.mjs']],
]

let failed = 0
for (const [label, [cmd, ...args]] of steps) {
  const t0 = Date.now()
  const run = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8' })
  const seconds = ((Date.now() - t0) / 1000).toFixed(1)
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim()
  if (run.status === 0) console.log(`✓ ${label} (${seconds} s)`)
  else {
    failed++
    console.log(`✗ ${label} (${seconds} s)\n${output.replace(/^/gm, '    ')}`)
  }
}
if (failed) {
  console.log(`\n${failed} verificação(ões) falharam. Corrija antes do push.`)
  process.exit(1)
}
console.log('\nTudo certo para o push.')
