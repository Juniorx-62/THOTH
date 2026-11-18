/**
 * The sandbox where code that is not THOTH's runs: the Code Playground and
 * "Validar agora" (src/features/export/check.ts) build their documents here.
 *
 * Isolation: both iframes leave out allow-same-origin, so the code runs in an
 * opaque origin with no access to THOTH's DOM, cookies, localStorage or
 * IndexedDB. Output reaches the app only via postMessage, and the app only
 * accepts messages whose source is that iframe. Never add allow-same-origin.
 */

/** Code Playground: scripts, plus alert/confirm/prompt that people's code may call. */
export const SANDBOX_PLAYGROUND = 'allow-scripts allow-modals'
/** "Validar agora": scripts only; the probe answers alert and confirm itself. */
export const SANDBOX_VALIDATION = 'allow-scripts'
import type { SnippetFile } from '~/data/types'
import { KNOWN_VERSIONS, detectDependencies, packageName } from '~/lib/code/dependencies'
import brandTailwind from '@brand/tokens/tailwind.css?raw'
import brandColors from '@brand/tokens/colors.css?raw'
import brandType from '@brand/tokens/typography.css?raw'
import brandTokens from '@brand/tokens/design-tokens.css?raw'
import appCss from '~/styles/app.css?raw'
import catalogCss from '~/styles/catalog.css?raw'

export const TAILWIND_BROWSER = 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5'
const REACT = KNOWN_VERSIONS.react

export const stripImports = (css: string) => css.replace(/^@import[^;]+;\s*$/gm, '').replace(/^@source[^;]+;\s*$/gm, '')

/** Plain CSS variables (works without Tailwind — HTML mode). */
const tokenCss = [brandColors, brandType, stripImports(brandTokens)].join('\n')

/** Tailwind source for the browser build: brand @theme + the components' utilities + THOTH's app utilities. */
const tailwindSource = [stripImports(brandTailwind), tokenCss, catalogCss, stripImports(appCss)].join('\n')

export interface ResolvedDependency {
  specifier: string
  url: string
  version?: string
}

/**
 * Packages so large that the sandbox asks esm.sh only for the names the code
 * imports (`?exports=`): the whole Hugeicons set is about 6 MB, a few icons ~1 KB.
 */
const TREE_SHAKEN = new Set(['@hugeicons/core-free-icons'])

/** esm.sh URL for a bare specifier, pinned to THOTH's versions when known. */
export function cdnUrl(specifier: string, only?: string[]): string {
  const pkg = packageName(specifier)
  const sub = specifier.slice(pkg.length)
  const version = KNOWN_VERSIONS[pkg]
  const at = version ? `${pkg}@${version}` : pkg
  const query = [pkg === 'react' ? '' : `deps=react@${REACT},react-dom@${REACT}`, only?.length ? `exports=${only.join(',')}` : ''].filter(Boolean).join('&')
  return `https://esm.sh/${at}${sub}${query ? `?${query}` : ''}`
}

const REQUIRE_RE = /require\(\s*["']([^"']+)["']\s*\)/g

export interface CompileResult {
  ok: boolean
  modules: Record<string, string>
  dependencies: ResolvedDependency[]
  error?: string
}

/** Transpile TS/JSX files to CommonJS with sucrase (loaded on demand). */
export async function compileReact(files: SnippetFile[]): Promise<CompileResult> {
  const { transform } = await import('sucrase')
  const modules: Record<string, string> = {}
  const bare = new Set<string>(['react', 'react/jsx-runtime', 'react-dom/client'])
  // Named imports of the tree-shaken packages (null: something needs the whole module).
  const named = new Map<string, Set<string> | null>()
  for (const f of files) {
    if (!/\.(t|j)sx?$/.test(f.name)) continue
    for (const d of detectDependencies(f.content)) {
      if (d.kind !== 'package' || !TREE_SHAKEN.has(d.name) || named.get(d.name) === null) continue
      const names = d.imported.filter((n) => /^[A-Za-z_$][\w$]*$/.test(n))
      if (!names.length || names.length !== d.imported.length) named.set(d.name, null)
      else named.set(d.name, new Set([...(named.get(d.name) ?? []), ...names]))
    }
    try {
      const isTs = /\.tsx?$/.test(f.name)
      const out = transform(f.content, {
        transforms: isTs ? ['typescript', 'jsx', 'imports'] : ['jsx', 'imports'],
        jsxRuntime: 'automatic',
        production: true,
        filePath: f.name,
      }).code
      modules[f.name] = out
      for (const m of out.matchAll(REQUIRE_RE)) {
        const spec = m[1]
        if (!spec.startsWith('.') && !spec.startsWith('/')) bare.add(spec)
      }
    } catch (e) {
      const err = e as Error & { loc?: { line: number; column: number } }
      return {
        ok: false,
        modules: {},
        dependencies: [],
        error: `${f.name}${err.loc ? ` (linha ${err.loc.line}, coluna ${err.loc.column})` : ''}: ${err.message.replace(/\s*\(\d+:\d+\)$/, '')}`,
      }
    }
  }
  const dependencies = [...bare].sort().map((s) => {
    const only = s === packageName(s) ? named.get(s) : null
    return { specifier: s, url: cdnUrl(s, only ? [...only].sort() : undefined), version: KNOWN_VERSIONS[packageName(s)] }
  })
  return { ok: true, modules, dependencies }
}

