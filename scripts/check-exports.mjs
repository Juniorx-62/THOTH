/**
 * Validação real das exportações: leva cada componente, item do Kit HTML,
 * animação e modelo de tela para FORA do THOTH e confere se funciona.
 *
 *   node scripts/check-exports.mjs [--stale] [--only=component:button,kit:accordion] [--kinds=component,layout]
 *                                  [--formats=react,html] [--dir=pasta] [--no-write]
 *
 * --stale valida só o que mudou desde a última validação: cada resultado guarda a
 * impressão digital do código validado (src/features/export/fingerprint.ts) e
 * entra de novo quem não tem resultado ou cuja impressão mudou. É o que o GitHub
 * Actions roda depois de cada push na main (.github/workflows/exports.yml).
 * Exportações iguais (o HTML de um componente é o item do Kit equivalente)
 * recebem o mesmo resultado. O relatório só é regravado quando algum resultado
 * muda, e o código de saída é 1 quando alguma exportação validada tem problema.
 *
 * React: um projeto Vite + React + TypeScript (+ Tailwind CSS 4 quando o código
 * usa) por exportação, com SÓ as dependências que a exportação declara,
 * instaladas do npm. Confere arquivos e imports, dependências declaradas,
 * classes CSS geradas, tsc --noEmit e vite build.
 * HTML: uma página só com os arquivos exportados, sem React e sem nada do THOTH.
 * Os dois são abertos no Chrome sem janela: renderização, console, cliques,
 * acessibilidade básica e rolagem lateral em 375 px.
 *
 * O resultado vai para src/features/export/report.json (lido pelos painéis de
 * exportação). Precisa de internet na primeira vez (npm install) e do Chrome.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const only = opt('only')?.split(',')
const kinds = opt('kinds')?.split(',') ?? ['component', 'kit', 'animation', 'layout']
const formats = opt('formats')?.split(',') ?? ['react', 'html']
const WORK = resolve(opt('dir') ?? join(realpathSync.native(tmpdir()), 'thoth-export-check'))
const write = !args.includes('--no-write')
const staleOnly = args.includes('--stale')
const t0 = Date.now()
const log = (...m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0).padStart(4)} s]`, ...m)

/* ------------------------------------------- one run at a time per work folder */

// Each run recreates the projects under WORK: two runs at once would delete each other's.
mkdirSync(WORK, { recursive: true })
const LOCK = join(WORK, '.lock')
const running = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return e.code === 'EPERM'
  }
}
try {
  writeFileSync(LOCK, String(process.pid), { flag: 'wx' })
} catch (e) {
  if (e.code !== 'EEXIST') throw e
  const holder = Number(readFileSync(LOCK, 'utf8'))
  if (holder && running(holder)) {
    console.error(`Outra execução do check-exports (processo ${holder}) está usando ${WORK}. Espere ela terminar ou use --dir=<outra pasta>.`)
    process.exit(2)
  }
  // Left behind by a run that was killed.
  writeFileSync(LOCK, String(process.pid))
}
process.on('exit', () => {
  try {
    if (readFileSync(LOCK, 'utf8') === String(process.pid)) rmSync(LOCK, { force: true })
  } catch {
    // already gone
  }
})
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130))

const reportPath = join(ROOT, 'src/features/export/report.json')
const previous = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : { results: {} }

/* ------------------------------------------------ 1. exports from THOTH itself */

const { createServer } = await import('vite')
const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } },
})

/** Every export of the catalogue, with its fingerprint; the run validates the ones selected below. */
const allExports = []
try {
  const cat = await vite.ssrLoadModule('/src/catalog/index.ts')
  const ex = await vite.ssrLoadModule('/src/features/export/index.ts')
  const lazy = await vite.ssrLoadModule('/src/catalog/animations/definitions/code-defaults.ts')
  // Effects with their own file load their source lazily: all of it must be here before exporting.
  await lazy.lazySources.loadAll()

  const refs = [
    ...cat.catalog.components.map((c) => ({ kind: 'component', id: c.id })),
    ...cat.catalog.kit.map((c) => ({ kind: 'kit', id: c.id })),
    ...cat.catalog.animations.map((c) => ({ kind: 'animation', id: c.id })),
    ...cat.catalog.layouts.map((c) => ({ kind: 'layout', id: c.id })),
  ]
  for (const ref of refs) {
    const bundle = await ex.loadExport(ref)
    for (const format of ['react', 'html']) {
      const impl = bundle[format]
      const available = ex.isAvailable(impl)
      allExports.push({ key: `${ref.kind}:${ref.id}`, kind: ref.kind, format, impl: available ? impl : null, reason: impl.reason, hash: available ? ex.exportFingerprint(impl) : null })
    }
  }
} finally {
  await vite.close()
}

