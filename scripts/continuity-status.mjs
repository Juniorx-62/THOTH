/**
 * Hook de continuidade (determinístico, sem ler a conversa).
 *   node scripts/continuity-status.mjs start   → resumo de retomada (SessionStart; a saída entra no contexto)
 *   node scripts/continuity-status.mjs stop    → aviso leve se há mudanças não registradas (Stop; não bloqueia)
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim() } catch { return '' } }
const dirty = git('status', '--short').split('\n').filter(Boolean)
const state = join(ROOT, 'PROJECT_STATE.md')
const mode = process.argv[2] ?? 'start'

if (mode === 'stop') {
  const stateTime = existsSync(state) ? statSync(state).mtimeMs : 0
  const newest = Math.max(0, ...dirty.map((l) => { try { return statSync(join(ROOT, l.slice(3).replace(/"/g, ''))).mtimeMs } catch { return 0 } }))
  if (dirty.length && newest > stateTime + 60_000) process.stderr.write(`THOTH: ${dirty.length} arquivo(s) alterado(s) depois do último checkpoint (PROJECT_STATE.md). Atualize antes de encerrar.\n`)
  process.exit(0)
}

const text = existsSync(state) ? readFileSync(state, 'utf8') : ''
const next = text.split(/^## Próximo passo exato\s*$/m)[1]?.trim().split('\n\n')[0] ?? '(PROJECT_STATE.md sem "Próximo passo exato")'
console.log([
  'THOTH · retomada do último checkpoint',
  `Ramo: ${git('branch', '--show-current')} · último commit: ${git('log', '-1', '--format=%h %s')}`,
  `Arquivos não commitados: ${dirty.length}`,
  `Próximo passo (PROJECT_STATE.md): ${next}`,
  'Leia CLAUDE.md, PROJECT_STATE.md, TASKS.md e o último bloco de SESSION_LOG.md antes de agir. Não refaça auditorias concluídas.',
].join('\n'))
