#!/usr/bin/env node
/**
 * Inspects one THOTH catalogue item against the contracts the code relies on,
 * without writing any file: metadata, listed files and their imports, allowed
 * packages, token hygiene, controls, variants and states, server rendering,
 * the example app, the export bundle and the stored validation report.
 *
 *   node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:confirm
 *   node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:dialog layout:booking   (several at once)
 *   node .claude/skills/thoth-standards/scripts/inspect-element.mjs animation        (lists the ids)
 *   node .claude/skills/thoth-standards/scripts/inspect-element.mjs layout:booking --json
 *
 * Kinds: component, kit, animation, layout. Exit code 1 when a check is an error.
 * It loads the catalogue through Vite SSR (same trick as scripts/check-exports.mjs),
 * so it reads the real definitions instead of parsing them. Loading takes about a
 * minute; pass every target in one run instead of running it once per item.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

process.env.NODE_ENV ??= 'development'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const args = process.argv.slice(2)
const asJson = args.includes('--json')
const targets = args.filter((a) => !a.startsWith('--'))
const KINDS = ['component', 'kit', 'animation', 'layout']

function usage() {
  console.error('Uso: node .claude/skills/thoth-standards/scripts/inspect-element.mjs <component|kit|animation|layout>[:<id>] [mais alvos…] [--json]')
}
if (!targets.length || targets.some((t) => !KINDS.includes(t.split(':')[0]))) {
  usage()
  process.exit(2)
}
if (!existsSync(join(ROOT, 'src/catalog/index.ts'))) {
  console.error(`Não achei o THOTH em ${ROOT} (falta src/catalog/index.ts).`)
  process.exit(2)
}

/* ------------------------------------------------------------- results */

/** Results of the target being inspected (one list per target). */
let results = []
const add = (level, check, detail = '') => results.push({ level, check, detail })
const ok = (check, detail) => add('ok', check, detail)
const err = (check, detail) => add('erro', check, detail)
const warn = (check, detail) => add('aviso', check, detail)
const info = (check, detail) => add('info', check, detail)

const rel = (p) => relative(ROOT, p).replace(/\\/g, '/')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isIso = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) && !Number.isNaN(Date.parse(s))
const EM_DASH = '—'

/* ------------------------------------------------------ text heuristics */

const PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|placeholder|caret|shadow)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-(?:50|[1-9]00|950)\b/
const HUGE_TEXT = /\btext-[5-9]xl\b/
const ARBITRARY_TYPE = /\b(?:text|leading|tracking)-\[(?!var\(|color:)[^\]]+\]/
const HEX = /#[0-9a-fA-F]{3,8}\b/
const WINDOW_BREAKPOINT = /(?:^|[\s"'`])(?:sm|md|lg|xl|2xl):[a-z[]/

/** Code lines without comments, with their 1-based numbers. */
function codeLines(text) {
  const out = []
  let inBlock = false
  text.split('\n').forEach((raw, i) => {
    let line = raw
    if (inBlock) {
      const end = line.indexOf('*/')
      if (end === -1) return
      line = line.slice(end + 2)
      inBlock = false
    }
    line = line.replace(/\/\*.*?\*\//g, '')
    const start = line.indexOf('/*')
    if (start !== -1) {
      inBlock = true
      line = line.slice(0, start)
    }
    const t = line.trim()
    if (!t || t.startsWith('//') || t.startsWith('*')) return
    out.push({ n: i + 1, line: line.replace(/\s\/\/\s.*$/, '') })
  })
  return out
}

/** Token, typography and text rules on a copyable implementation file. */
function scanImplementation(path, text, { screen = false } = {}) {
  const found = { palette: [], huge: [], arbitrary: [], hex: [], dash: [], dashPlaceholder: [], breakpoints: [] }
  for (const { n, line } of codeLines(text)) {
    const at = `${path}:${n}`
    if (PALETTE.test(line)) found.palette.push(`${at} ${line.match(PALETTE)[0]}`)
    if (HUGE_TEXT.test(line)) found.huge.push(`${at} ${line.match(HUGE_TEXT)[0]}`)
    if (ARBITRARY_TYPE.test(line)) found.arbitrary.push(`${at} ${line.match(ARBITRARY_TYPE)[0]}`)
    if (HEX.test(line) && !/mask|gradient\(.*#000/i.test(line)) found.hex.push(`${at} ${line.match(HEX)[0]}`)
    if (line.includes(EM_DASH)) {
      const placeholder = new RegExp(`['"\`]${EM_DASH}['"\`]|>\\s*${EM_DASH}\\s*<|^\\s*${EM_DASH}\\s*$`).test(line)
      ;(placeholder ? found.dashPlaceholder : found.dash).push(at)
    }
    if (screen && WINDOW_BREAKPOINT.test(line)) found.breakpoints.push(`${at} ${line.match(WINDOW_BREAKPOINT)[0].trim()}`)
  }
  const list = (a) => a.slice(0, 6).join(' | ') + (a.length > 6 ? ` (+${a.length - 6})` : '')
  if (found.palette.length) err('Só tokens', `classes da paleta padrão do Tailwind, que não geram CSS no THOTH: ${list(found.palette)}`)
  if (found.huge.length) err('Escala de texto', `tamanho acima de text-4xl não gera CSS: ${list(found.huge)}`)
  if (found.arbitrary.length) warn('Escala de texto', `valor arbitrário de tipografia: ${list(found.arbitrary)}`)
  if (found.hex.length) info('Cores fixas', `hex no código (confira se é cor de interface; máscaras e valores manipulados são aceitos): ${list(found.hex)}`)
  if (found.dash.length) warn('Textos', `travessão em linha de código (a interface não usa travessão): ${list(found.dash)}`)
  if (found.dashPlaceholder.length) info('Textos', `travessão sozinho como marcador de vazio: ${list(found.dashPlaceholder)}`)
  if (found.breakpoints.length) warn('Container queries', `variante de largura da janela numa tela (use @md:, @3xl:…): ${list(found.breakpoints)}`)
  return found
}

/** UI strings of a definition with an em dash. */
function dashStrings(strings) {
  return strings.filter((s) => typeof s === 'string' && s.includes(EM_DASH))
}

/* ---------------------------------------------------------- git helpers */

function git(...a) {
  try {
    // trimEnd, not trim: `git status --porcelain` lines start with a space (" M path").
    return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
  } catch {
    return ''
  }
}

/**
 * Whether report.json still describes these files: the last commit that touched
 * them must be an ancestor of (or the same as) the last commit that touched the
 * report, and none of them may have uncommitted changes.
 */
function reportFreshness(files) {
  const paths = [...new Set(files)].filter((p) => existsSync(join(ROOT, p)))
  if (!paths.length || !git('rev-parse', '--is-inside-work-tree')) return { known: false }
  const dirty = git('status', '--porcelain', '--', ...paths)
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3))
  const lastFiles = git('log', '-1', '--format=%H', '--', ...paths)
  const lastReport = git('log', '-1', '--format=%H', '--', 'src/features/export/report.json')
  const reportDirty = !!git('status', '--porcelain', '--', 'src/features/export/report.json')
  // Uncommitted edits: the report still covers them if it was written after the newest one.
  const mtime = (p) => (existsSync(join(ROOT, p)) ? statSync(join(ROOT, p)).mtimeMs : 0)
  const newestDirty = Math.max(0, ...dirty.map(mtime))
  const reportAfterEdits = dirty.length > 0 && mtime('src/features/export/report.json') >= newestDirty
  let ancestor = true
  if (lastFiles && lastReport && lastFiles !== lastReport) {
    try {
      execFileSync('git', ['merge-base', '--is-ancestor', lastFiles, lastReport], { cwd: ROOT, stdio: 'ignore' })
    } catch {
      ancestor = false
    }
  }
  return { known: true, dirty, ancestor, reportDirty, reportAfterEdits }
}

async function checkReport(report, key, files, formats) {
  const entry = report.results?.[key]
  if (!entry) {
    warn('Validação fora do THOTH', `sem entrada "${key}" em src/features/export/report.json: rode node scripts/check-exports.mjs --only=${key}`)
    return
  }
  for (const f of formats) {
    const v = entry[f]
    if (!v) continue
    const label = { pass: 'Aprovado', 'pass-deps': 'Aprovado com dependências', fail: 'Com problemas' }[v.status] ?? v.status
    const failed = Object.entries(v.checks ?? {})
      .filter(([, c]) => c.ok === false)
      .map(([k]) => k)
    if (v.status === 'fail') err(`Validação ${f.toUpperCase()} (report.json)`, `${label}: ${v.issues.map((i) => `${i.check}: ${i.message}`).join(' | ')}`)
    else ok(`Validação ${f.toUpperCase()} (report.json)`, `${label}${failed.length ? `, checagens falhas: ${failed.join(', ')}` : ''} · gerado em ${report.generatedAt}`)
  }
  // Results carry the fingerprint of the code they validated (src/features/export/fingerprint.ts).
  const hashed = formats.filter((f) => entry[f]?.hash)
  if (hashed.length) {
    const ex = await vite.ssrLoadModule('/src/features/export/index.ts')
    const [kind, id] = key.split(':')
    const bundle = await ex.loadExport({ kind, id })
    const stale = hashed.filter((f) => ex.isAvailable(bundle[f]) && ex.exportFingerprint(bundle[f]) !== entry[f].hash)
    if (stale.length) warn('Relatório atualizado?', `o código (${stale.join(', ')}) mudou depois da validação guardada: o GitHub valida de novo depois do push; para conferir antes, node scripts/check-exports.mjs --only=${key} --no-write`)
    else ok('Relatório atualizado?', 'a impressão digital do código bate com a da validação guardada')
    return
  }
  const fresh = reportFreshness(files)
  if (!fresh.known) return
  if (fresh.dirty.length && fresh.reportAfterEdits)
    info('Relatório atualizado?', `mudanças não commitadas (${fresh.dirty.join(', ')}), mas o report.json foi gravado depois da última delas; confira se a gravação foi desta peça`)
  else if (fresh.dirty.length) warn('Relatório atualizado?', `arquivos da peça mudaram depois do report.json (${fresh.dirty.join(', ')}): rode check:exports para ela`)
  else if (!fresh.ancestor) warn('Relatório atualizado?', 'a peça mudou em um commit posterior ao último report.json: rode check:exports para ela')
  else ok('Relatório atualizado?', 'nenhuma mudança na peça depois do último report.json')
  if (fresh.reportDirty) info('Relatório atualizado?', 'src/features/export/report.json tem mudanças não commitadas')
}

/* ------------------------------------------------------ server rendering */

let React
let renderToString

function fmt(args) {
  const [first, ...rest] = args
  if (typeof first !== 'string') return args.map(String).join(' ')
  let i = 0
  const msg = first.replace(/%[sdoOif]/g, () => String(rest[i++]))
  return [msg, ...rest.slice(i).map(String)].join(' ')
}

/** renderToString with console.error/warn captured (React reports key and hydration problems there). */
function ssr(element) {
  const logs = []
  const original = { error: console.error, warn: console.warn }
  console.error = (...a) => logs.push(fmt(a))
  console.warn = (...a) => logs.push(fmt(a))
  try {
    return { html: renderToString(element), logs }
  } catch (e) {
    return { error: e, logs }
  } finally {
    console.error = original.error
    console.warn = original.warn
  }
}

/** Renders the same element twice: different output hints at Date.now()/Math.random() in render (hydration risk). */
function checkRender(label, makeElement) {
  const a = ssr(makeElement())
  if (a.error) {
    err('Renderiza no servidor (SSR)', `${label}: ${String(a.error?.message ?? a.error).split('\n')[0].slice(0, 300)}`)
    return false
  }
  const logs = [...new Set(a.logs.map((l) => l.split('\n')[0].slice(0, 260)))]
  if (logs.length) warn('Avisos do React no servidor', `${label}: ${logs.slice(0, 3).join(' | ')}`)
  const b = ssr(makeElement())
  if (!b.error && b.html !== a.html) {
    let i = 0
    while (i < a.html.length && a.html[i] === b.html[i]) i++
    warn('Renderização determinística', `${label}: duas renderizações seguidas diferem perto de "…${a.html.slice(Math.max(0, i - 40), i + 40)}…" (data, hora ou sorteio na renderização quebram a hidratação)`)
  }
  return true
}

/* ---------------------------------------------------- shared file checks */

const ALLOWED_PACKAGES = new Set(['react', 'react-dom', '@hugeicons/react', '@hugeicons/core-free-icons', 'motion'])

function profileKeys(blockName) {
  const md = read('src/features/export/markdown.ts')
  const start = md.indexOf(`const ${blockName}`)
  if (start === -1) return new Set()
  const block = md.slice(start, md.indexOf('\n}', start))
  return new Set([...block.matchAll(/^\s+'?([^':\s]+)'?:\s*'/gm)].map((m) => m[1]))
}

/**
 * The listed files must contain every catalogue file they import (the code editor only gets these files).
 * `expectedOutside`: imports that are fine to leave out (a screen's library components).
 */
async function checkListedFiles(m, files, { editorUsesList, expectedOutside }) {
  const listed = new Set(files.map((f) => f.path))
  const missing = []
  const outside = []
  const bad = []
  for (const f of files) {
    if (!m.sources.hasSource(f.path)) {
      missing.push(f.path)
      continue
    }
    const source = await m.sources.loadSource(f.path)
    for (const spec of m.graph.importSpecifiers(source)) {
      if (spec.startsWith('.')) {
        const targetPath = m.graph.findSource(m.graph.resolveRelative(f.path, spec))
        if (!targetPath) bad.push(`${f.path} → ${spec} (sem arquivo)`)
        else if (!listed.has(targetPath) && !(expectedOutside && targetPath.startsWith(expectedOutside))) outside.push(`${f.path} importa ${spec} (${targetPath})`)
      } else if (spec.startsWith('~') || spec.startsWith('@brand')) bad.push(`${f.path} → ${spec} (import do app: não é copiável)`)
    }
  }
  if (missing.length) err('Arquivos listados', `não existem em src/catalog (ou estão fora do glob de sources.ts): ${missing.join(', ')}`)
  if (bad.length) err('Imports dos arquivos', bad.join(' | '))
  if (outside.length)
    (editorUsesList ? err : warn)(
      'Arquivos listados completos',
      `${outside.join(' | ')}: não está em files${editorUsesList ? '; o editor de código ("Abrir no editor") não acha o arquivo e falha' : '; as abas de código não o mostram (a exportação o inclui pelo grafo)'}`,
    )
  if (!missing.length && !bad.length && !outside.length) ok('Arquivos listados completos', `${files.length} arquivo(s), todos os imports relativos estão na lista`)
}

/** Bare imports of the whole exported closure. */
function checkPackages(m, graphPackages) {
  const extra = graphPackages.filter((p) => !ALLOWED_PACKAGES.has(p.name))
  if (!extra.length) ok('Dependências', `só pacotes padrão: ${graphPackages.map((p) => p.name).join(', ') || 'nenhum'}`)
  for (const p of extra) {
    const known = p.name in m.deps.KNOWN_VERSIONS
    const reason = read('src/features/export/build.ts').includes(`'${p.name}':`) || read('src/features/export/build.ts').includes(` ${p.name}:`)
    ;(known && reason ? warn : err)('Dependências', `pacote fora do padrão: ${p.name} (KNOWN_VERSIONS: ${known ? 'sim' : 'não'}, PACKAGE_REASON: ${reason ? 'sim' : 'não'}); precisa de aprovação, package.json e README`)
  }
}

function checkAssets(assets) {
  const missing = assets.filter((a) => !existsSync(join(ROOT, 'public', decodeURIComponent(a.url))))
  if (missing.length) err('Mídia de exemplo', `arquivos ausentes em public/: ${missing.map((a) => a.url).join(', ')}`)
  else if (assets.length) info('Mídia de exemplo', `${assets.length} arquivo(s) no .zip: ${assets.map((a) => a.url).join(', ')}`)
}

function exportSummary(label, r) {
  if (!r) return
  if (r.unavailable) {
    info(`Exportação ${label}`, `indisponível: ${r.title ? `${r.title} ` : ''}${r.reason}`)
    return
  }
  const npm = r.dependencies.filter((d) => d.kind === 'npm').map((d) => `${d.name}${d.version ? `@${d.version}` : ''}`)
  const notes = r.notes.filter((n) => n.startsWith('Imports sem arquivo'))
  if (notes.length) err(`Exportação ${label}`, notes.join(' | '))
  ok(`Exportação ${label}`, `${r.relation} · ${r.portability} · ${r.files.length} arquivos · npm: ${npm.join(', ') || 'nenhum'}${r.counterpart ? ` · equivalente: ${r.counterpart.kind}:${r.counterpart.id}` : ''}`)
  checkAssets(r.assets ?? [])
}

/** Files under src that import a catalogue file (regression scope). */
function consumersOf(pathNoExt) {
  const out = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      if (statSync(full).isDirectory()) walk(full)
      else if (/\.(tsx?|mjs)$/.test(name)) {
        const text = readFileSync(full, 'utf8')
        const base = pathNoExt.split('/').pop()
        if (new RegExp(`from\\s+['"][^'"]*${pathNoExt.replace(/[/-]/g, (c) => `\\${c}`)}['"]`).test(text) || new RegExp(`from\\s+['"]\\.\\.?/(?:[\\w-]+/)?${base}['"]`).test(text)) {
          const r = rel(full)
          if (!r.endsWith(`${pathNoExt}.tsx`) && !r.endsWith(`${pathNoExt}.ts`)) out.push(r)
        }
      }
    }
  }
  walk(join(ROOT, 'src'))
  return out
}

