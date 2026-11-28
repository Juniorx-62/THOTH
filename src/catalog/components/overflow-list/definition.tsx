import { defineComponent } from '../../define'
import { OverflowList } from './OverflowList'

const tags = ['Design', 'React', 'Acessibilidade', 'Animação', 'Tipografia', 'Componentes', 'Tokens', 'Motion', 'Responsivo', 'Teste', 'Documentação', 'Exportação']
const people = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Íris', 'João']

interface OverflowDemoProps {
  kind: 'tags' | 'people'
  max: number
  width: number
}

const colors = ['bg-primary/20', 'bg-success/20', 'bg-warning/20', 'bg-info/20', 'bg-accent/20']

export const overflowListDefinition = defineComponent<OverflowDemoProps>({
  id: 'overflow-list',
  name: 'Lista compacta',
  term: 'Overflow list',
  description:
    'Uma fileira que mostra quantos itens couberem e dobra o resto num botão “+N”: etiquetas, pessoas, filtros. A conta acompanha a largura do espaço. O “+N” abre a lista toda no lugar, e “Mostrar menos” dobra de volta.',
  category: 'badges',
  tags: ['mais', 'excesso', 'overflow', 'etiquetas', 'avatares', 'filtros', '+N', 'tags'],
  addedAt: '2026-11-24T22:10:00Z',
  files: [{ name: 'OverflowList.tsx', path: 'components/overflow-list/OverflowList.tsx' }],
  reference: { label: 'Mantine: OverflowList (ideia), reescrito para o THOTH', url: 'https://mantine.dev/core/overflow-list/' },
  defaultProps: { kind: 'tags', max: 99, width: 420 },
  controls: {
    kind: {
      type: 'segmented',
      label: 'Conteúdo',
      options: [
        { value: 'tags', label: 'Etiquetas' },
        { value: 'people', label: 'Pessoas' },
      ],
    },
    max: { type: 'number', label: 'No máximo na fileira', min: 1, max: 99, step: 1 },
    width: { type: 'number', label: 'Largura do espaço', min: 160, max: 640, step: 10, unit: 'px' },
  },
  variants: [
    { name: 'Etiquetas', props: {} },
    { name: 'Espaço estreito', props: { width: 220 } },
    { name: 'Pessoas', props: { kind: 'people', width: 260 } },
    { name: 'Limite de 3', props: { max: 3 } },
  ],
  layout: 'center',
  Preview: ({ kind, max, width }) => (
    <div style={{ width, maxWidth: '100%' }}>
      {kind === 'tags' ? (
        <OverflowList
          label="Etiquetas do projeto"
          items={tags}
          max={max}
          getKey={(t) => t}
          renderItem={(t) => <span className="inline-flex h-7 items-center rounded-full border border-border bg-surface-raised px-3 text-xs text-fg">{t}</span>}
        />
      ) : (
        <OverflowList
          label="Pessoas do projeto"
          items={people}
          max={max}
          gap={4}
          moreLabel={(n) => `+${n}`}
          getKey={(p) => p}
          renderItem={(p, i) => (
            <span title={p} className={`grid size-8 place-items-center rounded-full border-2 border-background text-xs font-semibold text-fg ${colors[i % colors.length]}`}>
              {p[0]}
            </span>
          )}
        />
      )}
    </div>
  ),
  usage: (p) => `import { OverflowList } from './OverflowList'

const etiquetas = ['Design', 'React', 'Tokens']

<OverflowList
  label="Etiquetas do projeto"
  items={etiquetas}${p.max < 99 ? `\n  max={${p.max}}` : ''}
  getKey={(t) => t}
  renderItem={(t) => <span className="chip">{t}</span>}
/>`,
  a11y: [
    'É uma lista de verdade (ul e li) com nome acessível; os itens escondidos não ficam na lista até serem abertos.',
    'O botão “+N” diz quantos itens estão escondidos e tem aria-expanded e aria-controls.',
    'A medição usa uma cópia escondida e inerte: ela não entra no Tab nem é lida pelo leitor de tela.',
    'Sem JavaScript medindo ainda (no servidor), todos os itens aparecem; a fileira é cortada e o “+N” surge depois da medição.',
  ],
})
