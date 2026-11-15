import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { loadSources } from '~/catalog/sources'
import type { ComponentDefinition } from '~/catalog/types'

const fence = '```'
const lang = (file: string) => file.split('.').pop() ?? ''

/**
 * Everything about a component in one Markdown text — description, usage with
 * the current props, accessibility notes and the full source — ready to paste
 * into an AI assistant or a project's docs.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function componentMarkdown(def: ComponentDefinition<any>, props: Record<string, unknown>): Promise<string> {
  const category = findComponentCategory(def.category)?.name
  const sources = await loadSources(def.files)
  return [
    `# ${def.name} (${techName(def)})`,
    '',
    def.description,
    '',
    `Categoria: ${category ?? def.category}. Referência: [${def.reference.label}](${def.reference.url}).`,
    '',
    '## Como usar',
    '',
    `${fence}tsx`,
    def.usage(props),
    fence,
    '',
    ...(def.a11y?.length ? ['## Teclado e leitores de tela', '', ...def.a11y.map((n) => `- ${n}`), ''] : []),
    '## Código-fonte',
    '',
    'Stack: React 19, TypeScript e Tailwind CSS 4. As cores (bg-surface, text-fg, border-border…) são tokens do tema do THOTH: troque pelas do seu projeto se precisar.',
    '',
    ...sources.flatMap((f) => [`### ${f.name}`, '', `${fence}${lang(f.name)}`, f.source.replace(/\n$/, ''), fence, '']),
  ].join('\n')
}
