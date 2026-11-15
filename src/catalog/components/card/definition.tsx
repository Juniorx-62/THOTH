import { ArrowUpRight, GitBranch, MoreHorizontal } from 'lucide-react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { Card, CardFooter, CardHeader, LayerCard, type CardPadding, type CardVariant } from './Card'

interface CardDemoProps {
  variant: CardVariant | 'two-layer'
  padding: CardPadding
  content: 'project' | 'stat' | 'media'
  footer: boolean
}

function Body({ content }: { content: CardDemoProps['content'] }) {
  if (content === 'stat')
    return (
      <div className="flex flex-col gap-1">
        <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Tempo médio de atendimento</span>
        <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">1 min 42 s</span>
        <span className="text-xs text-success">−18% em relação à semana passada</span>
      </div>
    )
  if (content === 'media')
    return (
      <div className="flex flex-col gap-3">
        <div className="aspect-[16/9] rounded-lg border border-border bg-construction" />
        <CardHeader title="Grade de construção" description="Grade pontilhada de 16 px usada no fundo de todas as prévias." />
      </div>
    )
  return (
    <CardHeader
      title="loja-aurora"
      description="Produção · publicado há 12 minutos"
      action={
        <Button variant="ghost" size="icon-sm" aria-label="Ações do projeto">
          <MoreHorizontal />
        </Button>
      }
    />
  )
}

export const cardDefinition = defineComponent<CardDemoProps>({
  id: 'card',
  name: 'Cartão',
  description: 'Caixa que agrupa informações de um mesmo assunto, como um projeto ou um indicador. Tem cinco estilos, cabeçalho com espaço para uma ação, rodapé e uma versão em duas camadas, com o título fora do conteúdo.',
  category: 'cards',
  tags: ['contêiner', 'superfície', 'painel', 'elevação', 'duas camadas', 'card'],
  addedAt: '2026-11-14T10:26:00Z',
  files: [{ name: 'Card.tsx', path: 'components/card/Card.tsx' }],
  reference: { label: 'Material Design 3: cartões', url: 'https://m3.material.io/components/cards/overview' },
  defaultProps: { variant: 'default', padding: 'md', content: 'project', footer: true },
  controls: {
    variant: { type: 'select', label: 'Variação', options: options('default', 'elevated', 'outline', 'interactive', 'ghost', 'two-layer') },
    padding: { type: 'segmented', label: 'Espaçamento interno', options: options('sm', 'md', 'lg') },
    content: { type: 'segmented', label: 'Conteúdo', options: options('project', 'stat', 'media') },
    footer: { type: 'boolean', label: 'Rodapé' },
  },
  variants: [
    { name: 'Padrão', props: { variant: 'default' } },
    { name: 'Elevado', props: { variant: 'elevated' } },
    { name: 'Contorno', props: { variant: 'outline' } },
    { name: 'Interativo', props: { variant: 'interactive', footer: false } },
    { name: 'Fantasma', props: { variant: 'ghost', footer: false, content: 'stat' } },
    { name: 'Duas camadas', props: { variant: 'two-layer', content: 'stat' } },
  ],
  Preview: ({ variant, padding, content, footer }) =>
    variant === 'two-layer' ? (
      <LayerCard
        className="w-80 max-w-full"
        padding={padding}
        title="Atendimento"
        action={
          <a href="#builds" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-0.5 rounded hover:text-fg">
            Ver tudo <ArrowUpRight className="size-3" aria-hidden />
          </a>
        }
        footer={footer ? 'Dados de exemplo · atualizado há 2 minutos' : undefined}
      >
        <Body content={content} />
      </LayerCard>
    ) : (
    <Card variant={variant as CardVariant} padding={padding} className="w-80 max-w-full">
      <Body content={content} />
      {footer && (
        <CardFooter>
          <span className="inline-flex flex-1 items-center gap-1.5 font-mono text-xs text-fg-subtle">
            <GitBranch className="size-3.5" aria-hidden /> main
          </span>
          <Button variant="secondary" size="sm" rightIcon={<ArrowUpRight />}>
            Abrir
          </Button>
        </CardFooter>
      )}
    </Card>
  ),
  usage: (p) =>
    p.variant === 'two-layer'
      ? `import { LayerCard } from './Card'\n\n` +
        jsx('LayerCard', { title: 'Atendimento', action: raw('<a href="/atendimento">Ver tudo</a>'), footer: p.footer ? 'Atualizado há 2 minutos' : undefined, padding: p.padding }, {
          defaults: { padding: 'md' },
          children: '<Stat />',
          multiline: true,
        })
      : `import { Card, CardHeader, CardFooter } from './Card'\n\n` +
    jsx('Card', { variant: p.variant, padding: p.padding }, {
      defaults: { variant: 'default', padding: 'md' },
      children: `<CardHeader title="loja-aurora" description="Produção" />${p.footer ? '\n<CardFooter>…</CardFooter>' : ''}`,
    }),
  a11y: [
    'Cartões interativos devem ter um link ou botão de verdade dentro; o cartão mostra o contorno de foco com :has(:focus-visible).',
    'O cartão de duas camadas é uma <section> nomeada pelo título, então aparece na lista de regiões e títulos dos leitores de tela.',
  ],
})
