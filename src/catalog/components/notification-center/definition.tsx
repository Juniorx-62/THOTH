import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { NotificationBell, NotificationCenter, type AppNotification } from './NotificationCenter'

/* Example data (fictional names; photos from public/fotos/pessoas, credits in
   public/fotos/CREDITOS.md). Times are fixed relative to `NOW` so the server
   HTML and the browser agree. */
const NOW = Date.parse('2026-11-20T17:12:00-03:00')
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString()

const sample: AppNotification[] = [
  {
    id: 'comentario',
    kind: 'comment',
    actor: { name: 'Juliana Ribeiro', avatar: '/fotos/pessoas/eduarda.webp' },
    action: 'comentou em',
    target: 'Painel de vendas 2.0',
    content: 'Gostei muito dessa abordagem. Acho que é a melhor saída para a sincronização dos documentos.',
    createdAt: ago(120),
    read: false,
  },
  {
    id: 'seguiu',
    kind: 'follow',
    actor: { name: 'Rafael Lima', avatar: '/fotos/pessoas/rafael.webp' },
    action: 'começou a seguir você',
    createdAt: ago(128),
    read: false,
  },
  {
    id: 'convite',
    kind: 'invite',
    actor: { name: 'Camila Rocha', avatar: '/fotos/pessoas/camila.webp' },
    action: 'convidou você para',
    target: 'Redesenho do blog',
    createdAt: ago(170),
    read: true,
    invite: 'pending',
  },
  {
    id: 'arquivo',
    kind: 'file',
    actor: { name: 'Carlos Pereira', avatar: '/fotos/pessoas/carlos.webp' },
    action: 'compartilhou um arquivo em',
    target: 'Painel de vendas 2.0',
    file: { name: 'foto-do-cardapio.webp', type: 'WEBP', size: '71 KB', href: '/fotos/cafe/cafe-coado.webp' },
    createdAt: ago(212),
    read: true,
  },
  {
    id: 'mencao',
    kind: 'mention',
    actor: { name: 'Lucas Martins', avatar: '/fotos/pessoas/lucas.webp' },
    action: 'mencionou você em',
    target: 'Projeto Alfa',
    content: 'Oi, @você! Consegue revisar as telas novas quando tiver um tempinho?',
    createdAt: ago(60 * 26),
    read: true,
  },
  {
    id: 'curtida',
    kind: 'like',
    actor: { name: 'Fernanda Alves', avatar: '/fotos/pessoas/fernanda.webp' },
    action: 'curtiu seu comentário em',
    target: 'Notas da reunião de equipe',
    createdAt: ago(60 * 28),
    read: true,
  },
]

interface NotificationDemoProps {
  presentation: 'bell' | 'card'
  data: 'sample' | 'read' | 'empty'
  settings: boolean
}

function NotificationDemo({ presentation, data, settings }: NotificationDemoProps) {
  const [items, setItems] = useState<AppNotification[]>(() =>
    data === 'empty' ? [] : data === 'read' ? sample.map((n) => ({ ...n, read: true })) : sample,
  )
  const [log, setLog] = useState('')
  const common = {
    items,
    onItemsChange: setItems,
    now: NOW,
    onOpen: (n: AppNotification) => setLog(`Abriu: ${n.actor.name} ${n.action}${n.target ? ` ${n.target}` : ''}`),
    onSettings: settings ? () => setLog('Abriu as configurações de notificação') : undefined,
  }
  return (
    <div className="flex w-full flex-col items-center gap-3">
      {presentation === 'bell' ? (
        <div className="flex w-full max-w-xl items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
          <span className="text-sm font-medium text-fg">Painel de vendas</span>
          <NotificationBell {...common} />
        </div>
      ) : (
        <NotificationCenter {...common} />
      )}
      <p aria-live="polite" className="min-h-4 text-2xs text-fg-subtle">
        {log}
      </p>
    </div>
  )
}