/* -------------------------------------------------------------- loading */

const { createServer } = await import('vite')
const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  // No HMR WebSocket: dev servers of other sessions often hold its default port (24678).
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } },
})

/** One entry per inspected target: { target, header, results }. */
const reports = []
try {
  React = await import('react')
  ;({ renderToString } = await import('react-dom/server'))
  const load = (p) => vite.ssrLoadModule(p)
  const m = {
    catalog: await load('/src/catalog/index.ts'),
    categories: await load('/src/catalog/categories.ts'),
    sources: await load('/src/catalog/sources.ts'),
    graph: await load('/src/features/export/graph.ts'),
    deps: await load('/src/lib/code/dependencies.ts'),
    counterparts: await load('/src/features/export/counterparts.ts'),
    kit: await load('/src/catalog/kit/index.ts'),
  }
  const report = JSON.parse(read('src/features/export/report.json'))
  const exp = await load('/src/features/export/index.ts')

  for (const target of targets) {
    const [kind, id] = target.split(':')
    const listKind = { component: m.catalog.catalog.components, kit: m.catalog.catalog.kit, animation: m.catalog.catalog.animations, layout: m.catalog.catalog.layouts }[kind]
    if (!id) {
      console.log(`${listKind.length} itens (${kind}):`)
      for (const x of listKind) console.log(`  ${kind}:${x.id}  ${x.name}`)
      continue
    }
    results = []
    let header = ''
    try {
      const loadBundle = async () => {
        try {
          return await exp.loadExport({ kind, id })
        } catch (e) {
          err('Exportação', `loadExport falhou: ${String(e?.message ?? e).split('\n')[0]}`)
          return undefined
        }
      }
      const same = listKind.filter((x) => x.id === id)
      const def = same[0]
      if (!def) {
        const near = listKind.filter((x) => x.id.includes(id) || id.includes(x.id)).map((x) => x.id)
        err('Registro', `"${kind}:${id}" não está no catálogo${near.length ? `; parecidos: ${near.join(', ')}` : ''}`)
      } else {
        header = `${def.name} · ${listKind.length} itens deste tipo no catálogo`
        if (!KEBAB.test(def.id)) err('Registro', `id "${def.id}" não está em kebab-case`)
        else if (same.length > 1) err('Registro', `id "${def.id}" aparece ${same.length} vezes`)
        else ok('Registro', `id "${def.id}" em kebab-case e único`)
        if (kind === 'component') await inspectComponent(m, def, report, loadBundle)
        if (kind === 'animation') await inspectAnimation(m, def, report, loadBundle, load)
        if (kind === 'layout') await inspectLayout(m, def, report, loadBundle, load)
        if (kind === 'kit') await inspectKit(m, def, report, loadBundle)
      }
    } catch (e) {
      err('Inspeção', `falhou: ${String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')}`)
    }
    reports.push({ target, header, results })
  }
} catch (e) {
  results = []
  err('Inspeção', `falhou ao carregar o catálogo: ${String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')}`)
  reports.push({ target: targets.join(' '), header: '', results })
} finally {
  await vite.close()
}