const inScope = (e) => kinds.includes(e.kind) && formats.includes(e.format) && (!only || only.includes(e.key))
const changed = (e) => {
  const before = previous.results?.[e.key]?.[e.format]
  return !before?.hash || before.hash !== e.hash
}
const exportsList = allExports.filter(inScope)
const selected = exportsList.filter((e) => e.impl && (!staleOnly || changed(e)))
log(`${exportsList.length} exportações (${exportsList.filter((e) => e.impl).length} disponíveis); ${selected.length} para validar em ${WORK}`)
if (staleOnly) {
  if (selected.length) log(`mudaram desde a última validação: ${[...new Set(selected.map((e) => e.key))].join(', ')}`)
  else log('nada mudou desde a última validação')
}

/** One validation per distinct project (a Kit HTML piece is the HTML of several React components). */
const projects = new Map()
for (const e of selected) if (!projects.has(e.impl.slug)) projects.set(e.impl.slug, e.impl)
/** Fingerprint of the code each project was built from: equal exports elsewhere share its result. */
const validatedHash = new Map([...projects].map(([slug, impl]) => [slug, allExports.find((e) => e.impl === impl).hash]))

/* ------------------------------------------------------- 2. write the projects */

const results = new Map() // slug → { checks, issues }
const result = (slug) => {
  if (!results.has(slug)) results.set(slug, { checks: {}, issues: [] })
  return results.get(slug)
}
const pass = (slug, check, detail) => (result(slug).checks[check] ??= { ok: true, ...(detail ? { detail } : {}) })
const fail = (slug, check, message, fix) => {
  const r = result(slug)
  r.checks[check] = { ok: false, detail: r.checks[check]?.detail }
  r.issues.push({ check, message, ...(fix ? { fix } : {}) })
}
const na = (slug, check) => (result(slug).checks[check] = { ok: null })

const reactDir = join(WORK, 'react')
const htmlDir = join(WORK, 'html')
/** Version of a package installed for the React projects: what the checks really ran with. */
const installedVersion = (name) => {
  try {
    return JSON.parse(readFileSync(join(reactDir, 'node_modules', name, 'package.json'), 'utf8')).version
  } catch {
    return undefined
  }
}
const projectDir = (impl) => join(impl.format === 'react' ? join(reactDir, 'p') : htmlDir, impl.slug)
for (const dir of [join(reactDir, 'p'), htmlDir]) {
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
}

for (const impl of projects.values()) {
  const dir = projectDir(impl)
  for (const f of impl.files.filter((x) => x.zip !== false)) {
    mkdirSync(dirname(join(dir, f.path)), { recursive: true })
    writeFileSync(join(dir, f.path), f.code)
  }
  for (const a of impl.assets) {
    const src = join(ROOT, 'public', ...a.url.split('/').filter(Boolean))
    mkdirSync(dirname(join(dir, a.path)), { recursive: true })
    if (existsSync(src)) cpSync(src, join(dir, a.path))
    else fail(impl.slug, 'files', `Arquivo de mídia não encontrado no THOTH: ${a.url}`)
  }
}

/* ------------------------------------------------------ 3. static checks (React) */

const reactImpls = [...projects.values()].filter((i) => i.format === 'react')
const htmlImpls = [...projects.values()].filter((i) => i.format === 'html')

const SPEC = /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g
const pkgName = (s) => (s.startsWith('@') ? s.split('/').slice(0, 2).join('/') : s.split('/')[0])
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? (n === 'node_modules' || n === 'dist' ? [] : walk(p)) : [p]
  })

