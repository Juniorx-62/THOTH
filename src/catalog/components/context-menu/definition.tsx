import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Delete02Icon, Download01Icon, File02Icon, PencilEdit01Icon, Share08Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ContextMenu } from './ContextMenu'
import { HoverCard } from '../hover-card/HoverCard'
import { Tour } from '../tour/Tour'
import { Timeline, type TimelineEvent } from '../timeline/Timeline'
import { BannerQueue, type SystemBanner } from '../banner-queue/BannerQueue'
import { Avatar } from '../avatar/Avatar'
import { Button } from '../button/Button'

const ADDED = '2026-11-15T19:30:00Z'

/* ---------------------------------------------------------------------- */

function ContextDemo({ destructive }: { destructive: boolean }) {
  const [last, setLast] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-center gap-3">
      <ContextMenu
        label="Arquivo: proposta-do-site.fig"
        items={[
          { label: 'Abrir', icon: <HugeiconsIcon icon={File02Icon} aria-hidden />, shortcut: 'Enter', onSelect: () => setLast('Abrir') },
          { label: 'Renomear', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, shortcut: 'F2', onSelect: () => setLast('Renomear') },
          { label: 'Duplicar', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden />, shortcut: 'Ctrl D', onSelect: () => setLast('Duplicar') },
          { label: 'Compartilhar…', icon: <HugeiconsIcon icon={Share08Icon} aria-hidden />, onSelect: () => setLast('Compartilhar') },
          { label: 'Baixar', icon: <HugeiconsIcon icon={Download01Icon} aria-hidden />, disabled: true, onSelect: () => setLast('Baixar') },
          ...(destructive ? [{ type: 'separator' as const }, { label: 'Mover para a lixeira', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => setLast('Mover para a lixeira') }] : []),
        ]}
        className="rounded-xl"
      >
        <div className="flex w-64 flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-8 text-center">
          <HugeiconsIcon icon={File02Icon} className="size-6 text-fg-subtle" aria-hidden />
          <span className="text-sm font-medium text-fg">proposta-do-site.fig</span>
          <span className="text-xs text-fg-subtle">Clique com o botão direito, ou chegue aqui com Tab e pressione Shift+F10</span>
        </div>
      </ContextMenu>
      <p className="h-4 font-mono text-xs text-fg-subtle" aria-live="polite">
        {last && `→ ${last}`}
      </p>
    </div>
  )
}

