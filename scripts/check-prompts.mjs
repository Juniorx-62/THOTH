/**
 * Confere o texto REAL do "Copiar prompt" de cada item do THOTH (componentes,
 * Kit HTML, animações, telas, modelos de site e Estúdio): seções obrigatórias,
 * nenhum placeholder e nenhum caminho local. Roda o código pelo Vite (a geração
 * usa ?raw e import.meta.glob, que o Node puro não entende).
 *
 *   node scripts/check-prompts.mjs [--dump=pasta] [--only=component:button,site:cais-viagens]
 *
 * --dump grava um .md por item, para ler os textos. Código de saída 1 se algum falhar.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const opt = (n) => process.argv.slice(2).find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3)
const dump = opt('dump')
const only = opt('only')?.split(',')
if (dump) mkdirSync(dump, { recursive: true })

const { createServer } = await import('vite')
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, resolve: { alias: { '~': join(ROOT, 'src'), '@brand': join(ROOT, 'brand') } } })

const ITEM = ['## Objetivo', '## Contexto visual', '## Comportamento esperado', '## Propriedades', '## Responsividade', '## Acessibilidade', '## Dependências', '## Referência de implementação', '## Instruções de implementação', '## Critérios de aceite']
const SITE = ['## Objetivo', '## Páginas', '## Direção visual e de texto', '## Requisitos técnicos', '## Dependências', '## Antes de terminar']
const BAD = [/\bundefined\b/, /\[object /, /\bNaN\b/, /\bTODO\b/, /\{\{/, /<seu /i, /[A-Za-z]:\\\\?Users/, /\/Users\//, /\.claude[\\/]/, /worktrees/]

const problems = []
let n = 0
const check = (key, text, headings, extra = []) => {
  n++
  const miss = headings.filter((h) => !text.includes(h))
  if (miss.length) problems.push(`${key}: faltam seções ${miss.join(', ')}`)
  for (const re of BAD) {
    // `undefined` dentro do código de referência são legítimos: só vale o texto fora dos blocos de código.
    const prose = text.replace(/```[\s\S]*?```/g, '')
    const m = prose.match(re)
    if (m) problems.push(`${key}: contém "${m[0]}"`)
  }
  for (const [label, ok] of extra) if (!ok) problems.push(`${key}: ${label}`)
  if (text.length < 1500) problems.push(`${key}: texto curto demais (${text.length} caracteres)`)
  if (dump) writeFileSync(join(dump, `${key.replace(/[:/]/g, '_')}.md`), text, 'utf8')
}
const wanted = (key) => !only || only.includes(key)

try {
  const { catalog, getLayout } = await vite.ssrLoadModule('/src/catalog/index.ts')
  const { loadExport, exportMarkdown } = await vite.ssrLoadModule('/src/features/export/index.ts')
  const { kitItems } = await vite.ssrLoadModule('/src/catalog/kit/index.ts')
  const { siteTemplates, pageSections } = await vite.ssrLoadModule('/src/catalog/sites/index.ts')
  const { lazySources } = await vite.ssrLoadModule('/src/catalog/animations/definitions/code-defaults.ts')
  await lazySources.loadAll()
  const { sitePrompt } = await vite.ssrLoadModule('/src/features/layouts/site-prompt.ts')

  const refs = [
    ...catalog.components.map((c) => ({ kind: 'component', id: c.id })),
    ...kitItems.map((k) => ({ kind: 'kit', id: k.id })),
    ...catalog.animations.map((a) => ({ kind: 'animation', id: a.id })),
    ...catalog.layouts.map((l) => ({ kind: 'layout', id: l.id })),
  ]
  for (const ref of refs) {
    const key = `${ref.kind}:${ref.id}`
    if (!wanted(key)) continue
    for (const target of ['react', 'html']) {
      try {
        const text = await exportMarkdown(await loadExport(ref), { target })
        check(`${key}:${target}`, text, ITEM, [['sem bloco de código de referência', /```/.test(text)], [`não cita o destino ${target}`, text.includes(target === 'react' ? 'React (TSX)' : 'HTML, CSS e JavaScript puro')]])
      } catch (e) {
        problems.push(`${key}:${target}: erro ao gerar — ${e.message}`)
      }
    }
  }
  for (const site of siteTemplates) {
    const key = `site:${site.id}`
    if (!wanted(key)) continue
    for (const page of site.pages) {
      try {
        const text = await sitePrompt(site, page, pageSections(site, page))
        check(`${key}:${page}`, text, SITE, [['não indica a página', text.includes(`**${page}**`)], ['sem imagens citadas', site.Component ? text.includes('## Imagens usadas') || !/\/fotos\//.test(text) : true]])
        if (text.length < 1500) problems.push(`${key}: curto`)
      } catch (e) {
        problems.push(`${key}: erro ao gerar — ${e.message}`)
      }
    }
  }
  if (!only || only.includes('studio')) {
    const { DEFAULT_STATE, buildCss } = await vite.ssrLoadModule('/src/features/studio/model.ts')
    const { studioPrompt } = await vite.ssrLoadModule('/src/features/studio/studio-prompt.ts')
    for (const kind of ['linear', 'radial', 'conic', 'mesh', 'shader', 'glsl']) {
      const st = { ...DEFAULT_STATE, kind }
      check(`studio:${kind}`, studioPrompt(st, [{ name: kind === 'shader' || kind === 'glsl' ? 'Shader.tsx' : 'fundo.css', code: buildCss(st) }]), ['## Objetivo', '## Contexto visual', '## Comportamento e movimento', '## Acessibilidade', '## Dependências', '## Referência de implementação', '## Critérios de aceite'].filter(() => true))
    }
  }
} finally {
  await vite.close()
}

console.log(`${n} prompts conferidos.`)
if (problems.length) {
  console.error(`\n${problems.length} problema(s):\n` + problems.slice(0, 80).map((p) => `- ${p}`).join('\n'))
  process.exit(1)
}
console.log('Todos têm as seções obrigatórias, sem placeholders nem caminhos locais.')
