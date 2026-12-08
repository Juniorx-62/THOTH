/**
 * Markdown of each guide, for AI assistants and people who read in text: /guides/<id>.md. The guides
 * written as text (src/features/guides/text-guides.ts) come whole; the ones built with live examples
 * give the summary, the components they use and the address of the page, where the examples run.
 * Same headers as the pieces' .md (~/features/seo/piece-markdown): readable by tools, out of search results.
 */
import { findComponentMeta } from '~/catalog/catalog-index'
import { getGuide } from '~/catalog/guides'
import { textGuides } from '~/features/guides/text-guides'
import { absoluteUrl } from '~/lib/site'
import { crawlerFileHeaders } from './sitemap'

/** The Markdown of one guide, or undefined when the id is not a guide. */
export function guideMarkdown(id: string): string | undefined {
  const guide = getGuide(id)
  if (!guide) return undefined
  const page = absoluteUrl(`/guides/${guide.id}`)
  const lines = [`# ${guide.title}`, '', `> ${guide.summary}`, '', `Assuntos: ${guide.tags.join(', ')}.`, '']
  const sections = textGuides[guide.id]
  if (sections) {
    for (const s of sections) {
      lines.push(`## ${s.title}`, '')
      for (const p of s.paragraphs ?? []) lines.push(p, '')
      if (s.items?.length) lines.push(...s.items.map((i) => `- ${i}`), '')
      if (s.code) lines.push('```', s.code, '```', '')
    }
  } else {
    lines.push(`Este guia é feito de exemplos ao vivo, que só funcionam na página: ${page}`, '')
  }
  const parts = (guide.components ?? []).map((c) => findComponentMeta(c)).filter((c) => !!c)
  if (parts.length) {
    lines.push('## Componentes usados neste guia', '')
    for (const c of parts) lines.push(`- [${c.name}](${absoluteUrl(`/components/${c.id}`)}): ${c.description} Especificação: ${absoluteUrl(`/components/${c.id}.md`)}`)
    lines.push('')
  }
  return `<!-- ${page} -->\n\n${lines.join('\n').trimEnd()}\n`
}

/** GET /guides/<id>.md: the guide in Markdown, or 404. */
export function guideMarkdownResponse(id: string) {
  const text = guideMarkdown(id)
  if (!text) return new Response(`Guia não encontrado: ${id}\n`, { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  return new Response(text, { headers: { ...crawlerFileHeaders('text/markdown; charset=utf-8'), 'x-robots-tag': 'noindex' } })
}
