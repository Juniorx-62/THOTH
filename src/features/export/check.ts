/**
 * "Validar agora": runs an export as if it had been pasted into a clean
 * project, inside the same sandbox the Code Playground uses (an <iframe
 * sandbox="allow-scripts"> without allow-same-origin: opaque origin, no access
 * to THOTH's DOM or storage; results come back only through postMessage).
 *
 * Unlike the Playground, nothing of THOTH is injected:
 * - React: only the exported files; imports resolve by real path (a missing
 *   file fails), packages only from package.json (an undeclared one fails),
 *   Tailwind CSS 4 with only the exported thoth-theme.css.
 * - HTML: only the exported page, its CSS and JS; no React.
 *
 * It complements scripts/check-exports.mjs (which also type-checks and builds
 * with Vite in real npm projects); here the code is transpiled by sucrase.
 */
import a11ySource from '~/lib/a11y-check.ts?raw'
import { SANDBOX_VALIDATION, compileReact, consoleBridge, stripImports, TAILWIND_BROWSER } from '~/features/sandbox/sandbox'
import { packageName } from '~/lib/code/dependencies'
import { importSpecifiers, resolveRelative } from './graph'
import type { CheckId, CheckResult, FormatValidation, ValidationIssue } from './report'
import type { ExportImplementation } from './types'

const EXT = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts']

/** Probe run inside the page once the parent asks: render, accessibility, clicks and width. */
const PROBE = `(() => {
  addEventListener('message', async (e) => {
    if (e.source !== parent || !e.data || e.data.__thothCheck !== 'run') return;
    const root = document.getElementById('root') || document.body;
    const visible = [...root.querySelectorAll('*')].filter((el) => {
      if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(el.tagName)) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }).length;
    let a11y = [];
    try { a11y = window.__thothA11y.auditElement(root).map((i) => ({ rule: i.rule, severity: i.severity, element: i.element, help: i.help })); } catch (err) { console.error(err); }
    let clicked = 0;
    if (e.data.interact) {
      window.alert = window.confirm = window.prompt = () => true;
      document.addEventListener('submit', (ev) => ev.preventDefault(), true);
      const all = [...root.querySelectorAll('button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, input[type="checkbox"], input[type="radio"]')];
      const targets = all.filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.disabled && el.getAttribute('aria-disabled') !== 'true'; }).slice(0, 6);
      for (const el of targets) {
        el.click(); clicked++;
        await new Promise((r) => setTimeout(r, 160));
        document.activeElement && document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await new Promise((r) => setTimeout(r, 80));
      }
    }
    const width = document.documentElement.scrollWidth;
    parent.postMessage({ __thothCheck: 'result', visible, a11y, clicked, overflow: width > innerWidth + 1 ? width : 0, react: typeof window.React !== 'undefined', resources: performance.getEntriesByType('resource').map((r) => r.name) }, '*');
  });
})();`

let a11yScript: Promise<string> | undefined
/** The live-preview accessibility checker, transpiled for the page. */
function a11yInPage() {
  a11yScript ??= import('sucrase').then(({ transform }) => {
    const js = transform(a11ySource, { transforms: ['typescript', 'imports'] }).code
    return `(() => { const exports = {}; const module = { exports }; ${js}; window.__thothA11y = exports; })();`
  })
  return a11yScript
}

const escapeScript = (code: string) => code.replace(/<\/script/gi, '<\\/script')

interface RunResult {
  visible: number
  a11y: Array<{ rule: string; severity: 'error' | 'warning'; element: string; help: string }>
  clicked: number
  overflow: number
  react: boolean
  resources: string[]
  errors: string[]
}

/** Loads a document in a hidden sandboxed frame, waits for it to settle and asks the probe for results. */
function runDocument(doc: string, width: number, interact: boolean, settle = 1800): Promise<RunResult> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', SANDBOX_VALIDATION)
    frame.setAttribute('aria-hidden', 'true')
    frame.tabIndex = -1
    // In the viewport (throttled frames would not run timers), but invisible and out of the way.
    frame.style.cssText = `position:fixed;right:0;bottom:0;width:${width}px;height:800px;border:0;opacity:0.01;pointer-events:none;z-index:-1`
    const errors: string[] = []
    let finished = false
    const finish = (r: Omit<RunResult, 'errors'> | null) => {
      if (finished) return
      finished = true
      window.removeEventListener('message', onMessage)
      clearTimeout(timeout)
      frame.remove()
      resolve({ ...(r ?? { visible: 0, a11y: [], clicked: 0, overflow: 0, react: false, resources: [] }), errors: r ? errors : [...errors, 'A página não respondeu a tempo.'] })
    }
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow) return
      const data = e.data as { __thoth?: boolean; level?: string; text?: string; __thothCheck?: string }
      if (data?.__thoth && data.level === 'error' && typeof data.text === 'string') errors.push(data.text.slice(0, 400))
      if (data?.__thothCheck === 'result') finish(data as unknown as Omit<RunResult, 'errors'>)
    }
    window.addEventListener('message', onMessage)
    const timeout = setTimeout(() => finish(null), settle + 12000)
    frame.addEventListener('load', () => setTimeout(() => frame.contentWindow?.postMessage({ __thothCheck: 'run', interact }, '*'), settle))
    frame.srcdoc = doc
    document.body.appendChild(frame)
  })
}

