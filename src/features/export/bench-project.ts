/**
 * A Bancada num projeto só: cada peça da mesa entra com o seu código e o seu exemplo (o `App.tsx` da
 * exportação dela, aqui renomeado para uma demonstração), e uma página reúne todas, na ordem da mesa.
 * Os arquivos que duas peças compartilham entram uma vez.
 */
import { KNOWN_VERSIONS } from '~/lib/code/dependencies'
import { loadExport } from './index'
import { reactProject } from './project'
import type { ExportAsset, ExportFile, ExportImplementation } from './types'

export interface BenchProject {
  slug: string
  files: ExportFile[]
  assets: ExportAsset[]
  /** O que ficou de fora e por quê (peça sem versão React, por exemplo). */
  skipped: string[]
}

const SKIP_PACKAGES = new Set(['react', 'react-dom', 'tailwindcss', '@tailwindcss/vite'])

const camel = (slug: string) =>
  slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('')

export async function buildBenchProject(ids: string[]): Promise<BenchProject> {
  const unique = [...new Set(ids)]
  const impls: Array<{ id: string; name: string; impl: ExportImplementation }> = []
  const skipped: string[] = []
  for (const id of unique) {
    const bundle = await loadExport({ kind: 'component', id })
    if ('unavailable' in bundle.react) skipped.push(`${bundle.name}: sem versão em React`)
    else impls.push({ id, name: bundle.name, impl: bundle.react })
  }

  const files = new Map<string, ExportFile>()
  const assets = new Map<string, ExportAsset>()
  const packages = new Set<string>()
  const demos: Array<{ name: string; file: string; component: string }> = []

  for (const { id, name, impl } of impls) {
    for (const f of impl.files) {
      if ((f.role === 'source' || f.role === 'style' || f.role === 'script' || f.role === 'markup') && f.zip !== false && !files.has(f.path)) files.set(f.path, f)
    }
    for (const a of impl.assets) assets.set(a.path, a)
    for (const d of impl.dependencies) if (d.kind === 'npm' && !SKIP_PACKAGES.has(d.name) && KNOWN_VERSIONS[d.name]) packages.add(d.name)
    const app = impl.files.find((f) => f.path === 'src/App.tsx')
    if (app) {
      const component = `${camel(id)}Demo`
      const path = `src/demos/${id}.tsx`
      // O exemplo vive uma pasta abaixo: os imports relativos sobem um nível, e a página deixa de ocupar a tela toda.
      const code = app.code
        .replace(/from '\.\//g, "from '../")
        .replace('export default function App()', `export default function ${component}()`)
        .replace(/min-h-screen/g, 'min-h-48')
      files.set(path, { path, code, role: 'example' })
      demos.push({ name, file: `./demos/${id}`, component })
    }
  }

  const slug = 'bancada-thoth'
  const appCode = `${demos.map((d) => `import ${d.component} from '${d.file}'`).join('\n')}

export default function App() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-12 p-8">
      <header>
        <h1 className="text-2xl font-semibold">Bancada do THOTH</h1>
        <p className="text-fg-muted">${demos.length} ${demos.length === 1 ? 'peça' : 'peças'} do seu projeto, cada uma com o exemplo que acompanha a exportação dela.</p>
      </header>
${demos
  .map(
    (d) => `      <section aria-label="${d.name}" className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-fg-muted">${d.name}</h2>
        <${d.component} />
      </section>`,
  )
  .join('\n')}
    </div>
  )
}
`
  const project = reactProject({ slug, title: 'Bancada do THOTH', packages: [...packages].sort(), tailwind: true })
  const all: ExportFile[] = [...files.values(), { path: 'src/App.tsx', code: appCode, role: 'example' }, ...project]
  return { slug, files: all, assets: [...assets.values()], skipped }
}

/** Baixa o projeto da Bancada como .zip (arquivos, mais as fotos de exemplo que as peças usam). */
export async function downloadBenchProject(ids: string[]) {
  const { createZip } = await import('./zip')
  const { downloadFile } = await import('~/lib/utils')
  const p = await buildBenchProject(ids)
  const files = p.files.map((f) => ({ path: `${p.slug}/${f.path}`, data: f.code }))
  const assets = await Promise.all(
    p.assets.map(async (a) => {
      const res = await fetch(a.url)
      if (!res.ok) throw new Error(`Não foi possível baixar ${a.url}`)
      return { path: `${p.slug}/${a.path}`, data: new Uint8Array(await res.arrayBuffer()) }
    }),
  )
  downloadFile(`${p.slug}.zip`, createZip([...files, ...assets]))
  return p
}
