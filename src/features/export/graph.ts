/**
 * Local import graph of catalogue files. The files a component lists in its
 * definition are where the reading starts; every relative import is followed,
 * so the export always carries what the code really needs (a layout screen
 * brings the Button, Input… it imports) with the folders it expects.
 */
import { hasSource, loadSource } from '~/catalog/sources'
import { KNOWN_VERSIONS, packageName } from '~/lib/code/dependencies'

const SPEC =
  /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g

/** Import specifiers of a source file (static, re-exports and dynamic). */
export function importSpecifiers(source: string): string[] {
  return [...source.matchAll(SPEC)].map((m) => m[1] ?? m[2]).filter(Boolean)
}

/** "../_shared/floating" from "components/combobox/Combobox.tsx" → "components/_shared/floating". */
export function resolveRelative(from: string, specifier: string): string {
  const parts = from.split('/').slice(0, -1)
  for (const seg of specifier.split('/')) {
    if (seg === '..') parts.pop()
    else if (seg !== '.' && seg !== '') parts.push(seg)
  }
  return parts.join('/')
}

const EXTENSIONS = ['.tsx', '.ts', '/index.tsx', '/index.ts']

/** The catalogue file a relative import points to, or undefined. */
export function findSource(base: string): string | undefined {
  if (/\.(t|j)sx?$/.test(base) && hasSource(base)) return base
  for (const ext of EXTENSIONS) if (hasSource(base + ext)) return base + ext
  return undefined
}

export interface ModuleFile {
  /** Path inside src/catalog, e.g. components/_shared/floating.ts */
  path: string
  source: string
}

export interface ModuleGraph {
  files: ModuleFile[]
  /** npm packages imported (names, not specifiers), with THOTH's versions when known. */
  packages: Array<{ name: string; version?: string; imported: string[] }>
  /** Relative imports that point outside the catalogue (should never happen). */
  missing: string[]
  /** Absolute /fotos/ and /kit/ references (example photos and videos). */
  assets: string[]
}

const ASSET = /['"`(](\/(?:fotos|kit\/assets)\/[\w./%-]+\.(?:webp|jpe?g|png|avif|gif|svg|mp4|webm))/g

/** `const P = '/fotos/produtos/camiseta-'`: a path prefix kept in a constant. */
const ASSET_CONST = /const\s+(\w+)\s*=\s*['"`](\/(?:fotos|kit\/assets)\/[\w./%-]*)['"`]/g
/** `const photo = (file, …) => ({ src: `…/${file}-p.jpg`, thumb: … })`: a one-line helper that builds paths. */
const ASSET_HELPER = /const\s+(\w+)\s*=\s*\(\s*(\w+)[^)]*\)[^=\n]*=>([^\n]*)/g
const EXT = '(?:webp|jpe?g|png|avif|gif|svg|mp4|webm)'

/**
 * Example photos and videos a piece of code points to on THOTH (/fotos/…, /kit/assets/…): literal
 * paths, and paths built by a small helper from its calls (photo('baloes', …) → …/baloes-p.jpg),
 * also when the helper starts from a constant prefix. Anything else is caught by the validation (404).
 */
export function assetUrls(code: string) {
  let text = code
  for (const [, name, value] of code.matchAll(ASSET_CONST)) text = text.split(`\${${name}}`).join(value)
  const urls = [...text.matchAll(ASSET)].map((m) => m[1])
  for (const [, fn, arg, body] of text.matchAll(ASSET_HELPER)) {
    const templates = [...body.matchAll(new RegExp(`\`(\\/(?:fotos|kit\\/assets)\\/[\\w./%-]*)\\$\\{\\s*${arg}\\s*\\}([\\w./%-]*\\.${EXT})\``, 'g'))]
    if (!templates.length) continue
    for (const call of text.matchAll(new RegExp(`\\b${fn}\\(\\s*['"]([\\w-]+)['"]`, 'g'))) for (const t of templates) urls.push(`${t[1]}${call[1]}${t[2]}`)
  }
  return [...new Set(urls)]
}

/** Follows the relative imports of `entries` (paths inside src/catalog). Order: entries first, then discovery order. */
export async function collectModules(entries: string[]): Promise<ModuleGraph> {
  const seen = new Map<string, string>()
  const missing = new Set<string>()
  const packages = new Map<string, { name: string; version?: string; imported: Set<string> }>()
  const queue = [...entries]
  while (queue.length) {
    const path = queue.shift()!
    if (seen.has(path)) continue
    const source = await loadSource(path)
    seen.set(path, source)
    for (const spec of importSpecifiers(source)) {
      if (spec.startsWith('.')) {
        const target = findSource(resolveRelative(path, spec))
        if (target) {
          if (!seen.has(target)) queue.push(target)
        } else missing.add(`${path} → ${spec}`)
      } else if (!/\.(css|scss)$/.test(spec)) {
        const name = packageName(spec)
        const entry = packages.get(name) ?? { name, version: KNOWN_VERSIONS[name], imported: new Set<string>() }
        entry.imported.add(spec)
        packages.set(name, entry)
      }
    }
  }
  const files = [...seen].map(([path, source]) => ({ path, source }))
  const assets = [...new Set(files.flatMap((f) => assetUrls(f.source)))]
  return {
    files,
    packages: [...packages.values()].map((p) => ({ ...p, imported: [...p.imported] })).sort((a, b) => a.name.localeCompare(b.name)),
    missing: [...missing],
    assets,
  }
}

/** Bare package names a piece of code imports (for snippets that are not catalogue files). */
export function packagesOf(code: string) {
  const names = new Set<string>()
  for (const spec of importSpecifiers(code)) if (!spec.startsWith('.') && !/\.(css|scss)$/.test(spec)) names.add(packageName(spec))
  return [...names].sort().map((name) => ({ name, version: KNOWN_VERSIONS[name], imported: [name] }))
}
