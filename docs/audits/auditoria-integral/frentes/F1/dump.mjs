// F1 harness: loads every export of THOTH (as check-exports does), audits snippets and Markdown
// for all of them, and writes the .zip of a sample exactly as the UI builds it (createZip + assets
// fetched from the running app at http://localhost:3000).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = 'C:/Users/4Selet/www/THOTH'
const OUT = 'C:/Users/4Selet/AppData/Local/Temp/auditoria-integral/F1/out'
const SAMPLE = (process.env.SAMPLE ?? '').split(',').filter(Boolean)
mkdirSync(join(OUT, 'zip'), { recursive: true })
mkdirSync(join(OUT, 'md'), { recursive: true })

const { createServer } = await import(pathToFileURL(join(ROOT, 'node_modules/vite/dist/node/index.js')).href)
const vite = await createServer({
  root: ROOT, configFile: false, logLevel: 'error', appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } },
})
const findings = { missingSnippetAssets: [], mdIssues: [], mdErrors: [], stats: {} }
try {
  const cat = await vite.ssrLoadModule('/src/catalog/index.ts')
  const ex = await vite.ssrLoadModule('/src/features/export/index.ts')
  const { createZip } = await vite.ssrLoadModule('/src/features/export/zip.ts')
  const lazy = await vite.ssrLoadModule('/src/catalog/animations/definitions/code-defaults.ts')
  await lazy.lazySources.loadAll()
  const refs = [
    ...cat.catalog.components.map((c) => ({ kind: 'component', id: c.id })),
    ...cat.catalog.kit.map((c) => ({ kind: 'kit', id: c.id })),
    ...cat.catalog.animations.map((c) => ({ kind: 'animation', id: c.id })),
    ...cat.catalog.layouts.map((c) => ({ kind: 'layout', id: c.id })),
  ]
  const ASSET_ANY = /(?<=['"`(=\s,])(\/(?:fotos|kit\/assets)\/[\w./%-]+\.(?:webp|jpe?g|png|avif|gif|svg|mp4|webm))/g
  let nImpl = 0, nMd = 0
  for (const ref of refs) {
    const key = `${ref.kind}:${ref.id}`
    const bundle = await ex.loadExport(ref)
    for (const format of ['react', 'html']) {
      const impl = bundle[format]
      if (ex.isAvailable(impl)) {
        nImpl++
        // every file shown or copied (zip:false included) must point only at photos that exist
        for (const f of impl.files) for (const m of f.code.matchAll(ASSET_ANY)) {
          if (!existsSync(join(ROOT, 'public', m[1]))) findings.missingSnippetAssets.push(`${key} [${format}] ${f.path}${f.zip === false ? ' (zip:false)' : ''} → ${m[1]}`)
        }
        // HTML: absolute paths break file:// and subfolder hosting
        if (format === 'html') for (const f of impl.files.filter((x) => x.zip !== false && /\.(html|css|js)$/.test(x.path))) {
          const abs = [...f.code.matchAll(/(?:src|href)=["'](\/[^/"'][^"']*)["']|url\(\s*['"]?(\/[^/'")][^'")]*)/g)].map((m) => m[1] ?? m[2])
          if (abs.length) (findings.htmlAbsolute ??= []).push(`${key} ${f.path}: ${abs.slice(0, 3).join(', ')}`)
          if (/type=["']module["']|\bfetch\(|import\(/.test(f.code)) (findings.htmlFileProtocolRisk ??= []).push(`${key} ${f.path}`)
          if (/https?:\/\/(?!www\.w3\.org)/.test(f.code.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, ''))) (findings.htmlExternalUrl ??= []).push(`${key} ${f.path}: ${(f.code.match(/https?:\/\/(?!www\.w3\.org)[^\s"')]+/) ?? [''])[0]}`)
        }
      }
      // Markdown for this target
      try {
        const md = await ex.exportMarkdown(bundle, { target: format })
        nMd++
        for (const h of ['## Objetivo', '## Contexto visual', '## Tecnologia de destino', '## Comportamento esperado', '## Propriedades', '## Responsividade', '## Acessibilidade', '## Dependências', '## Referência de implementação', '## Instruções de implementação', '## Critérios de aceite'])
          if (!md.includes(h)) findings.mdIssues.push(`${key} [${format}] sem seção ${h}`)
        const reference = ex.isAvailable(impl) ? impl : ex.isAvailable(bundle[format === 'react' ? 'html' : 'react']) ? bundle[format === 'react' ? 'html' : 'react'] : null
        if (reference) {
          for (const f of reference.files.filter((x) => x.role !== 'project' && !x.path.endsWith('thoth-theme.css') && !x.path.endsWith('arquivo-unico.html') && x.path !== 'pagina.html')) {
            const body = f.code.replace(/\n$/, '')
            if (!md.includes(body)) findings.mdIssues.push(`${key} [${format}] código de ${f.path} não aparece idêntico no Markdown${/\n{3,}/.test(body) ? ' (linhas em branco seguidas colapsadas)' : ''}`)
            if (body.includes('```')) findings.mdIssues.push(`${key} [${format}] ${f.path} contém \`\`\` (cerca quebra o bloco)`)
          }
        } else findings.mdIssues.push(`${key} [${format}] sem código de referência`)
        if (/undefined|\[object Object\]|NaN/.test(md.replace(/```[\s\S]*?```/g, ''))) findings.mdIssues.push(`${key} [${format}] texto com undefined/[object Object]/NaN fora do código: ${(md.replace(/```[\s\S]*?```/g, '').match(/.{0,60}(undefined|\[object Object\]|NaN).{0,40}/) ?? [''])[0]}`)
        if (SAMPLE.includes(key)) writeFileSync(join(OUT, 'md', `${ref.kind}-${ref.id}-${format}.md`), md)
      } catch (e) {
        findings.mdErrors.push(`${key} [${format}] ${e.message}`)
      }
      // ZIP of the sample, as the UI builds it
      if (SAMPLE.includes(key) && ex.isAvailable(impl)) {
        const files = impl.files.filter((f) => f.zip !== false).map((f) => ({ path: `${impl.slug}/${f.path}`, data: f.code }))
        const assets = await Promise.all(impl.assets.map(async (a) => {
          const res = await fetch(`http://localhost:3000${a.url}`)
          if (!res.ok) throw new Error(`Não foi possível baixar ${a.url} (${res.status})`)
          return { path: `${impl.slug}/${a.path}`, data: new Uint8Array(await res.arrayBuffer()) }
        }))
        const blob = createZip([...files, ...assets])
        writeFileSync(join(OUT, 'zip', `${impl.slug}.zip`), Buffer.from(await blob.arrayBuffer()))
        ;(findings.zips ??= []).push({ key, format, slug: impl.slug, files: files.length, assets: assets.length, deps: impl.dependencies.map((d) => d.name), portability: impl.portability, relation: impl.relation })
      }
    }
  }
  findings.stats = { refs: refs.length, implementations: nImpl, markdowns: nMd }
} finally {
  await vite.close()
}
writeFileSync(join(OUT, 'findings.json'), JSON.stringify(findings, null, 1))
console.log(JSON.stringify({ stats: findings.stats, missingSnippetAssets: findings.missingSnippetAssets.length, htmlAbsolute: findings.htmlAbsolute?.length ?? 0, fileRisk: findings.htmlFileProtocolRisk ?? [], external: findings.htmlExternalUrl ?? [], mdIssues: findings.mdIssues.length, mdErrors: findings.mdErrors.length, zips: findings.zips?.length ?? 0 }))