let dsThoth, dsFor
if (reactImpls.length) {
  const { __unstable__loadDesignSystem } = await import(pathToFileURL(join(ROOT, 'node_modules/tailwindcss/dist/lib.mjs')).href)
  const TW = join(ROOT, 'node_modules/tailwindcss')
  const loadStylesheet = async (id, base) => {
    if (id.startsWith('@fontsource')) return { path: id, base, content: '' }
    const path = id === 'tailwindcss' ? join(TW, 'index.css') : id.startsWith('tailwindcss/') ? join(TW, id.slice(12)) : resolve(base, id)
    return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
  }
  dsThoth = await __unstable__loadDesignSystem(readFileSync(join(ROOT, 'src/styles/app.css'), 'utf8'), { base: join(ROOT, 'src/styles'), loadStylesheet })
  const cache = new Map()
  dsFor = async (cssPath) => {
    if (!cache.has(cssPath)) cache.set(cssPath, await __unstable__loadDesignSystem(readFileSync(cssPath, 'utf8'), { base: dirname(cssPath), loadStylesheet }))
    return cache.get(cssPath)
  }
}
const STRING = /(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g
const CLASSY = /^!?-?[a-z@*[][\w\-:/.[\]()%#,!&>*~=+'"@]*$/
const candidates = (source) => {
  const out = new Set()
  for (const m of source.matchAll(STRING)) for (const t of m[2].split(/\s+/)) if (t && t.length < 120 && CLASSY.test(t)) out.add(t)
  return [...out]
}

for (const impl of reactImpls) {
  const dir = projectDir(impl)
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const declared = new Set(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))
  const sources = walk(join(dir, 'src')).filter((p) => /\.(tsx?|jsx?|css)$/.test(p))
  const missingFiles = []
  const undeclared = new Set()
  for (const file of sources.filter((p) => /\.(tsx?|jsx?)$/.test(p))) {
    const code = readFileSync(file, 'utf8')
    for (const m of code.matchAll(SPEC)) {
      const spec = m[1] ?? m[2]
      if (spec.startsWith('.')) {
        const base = resolve(dirname(file), spec)
        const ok = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts'].some((ext) => existsSync(base + ext) && statSync(base + ext).isFile())
        if (!ok) missingFiles.push(`${relative(dir, file).split(sep).join('/')} → ${spec}`)
      } else if (!declared.has(pkgName(spec))) undeclared.add(pkgName(spec))
    }
  }
  if (missingFiles.length) fail(impl.slug, 'imports', `Imports sem arquivo: ${missingFiles.join('; ')}`, 'Inclua o arquivo na exportação (o grafo de imports em src/features/export/graph.ts deve achá-lo).')
  else pass(impl.slug, 'imports')
  pass(impl.slug, 'files', `${impl.files.filter((f) => f.role !== 'project').length} arquivos`)
  if (undeclared.size) fail(impl.slug, 'deps', `Pacotes usados sem estar no package.json: ${[...undeclared].join(', ')}`, 'Declare o pacote em KNOWN_VERSIONS (src/lib/code/dependencies.ts) ou remova o import.')
  else pass(impl.slug, 'deps', Object.keys(pkg.dependencies).join(', '))

  // Every THOTH class in the code must produce CSS in the exported setup (Tailwind 4 + thoth-theme.css).
  const css = join(dir, 'src/index.css')
  if (/tailwindcss/.test(readFileSync(css, 'utf8'))) {
    const ds = await dsFor(css)
    const all = [...new Set(sources.filter((p) => /\.(tsx?|jsx?)$/.test(p)).flatMap((p) => candidates(readFileSync(p, 'utf8'))))]
    const inThoth = dsThoth.candidatesToCss(all)
    const inExport = ds.candidatesToCss(all)
    const lost = all.filter((_, i) => inThoth[i] && !inExport[i])
    if (lost.length) fail(impl.slug, 'classes', `Classes que o THOTH gera e o projeto exportado não: ${lost.slice(0, 12).join(' ')}`, 'Mova a regra (utilitário, variante ou token) para src/styles/catalog.css, que vai dentro de thoth-theme.css.')
    else pass(impl.slug, 'classes', `${inExport.filter(Boolean).length} classes`)
  } else na(impl.slug, 'classes')
}

/* --------------------------------------------- 4. install, tsc and vite build */

if (reactImpls.length) {
  const deps = {}
  const devDeps = {}
  for (const impl of reactImpls) {
    const pkg = JSON.parse(readFileSync(join(projectDir(impl), 'package.json'), 'utf8'))
    Object.assign(deps, pkg.dependencies)
    Object.assign(devDeps, pkg.devDependencies)
  }
  // Installed once and reused: a run that needs nothing new (a partial run, --only) keeps what is there.
  const stamp = join(reactDir, 'node_modules', '.thoth-installed.json')
  const wanted = { ...deps, ...devDeps }
  // The cache lives in the temp folder, which the system may prune: a stamp whose packages lost
  // files (seen: vite without dist/client) would make every later run crash. Reinstall from scratch.
  const sentinels = ['vite/dist/client/client.mjs', 'vite/dist/node/index.js', 'typescript/lib/tsc.js', ...Object.keys(wanted).map((n) => `${n}/package.json`)]
  const broken = existsSync(stamp) && sentinels.some((f) => !existsSync(join(reactDir, 'node_modules', f)))
  if (broken) {
    log('cache de node_modules incompleto (arquivos apagados da pasta temporária): reinstalando…')
    rmSync(join(reactDir, 'node_modules'), { recursive: true, force: true })
  }
  const installed = existsSync(stamp) ? JSON.parse(readFileSync(stamp, 'utf8')) : {}
  const missingDeps = Object.entries(wanted).filter(([name, version]) => installed[name] !== version)
  if (missingDeps.length) {
    const all = { ...installed, ...wanted }
    const keep = (names) => Object.fromEntries(Object.entries(all).filter(([n]) => names.includes(n)))
    const runtime = Object.keys(all).filter((n) => !(n in devDeps) && !['vite', '@vitejs/plugin-react', 'typescript', '@types/react', '@types/react-dom', 'tailwindcss', '@tailwindcss/vite'].includes(n))
    const manifest = { name: 'thoth-export-check', private: true, type: 'module', dependencies: keep(runtime), devDependencies: keep(Object.keys(all).filter((n) => !runtime.includes(n))) }
    writeFileSync(join(reactDir, 'package.json'), JSON.stringify(manifest, null, 2))
    log(`npm install (${missingDeps.map(([n]) => n).join(', ')})…`)
    const r = spawnSync('npm install --no-audit --no-fund --loglevel=error', { cwd: reactDir, shell: true, stdio: 'inherit' })
    if (r.status !== 0) throw new Error('npm install falhou')
    writeFileSync(stamp, JSON.stringify(all))
  }

  log(`tsc --noEmit em ${reactImpls.length} projetos…`)
  writeFileSync(
    join(reactDir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { target: 'ES2022', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, isolatedModules: true, noEmit: true, types: ['vite/client'] },
      include: ['p/*/src'],
    }),
  )
  const tsc = spawnSync(process.execPath, [join(reactDir, 'node_modules/typescript/bin/tsc'), '-p', join(reactDir, 'tsconfig.json'), '--pretty', 'false'], { cwd: reactDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const errors = new Map()
  for (const line of `${tsc.stdout}`.split(/\r?\n/)) {
    const m = /^p[\\/]([^\\/]+)[\\/](.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line)
    if (m) errors.set(m[1], [...(errors.get(m[1]) ?? []), `${m[2].replace(/\\/g, '/')}:${m[3]} ${m[5]} ${m[6]}`])
  }
  for (const impl of reactImpls) {
    const list = errors.get(impl.slug)
    if (list) fail(impl.slug, 'typecheck', `${list.length} erro(s) de tipo: ${list.slice(0, 3).join(' | ')}`, 'Corrija os tipos no arquivo indicado (o editor do THOTH não checa tipos; um projeto real checa).')
    else pass(impl.slug, 'typecheck', `TypeScript ${(installedVersion('typescript') ?? '').split('.').slice(0, 2).join('.')}, strict`)
  }

  const { build } = await import(pathToFileURL(join(reactDir, 'node_modules/vite/dist/node/index.js')).href)
  let n = 0
  for (const impl of reactImpls) {
    const dir = projectDir(impl)
    try {
      await build({ root: dir, logLevel: 'silent', configFile: join(dir, 'vite.config.ts'), build: { reportCompressedSize: false } })
      pass(impl.slug, 'build', 'Vite 8')
    } catch (e) {
      fail(impl.slug, 'build', `vite build falhou: ${String(e.message ?? e).split('\n')[0].slice(0, 300)}`, 'Veja o import ou o arquivo citado no erro.')
    }
    if (++n % 25 === 0) log(`vite build: ${n}/${reactImpls.length}`)
  }
}

/* ------------------------------------------------------------ 5. run in Chrome */

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' }
/**
 * Every project is served at the root of its own origin, <slug>.localhost:<port> (browsers send
 * *.localhost to this machine), as it would be once deployed: absolute paths such as /fotos/x.webp
 * resolve inside the project, never in THOTH or in another project.
 */
const http = createHttpServer((req, res) => {
  const slug = (req.headers.host ?? '').split('.')[0]
  const root = existsSync(join(reactDir, 'p', slug, 'dist')) ? join(reactDir, 'p', slug, 'dist') : join(htmlDir, slug)
  let path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html')
  if (!slug || !path.startsWith(root) || !existsSync(path)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
  res.end(readFileSync(path))
})
await new Promise((ok) => http.listen(0, ok))
const port = http.address().port

const { transform } = await import('sucrase')
const a11yJs = transform(readFileSync(join(ROOT, 'src/lib/a11y-check.ts'), 'utf8'), { transforms: ['typescript', 'imports'] }).code
const A11Y = `(() => { const exports = {}; const module = { exports }; ${a11yJs}; window.__thothA11y = exports; })();`

const urlFor = (impl) => `http://${impl.slug}.localhost:${port}/`

const PROBE = `(() => {
  const root = document.getElementById('root') || document.body;
  const visible = [...root.querySelectorAll('*')].filter((el) => {
    if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(el.tagName)) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  return { elements: visible.length, text: (root.innerText || '').trim().length };
})()`

// Nothing to validate (a --stale run after a change that left every export as it was): no browser.
const chrome = projects.size ? await launch() : null
const chromeVersion = chrome ? (await chrome.send('Browser.getVersion')).product : previous.environment?.chrome
// The browser asks every new origin for /favicon.ico on its own: not the export's fault.
const errorsOf = (page) => page.errors().filter((e) => !/favicon\.ico/.test(e))
// Transform-like properties: what "moving" means for the reduced-motion check (a fade alone is allowed).
const REDUCED_MOTION_PROBE = `(async () => {
  const MOVING = /^(transform|translate|scale|rotate|offset-?distance|offsetDistance|left|top|right|bottom|background-position|backgroundPosition)$/i;
  const describe = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(' ').filter(Boolean).slice(0, 2).join('.') : '');
  const out = new Set();
  for (const a of document.getAnimations()) {
    if (a.playState !== 'running' || !a.effect || typeof a.effect.getKeyframes !== 'function') continue;
    const props = a.effect.getKeyframes().flatMap((k) => Object.keys(k));
    if (props.some((p) => MOVING.test(p))) out.add('animação ' + (a.animationName || a.transitionProperty || 'WAAPI') + ' em ' + describe(a.effect.target ?? document.body));
  }
  const root = document.getElementById('root') || document.body;
  const els = [root, ...root.querySelectorAll('*')].slice(0, 600);
  const sample = () => els.map((el) => { const s = getComputedStyle(el); return s.transform + '|' + s.translate + '|' + s.scale + '|' + s.rotate; });
  const first = sample();
  await new Promise((r) => setTimeout(r, 400));
  const second = sample();
  els.forEach((el, i) => { if (first[i] !== second[i]) out.add('transform mudando em ' + describe(el)); });
  return [...out];
})()`
let done = 0
const queue = [...reactImpls, ...htmlImpls]
const JOBS = Number(opt('jobs') ?? 4)
try {
  await Promise.all(Array.from({ length: JOBS }, async () => {
  for (let impl = queue.shift(); impl; impl = queue.shift()) {
    const slug = impl.slug
    if (impl.format === 'react' && results.get(slug)?.checks.build?.ok === false) {
      for (const c of ['render', 'console', 'interaction', 'a11y', 'responsive']) na(slug, c)
      continue
    }
    // Under load (several jobs, npm installs running) the browser can stall on a
    // page: a check that throws gets one more try, on a fresh page, before it
    // counts against the export.
    for (let attempt = 1; ; attempt++) {
    const page = await chrome.newPage({ width: 1280, height: 800 })
    try {
      await page.goto(urlFor(impl), { waitMs: impl.slug.startsWith('layout') ? 1500 : 1000 })
      const loadErrors = errorsOf(page)
      const probe = await page.eval(PROBE)
      if (probe.elements > 0) pass(slug, 'render', `${probe.elements} elementos visíveis`)
      else fail(slug, 'render', 'Nada visível na página.', 'Confira se o exemplo monta o componente e se o CSS chega.')

      if (impl.format === 'html') {
        const iso = await page.eval(`(() => ({ react: typeof window.React !== 'undefined' || [...document.scripts].some((s) => /^react(-dom)?([.@-]|$)/.test((s.getAttribute('src') || '').split('/').pop())), external: performance.getEntriesByType('resource').map((e) => e.name).filter((u) => !u.startsWith(location.origin)) }))()`)
        if (iso.react || iso.external.length) fail(slug, 'isolation', `${iso.react ? 'Usa React. ' : ''}${iso.external.length ? `Busca recursos fora do projeto: ${iso.external.slice(0, 3).join(', ')}` : ''}`)
        else pass(slug, 'isolation')
      }

      await page.eval(A11Y)
      const a11y = await page.eval(`window.__thothA11y.auditElement(document.getElementById('root') || document.body).map((i) => ({ rule: i.rule, severity: i.severity, element: i.element, help: i.help }))`)
      const a11yErrors = a11y.filter((i) => i.severity === 'error')
      if (a11yErrors.length) fail(slug, 'a11y', a11yErrors.slice(0, 3).map((i) => `${i.rule}: ${i.element}`).join(' | '), a11yErrors[0].help)
      else pass(slug, 'a11y', a11y.length ? `${a11y.length} aviso(s)` : undefined)

      page.clearEvents()
      // Decisão 0027, etapa 6: o HTML estático não tem comportamento. Clicar nele não prova nada,
      // então a interação fica "não se aplica" em vez de aprovada.
      const clicked = impl.relation === 'static' ? null : await page.eval(`(async () => {
        window.alert = window.confirm = window.prompt = () => true;
        // A form with no handler of its own would reload the page: the host app wires it.
        document.addEventListener('submit', (e) => e.preventDefault(), true);
        const root = document.getElementById('root') || document.body;
        const all = [...root.querySelectorAll('button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, input[type="checkbox"], input[type="radio"]')];
        const targets = all.filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.disabled && el.getAttribute('aria-disabled') !== 'true'; }).slice(0, 6);
        for (const el of targets) {
          el.click();
          await new Promise((r) => setTimeout(r, 160));
          document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          await new Promise((r) => setTimeout(r, 80));
        }
        return targets.length;
      })()`)
      const clickErrors = errorsOf(page)
      if (clicked === null) result(slug).checks.interaction = { ok: null, detail: 'estático: sem comportamento, a interação fica por conta de quem usa' }
      else if (clickErrors.length) fail(slug, 'interaction', `Erro depois de clicar: ${clickErrors[0].slice(0, 240)}`)
      else pass(slug, 'interaction', clicked ? `${clicked} controles` : 'sem controles')

      await page.resize(375, 800, true)
      await page.goto(urlFor(impl), { waitMs: 900 })
      const mobileErrors = errorsOf(page)
      const overflow = await page.eval(`(() => { const w = document.documentElement.scrollWidth; return w > innerWidth + 1 ? w : 0 })()`)
      if (overflow) fail(slug, 'responsive', `A página fica com ${overflow} px de largura em 375 px (rola de lado).`, 'Use max-w-full / larguras relativas no componente ou no exemplo.')
      else pass(slug, 'responsive')

      // Decisão 0027, etapa 2: with prefers-reduced-motion on, an animation export must not keep anything
      // moving. 500 ms after the load, no running transform animation (WAAPI, CSS) and no element whose
      // transform still changes between two samples (Motion and requestAnimationFrame write the style).
      let motionErrors = []
      if (slug.startsWith('animation')) {
        await page.resize(1280, 800, false)
        await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
        await page.goto(urlFor(impl), { waitMs: 500 })
        const moving = await page.eval(REDUCED_MOTION_PROBE)
        motionErrors = errorsOf(page)
        await page.call('Emulation.setEmulatedMedia', { features: [] })
        if (moving.length) fail(slug, 'reducedMotion', `Ainda se move com movimento reduzido: ${moving.slice(0, 3).join(' | ')}`, 'Com prefers-reduced-motion: reduce, não toque sozinha (ou troque por um fade curto) e pare o que é contínuo.')
        else pass(slug, 'reducedMotion')
      }

      const consoleErrors = [...new Set([...loadErrors, ...mobileErrors, ...motionErrors])]
      if (consoleErrors.length) fail(slug, 'console', consoleErrors.slice(0, 2).map((e) => e.slice(0, 240)).join(' | '), 'Abra a página exportada com o console aberto e corrija o erro.')
      else pass(slug, 'console')
      break
    } catch (e) {
      if (attempt < 2) continue
      fail(slug, 'render', `A página não abriu: ${String(e.message ?? e).slice(0, 200)}`)
      break
    } finally {
      await page.close()
    }
    }
    if (++done % 25 === 0) log(`Chrome: ${done}/${reactImpls.length + htmlImpls.length}`)
  }
  }))
} finally {
  await chrome?.close()
  http.close()
}

/* ------------------------------------------------------------------ 6. report */

const validatedAt = new Date().toISOString()
// A partial run (--stale, --only, --kinds, --formats) keeps the other results.
const partial = staleOnly || only || opt('kinds') || opt('formats')
const nextResults = partial ? structuredClone(previous.results ?? {}) : {}
const tally = {}
const written = []
for (const e of allExports) {
  // Every export whose code is the one a project was built from takes its result:
  // the selected ones and their equals (a Kit item and the components it is the HTML of).
  if (!e.impl || !projects.has(e.impl.slug) || e.hash !== validatedHash.get(e.impl.slug)) continue
  const r = results.get(e.impl.slug) ?? { checks: {}, issues: [] }
  const failed = Object.values(r.checks).some((c) => c.ok === false)
  const status = failed ? 'fail' : e.impl.portability === 'portable' ? 'pass' : 'pass-deps'
  nextResults[e.key] = { ...(nextResults[e.key] ?? {}), [e.format]: { status, relation: e.impl.relation, checks: r.checks, issues: r.issues, ...(e.hash ? { hash: e.hash } : {}), validatedAt } }
  written.push(e)
  const k = `${e.kind}.${e.format}.${status}`
  tally[k] = (tally[k] ?? 0) + 1
}
// Formats with no export lose any old result, and so do pieces that left the catalogue.
for (const e of exportsList) if (!e.impl && nextResults[e.key]) delete nextResults[e.key][e.format]
// The relation (decisão 0027) belongs to the code, not to the run: every kept result that still describes
// the code (same fingerprint) carries the current one, so export:coverage can tell complete HTML from static.
for (const e of allExports) {
  const kept = e.impl && nextResults[e.key]?.[e.format]
  if (kept && kept.hash === e.hash) kept.relation = e.impl.relation
}
const known = new Set(allExports.map((e) => e.key))
for (const key of Object.keys(nextResults)) if (!known.has(key) || !Object.keys(nextResults[key]).length) delete nextResults[key]

// Rewritten only when a result changed: a --stale run with nothing to do leaves the file as it is.
const reportChanged = JSON.stringify(nextResults) !== JSON.stringify(previous.results ?? {})
const report = {
  generatedAt: validatedAt,
  environment: {
    node: process.version,
    chrome: chromeVersion,
    vite: installedVersion('vite') ?? previous.environment?.vite,
    typescript: installedVersion('typescript') ?? previous.environment?.typescript,
    tailwindcss: installedVersion('tailwindcss') ?? previous.environment?.tailwindcss,
  },
  results: nextResults,
}
if (write && reportChanged) writeFileSync(reportPath, `${JSON.stringify(report, null, 1)}\n`)
console.log('\nResultado por tipo e formato:')
for (const [k, v] of Object.entries(tally).sort()) console.log(`  ${k.padEnd(28)} ${v}`)
const failures = written.filter((e) => nextResults[e.key][e.format].status === 'fail')
if (failures.length) {
  console.log(`\nCom problemas (${failures.length}):`)
  for (const e of failures) console.log(`  ${e.key} [${e.format}] ${results.get(e.impl.slug).issues.map((i) => `${i.check}: ${i.message}`).join(' · ').slice(0, 400)}`)
  process.exitCode = 1
}
log(!write ? 'relatório não gravado (--no-write)' : reportChanged ? `relatório gravado em ${relative(ROOT, reportPath)}` : 'relatório sem mudanças')
log(`projetos de teste em ${WORK} (recriados a cada execução; node_modules fica em cache)`)
