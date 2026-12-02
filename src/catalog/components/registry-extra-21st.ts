import type { ComponentDefinition } from '../types'
import { compareSliderDefinition } from './compare-slider/definition'
import { promptInputDefinition } from './prompt-input/definition'
import { notificationCenterDefinition } from './notification-center/definition'
import { activityHeatmapDefinition } from './activity-heatmap/definition'
import { globeDefinition } from './globe/definition'
import { imageAccordionDefinition } from './image-accordion/definition'
import { commandPaletteDefinition } from './command-palette/definition'
import { expandableTabsDefinition } from './expandable-tabs/definition'
import { wheelPickerDefinition } from './wheel-picker/definition'
import { scratchRevealDefinition } from './scratch-reveal/definition'
import { holdButtonDefinition } from './hold-button/definition'
import { overflowListDefinition } from './overflow-list/definition'
import { newsStackDefinition } from './news-stack/definition'

/**
 * New components (batch "21st"): patterns found while exploring the 21st.dev
 * catalogue, rebuilt for THOTH (tokens, Portuguese, accessibility, no new
 * dependencies). Each definition's `reference` links the original. Each one
 * lives in its own folder, src/catalog/components/<id>/, like the rest of the library.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extra21st: ComponentDefinition<any>[] = [
  compareSliderDefinition,
  promptInputDefinition,
  notificationCenterDefinition,
  activityHeatmapDefinition,
  globeDefinition,
  imageAccordionDefinition,
  commandPaletteDefinition,
  expandableTabsDefinition,
  wheelPickerDefinition,
  scratchRevealDefinition,
  holdButtonDefinition,
  overflowListDefinition,
  newsStackDefinition,
]

/* Same shape as sandbox-apps.ts; kept local so this file has no import cycle with it. */
const wrap = (imports: string, body: string, hooks = '') => `${imports}

export default function App() {${hooks ? `\n${hooks}\n` : ''}
  return (
    <main className="grid min-h-screen place-items-center p-8">
${body}
    </main>
  )
}
`

