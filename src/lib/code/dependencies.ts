/**
 * Static import analysis — the "Dependencies" panels are derived from real
 * source code, never typed by hand.
 */

export interface DetectedDependency {
  name: string
  kind: 'package' | 'local' | 'css'
  /** Version THOTH runs (KNOWN_VERSIONS), when known. */
  version?: string
  imported: string[]
}

/**
 * Versions THOTH itself ships with: shown in the panels, pinned in exported
 * package.json files and in the sandbox CDN. Kept by hand; npm run check:catalog
 * fails when one differs from what is installed.
 */
export const KNOWN_VERSIONS: Record<string, string> = {
  react: '19.3.1',
  'react-dom': '19.3.1',
  motion: '14.14.0',
  '@hugeicons/react': '1.1.10',
  '@hugeicons/core-free-icons': '4.4.0',
}

const IMPORT_RE =
  /(?:^|\n)\s*import\s+(?:type\s+)?(?:([\w*{}\s,$]+?)\s+from\s+)?['"]([^'"]+)['"]|(?:^|[^.\w])require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g

/** Package name from a specifier: "motion/react" → "motion", "@a/b/c" → "@a/b". */
export function packageName(specifier: string): string {
  if (specifier.startsWith('@')) return specifier.split('/').slice(0, 2).join('/')
  return specifier.split('/')[0]
}

export function detectDependencies(source: string): DetectedDependency[] {
  const map = new Map<string, DetectedDependency>()
  for (const match of source.matchAll(IMPORT_RE)) {
    const clause = match[1] ?? ''
    const spec = match[2] ?? match[3] ?? match[4]
    if (!spec) continue
    const isLocal = spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('~')
    const isCss = /\.(css|scss)$/.test(spec)
    const name = isLocal || isCss ? spec : packageName(spec)
    const kind: DetectedDependency['kind'] = isCss ? 'css' : isLocal ? 'local' : 'package'
    const entry = map.get(name) ?? { name, kind, version: KNOWN_VERSIONS[name], imported: [] }
    // Runtime bindings only — `type X` specifiers disappear at compile time.
    const names = clause
      .replace(/[{}]/g, ',')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith('type '))
      .map((s) => s.split(/\s+as\s+/)[0])
    for (const n of names) if (!entry.imported.includes(n)) entry.imported.push(n)
    map.set(name, entry)
  }
  return [...map.values()].sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'package' ? -1 : 1))
}

export function packageDependencies(source: string): DetectedDependency[] {
  return detectDependencies(source).filter((d) => d.kind === 'package')
}
