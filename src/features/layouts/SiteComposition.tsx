import { useMemo, type ComponentType } from 'react'
import { getLayout } from '~/catalog'
import type { SiteTemplate } from '~/catalog/sites'

/** Monta um site inteiro empilhando as seções do catálogo, na ordem do modelo. */
export function SiteComposition({ site }: { site: { sections: string[]; Component?: ComponentType } }) {
  const Own = site.Component
  return useMemo(
    () => Own ? <Own /> : (
      <>
        {site.sections.map((id) => {
          const Section = getLayout(id)?.Component
          return Section ? <Section key={id} /> : null
        })}
      </>
    ),
    [site.sections, Own],
  )
}

const sectionBlock = (id: string, i: number) => {
  const def = getLayout(id)
  if (!def) return `${i + 1}. ${id}`
  const parts = def.structure.map((r) => `   - ${r.name}: ${r.detail}`).join('\n')
  return `${i + 1}. **${def.name}** (modelo de tela \`${id}\` do THOTH)\n   ${def.description}\n   Grade: ${def.grid}\n${parts}`
}

/** Prompt completo para colar numa IA (Claude, ChatGPT, Cursor, v0...) e replicar o site, no padrão do 21st.dev. */
export const sitePrompt = (site: SiteTemplate, page?: string, pageIds?: string[]) => {
  if (site.prompt) return site.prompt
  const ids = pageIds ?? site.sections
  const scope = page && page !== site.pages[0] ? `a página "${page}"` : 'a página inicial'
  return [
    `Você é um engenheiro front-end sênior. Construa ${scope} de um site do tipo "${site.name}" em React 19 + TypeScript + Tailwind CSS 4, com os requisitos abaixo.`,
    `\n## Objetivo\n${site.description}`,
    `\n## Direção visual e de texto\n${site.direction}\nTextos em português do Brasil, com dados de exemplo plausíveis (nada de "Lorem ipsum").`,
    `\n## Seções, de cima para baixo\n${ids.map(sectionBlock).join('\n')}`,
    `\n## Mapa de páginas do site completo\n${site.pages.map((p) => `- ${p}`).join('\n')}`,
    '\n## Requisitos técnicos\n- Layout responsivo (375, 768 e 1280 px) usando container queries, sem rolagem lateral.\n- Temas claro e escuro por tokens de cor (variáveis CSS), sem cores fixas na interface.\n- Acessibilidade: landmarks (header, main, footer), foco visível, teclado completo, contraste AA e `prefers-reduced-motion` respeitado.\n- Componentes pequenos e reutilizáveis, um arquivo por seção, sem dependências além de React e de uma biblioteca de ícones.',
    `\n## Antes de terminar, confira\n${site.checklist.map((c) => `- [ ] ${c}`).join('\n')}`,
  ].join('\n')
}