function reactDocument(modules: Record<string, string>, deps: Record<string, string>, css: Record<string, string>, theme: string | null, a11y: string) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>${consoleBridge}</script>
${theme !== null ? `<script src="${TAILWIND_BROWSER}"></script>\n<style type="text/tailwindcss">${theme}</style>` : ''}
</head>
<body>
<div id="root"></div>
<script>${escapeScript(a11y)}</script>
<script>${escapeScript(PROBE)}</script>
<script type="module">
const modules = ${escapeScript(JSON.stringify(modules))};
const deps = ${escapeScript(JSON.stringify(deps))};
const css = ${escapeScript(JSON.stringify(css))};
const EXT = ${JSON.stringify(EXT)};
const external = {};
try {
  await Promise.all(Object.entries(deps).map(async ([name, url]) => { external[name] = await import(url); }));
} catch (e) {
  console.error('Não foi possível baixar os pacotes (esm.sh). A validação do React precisa de internet. ' + (e && e.message));
  throw e;
}
const interop = (ns) => ({ __esModule: true, ...ns, default: ns.default ?? ns });
const join = (from, spec) => { const parts = from.split('/').slice(0, -1); for (const s of spec.split('/')) { if (s === '..') parts.pop(); else if (s !== '.' && s) parts.push(s); } return parts.join('/'); };
const injected = new Set();
const cache = {};
function load(file) {
  if (cache[file]) return cache[file].exports;
  const module = { exports: {} };
  cache[file] = module;
  const require = (spec) => {
    if (spec.startsWith('.')) {
      const base = join(file, spec);
      if (base in css) {
        if (!injected.has(base)) { injected.add(base); const s = document.createElement('style'); s.textContent = css[base]; document.head.appendChild(s); }
        return {};
      }
      const target = EXT.map((e) => base + e).find((p) => p in modules);
      if (!target) throw new Error('Import sem arquivo: "' + spec + '" em ' + file + '. O arquivo não veio na exportação.');
      return load(target);
    }
    if (external[spec]) return interop(external[spec]);
    throw new Error('Pacote não declarado no package.json: "' + spec + '" (importado em ' + file + ').');
  };
  new Function('require', 'module', 'exports', modules[file] + '\\n//# sourceURL=' + file)(require, module, module.exports);
  return module.exports;
}
try { load('src/main.tsx'); } catch (e) { console.error(e); }
</script>
</body>
</html>`
}

function htmlDocument(impl: ExportImplementation, a11y: string) {
  const files = new Map(impl.files.map((f) => [f.path, f.code]))
  const origin = location.origin
  const assets = new Map(impl.assets.map((a) => [a.path, `${origin}${a.url}`]))
  let page = files.get('index.html') ?? ''
  page = page
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href: string) => (files.has(href) ? `<style>${files.get(href)}</style>` : m))
    .replace(/<script src="([^"]+)"><\/script>/g, (m, src: string) => (files.has(src) ? `<script>${escapeScript(files.get(src)!)}</script>` : m))
    .replace(/(["'(])((?:assets|brand)\/[\w./%-]+)/g, (m, q: string, p: string) => (assets.has(p) ? `${q}${assets.get(p)}` : m))
  return page.replace('<head>', `<head>\n<script>${consoleBridge}</script>`).replace('</body>', `<script>${escapeScript(a11y)}</script>\n<script>${escapeScript(PROBE)}</script>\n</body>`)
}

export interface CheckProgress {
  step: string
}

/** Validates an export in this browser. React needs internet (packages from esm.sh, Tailwind from jsDelivr). */
export async function checkInBrowser(impl: ExportImplementation, onStep?: (step: string) => void): Promise<FormatValidation> {
  const checks: Partial<Record<CheckId, CheckResult>> = {}
  const issues: ValidationIssue[] = []
  const fail = (check: CheckId, message: string, fix?: string) => {
    checks[check] = { ok: false }
    issues.push({ check, message, ...(fix ? { fix } : {}) })
  }
  const pass = (check: CheckId, detail?: string) => (checks[check] ??= { ok: true, ...(detail ? { detail } : {}) })
  const a11y = await a11yInPage()
  const files = new Map(impl.files.map((f) => [f.path, f.code]))
  let doc: string

  if (impl.format === 'react') {
    onStep?.('Conferindo arquivos e dependências')
    const pkg = JSON.parse(files.get('package.json') ?? '{"dependencies":{}}') as { dependencies: Record<string, string> }
    const declared = new Set(Object.keys(pkg.dependencies))
    const code = impl.files.filter((f) => f.zip !== false && /^src\/.*\.(tsx?|jsx?)$/.test(f.path))
    const missing: string[] = []
    const undeclared = new Set<string>()
    for (const f of code) {
      for (const spec of importSpecifiers(f.code)) {
        if (spec.startsWith('.')) {
          const base = resolveRelative(f.path, spec)
          if (!EXT.some((e) => files.has(base + e))) missing.push(`${f.path} → ${spec}`)
        } else if (!declared.has(packageName(spec))) undeclared.add(packageName(spec))
      }
    }
    pass('files', `${impl.files.filter((f) => f.role !== 'project').length} arquivos`)
    if (missing.length) fail('imports', `Imports sem arquivo: ${missing.join('; ')}`)
    else pass('imports')
    if (undeclared.size) fail('deps', `Pacotes usados sem estar no package.json: ${[...undeclared].join(', ')}`)
    else pass('deps', [...declared].join(', '))
    checks.typecheck = { ok: null, detail: 'só na validação automática (tsc)' }
    checks.build = { ok: null, detail: 'só na validação automática (Vite)' }
    checks.classes = { ok: null, detail: 'só na validação automática' }

    onStep?.('Transpilando')
    const compiled = await compileReact(code.map((f) => ({ name: f.path, content: f.code })))
    if (!compiled.ok) {
      fail('transpile', `Erro de sintaxe: ${compiled.error}`)
      return { status: 'fail', checks, issues }
    }
    pass('transpile', 'sucrase')
    // Only what package.json declares is "installed": anything else must fail at runtime, as in a real project.
    const deps = Object.fromEntries(compiled.dependencies.filter((d) => declared.has(packageName(d.specifier))).map((d) => [d.specifier, d.url]))
    const css: Record<string, string> = {}
    for (const f of impl.files) if (f.path.endsWith('.css') && f.path.startsWith('src/')) css[f.path] = stripImports(f.code)
    const index = files.get('src/index.css') ?? ''
    const theme = /tailwindcss/.test(index) ? (files.get('src/thoth-theme.css') ?? '') : null
    doc = reactDocument(compiled.modules, deps, css, theme, a11y)
  } else {
    pass('files', `${impl.files.length} arquivos`)
    doc = htmlDocument(impl, a11y)
  }

  onStep?.('Executando no desktop (1024 px)')
  const desktop = await runDocument(doc, 1024, true)
  onStep?.('Executando no celular (375 px)')
  const mobile = await runDocument(doc, 375, false, 1200)

  if (desktop.visible > 0) pass('render', `${desktop.visible} elementos visíveis`)
  else fail('render', 'Nada visível na página.')
  if (impl.format === 'html') {
    const outside = desktop.resources.filter((u) => !u.startsWith(location.origin) && !u.startsWith('data:'))
    if (desktop.react || outside.length) fail('isolation', `${desktop.react ? 'Usa React. ' : ''}${outside.length ? `Busca recursos externos: ${outside.slice(0, 2).join(', ')}` : ''}`)
    else pass('isolation')
  }
  const a11yErrors = desktop.a11y.filter((i) => i.severity === 'error')
  if (a11yErrors.length) fail('a11y', a11yErrors.slice(0, 3).map((i) => `${i.rule}: ${i.element}`).join(' | '), a11yErrors[0].help)
  else pass('a11y', desktop.a11y.length ? `${desktop.a11y.length} aviso(s)` : undefined)
  pass('interaction', desktop.clicked ? `${desktop.clicked} controles` : 'sem controles')
  if (mobile.overflow) fail('responsive', `A página fica com ${mobile.overflow} px de largura em 375 px (rola de lado).`, 'Use max-w-full ou larguras relativas.')
  else pass('responsive')
  const errors = [...new Set([...desktop.errors, ...mobile.errors])]
  if (errors.length) {
    checks.interaction = desktop.errors.length ? { ok: false } : checks.interaction
    fail('console', errors.slice(0, 2).join(' | '))
  } else pass('console')

  const failed = Object.values(checks).some((c) => c?.ok === false)
  return { status: failed ? 'fail' : impl.portability === 'portable' ? 'pass' : 'pass-deps', checks, issues }
}
