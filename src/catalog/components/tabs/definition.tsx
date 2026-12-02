import { HugeiconsIcon } from '@hugeicons/react'
import { Pulse01Icon, Settings01Icon, SourceCodeIcon, ViewIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TabPanel, Tabs, type TabsVariant } from './Tabs'
import { Accordion } from '../accordion/Accordion'

interface TabsDemoProps {
  variant: TabsVariant
  size: 'sm' | 'md'
  icons: boolean
  badges: boolean
  fullWidth: boolean
  many: boolean
}

const items = [
  { id: 'preview', label: 'Prévia', icon: <HugeiconsIcon icon={ViewIcon} aria-hidden /> },
  { id: 'code', label: 'Código', icon: <HugeiconsIcon icon={SourceCodeIcon} aria-hidden /> },
  { id: 'activity', label: 'Atividade', icon: <HugeiconsIcon icon={Pulse01Icon} aria-hidden />, badge: 3 },
  { id: 'settings', label: 'Configurações', icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden /> },
]

const manyItems = ['Visão geral', 'Membros', 'Funções', 'Cobrança', 'Notas fiscais', 'Uso', 'Integrações', 'Webhooks', 'Chaves de API', 'Registro de auditoria', 'Segurança', 'Avançado'].map(
  (label, i) => ({ id: label.toLowerCase().replace(/\s+/g, '-'), label, badge: i === 1 ? 12 : i === 9 ? 3 : undefined }),
)

const panels: Record<string, string> = {
  preview: 'O componente desenhado na tela, com um tema só para ele.',
  code: 'Os arquivos do código-fonte e um exemplo de uso gerado na hora.',
  activity: 'Três alterações desde a última vez que você abriu este item.',
  settings: 'Preferências deste item.',
}