export const notificationCenterDefinition = defineComponent<NotificationDemoProps>({
  id: 'notification-center',
  name: 'Central de notificações',
  term: 'Notification center',
  description:
    'Reúne as notificações de um aplicativo: comentários, menções, convites com Aceitar e Recusar, arquivos compartilhados. Tem abas com contagem (todas, não lidas, menções), marcar tudo como lido e arquivar com Desfazer. Pode ficar num cartão ou abrir de um sino; no celular, o balão vira uma folha que sobe da borda.',
  category: 'alerts',
  tags: ['notificações', 'caixa de entrada', 'sino', 'avisos', 'menções', 'convite', 'não lidas', 'arquivar', 'inbox', 'notifications'],
  addedAt: '2026-11-17T12:20:00Z',
  files: [
    { name: 'NotificationCenter.tsx', path: 'components/notification-center/NotificationCenter.tsx' },
    { name: 'Popover.tsx', path: 'components/popover/Popover.tsx' },
    { name: 'Tooltip.tsx', path: 'components/tooltip/Tooltip.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: '21st.dev: Notifications Menu (@ahmedmayara)', url: 'https://21st.dev/@ahmedmayara/components/notifications-menu' },
  defaultProps: { presentation: 'bell', data: 'sample', settings: true },
  controls: {
    presentation: {
      type: 'segmented',
      label: 'Formato',
      options: [
        { value: 'bell', label: 'Sino com balão' },
        { value: 'card', label: 'Cartão' },
      ],
    },
    data: {
      type: 'segmented',
      label: 'Notificações',
      options: [
        { value: 'sample', label: 'Com não lidas' },
        { value: 'read', label: 'Tudo lido' },
        { value: 'empty', label: 'Nenhuma' },
      ],
    },
    settings: { type: 'boolean', label: 'Botão de configurações', description: 'Só aparece quando há uma ação para ele' },
  },
  variants: [
    { name: 'Sino com balão', props: { presentation: 'bell' } },
    { name: 'Cartão', props: { presentation: 'card' } },
    { name: 'Sem configurações', props: { presentation: 'card', settings: false } },
  ],
  states: [
    { name: 'Com não lidas', props: { presentation: 'card' } },
    { name: 'Tudo lido', props: { presentation: 'card', data: 'read' } },
    { name: 'Vazio', props: { presentation: 'card', data: 'empty' } },
  ],
  layout: 'center',
  Preview: (p) => <NotificationDemo key={`${p.presentation}-${p.data}`} {...p} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { ${p.presentation === 'bell' ? 'NotificationBell' : 'NotificationCenter'}, type AppNotification } from './NotificationCenter'\n\n` +
    `const [notificacoes, setNotificacoes] = useState<AppNotification[]>(daApi)\n\n` +
    jsx(
      p.presentation === 'bell' ? 'NotificationBell' : 'NotificationCenter',
      {
        items: raw('notificacoes'),
        onItemsChange: raw('setNotificacoes'),
        onOpen: raw('(n) => navegarPara(n)'),
        onSettings: p.settings ? raw('abrirConfiguracoes') : undefined,
      },
      { multiline: true },
    ),
  a11y: [
    'As abas seguem o padrão do WAI-ARIA: Tab chega na aba ativa, as setas trocam de aba, Home e End vão à primeira e à última. Cada aba diz quantas notificações tem.',
    'Cada notificação é um botão nomeado pelo próprio texto ("Juliana Ribeiro comentou em Painel de vendas 2.0, há 2 horas, Não lida"); abrir marca como lida. Os botões de dentro (Aceitar, Recusar, Baixar, Arquivar) vêm na ordem de leitura.',
    'Arquivar aparece ao passar o mouse e com o foco do teclado, e sempre nas telas de toque. Depois de arquivar, Desfazer fica disponível por alguns segundos.',
    'O que muda (tudo lido, convite aceito, notificação arquivada) é anunciado num aviso para leitores de tela. "Não lida" é dito em texto, não só pelo ponto azul.',
    'O sino diz quantas não lidas há ("Notificações: 2 não lidas"). O balão abre com o foco dentro, fecha com Esc devolvendo o foco ao sino e, abaixo de 640 px, vira uma folha na parte de baixo da tela.',
    'Os horários usam o elemento time, com a data completa no atributo datetime.',
  ],
})
