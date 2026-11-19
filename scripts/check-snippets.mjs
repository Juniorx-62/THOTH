/**
 * Os exemplos de uso conferidos contra o componente real, em segundos e sem
 * navegador. "Como usar" (`usage(props)` de cada definição) e o App.tsx de
 * exemplo (`sandboxApps`) são escritos à mão: traduzem os controles da página
 * para a API real do componente. Este script compila cada um com o TypeScript
 * do projeto, ligado aos arquivos reais do catálogo, para que uma propriedade
 * renomeada, um tipo que mudou ou um import esquecido apareça aqui, e não no
 * projeto de quem copiou.
 *
 *   node scripts/check-snippets.mjs
 *
 * Confere:
 * - "Como usar" com as propriedades padrão, de cada variação e de cada estado
 *   (textos repetidos entram uma vez). Um trecho não é um módulo: os imports
 *   ficam no topo, as instruções num componente e o JSX é devolvido por ele.
 *   Nomes que o trecho usa sem declarar (o estado de quem usa: `value`,
 *   `setValue`) viram `any`; um componente do catálogo usado sem import é erro.
 *   Sem `noImplicitAny`, porque o trecho mostra só o essencial.
 * - Cada App.tsx, em TypeScript estrito (ele é o exemplo da exportação React).
 *
 * Os arquivos gerados ficam em node_modules/.cache/thoth-snippets/ (recriados a
 * cada execução). Roda dentro de `npm run verify`.
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'node_modules/.cache/thoth-snippets')
const TSC = join(ROOT, 'node_modules/typescript/bin/tsc')

const { createServer } = await import('vite')
const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } },
})

/** { file, component, label, kind: 'usage' | 'app', code } */
const snippets = []
/** Base name (Button) → catalogue path without extension (components/button/Button). */
const byBase = new Map()
/** Exported name (TextField) → base name of its file (Input). */
const exported = new Map()
try {
  const { catalog } = await vite.ssrLoadModule('/src/catalog/index.ts')
  const { sandboxApps } = await vite.ssrLoadModule('/src/catalog/components/sandbox-apps.ts')
  const { sourcePaths, loadSource } = await vite.ssrLoadModule('/src/catalog/sources.ts')

  for (const path of sourcePaths().filter((p) => p.startsWith('components/'))) {
    const base = path.split('/').pop().replace(/\.(t|j)sx?$/, '')
    byBase.set(base, path.replace(/\.(t|j)sx?$/, ''))
    for (const m of (await loadSource(path)).matchAll(/export\s+(?:default\s+)?(?:function|const|class)\s+([A-Z]\w*)/g)) if (!exported.has(m[1])) exported.set(m[1], base)
  }

  for (const def of catalog.components) {
    const seen = new Map()
    const cases = [
      ['propriedades padrão', def.defaultProps],
      ...def.variants.map((v) => [`variação “${v.name}”`, { ...def.defaultProps, ...v.props }]),
      ...(def.states ?? []).map((s) => [`estado “${s.name}”`, { ...def.defaultProps, ...s.props }]),
    ]
    for (const [label, props] of cases) {
      let code
      try {
        code = def.usage(props)
      } catch (e) {
        snippets.push({ component: def.id, label, kind: 'usage', error: `usage() lançou erro: ${String(e?.message ?? e)}` })
        continue
      }
      if (seen.has(code)) continue
      seen.set(code, true)
      snippets.push({ file: `usage/${def.id}-${seen.size}.tsx`, component: def.id, label: `“Como usar” com ${label}`, kind: 'usage', code })
    }
    const app = sandboxApps[def.id]
    if (app) snippets.push({ file: `app/${def.id}.tsx`, component: def.id, label: 'App.tsx de exemplo', kind: 'app', code: app })
  }
} finally {
  await vite.close()
}

/* ------------------------------------------------------------ generated files */

// Window globals that read like state (`open={open}` would bind to window.open): declared as any,
// in a scope the snippet's own declarations shadow.
const GLOBALS = ['open', 'close', 'closed', 'status', 'name', 'length', 'top', 'parent', 'origin', 'event', 'history', 'location', 'screen', 'scroll', 'focus', 'blur', 'print', 'find', 'stop', 'self', 'frames', 'opener']

