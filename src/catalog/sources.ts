import { useEffect, useState } from 'react'
/** A catalogue file to show as code: its display name and its path inside src/catalog. */
export interface SourcePath {
  name: string
  path: string
}

/**
 * Source text of every catalogue file shown as code. Loaded on demand: the
 * text is only needed when someone opens a code tab, copies or downloads, so
 * it stays out of the main bundle (it is as large as the components themselves).
 */
const loaders = import.meta.glob<string>(
  [
    './components/**/*.{ts,tsx}',
    './layouts/**/*.tsx',
    './layouts/screens/*.ts',
    '!./components/**/definition*.tsx',
    '!./components/registry*.ts',
    '!./components/sandbox-apps.ts',
  ],
  { query: '?raw', import: 'default' },
)

export interface LoadedFile {
  name: string
  source: string
}

/** Whether a catalogue file exists (path inside src/catalog, with extension). */
export const hasSource = (path: string) => `./${path}` in loaders

/** Every catalogue file that can be shown as code (paths inside src/catalog). */
export const sourcePaths = () => Object.keys(loaders).map((k) => k.slice(2))

export function loadSource(path: string): Promise<string> {
  const load = loaders[`./${path}`]
  return load ? load() : Promise.reject(new Error(`Arquivo de código não encontrado: ${path}`))
}

export const loadSources = (files: SourcePath[]): Promise<LoadedFile[]> =>
  Promise.all(files.map(async (f) => ({ name: f.name, source: await loadSource(f.path) })))

/** Source files of a catalogue item; `null` while loading. */
export function useSources(files: SourcePath[]): LoadedFile[] | null {
  const [loaded, setLoaded] = useState<LoadedFile[] | null>(null)
  const key = files.map((f) => f.path).join('|')
  useEffect(() => {
    let alive = true
    setLoaded(null)
    loadSources(files).then(
      (r) => alive && setLoaded(r),
      () => alive && setLoaded(files.map((f) => ({ name: f.name, source: `// Não foi possível carregar ${f.path}. Recarregue a página.` }))),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return loaded
}