export const consoleBridge = `(() => {
  const seen = new WeakSet();
  const fmt = (v) => {
    if (typeof v === 'string') return v;
    if (v instanceof Error) return v.stack || v.message;
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
    if (v instanceof Element) return '<' + v.tagName.toLowerCase() + '>';
    try {
      return JSON.stringify(v, (k, x) => {
        if (typeof x === 'object' && x !== null) { if (seen.has(x)) return '[Circular]'; seen.add(x); }
        if (typeof x === 'bigint') return x.toString() + 'n';
        return x;
      }, 2) ?? String(v);
    } catch { return String(v); }
  };
  const send = (level, args) => { try { parent.postMessage({ __thoth: true, level, text: args.map(fmt).join(' ') }, '*'); } catch {} };
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { send(level, args); original(...args); };
  }
  window.__thothSend = send;
  // Theme switches arrive as messages (no reload): repaint, then confirm on the next frame.
  addEventListener('message', (e) => {
    const t = e.source === parent && e.data && e.data.__thothTheme;
    if (t !== 'dark' && t !== 'light') return;
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
    requestAnimationFrame(() => parent.postMessage({ __thothThemeAck: t }, '*'));
  });
  addEventListener('error', (e) => send('error', [e.message + (e.lineno ? ' (linha ' + e.lineno + ')' : '')]));
  addEventListener('unhandledrejection', (e) => send('error', ['Promessa rejeitada sem tratamento: ' + fmt(e.reason)]));
})();`

const head = (theme: string, extra = '') => `<!doctype html>
<html lang="pt-BR" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&family=Geist+Mono:wght@400..500&display=swap" rel="stylesheet">
<script>${consoleBridge}</script>
${extra}
</head>`

export function buildHtmlDocument(files: SnippetFile[], theme: string): string {
  const html = files.find((f) => f.name.endsWith('.html'))?.content ?? ''
  const css = files.filter((f) => f.name.endsWith('.css')).map((f) => f.content).join('\n')
  const js = files.filter((f) => /\.m?js$/.test(f.name)).map((f) => f.content).join('\n;\n')
  const body = html.replace(/<!doctype[^>]*>|<\/?html[^>]*>|<head>[\s\S]*?<\/head>|<\/?body[^>]*>/gi, '')
  return `${head(theme, `<style>${tokenCss}\nhtml,body{margin:0;font-family:var(--font-sans);background:var(--color-background);color:var(--color-fg)}\n${css}</style>`)}
<body>
${body}
<script type="module">
try {
${js}
} catch (e) { console.error(e); }
</script>
</body>
</html>`
}

export function buildReactDocument(compiled: CompileResult, entry: string, css: string, theme: string): string {
  const deps = Object.fromEntries(compiled.dependencies.map((d) => [d.specifier, d.url]))
  return `${head(
    theme,
    `<script src="${TAILWIND_BROWSER}"></script>
<style type="text/tailwindcss">${tailwindSource}</style>
<style>html,body{margin:0;min-height:100%}#root{min-height:100vh}${css}</style>`,
  )}
<body class="bg-background text-fg font-sans">
<div id="root"></div>
<script type="module">
const modules = ${JSON.stringify(compiled.modules)};
const deps = ${JSON.stringify(deps)};
const entry = ${JSON.stringify(entry)};
const external = {};
try {
  await Promise.all(Object.entries(deps).map(async ([name, url]) => { external[name] = await import(url); }));
} catch (e) {
  console.error('Não foi possível carregar as dependências do esm.sh. Verifique sua conexão com a internet.\\n' + (e && e.message));
  throw e;
}
const interop = (ns) => ({ __esModule: true, ...ns, default: ns.default ?? ns });
const names = Object.keys(modules);
const base = (s) => s.split('/').pop().replace(/\\.(t|j)sx?$/, '');
function resolveFile(spec) {
  const clean = spec.replace(/^\\.\\/?/, '');
  return names.find((n) => n === clean) || names.find((n) => base(n) === base(spec));
}
const cache = {};
function load(file) {
  if (cache[file]) return cache[file].exports;
  const module = { exports: {} };
  cache[file] = module;
  const require = (spec) => {
    if (external[spec]) return interop(external[spec]);
    const target = resolveFile(spec);
    if (!target) throw new Error('Não foi possível encontrar "' + spec + '", importado em ' + file + '. Crie esse arquivo no projeto ou importe um pacote npm pelo nome.');
    return load(target);
  };
  new Function('require', 'module', 'exports', modules[file] + '\\n//# sourceURL=' + file)(require, module, module.exports);
  return module.exports;
}
try {
  const App = load(entry).default;
  if (typeof App !== 'function') throw new Error(entry + ' precisa exportar um componente React com export default.');
  const React = external['react'];
  external['react-dom/client'].createRoot(document.getElementById('root')).render(React.createElement(App));
  window.__thothSend('system', ['Prévia atualizada a partir de ' + entry]);
} catch (e) {
  console.error(e);
}
</script>
</body>
</html>`
}
