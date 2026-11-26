/**
 * Hooks de continuidade (determinísticos: conferem arquivos e Git, não leem a conversa).
 *   node scripts/continuity-status.mjs start        SessionStart: resumo de retomada (a saída entra no contexto)
 *   node scripts/continuity-status.mjs stop         Stop: aviso leve se há mudanças depois do último checkpoint
 *   node scripts/continuity-status.mjs precompact   PreCompact: confere se o checkpoint está em dia e lembra o que salvar
 *   node scripts/continuity-status.mjs postcompact  PostCompact: repete o resumo de retomada e compara com o Git
 *   node scripts/continuity-status.mjs end          SessionEnd: confirma se há estado de recuperação atualizado
 * Nenhum modo bloqueia (saída 0). A semântica (o que foi decidido e por quê) continua sendo escrita pelo agente
 * em PROJECT_STATE.md, TASKS.md e SESSION_LOG.md; o hook só confere que isso aconteceu.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const git = (...a) => {
  try {
    return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim()
  } catch {
    return ''
  }
}
const FILES = ['PROJECT_STATE.md', 'TASKS.md', 'SESSION_LOG.md']
const mtime = (f) => {
  try {
    return statSync(join(ROOT, f)).mtimeMs
  } catch {
    return 0
  }
}
const dirty = () => git('status', '--short').split('\n').filter(Boolean)
const changedPaths = () => dirty().map((l) => l.slice(3).replace(/"/g, '')).filter((p) => !FILES.includes(p))
const newestChange = () => Math.max(0, ...changedPaths().map((p) => mtime(p)))
const lastCheckpoint = () => Math.min(...FILES.map(mtime))
/** Há arquivos de trabalho alterados depois da última atualização dos três arquivos de estado? */
const stale = () => dirty().length > 0 && newestChange() > lastCheckpoint() + 60_000
const missing = () => FILES.filter((f) => !existsSync(join(ROOT, f)))

const next = () => {
  const t = existsSync(join(ROOT, 'PROJECT_STATE.md')) ? readFileSync(join(ROOT, 'PROJECT_STATE.md'), 'utf8') : ''
  return t.split(/^## Próximo passo exato\s*$/m)[1]?.trim().split('\n\n')[0] ?? '(PROJECT_STATE.md sem "Próximo passo exato")'
}
const summary = () =>
  [
    'THOTH · retomada do último checkpoint',
    `Ramo: ${git('branch', '--show-current')} · último commit: ${git('log', '-1', '--format=%h %s')}`,
    `Arquivos não commitados: ${dirty().length}`,
    `Próximo passo (PROJECT_STATE.md): ${next()}`,
    'Leia CLAUDE.md, PROJECT_STATE.md, TASKS.md e o último bloco de SESSION_LOG.md antes de agir. Não refaça auditorias concluídas.',
  ].join('\n')

const mode = process.argv[2] ?? 'start'
if (mode === 'start') {
  console.log(summary())
} else if (mode === 'stop') {
  if (stale()) process.stderr.write(`THOTH: ${dirty().length} arquivo(s) alterado(s) depois do último checkpoint. Atualize PROJECT_STATE.md, TASKS.md e SESSION_LOG.md antes de encerrar.\n`)
} else if (mode === 'precompact') {
  const lines = ['THOTH · antes de compactar: confira o checkpoint.']
  if (missing().length) lines.push(`Faltam arquivos de continuidade: ${missing().join(', ')}.`)
  if (stale()) lines.push('O checkpoint está DESATUALIZADO: há trabalho novo que não está em PROJECT_STATE.md, TASKS.md e SESSION_LOG.md. Atualize antes de compactar.')
  else lines.push('Checkpoint em dia com o trabalho alterado.')
  lines.push('Registre: o que foi feito, o que falta, decisões, links de artefatos e o próximo passo exato. Commits locais não substituem isso.')
  console.log(lines.join('\n'))
} else if (mode === 'postcompact') {
  console.log(summary())
  console.log(stale() ? 'Atenção: há trabalho depois do último checkpoint; confira o Git antes de assumir que o resumo está completo.' : 'Contexto coerente com o estado salvo.')
} else if (mode === 'end') {
  if (missing().length) process.stderr.write(`THOTH: faltam arquivos de continuidade: ${missing().join(', ')}.\n`)
  else if (stale()) process.stderr.write('THOTH: sessão encerrando com checkpoint desatualizado; a próxima sessão vai retomar de um estado antigo.\n')
  else process.stderr.write('THOTH: estado de recuperação atualizado.\n')
} else {
  process.stderr.write(`modo desconhecido: ${mode}\n`)
}
process.exit(0)
