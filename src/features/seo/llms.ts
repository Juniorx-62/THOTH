/**
 * /llms.txt: a plain-text map of the site for AI assistants and answer engines
 * (proposed convention, llmstxt.org). It says what THOTH is and lists every
 * catalogue page with one line of what it shows, all taken from the catalogue,
 * so it never drifts from the pages themselves.
 */
import { catalog } from '~/catalog'
import { guides } from '~/catalog/guides'
import { clip } from '~/lib/seo'
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from '~/lib/site'

const line = (name: string, path: string, description: string) => `- [${name}](${absoluteUrl(path)}): ${clip(description, 140)}`

export function llmsTxt() {
  const sections: [string, string, string[]][] = [
    [
      'Componentes React',
      `${catalog.components.length} componentes de interface em React e Tailwind CSS. Cada página tem prévia ao vivo, variações, estados, propriedades editáveis, código-fonte, dependências e notas de teclado e leitores de tela.`,
      catalog.components.map((c) => line(c.name, `/components/${c.id}`, c.description)),
    ],
    [
      'Orthos UI',
      `${catalog.kit.length} componentes e telas em HTML, CSS e JavaScript puro, sem framework. Cada página traz a demonstração, o código (estrutura, estilos e comportamento), as opções, quando usar e acessibilidade.`,
      catalog.kit.map((k) => line(k.name, `/kit/${k.id}`, k.description)),
    ],
    [
      'Animações',
      `${catalog.animations.length} animações e microinterações com controles ao vivo de duração, atraso e curva, que respeitam o movimento reduzido.`,
      catalog.animations.map((a) => line(a.name, `/animations/${a.id}`, a.description)),
    ],
    [
      'Modelos de tela',
      `${catalog.layouts.length} telas completas em React, responsivas, com a anatomia de cada parte e o código.`,
      catalog.layouts.map((l) => line(l.name, `/layouts/${l.id}`, l.description)),
    ],
    ['Guias', 'Como combinar componentes em situações reais, com exemplos ao vivo.', guides.map((g) => line(g.title, `/guides/${g.id}`, g.summary))],
  ]

  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `${SITE_NAME} é um laboratório de design de interfaces com a interface toda em português do Brasil. Funciona no navegador, sem cadastro: favoritos, histórico e projetos ficam salvos no próprio navegador de quem usa. As prévias mostram os componentes reais e o código exibido é o arquivo-fonte de verdade.`,
    '',
    '## Ferramentas',
    '',
    `- [Editor de código](${absoluteUrl('/code')}): HTML, CSS, JavaScript e React com prévia ao vivo e execução isolada.`,
    `- [Sistema de design](${absoluteUrl('/design-system')}): edição de tokens de cor, fonte, espaçamento e forma, com verificação de contraste e exportação em CSS ou JSON.`,
    '',
    '## Para assistentes de IA',
    '',
    `- [Todas as peças em texto](${absoluteUrl('/llms-full.txt')}): o resumo de cada componente, item do Orthos UI, animação e modelo de tela (objetivo, estrutura, comportamento, propriedades e dependências).`,
    `- Especificação completa de uma peça, com o código: o endereço da página terminado em .md (por exemplo, ${absoluteUrl('/components/button.md')}).`,
    `- Registry para o CLI do shadcn: ${absoluteUrl('/r/registry.json')} lista os componentes React; instale um com npx shadcn@latest add ${absoluteUrl('/r/button.json')}.`,
    '',
    ...sections.flatMap(([title, intro, items]) => [`## ${title}`, '', intro, '', ...items, '']),
  ].join('\n')
}