/* --------------------------------------------------------------- output */

const count = (list, l) => list.filter((r) => r.level === l).length
if (asJson) console.log(JSON.stringify(reports, null, 1))
else {
  const tag = { ok: '[ok]   ', erro: '[ERRO] ', aviso: '[aviso]', info: '[info] ' }
  for (const r of reports) {
    console.log(`\nTHOTH · inspeção de ${r.target}${r.header ? ` · ${r.header}` : ''}\n`)
    for (const x of r.results) console.log(`${tag[x.level]} ${x.check}${x.detail ? `: ${x.detail}` : ''}`)
    console.log(`\nResumo de ${r.target}: ${count(r.results, 'erro')} erro(s), ${count(r.results, 'aviso')} aviso(s), ${count(r.results, 'ok')} ok, ${count(r.results, 'info')} informação(ões).`)
  }
  if (reports.length) console.log('\nIsto confere contratos e código; não substitui abrir a peça no navegador nem rodar check:exports.')
}
process.exitCode = reports.some((r) => count(r.results, 'erro')) ? 1 : 0

/* ============================================================ components */

async function inspectComponent(m, def, report, loadBundle) {
  // Metadata
  const cat = m.categories.componentCategories.find((c) => c.id === def.category)
  cat ? ok('Categoria', `${def.category} (${cat.name})`) : err('Categoria', `"${def.category}" não existe em componentCategories (src/catalog/categories.ts)`)
  if (!def.name?.trim() || !def.description?.trim()) err('Metadados', 'name e description são obrigatórios')
  else info('Metadados', `descrição com ${def.description.length} caracteres${def.description.length > 160 ? ' (a meta description corta em 160)' : ''}`)
  if (!Array.isArray(def.tags) || !def.tags.length) warn('Metadados', 'sem tags (a busca usa as tags)')
  isIso(def.addedAt) ? ok('addedAt', def.addedAt) : err('addedAt', `data inválida: ${def.addedAt}`)
  def.reference?.url?.startsWith('http') ? ok('Referência', `${def.reference.label}`) : warn('Referência', 'reference sem label ou url')
  if (def.layout && !['center', 'top', 'fill'].includes(def.layout)) err('layout', `valor desconhecido: ${def.layout}`)
  if (!def.a11y?.length) warn('Teclado e leitores de tela', 'sem notas de acessibilidade (a11y)')
  else ok('Teclado e leitores de tela', `${def.a11y.length} nota(s)`)

  const uiStrings = [
    def.name,
    def.description,
    ...(def.tags ?? []),
    def.reference?.label,
    ...Object.values(def.controls ?? {}).flatMap((c) => [c?.label, c?.description, ...(c?.options ?? []).map((o) => o.label)]),
    ...[...(def.variants ?? []), ...(def.states ?? [])].flatMap((v) => [v.name, v.description]),
    ...(def.a11y ?? []),
  ]
  const dashes = dashStrings(uiStrings)
  if (dashes.length) warn('Textos', `travessão em textos da interface: ${dashes.map((s) => `"${s.slice(0, 60)}"`).join(' | ')}`)

  // Files and imports
  if (!def.files?.length) err('Arquivos listados', 'files vazio')
  else {
    info('Arquivos', `entrada ${def.files[0].path} (nome técnico ${def.files[0].name.replace(/\.(t|j)sx?$/, '')}); lista: ${def.files.map((f) => f.path).join(', ')}`)
    await checkListedFiles(m, def.files, { editorUsesList: true })
  }
  let graph
  try {
    graph = await m.graph.collectModules(def.files.map((f) => f.path))
    for (const f of graph.files) scanImplementation(`src/catalog/${f.path}`, f.source)
    checkPackages(m, graph.packages)
    if (graph.missing.length) err('Grafo de imports', graph.missing.join('; '))
    info('Fecho dos imports (o que a exportação leva)', `${graph.files.length} arquivo(s): ${graph.files.map((f) => `src/catalog/${f.path}`).join(' ')}`)
  } catch (e) {
    err('Grafo de imports', String(e?.message ?? e))
  }

  // Controls, variants and states
  const props = def.defaultProps ?? {}
  checkControls(def.controls ?? {}, props, 'defaultProps')
  const nonPrimitive = Object.entries(props)
    .filter(([, v]) => v !== null && v !== undefined && !['string', 'number', 'boolean'].includes(typeof v))
    .map(([k]) => k)
  if (nonPrimitive.length) info('Link da Área de testes', `propriedades não primitivas ficam fora de ?props=: ${nonPrimitive.join(', ')}`)
  const withoutControl = Object.keys(props).filter((k) => !(def.controls ?? {})[k])
  if (withoutControl.length) info('Controles', `propriedades sem controle no painel: ${withoutControl.join(', ')}`)
  const names = [...(def.variants ?? []), ...(def.states ?? [])].map((v) => v.name)
  const dup = names.filter((n, i) => names.indexOf(n) !== i)
  if (dup.length) err('Variações e estados', `nome repetido (applyVariant pega o primeiro): ${[...new Set(dup)].join(', ')}`)
  for (const [group, list] of [
    ['Variação', def.variants ?? []],
    ['Estado', def.states ?? []],
  ]) {
    for (const v of list) {
      const unknown = Object.keys(v.props ?? {}).filter((k) => !(k in props))
      if (unknown.length) err(`${group} "${v.name}"`, `propriedades fora de defaultProps: ${unknown.join(', ')}`)
      checkControls(def.controls ?? {}, { ...props, ...v.props }, `${group} "${v.name}"`, true, Object.keys(v.props ?? {}))
    }
  }
  info('Variações e estados', `${def.variants?.length ?? 0} variação(ões), ${def.states?.length ?? 0} estado(s)`)

  // Server rendering of the preview in every configuration
  let rendered = 0
  const configs = [['padrão', props], ...(def.variants ?? []).map((v) => [`variação "${v.name}"`, { ...props, ...v.props }]), ...(def.states ?? []).map((v) => [`estado "${v.name}"`, { ...props, ...v.props }])]
  for (const [label, p] of configs) if (checkRender(label, () => React.createElement(def.Preview, p))) rendered++
  if (rendered === configs.length) ok('Renderiza no servidor (SSR)', `${rendered} configuração(ões) da prévia`)

  // usage() and the example app
  try {
    const usage = def.usage(props)
    const imports = [...usage.matchAll(/from\s+'\.\/([\w-]+)'/g)].map((x) => x[1])
    const bases = new Set((graph?.files ?? []).map((f) => f.path.split('/').pop().replace(/\.(t|j)sx?$/, '')))
    const stray = imports.filter((x) => !bases.has(x))
    if (stray.length) warn('Como usar', `importa ${stray.map((s) => `./${s}`).join(', ')}, que não é arquivo da peça`)
    else ok('Como usar', `usage() gera ${usage.split('\n').length} linha(s)`)
  } catch (e) {
    err('Como usar', `usage() lançou erro: ${String(e?.message ?? e)}`)
  }
  const sandbox = await vite.ssrLoadModule('/src/catalog/components/sandbox-apps.ts')
  const app = sandbox.sandboxApps[def.id]
  if (!app) warn('Exemplo executável', 'sem App.tsx em sandboxApps: o editor mostra um esqueleto e a exportação monta o exemplo a partir de usage()')
  else {
    const listedBases = new Set(def.files.map((f) => f.name.replace(/\.(t|j)sx?$/, '')))
    const local = [...app.matchAll(/from\s+'\.\/([\w-]+)'/g)].map((x) => x[1])
    const notListed = local.filter((x) => !listedBases.has(x))
    if (!/export default function App/.test(app)) err('Exemplo executável', 'App.tsx sem export default function App')
    if (notListed.length) err('Exemplo executável', `App.tsx importa ${notListed.map((x) => `./${x}`).join(', ')}, que não está em files: o editor não acha`)
    else ok('Exemplo executável', 'App.tsx em sandboxApps, imports resolvidos pelos arquivos listados')
    if (/useState\((null|\[\])\)/.test(app)) warn('Exemplo executável', 'useState(null) ou useState([]) sem tipo: o TypeScript estrito da validação reclama')
    const appPalette = [...new Set(app.match(new RegExp(PALETTE.source, 'g')) ?? [])]
    if (appPalette.length) warn('Exemplo executável', `cores da paleta padrão do Tailwind no App.tsx (fora dos tokens; no editor do THOTH elas não geram CSS): ${appPalette.join(', ')}`)
  }

  // Counterparts, profile, re-export, consumers
  const pair = m.counterparts.componentToKit[def.id]
  if (pair) m.kit.getKitItem(pair.kit) ? ok('Equivalente do Kit HTML', `${pair.kit}${pair.note ? ` (nota: ${pair.note})` : ''}`) : err('Equivalente do Kit HTML', `componentToKit aponta para "${pair.kit}", que não existe no Kit`)
  else info('Equivalente do Kit HTML', 'nenhum (HTML indisponível; o caminho é o Markdown para IA)')
  profileKeys('COMPONENT_PROFILE').has(def.category) ? ok('Perfil do Markdown para IA', `categoria ${def.category} mapeada`) : warn('Perfil do Markdown para IA', `categoria ${def.category} sem perfil em COMPONENT_PROFILE (cai em display)`)
  const entryNoExt = `components/${def.files[0].path.replace(/^components\//, '').replace(/\.(t|j)sx?$/, '')}`
  const uiIndex = read('src/components/ui/index.ts')
  if (uiIndex.includes(`~/catalog/${entryNoExt}'`)) info('UI kit do app', 'reexportado em src/components/ui/index.ts: mudanças afetam o app inteiro')
  const users = consumersOf(entryNoExt).filter((p) => !p.includes('/definition') && !/components\/(registry[^/]*|sandbox-apps)\.ts$/.test(p))
  // Catalogue pieces behind those files, so their exports can be checked together.
  const ownerIds = new Set()
  for (const u of users) {
    const inCatalog = u.replace(/^src\/catalog\//, '')
    for (const l of m.catalog.catalog.layouts) if (l.files.some((f) => f.path === inCatalog)) ownerIds.add(`layout:${l.id}`)
    for (const c of m.catalog.catalog.components) if (c.id !== def.id && c.files.some((f) => f.path === inCatalog)) ownerIds.add(`component:${c.id}`)
  }
  info('Quem usa', users.length ? `${users.length} arquivo(s): ${users.slice(0, 12).join(', ')}${users.length > 12 ? '…' : ''}` : 'nenhum outro arquivo importa a entrada')
  if (ownerIds.size) info('Validar junto', `node scripts/check-exports.mjs --only=component:${def.id},${[...ownerIds].join(',')}`)

  // Export and stored validation
  const bundle = await loadBundle()
  if (bundle) {
    exportSummary('React', bundle.react)
    exportSummary('HTML', bundle.html)
  }
  const defFile = findDefinitionFile('src/catalog/components', def.id, /^definition.*\.tsx$/)
  const batch = findBatchFile(def.id)
  info('Arquivos da definição', [defFile, batch].filter(Boolean).join(', ') || 'não encontrados')
  await checkReport(report, `component:${def.id}`, [...(graph?.files ?? []).map((f) => `src/catalog/${f.path}`), defFile, batch].filter(Boolean), ['react', 'html'])
}

function checkControls(controls, values, where, asWarning = false, onlyKeys) {
  const problem = asWarning ? warn : err
  let fine = true
  for (const [key, c] of Object.entries(controls)) {
    if (!c) continue
    if (onlyKeys && !onlyKeys.includes(key)) continue
    if (!(key in values)) {
      problem('Controles', `${where}: controle "${key}" sem valor (a chave não existe)`)
      fine = false
      continue
    }
    const v = values[key]
    if (!c.label?.trim()) problem('Controles', `${where}: controle "${key}" sem rótulo`)
    if (['select', 'segmented', 'color'].includes(c.type)) {
      const vals = (c.options ?? []).map((o) => o.value)
      if (!vals.length) {
        problem('Controles', `${where}: "${key}" (${c.type}) sem opções`)
        fine = false
      } else if (!vals.includes(String(v))) {
        problem('Controles', `${where}: "${key}" = ${JSON.stringify(v)} não está nas opções (${vals.join(', ')})`)
        fine = false
      }
    } else if (c.type === 'number') {
      if (typeof v !== 'number' || v < c.min || v > c.max) {
        problem('Controles', `${where}: "${key}" = ${JSON.stringify(v)} fora de ${c.min}…${c.max}`)
        fine = false
      }
    } else if (c.type === 'boolean' && typeof v !== 'boolean') {
      problem('Controles', `${where}: "${key}" deveria ser booleano`)
      fine = false
    } else if (c.type === 'text' && typeof v !== 'string') {
      problem('Controles', `${where}: "${key}" deveria ser texto`)
      fine = false
    }
  }
  if (fine && !asWarning) ok('Controles', `${Object.keys(controls).length} controle(s) coerentes com ${where}`)
}

function findDefinitionFile(dir, defId, nameRe) {
  const re = new RegExp(`^\\s+id:\\s*'${defId.replace(/[-]/g, '\\-')}'`, 'm')
  const walk = (d) => {
    for (const name of readdirSync(join(ROOT, d))) {
      const p = `${d}/${name}`
      if (statSync(join(ROOT, p)).isDirectory()) {
        const hit = walk(p)
        if (hit) return hit
      } else if (nameRe.test(name) && re.test(read(p))) return p
    }
    return undefined
  }
  return walk(dir)
}

/** Registry batch file whose sandbox map has an App for this id (it ships in the React export). */
function findBatchFile(defId) {
  const dir = 'src/catalog/components'
  const key = new RegExp(`^\\s+(?:'${defId}'|${defId.replace(/-/g, '_')}):\\s*(?:wrap\\(|\`)`, 'm')
  for (const name of readdirSync(join(ROOT, dir))) {
    if (!/^(registry.*|sandbox-apps)\.ts$/.test(name)) continue
    if (key.test(read(`${dir}/${name}`))) return `${dir}/${name}`
  }
  return undefined
}

/* ============================================================ animations */

/**
 * The gallery card hands the mouse only to demos with a gesture: their trigger, or
 * `gestures` on an automatic one. Any other demo stays inert under the card's link.
 * (Constants live inside: the inspection runs before the module reaches top-level ones.)
 */
function checkCardGestures(def, d) {
  const GESTURES = ['hover', 'press', 'drag', 'scroll']
  // Signs, in the demo's markup at rest, that it answers the pointer.
  const POINTER_MARKUP = [
    ['cursor de arrastar ou de clique', /cursor-(?:grab|grabbing|pointer|move)\b/],
    ['estilo de hover', /(?:^|[\s"])(?:[\w-]+:)*(?:group-|peer-)?hover:/],
    ['controle (botão, link ou campo)', /<(?:button|a|input|select|textarea)\b/],
  ]
  // Pointer props in the demo's own code (React events and Motion gestures).
  const POINTER_PROPS = /\b(?:on(?:Pointer|Mouse|Touch)\w+|onClick|onWheel|onDrag\w*|whileHover|whileTap|whileDrag|onHoverStart|onTap)\s*[:=]/
  const unknown = (def.gestures ?? []).filter((g) => !GESTURES.includes(g))
  if (unknown.length) return err('Gestos no cartão', `gesto desconhecido em gestures: ${unknown.join(', ')} (use ${GESTURES.join(', ')})`)
  const gestures = [...(def.trigger === 'timeline' ? [] : [def.trigger]), ...(def.gestures ?? [])]
  if (gestures.length) return ok('Gestos no cartão', `o cartão da lista entrega o mouse à demo (${gestures.join(', ')}); a dica do cartão é a de "${gestures[0]}"`)
  const html = ssr(React.createElement(def.Demo, { params: d, playing: false, iteration: 0, loop: false })).html ?? ''
  const signs = POINTER_MARKUP.filter(([, re]) => re.test(html)).map(([label]) => label)
  if (POINTER_PROPS.test(String(def.Demo))) signs.push('eventos de ponteiro no código da demo')
  if (signs.length)
    warn(
      'Gestos no cartão',
      `a demo parece reagir ao ponteiro (${signs.join('; ')}), mas é "timeline" sem gestures: no cartão da lista ela fica inerte sob o link e o mouse não chega nela. Se ela reage, declare gestures (docs/ADDING_CONTENT.md, "Nova animação")`,
    )
  else info('Gestos no cartão', 'só automática: no cartão a demo fica sob o link, e o clique abre a página')
}

async function inspectAnimation(m, def, report, loadBundle, load) {
  const runtime = await load('/src/catalog/animations/runtime.ts')
  const build = await load('/src/features/export/build.ts')
  const lazy = await load('/src/catalog/animations/definitions/code-defaults.ts')

  const cat = m.categories.animationCategories.find((c) => c.id === def.category)
  cat ? ok('Categoria', `${def.category} (${cat.name})`) : err('Categoria', `"${def.category}" não existe em animationCategories`)
  ;['motion', 'css'].includes(def.engine) ? ok('Motor', def.engine) : err('Motor', `engine desconhecido: ${def.engine}`)
  ;['timeline', 'hover', 'press', 'drag', 'scroll'].includes(def.trigger) ? ok('Gatilho', def.trigger) : err('Gatilho', `trigger desconhecido: ${def.trigger}`)
  isIso(def.addedAt) ? ok('addedAt', def.addedAt) : err('addedAt', `data inválida: ${def.addedAt}`)
  if (!def.tags?.length) warn('Metadados', 'sem tags')
  const d = def.defaults ?? {}
  if (typeof d.duration !== 'number' || d.duration < 0 || typeof d.delay !== 'number' || d.delay < 0) err('Parâmetros padrão', 'duration e delay precisam ser números ≥ 0')
  const easingIds = runtime.easings.map((e) => e.id)
  if (!easingIds.includes(d.easing)) err('Parâmetros padrão', `easing "${d.easing}" não existe (${easingIds.join(', ')})`)
  else ok('Parâmetros padrão', `duração ${d.duration} ms, atraso ${d.delay} ms, curva ${d.easing}`)
  if (d.duration > 0 && (d.duration < 50 || d.duration > 3000)) warn('Parâmetros padrão', `duração padrão de ${d.duration} ms fora da faixa do controle Duração da página (50 a 3000 ms, src/routes/animations/$animationId.tsx)`)
  checkControls(def.controls ?? {}, d, 'defaults')
  if ((def.controls ?? {}).bounce && !def.supportsSpring && d.easing !== 'spring') warn('Controles', 'controle "bounce" sem supportsSpring: só aparece com a curva Mola, que não fica disponível')
  const dashes = dashStrings([def.name, def.description, ...(def.tags ?? []), ...Object.values(def.controls ?? {}).flatMap((c) => [c?.label, c?.description, ...(c?.options ?? []).map((o) => o.label)])])
  if (dashes.length) warn('Textos', `travessão em textos da interface: ${dashes.map((s) => `"${s.slice(0, 60)}"`).join(' | ')}`)

  // Code: loads lazily for interactive effects
  let code = def.code(d)
  if (code.startsWith(lazy.LOADING_CODE)) {
    await lazy.lazySources.loadAll()
    code = def.code(d)
    if (code.startsWith(lazy.LOADING_CODE)) err('Código', 'o código (lazySource) não carregou')
  }
  const codeKind = build.animationCodeKind(code)
  const kindLabel = { module: 'módulo completo (React pronto)', element: 'elemento <motion.x/> (vira componente)', css: 'CSS (React e HTML)', snippet: 'trecho (sem exportação)' }[codeKind]
  ;(codeKind === 'snippet' ? warn : ok)('Tipo de código', `${codeKind}: ${kindLabel}`)
  if (codeKind === 'css') {
    if (def.html) ok('Marcação de exemplo', 'html(params) definido')
    else if (/<!--[\s\S]*-->\s*$/.test(code.trim())) info('Marcação de exemplo', 'vem do comentário <!-- … --> no fim do código')
    else warn('Marcação de exemplo', 'sem html(params): a exportação fica "adaptável" e sem exemplo')
    ;/prefers-reduced-motion/.test(code) ? ok('Movimento reduzido no código', '@media (prefers-reduced-motion) presente') : warn('Movimento reduzido no código', 'o CSS exportado não trata prefers-reduced-motion')
  } else if (codeKind === 'module') {
    if (/useReducedMotion\(|prefers-reduced-motion/.test(code)) ok('Movimento reduzido no código', 'o módulo consulta a preferência do sistema')
    else if (/useReducedMotionConfig|MotionConfig/.test(code))
      info('Movimento reduzido no código', 'usa useReducedMotionConfig: no THOTH segue as Configurações; fora dele só segue o sistema dentro de <MotionConfig reducedMotion="user"> (padrão do Motion: "never")')
    else warn('Movimento reduzido no código', 'o módulo exportado não consulta useReducedMotion nem prefers-reduced-motion')
  } else if (codeKind === 'element') info('Movimento reduzido no código', 'a exportação recomenda <MotionConfig reducedMotion="user">')

  // Does the code follow every parameter the page lets you change? (same visibility rules as the page)
  const changed = []
  const unchanged = []
  const variants = []
  if (d.duration > 0) variants.push(['duration', { ...d, duration: d.duration + 100 }])
  if (def.trigger !== 'hover' || def.engine === 'css') variants.push(['delay', { ...d, delay: d.delay + 100 }])
  if (d.duration > 0 || def.engine === 'css' || def.supportsSpring) variants.push(['easing', { ...d, easing: d.easing === 'linear' ? 'standard' : 'linear' }])
  for (const [key, c] of Object.entries(def.controls ?? {})) {
    if (!c) continue
    const base = key === 'bounce' ? { ...d, easing: 'spring' } : d
    const v = base[key]
    let next
    if (c.type === 'number') {
      const step = c.step ?? 1
      next = v + step <= c.max ? v + step : v - step
    } else if (c.type === 'boolean') next = !v
    else if (c.type === 'text') next = `${v}x`
    else next = (c.options ?? []).map((o) => o.value).find((o) => o !== String(v))
    if (next === undefined) continue
    variants.push([key, { ...base, [key]: next }, base])
  }
  for (const [key, p, base = d] of variants) {
    try {
      ;(def.code(p) !== def.code(base) ? changed : unchanged).push(key)
    } catch (e) {
      err('Código', `code() lançou erro com ${key} alterado: ${String(e?.message ?? e)}`)
    }
  }
  if (unchanged.length) warn('Código reflete os ajustes', `o código copiado não muda quando estes parâmetros mudam: ${unchanged.join(', ')}`)
  else ok('Código reflete os ajustes', `muda com ${changed.join(', ')}`)

  // Demo renders at rest on the server
  if (checkRender('demo parada', () => React.createElement(def.Demo, { params: d, playing: false, iteration: 0, loop: false }))) ok('Renderiza no servidor (SSR)', 'Demo com os parâmetros padrão, parada')
  checkCardGestures(def, d)
  if (def.cycle) info('Ciclo', `${def.cycle(d)} ms por execução (cycle)`)
  const continuousDefault = def.category === 'loading' || def.category === 'ambient'
  info('Contínua', def.continuous !== undefined ? `continuous: ${def.continuous}` : continuousDefault ? 'contínua por padrão (categoria)' : 'não')

  const bundle = await loadBundle()
  if (bundle) {
    exportSummary('React', bundle.react)
    exportSummary('HTML', bundle.html)
  }
  const defFile = findDefinitionFile('src/catalog/animations/definitions', def.id, /\.tsx$/)
  const interactive = defFile ? [...read(defFile).matchAll(/import\('\.\.\/interactive\/([\w-]+\.tsx)\?raw'\)/g)].map((x) => `src/catalog/animations/interactive/${x[1]}`) : []
  info('Arquivo da definição', defFile ?? 'não encontrado')
  await checkReport(report, `animation:${def.id}`, [defFile, ...interactive].filter(Boolean), ['react', 'html'])
}

/* =============================================================== layouts */

async function inspectLayout(m, def, report, loadBundle, load) {
  const known = m.categories.layoutCategories.includes(def.category)
  known ? ok('Categoria', def.category) : warn('Categoria', `"${def.category}" não está em layoutCategories (lista de referência em categories.ts)`)
  isIso(def.addedAt) ? ok('addedAt', def.addedAt) : err('addedAt', `data inválida: ${def.addedAt}`)
  if (!def.structure?.length || def.structure.some((r) => !r.name?.trim() || !r.detail?.trim())) err('Anatomia', 'structure vazia ou região sem name/detail')
  else ok('Anatomia', `${def.structure.length} região(ões)`)
  def.grid?.trim() ? ok('Grade', def.grid) : err('Grade', 'grid vazio')
  const dashes = dashStrings([def.name, def.description, def.grid, ...(def.tags ?? []), ...(def.structure ?? []).flatMap((r) => [r.name, r.detail])])
  if (dashes.length) warn('Textos', `travessão em textos da interface: ${dashes.map((s) => `"${s.slice(0, 60)}"`).join(' | ')}`)

  if (!def.files?.length) err('Arquivos listados', 'files vazio')
  else {
    const screen = def.files[0]
    if (!screen.path.startsWith('layouts/screens/')) warn('Arquivos listados', `o primeiro arquivo não é a tela (${screen.path})`)
    await checkListedFiles(m, def.files.filter((f) => f.path.startsWith('layouts/')), { editorUsesList: false, expectedOutside: 'components/' })
    if (m.sources.hasSource(screen.path)) {
      const text = await m.sources.loadSource(screen.path)
      if (!/export default function/.test(text)) err('Tela', 'a tela precisa de export default')
      ;/@container/.test(text) ? ok('Container queries', '@container presente') : warn('Container queries', 'a tela não declara @container: as variantes @md: etc. não respondem à moldura')
      const hardIds = [...text.matchAll(/\sid="[^"{]+"/g)].length
      if (hardIds) info('ids fixos', `${hardIds} atributo(s) id literal(is); prefira useId() para não repetir ids`)
    }
  }
  let graph
  try {
    graph = await m.graph.collectModules(def.files.map((f) => f.path))
    for (const f of graph.files.filter((x) => x.path.startsWith('layouts/'))) scanImplementation(`src/catalog/${f.path}`, f.source, { screen: true })
    checkPackages(m, graph.packages)
    const parts = await load('/src/features/layouts/parts-used.ts')
    const sources = await m.sources.loadSources(def.files)
    const used = parts.componentsUsedBy(def.files, sources)
    info('Componentes usados', used.length ? used.map((c) => c.id).join(', ') : 'nenhum componente do catálogo')
  } catch (e) {
    err('Grafo de imports', String(e?.message ?? e))
  }
  if (checkRender('tela', () => React.createElement(def.Component))) ok('Renderiza no servidor (SSR)', 'tela inteira')

  const pair = m.counterparts.layoutToKit[def.id]
  if (pair) m.kit.getKitItem(pair.kit) ? ok('Equivalente do Kit HTML', pair.kit) : err('Equivalente do Kit HTML', `layoutToKit aponta para "${pair.kit}", que não existe`)
  else info('Equivalente do Kit HTML', 'nenhum (HTML indisponível)')

  const bundle = await loadBundle()
  if (bundle) {
    exportSummary('React', bundle.react)
    exportSummary('HTML', bundle.html)
  }
  const registryFile = findDefinitionFile('src/catalog/layouts', def.id, /^registry.*\.ts$/)
  info('Registro', registryFile ?? 'não encontrado')
  await checkReport(report, `layout:${def.id}`, [...(graph?.files ?? []).map((f) => `src/catalog/${f.path}`), registryFile].filter(Boolean), ['react', 'html'])
}

/* ================================================================== kit */

/**
 * The list card plays a live copy of an animated item's demo; the ones in
 * GESTURES (src/features/kit/KitParts.tsx) also take the mouse. An animated demo
 * whose description says it answers the pointer, but that is missing from
 * GESTURES, stays inert under the card's link. Scrolling stays out of the Kit cards.
 */
function checkKitCard(item, animated, kitParts) {
  const block = /const GESTURES[^=]*=\s*\{([\s\S]*?)\n\}/.exec(kitParts)?.[1] ?? ''
  const entry = new RegExp(`^\\s*'?${item.id}'?\\s*:\\s*\\[([^\\]]*)\\]`, 'm').exec(block)
  const gestures = entry ? [...entry[1].matchAll(/'(\w+)'/g)].map((x) => x[1]) : []
  const cue = /(?:^|[^\p{L}])(mouse|cursor|arrast\p{L}*|cli(?:c|qu)\p{L}*)(?!\p{L})/iu.exec(item.description ?? '')?.[1]
  if (!animated)
    return gestures.length
      ? warn('Cartão da lista', 'está em GESTURES, mas o cartão mostra só a miniatura (não é item animado): o gesto não tem efeito')
      : info('Cartão da lista', 'mostra a miniatura (item parado)')
  if (gestures.length) return ok('Cartão da lista', `demo ao vivo que recebe o mouse (${gestures.join(', ')}); a dica do cartão é a de "${gestures[0]}"`)
  if (cue)
    return warn(
      'Cartão da lista',
      `a descrição fala em "${cue}", mas o item não está em GESTURES (src/features/kit/KitParts.tsx): no cartão, a demo ao vivo fica inerte sob o link e o mouse não chega nela. Se a demo reage ao ponteiro, declare o gesto (docs/ADDING_CONTENT.md, seção Kit HTML)`,
    )
  info('Cartão da lista', 'troca a miniatura pela demo ao vivo quando visível; sem gesto, o clique abre a página')
}

async function inspectKit(m, item, report, loadBundle) {
  const group = m.kit.kitGroups.find((g) => g.id === item.group)
  group ? ok('Grupo', item.group) : err('Grupo', `"${item.group}" não está em kitGroups (src/catalog/kit/index.ts)`)
  info('Origem', 'item importado do Orthos UI: corrija na origem e rode kit:import, não edite os arquivos gerados')
  let detail
  try {
    detail = await m.kit.loadKitDetail(item.id)
    const parts = [
      ['Estrutura (HTML)', detail.html],
      ['Estilos (CSS)', detail.css],
    ]
    const empty = parts.filter(([, v]) => !v?.trim()).map(([k]) => k)
    empty.length ? err('Detalhe', `seções vazias no Markdown: ${empty.join(', ')}`) : ok('Detalhe', `HTML, CSS${detail.js.trim() ? ', JS' : ' (só CSS)'}${detail.demoScript ? ', script da demo' : ''}`)
    detail.api?.length ? ok('API', `${detail.api.length} linha(s)`) : warn('API', 'sem tabela de API')
    detail.a11y?.length ? ok('Acessibilidade', `${detail.a11y.length} nota(s)`) : warn('Acessibilidade', 'sem notas de acessibilidade')
    const g = detail.guide
    g?.usar?.length && g?.evitar?.length && g?.dicas?.length ? ok('Guia de uso', 'usar, evitar e dicas') : warn('Guia de uso', 'guia incompleto (usar, evitar, dicas)')
    if (/<use\s+href="#/.test(detail.code.html) && !detail.symbols) warn('Estrutura', 'usa <use href="#…"> sem bloco de símbolos')
    const assets = [...new Set([...`${detail.html}\n${detail.code.script}`.matchAll(/(?:assets|brand)\/[\w./-]+\.\w+/g)].map((x) => x[0]))]
    const missing = assets.filter((a) => !existsSync(join(ROOT, 'public/kit', a)))
    if (missing.length) err('Mídia da demo', `ausente em public/kit: ${missing.join(', ')}`)
    else if (assets.length) info('Mídia da demo', `${assets.length} arquivo(s)`)
  } catch (e) {
    err('Detalhe', `loadKitDetail falhou: ${String(e?.message ?? e)}`)
  }
  const thumbs = ['dark', 'light'].map((t) => `public/kit/thumbs/${item.id}-${t}.webp`)
  const noThumb = thumbs.filter((p) => !existsSync(join(ROOT, p)))
  noThumb.length ? err('Miniaturas', `faltam ${noThumb.join(', ')}: rode node scripts/kit-thumbs.mjs ${item.id}`) : ok('Miniaturas', 'tema escuro e claro')
  const frames = JSON.parse(read('src/catalog/kit/thumb-frames.json'))
  frames[item.id] ? ok('Enquadramento da miniatura', JSON.stringify(frames[item.id])) : warn('Enquadramento da miniatura', 'sem entrada em thumb-frames.json (rode kit-thumbs para o id)')
  const kitParts = read('src/features/kit/KitParts.tsx')
  const animatedSet = /ANIMATED = new Set\(\[([^\]]*)\]\)/.exec(kitParts)?.[1] ?? ''
  const animated = item.group === 'Movimento' || animatedSet.includes(`'${item.id}'`)
  checkKitCard(item, animated, kitParts)
  const kitProfile = profileKeys('KIT_ID_PROFILE').has(item.id) ? 'por id (KIT_ID_PROFILE)' : profileKeys('KIT_GROUP_PROFILE').has(item.group) ? `pelo grupo ${item.group}` : null
  kitProfile ? ok('Perfil do Markdown para IA', kitProfile) : warn('Perfil do Markdown para IA', 'sem perfil (cai em display)')
  const react = m.counterparts.reactForKit(item.id)
  const screens = m.counterparts.layoutsForKit(item.id)
  info('Equivalentes React', [...react.map((x) => `component:${x}`), ...screens.map((x) => `layout:${x}`)].join(', ') || 'nenhum')
  const dirty = git('status', '--porcelain', '--', 'public/kit/orthos.css', 'public/kit/orthos.js', 'src/catalog/kit/items.json', `src/catalog/kit/data/${item.id}.json`)
  if (dirty) info('Arquivos gerados', `com mudanças não commitadas: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')} (confirme que vieram do kit:import)`)

  const bundle = await loadBundle()
  if (bundle) {
    exportSummary('HTML', bundle.html)
    exportSummary('React', bundle.react)
  }
  await checkReport(report, `kit:${item.id}`, [`src/catalog/kit/data/${item.id}.json`, 'public/kit/orthos.css', 'public/kit/orthos.js'], ['html', 'react'])
}
