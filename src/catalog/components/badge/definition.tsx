import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon, Rocket01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options, toneOptions, useSyncedState } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { StatusBadge, type BadgeAppearance, type BadgeTone } from './StatusBadge'
import { Avatar, AvatarStack, type AvatarSize, type AvatarStatus } from '../avatar/Avatar'
import { Alert, type AlertAppearance, type AlertTone } from '../alert/Alert'
import { Button } from '../button/Button'

/* ---------------------------------------------------------------------- */
/* Status badge                                                            */
/* ---------------------------------------------------------------------- */

interface BadgeDemoProps {
  label: string
  tone: BadgeTone
  appearance: BadgeAppearance
  size: 'sm' | 'md'
  dot: 'none' | 'static' | 'pulse'
  icon: boolean
}

const badgeIcons: Partial<Record<BadgeTone, typeof CheckmarkCircle02Icon>> = {
  success: CheckmarkCircle02Icon,
  warning: Alert02Icon,
  error: Alert02Icon,
  info: Clock01Icon,
  primary: Rocket01Icon,
}

export const statusBadgeDefinition = defineComponent<BadgeDemoProps>({
  id: 'status-badge',
  name: 'Selo de status',
  term: 'Status badge',
  description: 'Etiqueta curta que mostra a situação de um item, como “Publicado” ou “Falhou”. Use em listas, tabelas e cartões; tem seis cores, três estilos e um ponto ou ícone opcional.',
  category: 'badges',
  tags: ['status', 'etiqueta', 'selo', 'situação', 'ao vivo', 'badge'],
  addedAt: '2026-11-15T09:00:00Z',
  files: [{ name: 'StatusBadge.tsx', path: 'components/badge/StatusBadge.tsx' }],
  reference: { label: 'WCAG 1.4.1: uso da cor', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html' },
  defaultProps: { label: 'Publicado', tone: 'success', appearance: 'soft', size: 'sm', dot: 'static', icon: false },
  controls: {
    label: { type: 'text', label: 'Texto' },
    tone: { type: 'color', label: 'Cor', options: toneOptions('neutral', 'primary', 'success', 'warning', 'error', 'info') },
    appearance: { type: 'segmented', label: 'Estilo', options: options('soft', 'solid', 'outline') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    dot: { type: 'segmented', label: 'Ponto', options: options('none', 'static', 'pulse') },
    icon: { type: 'boolean', label: 'Ícone', description: 'Aparece no lugar do ponto' },
  },
  variants: [
    { name: 'Ao vivo', props: { label: 'Ao vivo', tone: 'success', dot: 'pulse' } },
    { name: 'Aguardando revisão', props: { label: 'Aguardando revisão', tone: 'warning', dot: 'static' } },
    { name: 'Falhou', props: { label: 'Falhou', tone: 'error', appearance: 'solid', dot: 'none', icon: true } },
    { name: 'Rascunho', props: { label: 'Rascunho', tone: 'neutral', appearance: 'outline', dot: 'none' } },
    { name: 'Beta', props: { label: 'Beta', tone: 'primary', appearance: 'soft', dot: 'none', icon: true } },
  ],
  states: [
    { name: 'Suave', props: { appearance: 'soft' } },
    { name: 'Sólido', props: { appearance: 'solid' } },
    { name: 'Contorno', props: { appearance: 'outline' } },
  ],
  Preview: ({ label, tone, appearance, size, dot, icon }) => {
    const Icon = badgeIcons[tone] ?? Clock01Icon
    return (
      <StatusBadge tone={tone} appearance={appearance} size={size} dot={!icon && dot !== 'none' ? (dot === 'pulse' ? 'pulse' : true) : undefined} icon={icon ? <HugeiconsIcon icon={Icon} aria-hidden /> : undefined}>
        {label}
      </StatusBadge>
    )
  },
  usage: (p) =>
    `import { StatusBadge } from './StatusBadge'\n\n` +
    jsx(
      'StatusBadge',
      { tone: p.tone, appearance: p.appearance, size: p.size, dot: p.icon || p.dot === 'none' ? undefined : p.dot === 'pulse' ? 'pulse' : true },
      { defaults: { tone: 'neutral', appearance: 'soft', size: 'sm' }, children: p.label },
    ),
  a11y: [
    'O texto diz qual é a situação; a cor, o ponto e o ícone só reforçam (WCAG 1.4.1).',
    'O ponto e o ícone ficam ocultos para leitores de tela (aria-hidden); o ponto pulsante para quando o movimento reduzido está ativo.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Avatar                                                                  */
/* ---------------------------------------------------------------------- */

interface AvatarDemoProps {
  name: string
  size: AvatarSize
  shape: 'circle' | 'square'
  status: AvatarStatus | 'none'
  image: 'none' | 'photo' | 'broken'
  stack: boolean
  max: number
}

/* Demo photos (public/fotos/pessoas). Pedro has none, so the group also shows the initials fallback. */
const team = [
  { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp' },
  { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp' },
  { name: 'Beatriz Costa', src: '/fotos/pessoas/beatriz.webp' },
  { name: 'Lucas Oliveira', src: '/fotos/pessoas/lucas.webp' },
  { name: 'Mariana Alves', src: '/fotos/pessoas/mariana.webp' },
  { name: 'Pedro Santos' },
  { name: 'Juliana Rocha', src: '/fotos/pessoas/eduarda.webp' },
  { name: 'Thiago Martins', src: '/fotos/pessoas/thiago.webp' },
]

/** Photo of the person typed in the Name control (by first name); anyone else gets Ana's. */
const photoFor = (name: string) => team.find((p) => p.src && p.name.split(' ')[0] === name.trim().split(' ')[0])?.src ?? team[0].src

export const avatarDefinition = defineComponent<AvatarDemoProps>({
  id: 'avatar',
  name: 'Avatar',
  term: 'Avatar',
  description: 'Foto ou iniciais que identificam uma pessoa, com indicador de presença opcional. Use em comentários, listas e equipes; vários avatares se sobrepõem num grupo com “+N”.',
  category: 'badges',
  tags: ['usuário', 'perfil', 'foto', 'iniciais', 'presença', 'grupo'],
  addedAt: '2026-11-15T09:05:00Z',
  files: [{ name: 'Avatar.tsx', path: 'components/avatar/Avatar.tsx' }],
  reference: { label: 'MDN: role="img"', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/img_role' },
  defaultProps: { name: 'Ana Souza', size: 'lg', shape: 'circle', status: 'online', image: 'photo', stack: false, max: 4 },
  controls: {
    name: { type: 'text', label: 'Nome' },
    size: { type: 'segmented', label: 'Tamanho', options: options('xs', 'sm', 'md', 'lg', 'xl') },
    shape: { type: 'segmented', label: 'Formato', options: options('circle', 'square') },
    status: { type: 'select', label: 'Status', options: options('none', 'online', 'away', 'busy', 'offline') },
    image: { type: 'segmented', label: 'Imagem', options: [{ value: 'none', label: 'Sem imagem' }, { value: 'photo', label: 'Foto' }, { value: 'broken', label: 'Link quebrado' }], description: 'Com o link quebrado, aparecem as iniciais' },
    stack: { type: 'boolean', label: 'Grupo' },
    max: { type: 'number', label: 'Máximo no grupo', min: 2, max: 8, description: 'Só com “Grupo” ligado.' },
  },
  variants: [
    { name: 'Iniciais', props: { image: 'none', status: 'none' } },
    { name: 'Foto e presença', props: { image: 'photo', status: 'online' } },
    { name: 'Imagem quebrada', props: { image: 'broken', status: 'away' } },
    { name: 'Empresa (quadrado)', props: { name: 'Estúdio Norte', shape: 'square', status: 'none', image: 'none' } },
    { name: 'Grupo da equipe', props: { stack: true, size: 'sm', max: 4 } },
  ],
  states: [
    { name: 'Online', props: { status: 'online' } },
    { name: 'Ausente', props: { status: 'away' } },
    { name: 'Ocupado', props: { status: 'busy' } },
    { name: 'Offline', props: { status: 'offline' } },
  ],
  Preview: ({ name, size, shape, status, image, stack, max }) => {
    const [more, setMore] = useSyncedState(false)
    if (stack) {
      return (
        <AvatarStack
          people={team.map((p) => ({ name: p.name, src: image === 'photo' ? p.src : image === 'broken' ? '/does-not-exist.png' : undefined }))}
          max={more ? team.length : max}
          size={size}
          onMore={() => setMore(true)}
          label={more ? 'Todas as pessoas do projeto' : `${team.length} pessoas na equipe`}
        />
      )
    }
    const src = image === 'photo' ? photoFor(name) : image === 'broken' ? '/does-not-exist.png' : undefined
    // In a profile row, so the avatar is seen at the size it has in a real screen.
    return (
      <div className="flex w-full max-w-xs items-center gap-3 rounded-xl border border-border bg-surface p-4">
        <Avatar name={name || 'Sem nome'} src={src} size={size} shape={shape} status={status === 'none' ? undefined : status} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-fg">{name || 'Sem nome'}</span>
          <span className="truncate text-xs text-fg-subtle">Engenheira de design · Recife</span>
        </div>
      </div>
    )
  },
  usage: (p) =>
    p.stack
      ? `import { AvatarStack } from './Avatar'\n\n` + jsx('AvatarStack', { people: { __raw: 'members' }, max: p.max, size: p.size, onMore: { __raw: 'openMembers' } }, { defaults: { max: 4, size: 'sm' } })
      : `import { Avatar } from './Avatar'\n\n` +
        jsx(
          'Avatar',
          { name: p.name, src: p.image === 'none' ? undefined : { __raw: 'user.photoUrl' }, size: p.size, shape: p.shape, status: p.status === 'none' ? undefined : p.status },
          { defaults: { size: 'md', shape: 'circle' } },
        ),
  a11y: [
    'Usa role="img" com o nome da pessoa; o status faz parte do nome (“Ana Souza (online)”).',
    'A imagem em si é decorativa (alt="") para o nome não ser lido duas vezes.',
    'No grupo, o “+N” é um botão de verdade quando abre a lista completa.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Alert                                                                   */
/* ---------------------------------------------------------------------- */

interface AlertDemoProps {
  tone: AlertTone
  appearance: AlertAppearance
  title: string
  description: string
  actions: boolean
  dismissible: boolean
  compact: boolean
}

export const alertDefinition = defineComponent<AlertDemoProps>({
  id: 'alert',
  name: 'Alerta',
  term: 'Alert',
  description: 'Mensagem presa a uma parte da página, em cinco cores, com ações, botão de fechar e uma versão compacta de uma linha. Use quando a pessoa precisa saber ou fazer algo naquela área.',
  category: 'alerts',
  tags: ['aviso', 'mensagem', 'faixa', 'destaque', 'callout', 'banner'],
  addedAt: '2026-11-15T09:10:00Z',
  files: [
    { name: 'Alert.tsx', path: 'components/alert/Alert.tsx' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: padrão de alerta', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/' },
  defaultProps: {
    tone: 'warning',
    appearance: 'soft',
    title: 'Seu plano será renovado em 3 dias',
    description: 'O cartão com final 4242 vence este mês. Atualize-o para não interromper o serviço.',
    actions: true,
    dismissible: true,
    compact: false,
  },
  controls: {
    tone: { type: 'color', label: 'Cor', options: toneOptions('info', 'success', 'warning', 'error', 'neutral') },
    appearance: { type: 'segmented', label: 'Estilo', options: options('soft', 'outline', 'accent') },
    title: { type: 'text', label: 'Título' },
    description: { type: 'text', label: 'Descrição' },
    actions: { type: 'boolean', label: 'Ações' },
    dismissible: { type: 'boolean', label: 'Botão de fechar' },
    compact: { type: 'boolean', label: 'Compacto', description: 'Uma linha só, por exemplo acima de uma tabela' },
  },
  variants: [
    { name: 'Aviso de cobrança', props: {} },
    {
      name: 'Falha ao atualizar (dados ainda visíveis)',
      props: { tone: 'error', compact: true, title: 'Não foi possível atualizar. Mostrando os dados das 10:42.', description: '', dismissible: false },
    },
    { name: 'Sucesso', props: { tone: 'success', appearance: 'accent', title: 'Domínio verificado', description: 'lojaaurora.com.br agora aponta para este espaço de trabalho.', actions: false } },
    { name: 'Informação', props: { tone: 'info', appearance: 'outline', title: 'Manutenção programada', description: 'As exportações param no domingo, das 2h às 3h (horário de Brasília).', actions: false, dismissible: false } },
  ],
  states: [
    { name: 'Suave', props: { appearance: 'soft' } },
    { name: 'Contorno', props: { appearance: 'outline' } },
    { name: 'Destaque', props: { appearance: 'accent' } },
  ],
  layout: 'center',
  Preview: ({ tone, appearance, title, description, actions, dismissible, compact }) => {
    const [visible, setVisible] = useSyncedState(true)
    if (!visible) {
      return (
        <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
          Mostrar o alerta de novo
        </Button>
      )
    }
    return (
      <div className="w-[min(560px,100%)]">
        <Alert
          tone={tone}
          appearance={appearance}
          title={title || undefined}
          compact={compact}
          onDismiss={dismissible ? () => setVisible(false) : undefined}
          actions={
            actions ? (
              compact ? (
                <Button size="sm" variant="secondary">
                  Tentar de novo
                </Button>
              ) : (
                <>
                  <Button size="sm">Atualizar cartão</Button>
                  <Button size="sm" variant="ghost">
                    Lembrar depois
                  </Button>
                </>
              )
            ) : undefined
          }
        >
          {description || undefined}
        </Alert>
      </div>
    )
  },
  usage: (p) =>
    `import { Alert } from './Alert'\n${p.actions ? `import { Button } from './Button'\n` : ''}\n` +
    jsx(
      'Alert',
      {
        tone: p.tone,
        appearance: p.appearance,
        title: p.title || undefined,
        compact: p.compact,
        onDismiss: p.dismissible ? { __raw: 'dismiss' } : undefined,
        actions: p.actions ? { __raw: '<Button size="sm">Atualizar cartão</Button>' } : undefined,
      },
      { defaults: { tone: 'info', appearance: 'soft' }, children: p.description || undefined },
    ),
  a11y: [
    'Alertas fixos não têm papel de aviso ao vivo: são lidos na ordem da página e não interrompem o leitor de tela quando ela carrega.',
    'Passe `live` para alertas que surgem depois de uma ação: erros e avisos de atenção usam role="alert"; os demais, role="status".',
    'O botão de fechar tem nome acessível; o ícone da cor é decorativo.',
  ],
})
