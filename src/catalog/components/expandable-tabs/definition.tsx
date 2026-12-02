import { HugeiconsIcon } from '@hugeicons/react'
import { CustomerSupportIcon, DashboardSquare01Icon, Notification01Icon, SecurityCheckIcon, Settings01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, toneOptions } from '../../define'
import { ExpandableTabs, type ExpandableTabsItem } from './ExpandableTabs'

const icon = (i: Parameters<typeof HugeiconsIcon>[0]['icon']) => <HugeiconsIcon icon={i} strokeWidth={1.75} aria-hidden />

/** A panel of the demo: a heading and a line of text, in the card under the bar. */
const panel = (title: string, text: string, detail: string) => (
  <div className="rounded-xl border border-border bg-surface p-4">
    <p className="text-sm font-semibold text-fg">{title}</p>
    <p className="mt-1 text-sm text-fg-muted">{text}</p>
    <p className="mt-3 text-xs text-fg-subtle">{detail}</p>
  </div>
)

const tabs = (separators: boolean): ExpandableTabsItem[] => [
  { id: 'overview', title: 'Painel', icon: icon(DashboardSquare01Icon), panel: panel('Resumo de hoje', '12 pedidos novos e R$ 3.480 em vendas até agora.', 'Atualizado há 2 minutos') },
  { id: 'alerts', title: 'Notificações', icon: icon(Notification01Icon), panel: panel('3 avisos não lidos', 'Juliana comentou no pedido 1.284 e dois produtos estão com estoque baixo.', 'Avisos dos últimos 7 dias') },
  ...(separators ? [{ type: 'separator' as const }] : []),
  { id: 'settings', title: 'Configurações', icon: icon(Settings01Icon), panel: panel('Loja Aurora', 'Pagamentos, entrega, impostos e o domínio da loja.', 'Plano Pro · renovação em março') },
  { id: 'support', title: 'Suporte', icon: icon(CustomerSupportIcon), panel: panel('Fale com a equipe', 'Atendimento por chat das 8h às 20h, de segunda a sábado.', 'Tempo médio de resposta: 4 minutos') },
  { id: 'security', title: 'Segurança', icon: icon(SecurityCheckIcon), panel: panel('Verificação em duas etapas', 'Ativa para as 4 pessoas da equipe.', 'Último acesso: hoje, 9h12, em São Paulo') },
]

interface TabsDemoProps {
  tone: 'primary' | 'accent' | 'info' | 'success' | 'warning'
  collapse: boolean
  separators: boolean
}

export const expandableTabsDefinition = defineComponent<TabsDemoProps>({
  id: 'expandable-tabs',
  name: 'Abas expansíveis',
  term: 'Expandable tabs',
  description:
    'Uma barra de abas só com ícones, em que a aba escolhida se alarga e mostra o nome. Ocupa pouco espaço (cabe numa barra de ferramentas ou no topo de um cartão) sem deixar de dizer onde você está. Um clique fora da barra recolhe o nome; a aba continua escolhida.',
  category: 'tabs',
  tags: ['abas', 'ícones', 'barra', 'navegação', 'compacto', 'tabs', 'expandable tabs'],
  addedAt: '2026-11-17T19:20:00Z',
  files: [{ name: 'ExpandableTabs.tsx', path: 'components/expandable-tabs/ExpandableTabs.tsx' }],
  reference: { label: '21st.dev: Expandable Tabs (@victorwelander)', url: 'https://21st.dev/@victorwelander/components/expandable-tabs' },
  defaultProps: { tone: 'primary', collapse: true, separators: true },
  controls: {
    tone: { type: 'color', label: 'Cor da aba escolhida', options: toneOptions('primary', 'accent', 'info', 'success', 'warning') },
    collapse: { type: 'boolean', label: 'Recolher ao clicar fora', description: 'Só o nome some; a aba e o painel continuam' },
    separators: { type: 'boolean', label: 'Separador entre grupos' },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Cor de destaque', props: { tone: 'accent' } },
    { name: 'Sem separador', props: { separators: false } },
    { name: 'Nome sempre visível', description: 'Não recolhe ao clicar fora', props: { collapse: false } },
  ],
  layout: 'center',
  Preview: ({ tone, collapse, separators }) => (
    <div className="mx-auto w-full max-w-xl">
      <ExpandableTabs label="Áreas da conta" tabs={tabs(separators)} tone={tone} collapseOnClickOutside={collapse} />
    </div>
  ),
  usage: (p) => `import { ExpandableTabs } from './ExpandableTabs'

// abas: [{ id, title, icon, panel }] e, entre grupos, { type: 'separator' }
<ExpandableTabs
  label="Áreas da conta"
  tabs={abas}${p.tone !== 'primary' ? `\n  tone="${p.tone}"` : ''}${p.collapse ? '' : '\n  collapseOnClickOutside={false}'}
  onValueChange={(id) => console.log(id)}
/>`,
  a11y: [
    'Segue o padrão de abas do WAI-ARIA: a barra é um tablist, cada ícone é um tab com aria-selected, e o conteúdo é um tabpanel ligado à aba (aria-controls e aria-labelledby).',
    'O nome de cada aba é o nome acessível dela (aria-label) mesmo quando só o ícone aparece; o texto que se expande é só visual.',
    'Tab entra na aba escolhida (as outras ficam fora do Tab); as setas andam e escolhem, dando a volta; Home e End vão para a primeira e a última.',
    'Recolher ao clicar fora só esconde o nome: a aba continua escolhida e o painel continua aberto.',
    'Com movimento reduzido, o nome aparece e some sem animar a largura.',
  ],
})
