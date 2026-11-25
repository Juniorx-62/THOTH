/**
 * Montagem pura do prompt de um modelo de site (sem Vite): roda no navegador e nos testes em Node.
 * `site-prompt.ts` entrega a fonte do site e as seções do catálogo.
 */
import { assetUrls } from '~/features/export/assets'

export interface PromptSite {
  id: string
  name: string
  segment: string
  description: string
  direction: string
  pages: string[]
  sections: string[]
  checklist: string[]
  prompt?: string
  authored: boolean
}
export interface PromptSection {
  name: string
  description: string
  grid: string
  structure: Array<{ name: string; detail: string }>
}

/** Cores (#hex) citadas num texto, para a direção visual. */
export function hexColorsIn(text: string) {
  return [...new Set([...text.matchAll(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g)].map((m) => m[0].toLowerCase()))]
}

const sectionBlock = (def: PromptSection | undefined, id: string, i: number) => {
  if (!def) return `${i + 1}. ${id}`
  const parts = def.structure.map((r) => `   - ${r.name}: ${r.detail}`).join('\n')
  return [`${i + 1}. **${def.name}**`, `   ${def.description}`, `   Grade: ${def.grid}`, parts].join('\n')
}

const REQUIREMENTS = [
  '- Layout responsivo (375, 768 e 1280 px) com container queries; nada rola de lado.',
  '- Temas por tokens de cor (variáveis CSS); sem cor fixa na interface além das do próprio conteúdo do site.',
  '- Acessibilidade: landmarks (header, main, footer), um único h1, títulos em ordem, foco visível, teclado completo, contraste AA e `prefers-reduced-motion` respeitado.',
  '- Imagens com `alt` descritivo (ou `alt=""` quando decorativas), `width`/`height` e `loading="lazy"` abaixo da dobra.',
  '- Componentes pequenos e reutilizáveis, um arquivo por seção; sem dependências além de React e Tailwind CSS 4.',
  '- Textos em português do Brasil, específicos do assunto, com dados de exemplo plausíveis. Nada de "Lorem ipsum".',
]

export function buildSitePrompt(site: PromptSite, { page, pageIds, code, section }: { page?: string; pageIds?: string[]; code: string; section: (id: string) => PromptSection | undefined }): string {
  const current = page && site.pages.includes(page) ? page : site.pages[0]!
  const multi = site.pages.length > 1
  const authored = site.authored
  const ids = pageIds ?? site.sections
  // Caminhos escritos por inteiro são exatos; os montados com `${item.foto}` só dizem quais pastas e quais nomes existem, não qual nome vai em qual pasta.
  const exact = [...new Set([...code.matchAll(/['"`(](\/fotos\/[\w./%-]+\.(?:webp|jpe?g|png|avif))/g)].map((m) => m[1]!))]
  const derived = assetUrls(code).filter((u) => !exact.includes(u))
  const folders = [...new Set(derived.map((u) => u.slice(0, u.lastIndexOf('/') + 1)))]
  const names = [...new Set(derived.map((u) => u.slice(u.lastIndexOf('/') + 1)))]
  const colors = hexColorsIn(site.prompt ?? '')

  const out: string[] = [
    `# Replicar o site: ${site.name}`,
    '',
    `> Prompt gerado pelo THOTH. Tecnologia: React 19 + TypeScript + Tailwind CSS 4. Página tratada neste prompt: **${current}**${multi ? ` (de ${site.pages.length} páginas do site)` : ' (o site tem uma única página, com rolagem)'}.`,
    '',
    '## Objetivo',
    '',
    `${site.description} Segmento: ${site.segment}.`,
    '',
    '## Páginas',
    '',
    ...site.pages.map((p) => `- ${p}${p === current ? ' ← página deste prompt' : ''}`),
    ...(multi ? ['', 'Construa só a página marcada; mantenha o menu, o rodapé e os tokens prontos para as outras (cada uma tem o seu prompt na página do modelo).'] : []),
    '',
    '## Direção visual e de texto',
    '',
    site.direction,
    ...(colors.length ? ['', `Cores citadas na especificação: ${colors.map((c) => `\`${c}\``).join(', ')}.`] : []),
    '',
  ]

  if (authored && site.prompt) {
    out.push('## Estrutura, textos e comportamento', '', site.prompt.trim(), '')
  } else {
    out.push('## Seções, de cima para baixo', '', ...ids.map((id, i) => sectionBlock(section(id), id, i)), '')
  }

  if (exact.length || names.length) {
    out.push('## Imagens usadas', '', 'Fotos reais do projeto (pasta `public/fotos`), em WebP. Use fotos do mesmo assunto e proporção, com `object-fit: cover`; o `alt` descreve a cena:', '')
    for (const f of exact) out.push(`- \`${f}\``)
    if (names.length) out.push(`- Fotos escolhidas por nome em listas de dados, nas pastas ${folders.map((f) => `\`${f}\``).join(', ')}: ${names.map((n) => `\`${n}\``).join(', ')}. Cada item da lista usa a foto com o seu nome.`)
    out.push('')
  }

  out.push('## Requisitos técnicos', '', ...REQUIREMENTS, '', '## Dependências', '', '- `react` e `react-dom` 19; Tailwind CSS 4. Ícones: SVG inline. Nenhuma outra biblioteca.', '', '## Antes de terminar, confira', '', ...site.checklist.map((c) => `- [ ] ${c}`), '')
  return out.join('\n')
}