/** Runnable App.tsx per component id for "Abrir no editor de código". */
export const extra21stSandbox: Record<string, string> = {
  'compare-slider': wrap(
    `import { useState } from 'react'\nimport { CompareSlider } from './CompareSlider'`,
    `      <div className="w-full max-w-3xl space-y-3">
        <CompareSlider
          before={<img src="/fotos/viagens/lencois-maranhenses.webp" alt="Foto sem tratamento" draggable={false} className="size-full object-cover" style={{ filter: 'saturate(0.3) contrast(0.82)' }} />}
          after={{ src: '/fotos/viagens/lencois-maranhenses.webp', alt: 'A mesma foto com as cores tratadas' }}
          labels={['Sem tratamento', 'Tratada']}
          value={value}
          onValueChange={setValue}
        />
        <p className="text-sm text-fg-muted">Divisor em {Math.round(value)}%</p>
      </div>`,
    `  const [value, setValue] = useState(50)`,
  ),
  'prompt-input': wrap(
    `import { useState } from 'react'\nimport { PromptInput, type PromptSubmission } from './PromptInput'`,
    `      <div className="flex w-full max-w-xl flex-col items-center gap-3">
        <ul className="w-full space-y-1 text-sm text-fg-muted">
          {sent.map((m, i) => (
            <li key={i}>
              {m.text} · {m.model} · esforço {m.effort}{m.attachments.length ? ' · ' + m.attachments.length + ' imagem(ns)' : ''}
            </li>
          ))}
        </ul>
        <PromptInput onSubmit={(prompt) => setSent((list) => [...list, prompt])} />
      </div>`,
    `  const [sent, setSent] = useState<PromptSubmission[]>([])`,
  ),
  'notification-center': wrap(
    `import { useState } from 'react'
import { NotificationBell, NotificationCenter, type AppNotification } from './NotificationCenter'

const agora = Date.now()
const ha = (min: number) => new Date(agora - min * 60_000).toISOString()`,
    `      <div className="flex w-full max-w-xl flex-col gap-4">
        <div className="flex justify-end">
          <NotificationBell items={items} onItemsChange={setItems} onOpen={(n) => console.log('abrir', n.id)} />
        </div>
        <NotificationCenter items={items} onItemsChange={setItems} />
      </div>`,
    `  const [items, setItems] = useState<AppNotification[]>([
    { id: '1', kind: 'comment', actor: { name: 'Juliana Ribeiro', avatar: '/fotos/pessoas/eduarda.webp' }, action: 'comentou em', target: 'Painel de vendas', content: 'Ficou ótimo!', createdAt: ha(30), read: false },
    { id: '2', kind: 'invite', actor: { name: 'Camila Rocha', avatar: '/fotos/pessoas/camila.webp' }, action: 'convidou você para', target: 'Redesenho do blog', createdAt: ha(90), read: false, invite: 'pending' },
    { id: '3', kind: 'mention', actor: { name: 'Lucas Martins' }, action: 'mencionou você em', target: 'Projeto Alfa', content: 'Pode revisar as telas?', createdAt: ha(60 * 24), read: true },
  ])`,
  ),
  'activity-heatmap': wrap(
    `import { useMemo, useState } from 'react'
import { ActivityHeatmap, type HeatmapDay } from './ActivityHeatmap'

/** Um ano de exemplo, terminando hoje. */
function anoDeExemplo(): HeatmapDay[] {
  const hoje = Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
  return Array.from({ length: 365 }, (_, i) => {
    const t = hoje - (364 - i) * 86_400_000
    const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
    return { date: new Date(t).toISOString().slice(0, 10), count: r > 0.7 ? Math.floor(r * 10) : r > 0.4 ? Math.floor(r * 3) : 0 }
  })
}`,
    `      <div className="w-full max-w-3xl rounded-xl border border-border bg-surface p-5">
        <ActivityHeatmap days={dias} label="Contribuições nos últimos 12 meses" period="nos últimos 12 meses" selectedDate={dia} onSelectDate={setDia} />
      </div>`,
    `  const dias = useMemo(anoDeExemplo, [])
  const [dia, setDia] = useState<string | null>(null)`,
  ),
  globe: wrap(
    `import { Globe } from './Globe'

const locais = [
  { id: 'sp', lat: -23.55, lon: -46.63, label: 'São Paulo' },
  { id: 'lis', lat: 38.72, lon: -9.14, label: 'Lisboa' },
  { id: 'ny', lat: 40.71, lon: -74.01, label: 'Nova York' },
  { id: 'tok', lat: 35.68, lon: 139.69, label: 'Tóquio' },
]
const conexoes = [{ from: 'sp', to: 'lis' }, { from: 'sp', to: 'ny' }, { from: 'lis', to: 'tok' }]`,
    `      <div className="w-full max-w-md">
        <Globe markers={locais} arcs={conexoes} label="Onde estamos" />
      </div>`,
  ),
  'image-accordion': wrap(
    `import { ImageAccordion } from './ImageAccordion'

const destinos = [
  { id: 'noronha', title: 'Fernando de Noronha', description: 'Mergulho com tartarugas e golfinhos.', image: '/fotos/viagens/fernando-de-noronha.webp', alt: 'Morro Dois Irmãos no mar de Fernando de Noronha' },
  { id: 'chapada', title: 'Chapada dos Veadeiros', description: 'Cachoeiras e trilhas no cerrado.', image: '/fotos/viagens/chapada-dos-veadeiros.webp', alt: 'Cachoeira entre rochas na Chapada dos Veadeiros' },
  { id: 'lencois', title: 'Lençóis Maranhenses', description: 'Dunas brancas e lagoas.', image: '/fotos/viagens/lencois-maranhenses.webp', alt: 'Lagoa entre dunas nos Lençóis Maranhenses' },
  { id: 'gramado', title: 'Gramado', description: 'Serra gaúcha com lagos e pôr do sol.', image: '/fotos/viagens/gramado.webp', alt: 'Lago com pedalinhos em Gramado' },
]`,
    `      <div className="w-full max-w-5xl">
        <ImageAccordion label="Destinos de viagem" items={destinos} onValueChange={(i) => console.log('aberto', destinos[i].title)} />
      </div>`,
  ),
  'command-palette': wrap(
    `import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FlashIcon, Folder01Icon, GridViewIcon, Home01Icon, Moon02Icon, Pdf01Icon, Settings01Icon, ShoppingBag01Icon, UserAdd01Icon } from '@hugeicons/core-free-icons'
import { CommandPalette, CommandPaletteTrigger, type CommandGroup, type CommandItem } from './CommandPalette'

const icon = (i: typeof Home01Icon) => <HugeiconsIcon icon={i} strokeWidth={1.5} aria-hidden />

const grupos: CommandGroup[] = [
  { id: 'pages', label: 'Páginas', icon: icon(GridViewIcon) },
  { id: 'files', label: 'Arquivos', icon: icon(Folder01Icon) },
  { id: 'actions', label: 'Ações', icon: icon(FlashIcon) },
]

const itens: CommandItem[] = [
  { id: 'home', group: 'pages', label: 'Início', description: 'Resumo do dia', icon: icon(Home01Icon), kind: 'Página', keywords: ['painel'] },
  { id: 'orders', group: 'pages', label: 'Pedidos', description: 'Acompanhe os pedidos', icon: icon(ShoppingBag01Icon), kind: 'Página', keywords: ['vendas'] },
  { id: 'settings', group: 'pages', label: 'Configurações', description: 'Loja e pagamentos', icon: icon(Settings01Icon), kind: 'Página', keywords: ['ajustes'] },
  { id: 'report', group: 'files', label: 'Relatório de novembro.pdf', description: 'Atualizado hoje', icon: icon(Pdf01Icon), kind: 'Arquivo' },
  { id: 'invite', group: 'actions', label: 'Convidar pessoa', description: 'Mandar um convite', icon: icon(UserAdd01Icon), kind: 'Comando' },
  { id: 'theme', group: 'actions', label: 'Alternar tema', description: 'Escuro ou claro', icon: icon(Moon02Icon), kind: 'Comando', keywords: ['modo escuro'] },
]`,
    `      <div className="flex w-full max-w-sm flex-col items-center gap-3">
        <CommandPaletteTrigger onClick={() => setOpen(true)} />
        <p className="text-sm text-fg-muted">{chosen ? 'Você escolheu: ' + chosen : 'Clique ou use Ctrl K.'}</p>
        <CommandPalette items={itens} groups={grupos} open={open} onOpenChange={setOpen} onSelect={(item) => setChosen(item.label)} />
      </div>`,
    `  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState<string | null>(null)`,
  ),
  'expandable-tabs': wrap(
    `import { HugeiconsIcon } from '@hugeicons/react'
import { DashboardSquare01Icon, Notification01Icon, SecurityCheckIcon, Settings01Icon } from '@hugeicons/core-free-icons'
import { ExpandableTabs, type ExpandableTabsItem } from './ExpandableTabs'

const icon = (i: typeof Settings01Icon) => <HugeiconsIcon icon={i} strokeWidth={1.75} aria-hidden />

const abas: ExpandableTabsItem[] = [
  { id: 'overview', title: 'Painel', icon: icon(DashboardSquare01Icon), panel: <p className="text-sm text-fg-muted">12 pedidos novos hoje.</p> },
  { id: 'alerts', title: 'Notificações', icon: icon(Notification01Icon), panel: <p className="text-sm text-fg-muted">3 avisos não lidos.</p> },
  { type: 'separator' },
  { id: 'settings', title: 'Configurações', icon: icon(Settings01Icon), panel: <p className="text-sm text-fg-muted">Pagamentos e entrega.</p> },
  { id: 'security', title: 'Segurança', icon: icon(SecurityCheckIcon), panel: <p className="text-sm text-fg-muted">Verificação em duas etapas ativa.</p> },
]`,
    `      <div className="w-full max-w-xl">
        <ExpandableTabs label="Áreas da conta" tabs={abas} onValueChange={(id) => console.log('aba', id)} />
      </div>`,
  ),
  'wheel-picker': wrap(
    `import { useState } from 'react'
import { DateWheelPicker, TimeWheelPicker } from './WheelPicker'`,
    `      <div className="flex flex-col items-center gap-6">
        <DateWheelPicker label="Data de nascimento" value={data} onValueChange={setData} minYear={1920} />
        <TimeWheelPicker label="Horário" value={hora} onValueChange={setHora} />
        <p className="text-sm text-fg-muted">
          {data.toLocaleDateString('pt-BR')} às {hora}
        </p>
      </div>`,
    `  const [data, setData] = useState(new Date(1990, 5, 15))
  const [hora, setHora] = useState('09:30')`,
  ),
  'scratch-reveal': wrap(
    `import { ScratchReveal } from './ScratchReveal'`,
    `      <div className="w-full max-w-sm">
        <ScratchReveal label="Cupom de desconto" onReveal={() => console.log('revelado')}>
          <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
            <p className="text-3xl font-semibold text-fg">20% de desconto</p>
            <p className="font-mono text-sm text-fg-muted">AURORA20</p>
          </div>
        </ScratchReveal>
      </div>`,
  ),
  'hold-button': wrap(
    `import { useState } from 'react'
import { HoldButton } from './HoldButton'`,
    `      <div className="flex flex-col items-center gap-3">
        <HoldButton onConfirm={() => setTotal((n) => n + 1)}>Segure para excluir</HoldButton>
        <p className="text-sm text-fg-muted">Projetos excluídos: {total}</p>
      </div>`,
    `  const [total, setTotal] = useState(0)`,
  ),
  'overflow-list': wrap(
    `import { OverflowList } from './OverflowList'

const etiquetas = ['Design', 'React', 'Acessibilidade', 'Animação', 'Tipografia', 'Componentes', 'Tokens', 'Motion']`,
    `      <div className="w-full max-w-xs">
        <OverflowList
          label="Etiquetas do projeto"
          items={etiquetas}
          getKey={(t) => t}
          renderItem={(t) => <span className="inline-flex h-7 items-center rounded-full border border-border bg-surface px-3 text-xs text-fg">{t}</span>}
        />
      </div>`,
  ),
  'news-stack': wrap(
    `import { NewsStack, type NewsItem } from './NewsStack'

const novidades: NewsItem[] = [
  { id: 'a', tag: 'Novo', title: 'Exportação em Vue e Svelte', text: 'Os ícones agora saem como componentes Vue 3 e Svelte 5.', href: '#' },
  { id: 'b', tag: 'Dica', title: 'Atalho para a busca', text: 'Aperte Ctrl K em qualquer página.', href: '#' },
  { id: 'c', tag: 'Aviso', title: 'Manutenção no domingo', text: 'O site pode ficar fora do ar por alguns minutos.' },
]`,
    `      <div className="w-72 max-w-full">
        <NewsStack items={novidades} onDismiss={(item) => console.log('dispensada', item.id)} />
      </div>`,
  ),
}