export const tabsDefinition = defineComponent<TabsDemoProps>({
  id: 'tabs',
  name: 'Abas',
  term: 'Tabs',
  description: 'Divide o conteúdo em abas, e só uma aparece por vez. Tem os estilos sublinhado, pílulas e segmentado, contadores e, quando as abas não cabem, uma fileira que se arrasta para os lados.',
  category: 'tabs',
  tags: ['navegação', 'alternador', 'teclado', 'rolagem', 'tabs'],
  addedAt: '2026-11-14T10:42:00Z',
  files: [{ name: 'Tabs.tsx', path: 'components/tabs/Tabs.tsx' }],
  reference: { label: 'WAI-ARIA APG: abas (ativação automática)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/' },
  defaultProps: { variant: 'underline', size: 'md', icons: true, badges: true, fullWidth: false, many: false },
  // No cartão da lista as quatro abas com ícone e contador não cabem: sem eles a fileira aparece inteira.
  card: { props: { icons: false, badges: false } },
  controls: {
    variant: { type: 'segmented', label: 'Estilo', options: options('underline', 'pills', 'segmented') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    icons: { type: 'boolean', label: 'Ícones' },
    badges: { type: 'boolean', label: 'Contador' },
    fullWidth: { type: 'boolean', label: 'Largura total' },
    many: { type: 'boolean', label: 'Muitas abas', description: 'Doze abas numa coluna estreita: arraste a fileira para ver as outras' },
  },
  variants: [
    { name: 'Sublinhado', props: { variant: 'underline' } },
    { name: 'Pílulas', props: { variant: 'pills' } },
    { name: 'Segmentado', props: { variant: 'segmented', icons: false, badges: false } },
    { name: 'Com rolagem', props: { many: true } },
  ],
  Preview: ({ variant, size, icons, badges, fullWidth, many }) => {
    const [tab, setTab] = useSyncedState(many ? 'visão-geral' : 'preview')
    if (many) {
      return (
        <div className="flex w-[min(420px,100%)] flex-col gap-4">
          <Tabs
            aria-label="Configurações do espaço de trabalho"
            variant={variant}
            size={size}
            value={tab}
            onValueChange={setTab}
            items={manyItems.map((i) => ({ ...i, badge: badges ? i.badge : undefined }))}
          />
          <p className="rounded-lg border border-dashed border-border-strong p-4 text-sm text-fg-muted">
            {manyItems.find((i) => i.id === tab)?.label}: arraste a fileira para os lados ou use ← →; a aba selecionada sempre rola até ficar à vista.
          </p>
        </div>
      )
    }
    return (
      <div className="flex w-[min(520px,100%)] flex-col gap-4">
        <Tabs
          aria-label="Visualizações do item"
          idBase="demo-tabs"
          variant={variant}
          size={size}
          fullWidth={fullWidth}
          value={tab}
          onValueChange={setTab}
          items={items.map((i) => ({ ...i, icon: icons ? i.icon : undefined, badge: badges ? i.badge : undefined }))}
        />
        {items.map((i) => (
          <TabPanel key={i.id} idBase="demo-tabs" tabId={i.id} active={tab === i.id} className="rounded-lg border border-dashed border-border-strong p-4 text-sm text-fg-muted">
            {panels[i.id]}
          </TabPanel>
        ))}
      </div>
    )
  },
  usage: (p) =>
    `import { Tabs, TabPanel } from './Tabs'\n\n` +
    jsx('Tabs', { 'aria-label': 'Visualizações do item', idBase: 'item', items: raw('items'), value: raw('tab'), onValueChange: raw('setTab'), variant: p.variant, size: p.size, fullWidth: p.fullWidth }, {
      defaults: { variant: 'underline', size: 'md' },
      multiline: true,
    }) +
    `\n<TabPanel idBase="item" tabId="preview" active={tab === 'preview'}>…</TabPanel>`,
  a11y: [
    '← → Home End trocam de aba (ativação automática); só a aba ativa entra na ordem do Tab.',
    'Cada painel aponta para a sua aba com aria-labelledby.',
  ],
})

interface AccordionDemoProps {
  variant: 'separated' | 'bordered' | 'flush'
  multiple: boolean
  icon: 'chevron' | 'plus'
}

export const accordionDefinition = defineComponent<AccordionDemoProps>({
  id: 'accordion',
  name: 'Acordeão',
  term: 'Accordion',
  description: 'Lista de seções que abrem e fecham, uma de cada vez ou várias juntas. A animação de altura respeita a preferência de movimento reduzido.',
  category: 'tabs',
  tags: ['perguntas frequentes', 'expandir', 'recolher', 'faq', 'accordion'],
  addedAt: '2026-11-14T10:44:00Z',
  files: [{ name: 'Accordion.tsx', path: 'components/accordion/Accordion.tsx' }],
  reference: { label: 'WAI-ARIA APG: acordeão', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/' },
  defaultProps: { variant: 'bordered', multiple: false, icon: 'chevron' },
  controls: {
    variant: { type: 'segmented', label: 'Estilo', options: options('bordered', 'separated', 'flush') },
    icon: { type: 'segmented', label: 'Ícone', options: options('chevron', 'plus') },
    multiple: { type: 'boolean', label: 'Várias abertas' },
  },
  variants: [
    { name: 'Com borda', props: { variant: 'bordered' } },
    { name: 'Separado', props: { variant: 'separated', icon: 'plus' } },
    { name: 'Perguntas frequentes', props: { variant: 'flush', multiple: true } },
  ],
  Preview: ({ variant, multiple, icon }) => (
    <Accordion
      key={`${variant}-${multiple}`}
      className="w-[min(480px,100%)]"
      variant={variant}
      multiple={multiple}
      icon={icon}
      defaultOpen={['storage']}
      items={[
        { id: 'storage', title: 'Onde meus dados ficam guardados?', content: 'No IndexedDB do seu navegador. Nada sai do seu computador, a não ser que você exporte.' },
        { id: 'export', title: 'Posso exportar os tokens de design?', content: 'Sim, como variáveis CSS ou JSON, na área Sistema de design.' },
        { id: 'motion', title: 'Respeita o movimento reduzido?', content: 'Sim. As animações ficam desligadas, a não ser que você clique em Reproduzir na área Animações.' },
      ]}
    />
  ),
  usage: (p) =>
    `import { Accordion } from './Accordion'\n\n` +
    jsx('Accordion', { items: raw('faq'), variant: p.variant, multiple: p.multiple, icon: p.icon }, { defaults: { variant: 'bordered', multiple: false, icon: 'chevron' } }),
  a11y: ['Cada título é um botão dentro de um cabeçalho, com aria-expanded e aria-controls; os painéis são regiões com rótulo.'],
})