export const contextMenuDefinition = defineComponent<{ destructive: boolean }>({
  id: 'context-menu',
  name: 'Menu de contexto',
  description: 'Menu que abre com o botão direito do mouse, no ponto do clique, ou pelo teclado com Shift+F10. Tem atalhos, itens desativados e destrutivos e nunca sai da tela.',
  category: 'dropdowns',
  tags: ['botão direito', 'menu', 'shift+f10', 'teclado', 'arquivos', 'context menu'],
  addedAt: ADDED,
  files: [{ name: 'ContextMenu.tsx', path: 'components/context-menu/ContextMenu.tsx' }],
  reference: { label: 'WAI-ARIA APG: menu', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/' },
  defaultProps: { destructive: true },
  controls: { destructive: { type: 'boolean', label: 'Item destrutivo' } },
  variants: [
    { name: 'Ações de arquivo', props: {} },
    { name: 'Sem item destrutivo', props: { destructive: false } },
  ],
  Preview: (p) => <ContextDemo {...p} />,
  usage: () =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Delete02Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'\nimport { ContextMenu } from './ContextMenu'\n\n<ContextMenu\n  label="Arquivo: proposta-do-site.fig"\n  items={[\n    { label: 'Renomear', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, shortcut: 'F2', onSelect: rename },\n    { type: 'separator' },\n    { label: 'Mover para a lixeira', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: trash },\n  ]}\n>\n  <FileCard file={file} />\n</ContextMenu>`,
  a11y: [
    'A área recebe foco e avisa que tem um menu; Shift+F10 ou a tecla Menu abrem o menu sem mouse.',
    'Usa role="menu" com aria-activedescendant: ↑/↓/Home/End movem, uma letra pula para o item, Enter escolhe e Esc ou Tab fecham e devolvem o foco.',
    'Nunca deixe uma ação disponível só no menu de contexto: repita as ações em botões ou menus visíveis.',
  ],
})

/* ---------------------------------------------------------------------- */

export const hoverCardDefinition = defineComponent<{ side: 'bottom' | 'top' | 'right'; delay: number }>({
  id: 'hover-card',
  name: 'Cartão de prévia',
  description: 'Cartão com a prévia de uma pessoa ou de um registro, que abre ao passar o mouse sobre um link ou ao focá-lo pelo teclado. Continua aberto enquanto o ponteiro está em cima e não abre em telas de toque.',
  category: 'popovers',
  tags: ['prévia', 'perfil', 'menção', 'passar o mouse', 'hover', 'popover'],
  addedAt: ADDED,
  files: [
    { name: 'HoverCard.tsx', path: 'components/hover-card/HoverCard.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WCAG 1.4.13: conteúdo ao passar o mouse ou focar', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html' },
  defaultProps: { side: 'bottom', delay: 450 },
  controls: {
    side: { type: 'segmented', label: 'Lado', options: options('bottom', 'top', 'right') },
    delay: { type: 'number', label: 'Atraso para abrir', min: 0, max: 1200, step: 50, unit: 'ms' },
  },
  variants: [
    { name: 'Prévia de perfil', props: {} },
    { name: 'Imediato', props: { delay: 0 } },
  ],
  Preview: ({ side, delay }) => (
    <p className="max-w-sm text-sm text-fg-muted">
      Revisado por{' '}
      <HoverCard
        side={side}
        openDelay={delay}
        content={
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar name="Beatriz Costa" src="/fotos/pessoas/beatriz.webp" size="md" status="online" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-fg">Beatriz Costa</span>
                <span className="text-xs text-fg-subtle">Engenheira sênior · Pagamentos</span>
              </div>
            </div>
            <p className="text-sm text-fg-muted">Cuida do sistema de pagamentos. Costuma responder em até uma hora.</p>
            <span className="font-mono text-2xs text-fg-subtle">Horário local 14:20 · Recife</span>
          </div>
        }
      >
        <a href="#beatriz" onClick={(e) => e.preventDefault()} className="font-medium text-primary-emphasis underline-offset-2 hover:underline">
          @beatriz
        </a>
      </HoverCard>{' '}
      antes de a nova versão ir ao ar.
    </p>
  ),
  usage: (p) =>
    `import { HoverCard } from './HoverCard'\n\n` +
    jsx('HoverCard', { content: raw('<ProfilePreview user={beatriz} />'), side: p.side, openDelay: p.delay }, { defaults: { side: 'bottom', openDelay: 450 }, children: '<a href="/pessoas/beatriz">@beatriz</a>', multiline: true }),
  a11y: [
    'Também abre com o foco do teclado, e Esc fecha (WCAG 1.4.13: dá para fechar, passar o mouse por cima e ele não some sozinho).',
    'O cartão descreve o link (aria-describedby); o link continua funcionando e leva à página completa.',
    'O toque é ignorado de propósito: tocar simplesmente abre o link.',
  ],
})

/* ---------------------------------------------------------------------- */

function TourDemo() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  return (
    <div className="flex w-[min(460px,100%)] flex-col gap-4">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
        <span id="tour-demo-search" className="flex h-8 flex-1 items-center rounded-md border border-border px-2.5 text-sm text-fg-subtle">
          Buscar projetos…
        </span>
        <span id="tour-demo-new" className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-fg">
          Novo projeto
        </span>
      </div>
      <div id="tour-demo-list" className="grid grid-cols-2 gap-2">
        {['Site institucional', 'Loja virtual'].map((p) => (
          <div key={p} className="rounded-lg border border-border bg-surface p-3 text-sm">
            {p}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => {
            setResult(null)
            setOpen(true)
          }}
        >
          Iniciar tour
        </Button>
        <span className="font-mono text-xs text-fg-subtle" aria-live="polite">
          {result}
        </span>
      </div>
      <Tour
        open={open}
        onClose={(done) => {
          setOpen(false)
          setResult(done ? '→ Tour concluído' : '→ Tour pulado')
        }}
        steps={[
          { target: '#tour-demo-search', title: 'Encontre qualquer coisa', body: 'Busque projetos por nome, responsável ou etiqueta. Ctrl+K funciona em qualquer página.' },
          { target: '#tour-demo-new', title: 'Comece um projeto', body: 'Crie do zero ou a partir de um modelo; dá para mudar o nome depois.' },
          { target: '#tour-demo-list', title: 'Seus projetos', body: 'Tudo o que é seu ou que compartilharam com você. Passe o mouse num cartão para ver a última publicação.' },
        ]}
      />
    </div>
  )
}

export const tourDefinition = defineComponent<Record<string, never>>({
  id: 'guided-tour',
  name: 'Tour guiado',
  description: 'Apresenta o produto passo a passo, destacando um elemento por vez com uma pequena janela ao lado. Tem Voltar e Próximo (ou as setas ←/→) e Pular, para sair a qualquer momento.',
  category: 'popovers',
  tags: ['primeiros passos', 'onboarding', 'passo a passo', 'destaque', 'tour'],
  addedAt: ADDED,
  files: [{ name: 'Tour.tsx', path: 'components/tour/Tour.tsx' }],
  reference: { label: 'Nielsen Norman Group: tutoriais de primeiros passos', url: 'https://www.nngroup.com/articles/onboarding-tutorials/' },
  defaultProps: {},
  controls: {},
  variants: [],
  Preview: () => <TourDemo />,
  usage: () =>
    `import { Tour } from './Tour'\n\n<Tour\n  open={open}\n  onClose={(completed) => { setOpen(false); markSeen(completed) }}\n  steps={[\n    { target: '#search', title: 'Encontre qualquer coisa', body: 'Busque por nome, responsável ou etiqueta.' },\n    { target: '#new-project', title: 'Comece um projeto', body: 'Do zero ou a partir de um modelo.' },\n  ]}\n/>`,
  a11y: [
    'Cada passo é uma janela não modal, com nome, que recebe o foco; a posição (“2 de 3”) é anunciada sem interromper.',
    '←/→ mudam de passo; Esc ou Pular encerram o tour a qualquer momento, e o foco volta para onde a pessoa estava.',
    'Ofereça o tour, não o imponha. E nunca deixe uma informação só dentro dele.',
  ],
})

/* ---------------------------------------------------------------------- */

const deploy: TimelineEvent[] = [
  { id: '1', title: 'Pedido recebido', time: '14:02', state: 'done' },
  { id: '2', title: 'Pagamento aprovado', description: 'Pix de R$ 1.284,00 confirmado em 18 s', time: '14:02', state: 'done' },
  { id: '3', title: 'Separando os produtos', description: '3 de 5 itens já embalados', time: '14:03', state: 'current' },
  { id: '4', title: 'Enviar para entrega', state: 'upcoming' },
]
const failed: TimelineEvent[] = deploy.map((e) =>
  e.id === '3' ? { ...e, state: 'failed', description: '2 itens estão sem estoque' } : e,
)
const activity: TimelineEvent[] = [
  { id: 'a', title: 'Beatriz aprovou a revisão do layout', time: 'há 2 h', marker: <Avatar name="Beatriz Costa" src="/fotos/pessoas/beatriz.webp" size="xs" /> },
  { id: 'b', title: 'Rafael comentou em “Página de preços”', description: '“Dá para mostrar a economia anual em reais, e não em %?”', time: 'há 4 h', marker: <Avatar name="Rafael Lima" src="/fotos/pessoas/rafael.webp" size="xs" /> },
  { id: 'c', title: 'Ana criou o projeto', time: 'Ontem', marker: <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" size="xs" /> },
]

export const timelineDefinition = defineComponent<{ kind: 'progress' | 'failed' | 'activity' }>({
  id: 'timeline',
  name: 'Linha do tempo',
  description: 'Sequência vertical com as etapas de um processo (um pedido, uma publicação, um cadastro) ou com as atividades recentes. Cada etapa diz sua situação em palavras, não só pela cor.',
  category: 'navigation',
  tags: ['atividade', 'feed', 'histórico', 'status', 'processo', 'etapas', 'timeline'],
  addedAt: ADDED,
  files: [{ name: 'Timeline.tsx', path: 'components/timeline/Timeline.tsx' }],
  reference: { label: 'MDN: <ol> (lista ordenada)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol' },
  defaultProps: { kind: 'progress' },
  controls: { kind: { type: 'segmented', label: 'Conteúdo', options: [{ value: 'progress', label: 'Em andamento' }, { value: 'failed', label: 'Com falha' }, { value: 'activity', label: 'Atividades' }] } },
  variants: [
    { name: 'Pedido em andamento', props: { kind: 'progress' } },
    { name: 'Etapa com falha', props: { kind: 'failed' } },
    { name: 'Atividades recentes', props: { kind: 'activity' } },
  ],
  Preview: ({ kind }) => (
    <div className="w-[min(380px,100%)]">
      <Timeline
        label={kind === 'activity' ? 'Atividade recente' : 'Andamento do pedido'}
        variant={kind === 'activity' ? 'activity' : 'progress'}
        events={kind === 'activity' ? activity : kind === 'failed' ? failed : deploy}
      />
    </div>
  ),
  usage: (p) =>
    `import { Timeline } from './Timeline'\n\n` +
    jsx('Timeline', { label: p.kind === 'activity' ? 'Atividade recente' : 'Andamento do pedido', variant: p.kind === 'activity' ? 'activity' : 'progress', events: raw('events') }, { defaults: { variant: 'activity' } }),
  a11y: [
    'É uma lista ordenada com nome; a etapa atual tem aria-current="step".',
    'Cada evento diz sua situação em palavras para leitores de tela (por exemplo, “falhou”); a cor e os ícones são um reforço.',
  ],
})

/* ---------------------------------------------------------------------- */

const initialBanners: SystemBanner[] = [
  { id: 'card', tone: 'critical', message: 'Seu último pagamento não foi aprovado. Atualize o cartão para manter os projetos no ar.', short: 'Pagamento recusado', action: { label: 'Atualizar cartão', onClick: () => {} } },
  { id: 'maint', tone: 'maintenance', message: 'Manutenção programada no domingo, das 2h às 3h (horário de Brasília). As publicações ficam pausadas nesse período.', short: 'Manutenção domingo, às 2h', dismissible: true },
  { id: 'seats', tone: 'warning', message: 'Você está usando 9 das 10 vagas de usuário do seu plano.', action: { label: 'Adicionar vagas', onClick: () => {} }, dismissible: true },
  { id: 'new', tone: 'info', message: 'Novidade: exporte qualquer tabela para CSV pelo menu dela.', dismissible: true },
]

function BannerDemo() {
  const [banners, setBanners] = useState(initialBanners)
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-background">
        <BannerQueue banners={banners} onDismiss={(id) => setBanners((b) => b.filter((x) => x.id !== id))} />
        <div className="flex h-24 items-center justify-center text-sm text-fg-subtle">Conteúdo do aplicativo</div>
      </div>
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setBanners(initialBanners)}>
        Mostrar as faixas de novo
      </Button>
    </div>
  )
}

export const bannerQueueDefinition = defineComponent<Record<string, never>>({
  id: 'banner-queue',
  name: 'Faixas de aviso em fila',
  description: 'Avisos da conta inteira numa única faixa no topo: o mais urgente aparece primeiro e os outros esperam atrás das setas “1 de 4”. Em telas estreitas o texto encurta, e os avisos críticos não podem ser fechados.',
  category: 'alerts',
  tags: ['faixa do sistema', 'aviso', 'anúncio', 'manutenção', 'cobrança', 'fila', 'banner'],
  addedAt: ADDED,
  files: [{ name: 'BannerQueue.tsx', path: 'components/banner-queue/BannerQueue.tsx' }],
  reference: { label: 'WAI-ARIA APG: alerta', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/' },
  defaultProps: {},
  controls: {},
  variants: [],
  layout: 'fill',
  Preview: () => <BannerDemo />,
  usage: () =>
    `import { BannerQueue } from './BannerQueue'\n\n<BannerQueue\n  banners={[\n    { id: 'card', tone: 'critical', message: 'Seu último pagamento não foi aprovado.', action: { label: 'Atualizar cartão', onClick: openBilling } },\n    { id: 'maint', tone: 'maintenance', message: 'Manutenção no domingo, às 2h.', dismissible: true },\n  ]}\n  onDismiss={dismiss}\n/>`,
  a11y: [
    'Mensagens críticas usam role="alert"; as outras, role="status", dentro de uma região com nome.',
    'Só uma faixa aparece por vez; as setas são botões com nome e a posição é lida como “2 de 4”.',
    'O tipo do aviso também é anunciado em palavras (“Crítico:”) antes da mensagem.',
  ],
})