const flatImports = (code, file) =>
  code.replace(/(from\s+['"])\.\/([\w-]+)(['"])/g, (all, a, base, b) => {
    const target = byBase.get(base)
    if (!target) return all
    let rel = relative(dirname(join(OUT, file)), join(ROOT, 'src/catalog', target)).split('\\').join('/')
    if (!rel.startsWith('.')) rel = `./${rel}`
    return `${a}${rel}${b}`
  })

/** A usage snippet as a module: imports on top, statements inside a component that returns the JSX. */
function usageModule(code, declared) {
  const lines = code.replace(/\r\n?/g, '\n').split('\n')
  let i = 0
  const imports = []
  while (i < lines.length && (!lines[i].trim() || /^\s*import\s/.test(lines[i]))) {
    // An import may span several lines: keep going until its `from '…'`.
    if (/^\s*import\s/.test(lines[i]) && !/from\s+['"]|^\s*import\s+['"]/.test(lines[i])) {
      while (i < lines.length && !/from\s+['"]/.test(lines[i])) imports.push(lines[i++])
    }
    imports.push(lines[i++] ?? '')
  }
  const rest = lines.slice(i)
  const jsxAt = rest.findIndex((l) => l.trim().startsWith('<'))
  const statements = jsxAt === -1 ? rest : rest.slice(0, jsxAt)
  const jsx = jsxAt === -1 ? [] : rest.slice(jsxAt)
  return [
    ...imports,
    // A name that reads like a type (Member, Row) may be used as one: it gets both meanings.
    ...declared.map((n) => (/^[A-Z]/.test(n) ? `declare const ${n}: any\ntype ${n} = any` : `declare const ${n}: any`)),
    '',
    'export async function Usage() {',
    `  const { ${GLOBALS.join(', ')} } = {} as any`,
    '  {',
    ...statements.map((l) => `    ${l}`),
    jsx.length ? `    return (\n      <>\n${jsx.map((l) => `        ${l}`).join('\n')}\n      </>\n    )` : '    return null',
    '  }',
    '}',
    '',
  ].join('\n')
}

const tsconfig = (name, files, strict) => {
  const path = join(OUT, `tsconfig.${name}.json`)
  writeFileSync(
    path,
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noImplicitAny: strict,
        skipLibCheck: true,
        isolatedModules: true,
        noEmit: true,
        types: [],
      },
      files,
    }),
  )
  return path
}

function typecheck(name, list, strict) {
  if (!list.length) return []
  const config = tsconfig(name, list.map((s) => s.file), strict)
  const run = spawnSync(process.execPath, [TSC, '-p', config, '--pretty', 'false'], { cwd: OUT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const errors = []
  for (const line of `${run.stdout}${run.stderr}`.split(/\r?\n/)) {
    const m = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line)
    if (m) errors.push({ file: resolve(OUT, m[1]), line: Number(m[2]), code: m[4], message: m[5] })
    else if (line.trim() && run.status !== 0 && !errors.length && !/^\s/.test(line)) errors.push({ file: '', line: 0, code: '', message: line.trim() })
  }
  return errors
}

const write = (s, code) => {
  mkdirSync(dirname(join(OUT, s.file)), { recursive: true })
  writeFileSync(join(OUT, s.file), code)
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const usages = snippets.filter((s) => s.kind === 'usage' && s.file)
const apps = snippets.filter((s) => s.kind === 'app')
for (const s of usages) write(s, usageModule(flatImports(s.code, s.file), []))
for (const s of apps) write(s, flatImports(s.code, s.file))

// First pass: what the usage snippets use without declaring.
const problems = snippets.filter((s) => s.error).map((s) => ({ s, message: s.error }))
const undeclared = new Map()
for (const e of typecheck('usage', usages, false)) {
  const m = /^Cannot find name '(\w+)'/.exec(e.message)
  const s = usages.find((u) => join(OUT, u.file) === e.file)
  if (!m || !s) continue
  if (!undeclared.has(s)) undeclared.set(s, new Set())
  undeclared.get(s).add(m[1])
}
for (const [s, names] of undeclared) {
  const missingImports = [...names].filter((n) => exported.has(n))
  for (const n of missingImports) problems.push({ s, message: `usa <${n}> sem importar: acrescente import { ${n} } from './${exported.get(n)}'` })
  write(s, usageModule(flatImports(s.code, s.file), [...names]))
}

// Second pass, and the apps in strict mode.
const relativeLine = (s, line) => {
  const text = (s.kind === 'app' ? flatImports(s.code, s.file) : usageModule(flatImports(s.code, s.file), [...(undeclared.get(s) ?? [])])).split('\n')[line - 1]
  return text?.trim()
}
for (const [name, list, strict] of [['usage', usages, false], ['app', apps, true]]) {
  for (const e of typecheck(name, list, strict)) {
    const s = list.find((x) => join(OUT, x.file) === e.file)
    if (s && /^Cannot find name/.test(e.message) && s.kind === 'usage') continue // reported above as a missing import
    if (s) problems.push({ s, message: `${e.code}: ${e.message} (na linha “${relativeLine(s, e.line) ?? '?'}”)` })
    else problems.push({ s: { component: '?', label: e.file ? relative(ROOT, e.file) : 'tsc' }, message: `${e.code ? `${e.code}: ` : ''}${e.message}${e.line ? ` (linha ${e.line})` : ''}` })
  }
}

const total = usages.length + apps.length
if (!problems.length) {
  console.log(`Exemplos de uso: ${usages.length} trechos de “Como usar” e ${apps.length} App.tsx compilam contra os componentes reais.`)
  process.exit(0)
}
console.error(`${problems.length} problema(s) em ${total} exemplos de uso:`)
for (const { s, message } of problems) console.error(`  ${s.component} · ${s.label}: ${message}`)
console.error('\nCorrija em src/catalog/components/<pasta>/definition.tsx (“Como usar”) ou no mapa de exemplos do registro (App.tsx).')
process.exit(1)
