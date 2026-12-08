/**
 * Integridade do catálogo, em segundos e sem navegador: confere as ligações
 * que o código mantém à mão e que só quebrariam ao abrir uma página.
 *
 *   node scripts/check-catalog.mjs
 *
 * Erros (código de saída 1):
 * - id repetido em componentes, Kit HTML, animações, telas ou exemplos;
 * - categoria que não existe em src/catalog/categories.ts (componentes, animações e telas), ou grupo do Kit HTML
 *   que não existe em kitGroups (os perfis do Markdown são tipados por eles);
 * - id da ordem de uma categoria (`order`) que não existe, que se repete ou que é de outra categoria;
 * - par React ↔ Kit HTML (src/features/export/counterparts.ts) com id que não existe;
 * - app de exemplo (sandbox-apps.ts e lotes) de um componente que não existe;
 * - arquivo de `files` que não existe, ou import relativo de um arquivo listado
 *   que ficou fora de `files` (o editor de código só recebe os arquivos listados);
 * - versão em KNOWN_VERSIONS (src/lib/code/dependencies.ts) diferente da instalada.
 * Avisos: categoria com uma peça só ou vazia; peça fora da ordem da sua categoria; componente, item do Kit ou tela
 * sem resultado em src/features/export/report.json (rode check:exports); e peça cujo código mudou
 * depois da validação guardada (a impressão digital não bate; o GitHub Actions
 * valida de novo depois do push); e src/catalog/html-relations.json atrasado em relação ao report.json.
 *
 * Carrega o catálogo pelo Vite (SSR), como scripts/check-exports.mjs.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const warnings = []

const { createServer } = await import('vite')
const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } },
})

try {
  const { catalog } = await vite.ssrLoadModule('/src/catalog/index.ts')
  const { componentCategories, animationCategories, layoutCategories } = await vite.ssrLoadModule('/src/catalog/categories.ts')
  const { componentToKit, layoutToKit } = await vite.ssrLoadModule('/src/features/export/counterparts.ts')
  const { sandboxApps } = await vite.ssrLoadModule('/src/catalog/components/sandbox-apps.ts')
  const { hasSource, loadSource } = await vite.ssrLoadModule('/src/catalog/sources.ts')
  const { importSpecifiers, findSource, resolveRelative } = await vite.ssrLoadModule('/src/features/export/graph.ts')
  const { KNOWN_VERSIONS } = await vite.ssrLoadModule('/src/lib/code/dependencies.ts')
  const { techName } = await vite.ssrLoadModule('/src/catalog/define.ts')

  // The light index (src/catalog/catalog-index.json): what pages that do not show
  // previews need (menu counts, search, page titles and descriptions, favourites),
  // generated from the registries so it never becomes a second source of truth.
  const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]))
  const index = {
    components: catalog.components.map((c) => ({ ...pick(c, ['id', 'name', 'term', 'description', 'category', 'tags', 'addedAt']), techName: techName(c) })),
    animations: catalog.animations.map((a) => pick(a, ['id', 'name', 'term', 'description', 'category', 'tags', 'addedAt', 'engine'])),
    layouts: catalog.layouts.map((l) => pick(l, ['id', 'name', 'description', 'category', 'tags', 'addedAt'])),
    examples: catalog.examples.map((e) => pick(e, ['id', 'title', 'description', 'mode', 'tags'])),
  }
  const indexText = `{\n${Object.entries(index)
    .map(([kind, items]) => `  ${JSON.stringify(kind)}: [\n${items.map((i) => `    ${JSON.stringify(i)}`).join(',\n')}\n  ]`)
    .join(',\n')}\n}\n`
  const indexPath = join(ROOT, 'src/catalog/catalog-index.json')
  if (process.argv.includes('--write')) {
    writeFileSync(indexPath, indexText)
    console.log('Índice leve gravado em src/catalog/catalog-index.json.')
  } else {
    const current = existsSync(indexPath) ? readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n') : ''
    if (current !== indexText) errors.push('src/catalog/catalog-index.json está desatualizado em relação aos registries: rode npm run catalog:index')
  }

  // Mapa de carregamento por peça (src/catalog/piece-map.json): qual arquivo e qual export guardam cada
  // componente e cada animação, para a página de uma peça baixar só ela (src/catalog/lazy-pieces.ts).
  // Peças definidas dentro dos registries ficam de fora: caem no carregamento completo.
  const { readdirSync } = await import('node:fs')
  const pieceMap = { components: {}, animations: {} }
  const scan = async (dir, suffix, kind, isPiece) => {
    const base = join(ROOT, 'src/catalog', dir)
    const files = readdirSync(base, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && f.name.endsWith(suffix))
      .map((f) => join(f.parentPath ?? f.path, f.name).split('\\').join('/'))
      .sort()
    for (const abs of files) {
      const rel = abs.slice(abs.indexOf('/src/catalog/') + '/src/catalog/'.length)
      const mod = await vite.ssrLoadModule('/src/catalog/' + rel)
      for (const [name, value] of Object.entries(mod)) {
        if (value && typeof value === 'object' && typeof value.id === 'string' && isPiece(value)) {
          const key = rel.slice(dir.length + 1).replace(/\.tsx?$/, '')
          pieceMap[kind][value.id] = [key, name]
        }
      }
    }
  }
  await scan('components', 'definition.tsx', 'components', (v) => 'Preview' in v)
  await scan('animations/definitions', '.tsx', 'animations', (v) => 'Demo' in v)
  const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))
  const pieceMapText = `${JSON.stringify({ components: sortObj(pieceMap.components), animations: sortObj(pieceMap.animations) }, null, 1)}\n`
  const pieceMapPath = join(ROOT, 'src/catalog/piece-map.json')
  if (process.argv.includes('--write')) {
    writeFileSync(pieceMapPath, pieceMapText)
    console.log('Mapa de peças gravado em src/catalog/piece-map.json.')
  } else {
    const current = existsSync(pieceMapPath) ? readFileSync(pieceMapPath, 'utf8').split('\r\n').join('\n') : ''
    if (current !== pieceMapText) errors.push('src/catalog/piece-map.json está desatualizado: rode npm run catalog:index')
  }

  // Relação do HTML de cada peça (src/catalog/html-relations.json), para as galerias filtrarem por
  // "HTML completo", "HTML estático" e "Só React" sem baixar o report.json inteiro. Vem do campo
  // `relation` do formato HTML no report.json; peça sem HTML (ou ainda sem validação) fica de fora.
  // Desatualizado é só aviso: o GitHub regrava o report.json depois do push, e o mapa segue no
  // próximo catalog:index.
  {
    const report = JSON.parse(readFileSync(join(ROOT, 'src/features/export/report.json'), 'utf8'))
    const relations = { component: {}, kit: {}, animation: {}, layout: {} }
    const kinds = [
      ['component', catalog.components],
      ['kit', catalog.kit],
      ['animation', catalog.animations],
      ['layout', catalog.layouts],
    ]
    for (const [kind, items] of kinds) {
      for (const { id } of items) {
        const relation = report.results[`${kind}:${id}`]?.html?.relation
        if (relation) relations[kind][id] = relation
      }
    }
    const relationsText = `{\n${Object.entries(relations)
      .map(([kind, map]) => `  ${JSON.stringify(kind)}: ${JSON.stringify(sortObj(map))}`)
      .join(',\n')}\n}\n`
    const relationsPath = join(ROOT, 'src/catalog/html-relations.json')
    if (process.argv.includes('--write')) {
      writeFileSync(relationsPath, relationsText)
      console.log('Relações do HTML gravadas em src/catalog/html-relations.json.')
    } else {
      const current = existsSync(relationsPath) ? readFileSync(relationsPath, 'utf8').split('\r\n').join('\n') : ''
      if (current !== relationsText) warnings.push('src/catalog/html-relations.json não acompanha o report.json (o filtro "Versão em HTML" das galerias pode estar atrasado): rode npm run catalog:index')
    }
  }

  const lists = {
    componente: catalog.components,
    'item do Kit HTML': catalog.kit,
    animação: catalog.animations,
    tela: catalog.layouts,
    exemplo: catalog.examples,
  }
  for (const [label, items] of Object.entries(lists)) {
    const seen = new Set()
    for (const { id } of items) {
      if (seen.has(id)) errors.push(`${label} com id repetido: ${id}`)
      seen.add(id)
    }
  }

  const ids = (items) => new Set(items.map((i) => i.id))
  const components = ids(catalog.components)
  const kit = ids(catalog.kit)
  const layouts = ids(catalog.layouts)

  const componentCats = new Set(componentCategories.map((c) => c.id))
  for (const c of catalog.components) if (!componentCats.has(c.category)) errors.push(`componente ${c.id}: categoria "${c.category}" não existe em componentCategories`)
  const { kitGroups } = await vite.ssrLoadModule('/src/catalog/kit/index.ts')
  const groups = new Set(kitGroups.map((g) => g.id))
  for (const k of catalog.kit) if (!groups.has(k.group)) errors.push(`item do Kit ${k.id}: grupo "${k.group}" não existe em kitGroups (src/catalog/kit/index.ts)`)
  const animationCats = new Set(animationCategories.map((c) => c.id))
  for (const a of catalog.animations) if (!animationCats.has(a.category)) errors.push(`animação ${a.id}: categoria "${a.category}" não existe em animationCategories`)
  const layoutCats = new Set(layoutCategories.map((c) => c.id))
  for (const l of catalog.layouts) if (!layoutCats.has(l.category)) errors.push(`tela ${l.id}: categoria "${l.category}" não existe em layoutCategories`)

  // The order of each category (ADR 0024): every id in `order` is a piece of that category, named once;
  // and no category with a single piece (a filter with one result says nothing).
  for (const [label, items, cats] of [['componente', catalog.components, componentCategories], ['animação', catalog.animations, animationCategories], ['tela', catalog.layouts, layoutCategories]]) {
    const byId = new Map(items.map((i) => [i.id, i]))
    for (const c of cats) {
      const named = new Set()
      for (const id of c.order ?? []) {
        if (named.has(id)) errors.push(`${label}: "${id}" repetido na ordem da categoria "${c.id}"`)
        named.add(id)
        const item = byId.get(id)
        if (!item) errors.push(`${label}: a ordem da categoria "${c.id}" cita "${id}", que não existe`)
        else if (item.category !== c.id) errors.push(`${label}: a ordem da categoria "${c.id}" cita "${id}", que é da categoria "${item.category}"`)
      }
      const count = items.filter((i) => i.category === c.id).length
      if (count === 0) warnings.push(`${label}: a categoria "${c.id}" está vazia`)
      else if (count === 1) warnings.push(`${label}: a categoria "${c.id}" tem uma peça só`)
      const unnamed = items.filter((i) => i.category === c.id && !named.has(i.id)).map((i) => i.id)
      if (unnamed.length) warnings.push(`${label}: ${unnamed.join(', ')} está(ão) fora da ordem da categoria "${c.id}" e vai(ão) para o fim`)
    }
  }


  for (const [id, pair] of Object.entries(componentToKit)) {
    if (!components.has(id)) errors.push(`counterparts.ts: componente "${id}" não existe`)
    if (!kit.has(pair.kit)) errors.push(`counterparts.ts: item do Kit "${pair.kit}" (par de ${id}) não existe`)
  }
  for (const [id, pair] of Object.entries(layoutToKit)) {
    if (!layouts.has(id)) errors.push(`counterparts.ts: tela "${id}" não existe`)
    if (!kit.has(pair.kit)) errors.push(`counterparts.ts: item do Kit "${pair.kit}" (par da tela ${id}) não existe`)
  }
  for (const id of Object.keys(sandboxApps)) if (!components.has(id)) errors.push(`app de exemplo de "${id}", que não é um componente`)

  // `files`: every listed file exists, and every catalogue file they import is listed.
  for (const [label, items] of [['componente', catalog.components], ['tela', catalog.layouts]]) {
    // Screens list only what their code tabs show; the export follows the imports itself.
    const complete = label === 'componente'
    for (const item of items) {
      const listed = new Set(item.files.map((f) => f.path))
      for (const path of listed) if (!hasSource(path)) errors.push(`${label} ${item.id}: arquivo listado não existe: ${path}`)
      const queue = [...listed].filter(hasSource)
      const seen = new Set(queue)
      while (queue.length) {
        const path = queue.shift()
        for (const spec of importSpecifiers(await loadSource(path))) {
          if (!spec.startsWith('.')) continue
          const target = findSource(resolveRelative(path, spec))
          if (!target) {
            if (!/\.(css|scss)$/.test(spec)) errors.push(`${label} ${item.id}: ${path} importa "${spec}", que não existe no catálogo`)
            continue
          }
          if (seen.has(target)) continue
          seen.add(target)
          queue.push(target)
          if (complete && !listed.has(target)) errors.push(`${label} ${item.id}: ${target} (importado por ${path}) não está em files; o editor de código não vai achá-lo`)
        }
      }
    }
  }

  for (const [name, version] of Object.entries(KNOWN_VERSIONS)) {
    try {
      const installed = JSON.parse(readFileSync(join(ROOT, 'node_modules', name, 'package.json'), 'utf8')).version
      if (installed !== version) errors.push(`KNOWN_VERSIONS: ${name} ${version}, mas o instalado é ${installed} (src/lib/code/dependencies.ts)`)
    } catch {
      errors.push(`KNOWN_VERSIONS: ${name} não está instalado`)
    }
  }

  const report = JSON.parse(readFileSync(join(ROOT, 'src/features/export/report.json'), 'utf8'))
  // Components, Kit items and screens always export; an animation that is only a
  // snippet has no export, so it has no result either.
  const refs = [
    ...catalog.components.map((c) => `component:${c.id}`),
    ...catalog.kit.map((c) => `kit:${c.id}`),
    ...catalog.layouts.map((c) => `layout:${c.id}`),
  ]
  const missing = refs.filter((r) => !report.results[r])
  if (missing.length) warnings.push(`${missing.length} peça(s) sem resultado no report.json (rode check:exports --only=${missing.slice(0, 3).join(',')}${missing.length > 3 ? ',…' : ''})`)

  // Validated before the last change: the stored fingerprint no longer matches the code.
  // The GitHub workflow (.github/workflows/exports.yml) validates them again after the push.
  const ex = await vite.ssrLoadModule('/src/features/export/index.ts')
  const lazy = await vite.ssrLoadModule('/src/catalog/animations/definitions/code-defaults.ts')
  await lazy.lazySources.loadAll()
  // A real-file effect (fromFile) writes the demo's props into its code: one it cannot write is a gap.
  for (const a of catalog.animations) a.code(a.defaults)
  for (const m of lazy.missingDefaults())
    errors.push(`animação ${m}: a prévia passa essa propriedade, mas o arquivo não tem a linha "  nome = valor," que o código copiado reescreveria (code-defaults.ts, withDefaults)`)

  const stale = new Set()
  for (const key of [...refs, ...catalog.animations.map((a) => `animation:${a.id}`)]) {
    const stored = report.results[key]
    if (!stored) continue
    const [kind, id] = key.split(':')
    const bundle = await ex.loadExport({ kind, id })
    for (const format of ['react', 'html']) {
      const impl = bundle[format]
      if (ex.isAvailable(impl) && stored[format]?.hash && ex.exportFingerprint(impl) !== stored[format].hash) stale.add(key)
    }
  }
  if (stale.size) {
    const list = [...stale]
    warnings.push(
      `${list.length} peça(s) mudaram depois da última validação: ${list.slice(0, 8).join(', ')}${list.length > 8 ? ', …' : ''}. O GitHub valida de novo depois do push; para conferir antes: node scripts/check-exports.mjs --stale --no-write`,
    )
  }

  console.log(
    `Catálogo: ${catalog.components.length} componentes, ${catalog.kit.length} itens do Kit HTML, ${catalog.animations.length} animações, ${catalog.layouts.length} telas, ${catalog.examples.length} exemplos.`,
  )
} finally {
  await vite.close()
}

for (const w of warnings) console.log(`aviso: ${w}`)
if (errors.length) {
  console.error(`\n${errors.length} erro(s):\n  ${errors.join('\n  ')}`)
  process.exit(1)
}
console.log('Nenhum erro.')
