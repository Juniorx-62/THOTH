/**
 * Markdown of each piece, for AI assistants and people who read code in text: /components/<id>.md,
 * /kit/<id>.md, /animations/<id>.md and /layouts/<id>.md give the full specification (the same text as
 * "Copiar prompt completo"), and /llms-full.txt joins the summaries of every piece (the text of
 * "Copiar para IA"). Both come from the export layer, so they never drift from the pages.
 */
import { catalog } from '~/catalog'
import type { ExportFormat, ResourceKind } from '~/features/export/types'
import { SITE_NAME, SITE_DESCRIPTION, absoluteUrl } from '~/lib/site'
import { crawlerFileHeaders } from './sitemap'

const PATH: Record<ResourceKind, string> = { component: 'components', kit: 'kit', animation: 'animations', layout: 'layouts' }
/** The technology each kind is written in first: the Orthos UI is HTML, the rest React. */
const TARGET: Record<ResourceKind, ExportFormat> = { component: 'react', kit: 'html', animation: 'react', layout: 'react' }

const exists = (kind: ResourceKind, id: string) =>
  (kind === 'component' ? catalog.components : kind === 'kit' ? catalog.kit : kind === 'animation' ? catalog.animations : catalog.layouts).some((p) => p.id === id)

async function markdownOf(kind: ResourceKind, id: string, size: 'short' | 'full') {
  const [{ loadExport, exportMarkdown }, { lazySources }] = await Promise.all([import('~/features/export'), import('~/catalog/animations/definitions/code-defaults')])
  if (kind === 'animation') await lazySources.loadAll()
  return exportMarkdown(await loadExport({ kind, id }), { target: TARGET[kind], size })
}

// The .md copy repeats the piece page: readable by tools and LLMs, kept out of search results.
const markdownHeaders = () => ({ ...crawlerFileHeaders('text/markdown; charset=utf-8'), 'x-robots-tag': 'noindex' })

/** GET /<kind path>/<id>.md: the full specification of one piece, or 404. */
export async function pieceMarkdownResponse(kind: ResourceKind, id: string) {
  if (!exists(kind, id)) return new Response(`Peça não encontrada: ${id}\n`, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  const text = await markdownOf(kind, id, 'full')
  return new Response(`<!-- ${absoluteUrl(`/${PATH[kind]}/${id}`)} -->\n\n${text}`, { headers: markdownHeaders() })
}

let full: Promise<string> | undefined

/** /llms-full.txt: every piece's summary, in catalogue order. Built once per server process. */
export function llmsFullTxt() {
  full ??= (async () => {
    const refs: Array<{ kind: ResourceKind; id: string }> = [
      ...catalog.components.map((c) => ({ kind: 'component' as const, id: c.id })),
      ...catalog.kit.map((k) => ({ kind: 'kit' as const, id: k.id })),
      ...catalog.animations.map((a) => ({ kind: 'animation' as const, id: a.id })),
      ...catalog.layouts.map((l) => ({ kind: 'layout' as const, id: l.id })),
    ]
    const parts: string[] = []
    for (const r of refs) {
      try {
        parts.push(`${(await markdownOf(r.kind, r.id, 'short')).replace(/^# /, `# [${r.kind}] `)}\nPágina: ${absoluteUrl(`/${PATH[r.kind]}/${r.id}`)} · Especificação completa: ${absoluteUrl(`/${PATH[r.kind]}/${r.id}.md`)}\n`)
      } catch {
        parts.push(`# [${r.kind}] ${r.id}\n\nPágina: ${absoluteUrl(`/${PATH[r.kind]}/${r.id}`)}\n`)
      }
    }
    return [
      `# ${SITE_NAME}: todas as peças`,
      '',
      `> ${SITE_DESCRIPTION}`,
      '',
      `Resumo de cada peça (objetivo, estrutura, comportamento, propriedades e dependências), sem o código. A especificação completa de cada uma, com o código de referência, está no endereço da página terminado em .md. O mapa curto do site está em ${absoluteUrl('/llms.txt')}.`,
      '',
      ...parts,
    ].join('\n')
  })()
  return full
}

export const llmsFullHeaders = () => crawlerFileHeaders('text/plain; charset=utf-8')
