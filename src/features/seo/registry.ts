/**
 * Registry for the shadcn CLI (ui.shadcn.com/docs/registry): /r/<id>.json describes one React component of
 * THOTH as a registry item, built from the same React export as the code panel and the .zip, so
 *
 *   npx shadcn@latest add https://<site>/r/button.json
 *
 * copies its files (folders kept, under components/thoth/) and installs its packages. /r/registry.json lists
 * every item. The theme (thoth-theme.css) goes along as a file: import it after Tailwind, as the page says.
 */
import { catalog } from '~/catalog'
import { SITE_NAME, absoluteUrl } from '~/lib/site'
import { crawlerFileHeaders } from './sitemap'

const SCHEMA_ITEM = 'https://ui.shadcn.com/schema/registry-item.json'
const SCHEMA_REGISTRY = 'https://ui.shadcn.com/schema/registry.json'

const json = (body: unknown, status = 200) => new Response(`${JSON.stringify(body, null, 2)}\n`, { status, headers: { ...crawlerFileHeaders('application/json; charset=utf-8'), 'access-control-allow-origin': '*', 'x-robots-tag': 'noindex' } })

export async function registryItemResponse(id: string) {
  const def = catalog.components.find((c) => c.id === id)
  if (!def) return json({ error: `Componente não encontrado: ${id}` }, 404)
  const [{ loadExport }, { isAvailable }] = await Promise.all([import('~/features/export'), import('~/features/export/types')])
  const impl = (await loadExport({ kind: 'component', id })).react
  if (!isAvailable(impl)) return json({ error: `Sem exportação em React: ${id}` }, 404)
  const files = impl.files
    .filter((f) => f.role === 'source' || f.role === 'style')
    .map((f) => {
      const path = f.path.replace(/^src\//, '')
      const isTheme = f.role === 'style'
      return {
        path: `thoth/${path}`,
        type: isTheme ? 'registry:file' : 'registry:component',
        target: isTheme ? `styles/${path}` : `components/thoth/${path.replace(/^components\//, '')}`,
        content: f.code,
      }
    })
  const dependencies = impl.dependencies.filter((d) => d.kind === 'npm' && d.name !== 'react' && d.name !== 'react-dom').map((d) => d.name)
  return json({
    $schema: SCHEMA_ITEM,
    name: def.id,
    type: 'registry:component',
    title: def.name,
    description: `${def.description} Importe styles/thoth-theme.css depois do Tailwind CSS 4. Página: ${absoluteUrl(`/components/${def.id}`)}`,
    dependencies,
    files,
  })
}

export function registryIndexResponse() {
  return json({
    $schema: SCHEMA_REGISTRY,
    name: SITE_NAME.toLowerCase(),
    homepage: absoluteUrl('/'),
    items: catalog.components.map((c) => ({ name: c.id, type: 'registry:component', title: c.name, description: c.description })),
  })
}
