import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, FolderSearchIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options, toneOptions } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Button } from '../button/Button'
import { Spinner, type SpinnerTone, type SpinnerVariant } from './Spinner'
import { Meter, Progress, type ProgressTone } from '../progress/Progress'
import { SkeletonFrom, SkeletonPreset, type SkeletonAnimation } from '../skeleton/Skeleton'
import { EmptyState } from '../empty-state/EmptyState'

interface SpinnerDemoProps {
  variant: SpinnerVariant
  size: 'sm' | 'md' | 'lg'
  tone: SpinnerTone
  label: string
  delay: number
  showLabel: boolean
}

export const spinnerDefinition = defineComponent<SpinnerDemoProps>({
  id: 'spinner',
  name: 'Indicador de carregamento',
  term: 'Spinner',
  description: 'Mostra que algo está carregando quando não dá para saber quanto falta. Vem em quatro estilos: anel, pontos, barras e a marca do THOTH (o losango pulsando no crescente).',
  category: 'loaders',
  tags: ['carregando', 'aguarde', 'indeterminado', 'marca', 'spinner'],
  addedAt: '2026-11-14T10:50:00Z',
  files: [{ name: 'Spinner.tsx', path: 'components/spinner/Spinner.tsx' }],
  reference: { label: 'MDN: papel ARIA status', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/status_role' },
  defaultProps: { variant: 'ring', size: 'md', tone: 'primary', label: 'Carregando', delay: 0, showLabel: false },
  controls: {
    variant: { type: 'segmented', label: 'Estilo', options: options('ring', 'dots', 'bars', 'stylus') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    tone: { type: 'color', label: 'Cor', options: toneOptions('primary', 'success', 'warning', 'error') },
    label: { type: 'text', label: 'Texto', description: 'Anunciado pelo leitor de tela e escrito ao lado com "Mostrar o texto"' },
    showLabel: { type: 'boolean', label: 'Mostrar o texto' },
    delay: { type: 'number', label: 'Aparecer depois de', min: 0, max: 1000, step: 50, unit: 'ms', description: 'Assim, respostas rápidas nem chegam a mostrar o indicador' },
  },
  variants: [
    { name: 'Anel', props: { variant: 'ring' } },
    { name: 'Pontos', props: { variant: 'dots' } },
    { name: 'Barras', props: { variant: 'bars', tone: 'success' } },
    { name: 'Marca', props: { variant: 'stylus', size: 'lg' } },
    { name: 'Com atraso (250 ms)', props: { delay: 250 } },
  ],
  // In the gallery card, the largest size: the default 24 px was a dot lost in the middle of the card.
  card: { props: { size: 'lg' } },
  // The piece by itself: the preview shows the component, not a scene around it.
  Preview: ({ variant, size, tone, label, delay, showLabel }) => <Spinner key={delay} variant={variant} size={size} tone={tone} label={label} delay={delay} showLabel={showLabel} />,
  usage: (p) => `import { Spinner } from './Spinner'\n\n` + jsx('Spinner', { variant: p.variant, size: p.size, tone: p.tone, label: p.label, delay: p.delay, showLabel: p.showLabel }, { defaults: { variant: 'ring', size: 'md', tone: 'primary', label: 'Carregando', delay: 0, showLabel: false } }),
  a11y: [
    'Usa role="status" com aria-label, para o leitor de tela anunciar o carregamento; o desenho é decorativo e fica oculto. Com "Mostrar o texto", o próprio texto escrito é o que se anuncia.',
    'Com movimento reduzido (prefers-reduced-motion), a animação para, mas o indicador continua visível, também no código copiado (motion-reduce:animate-none).',
  ],
})

interface ProgressDemoProps {
  value: number
  indeterminate: boolean
  size: 'sm' | 'md' | 'lg'
  tone: ProgressTone
  showValue: boolean
  simulate: boolean
  delay: number
  kind: 'progress' | 'meter'
}

export const progressDefinition = defineComponent<ProgressDemoProps>({
  id: 'progress',
  name: 'Barra de progresso',
  term: 'Progress bar',
  description: 'Mostra quanto de uma tarefa já foi concluído ou, quando não dá para medir, que ela está em andamento. Inclui um medidor (Meter) para cotas e capacidade, como o espaço de armazenamento usado.',
  category: 'loaders',
  tags: ['envio', 'porcentagem', 'medidor', 'upload', 'progressbar'],
  addedAt: '2026-11-14T10:52:00Z',
  files: [{ name: 'Progress.tsx', path: 'components/progress/Progress.tsx' }],
  reference: { label: 'MDN: papel ARIA progressbar', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role' },
  defaultProps: { value: 64, indeterminate: false, size: 'md', tone: 'primary', showValue: true, simulate: false, delay: 0, kind: 'progress' },
  controls: {
    kind: { type: 'segmented', label: 'Tipo', options: options('progress', 'meter'), description: 'Progresso: uma tarefa sendo concluída. Medidor: uma quantidade dentro de um limite' },
    value: { type: 'number', label: 'Valor', min: 0, max: 100, unit: '%' },
    indeterminate: { type: 'boolean', label: 'Indeterminado', description: 'Para quando não dá para saber quanto falta' },
    simulate: { type: 'boolean', label: 'Simular envio', description: 'Anima de 0 a 100%' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    tone: { type: 'color', label: 'Cor', options: toneOptions('primary', 'success', 'warning', 'error', 'accent') },
    showValue: { type: 'boolean', label: 'Mostrar porcentagem' },
    delay: { type: 'number', label: 'Atraso (indeterminado)', min: 0, max: 1000, step: 50, unit: 'ms', description: 'A barra só aparece se a espera passar deste tempo' },
  },
  variants: [
    { name: 'Envio', props: { simulate: true } },
    { name: 'Indeterminado', props: { indeterminate: true } },
    { name: 'Com atraso (250 ms)', props: { indeterminate: true, delay: 250 } },
    { name: 'Medidor de armazenamento', props: { kind: 'meter', value: 92 } },
  ],
  Preview: ({ value, indeterminate, size, tone, showValue, simulate, delay, kind }) => {
    const [run, setRun] = useState(0)
    const [sim, setSim] = useState(0)
    useEffect(() => {
      if (!simulate) return
      setSim(0)
      const id = setInterval(() => setSim((v) => (v >= 100 ? 0 : v + 4)), 160)
      return () => clearInterval(id)
    }, [simulate])
    if (kind === 'meter')
      return (
        <Meter className="w-80 max-w-full" label="Armazenamento" value={(value / 100) * 50} max={50} high={40} valueText={`${((value / 100) * 50).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} de 50 GB`} />
      )
    return (
      <div className="flex w-80 max-w-full flex-col items-center gap-3">
        <div className="h-8 w-full">
          <Progress
            key={run}
            label={simulate ? 'Enviando referencia.png' : indeterminate ? 'Carregando projetos' : 'Armazenamento usado'}
            value={indeterminate ? undefined : simulate ? sim : value}
            size={size}
            tone={tone}
            showValue={showValue}
            delay={delay}
          />
        </div>
        {indeterminate && delay > 0 && (
          <button type="button" onClick={() => setRun((r) => r + 1)} className="text-xs text-fg-muted underline underline-offset-2 hover:text-fg">
            Repetir a espera
          </button>
        )}
      </div>
    )
  },
  usage: (p) =>
    p.kind === 'meter'
      ? `import { Meter } from './Progress'\n\n` + jsx('Meter', { label: 'Armazenamento', value: 46, max: 50, high: 40, valueText: '46 de 50 GB' })
      : `import { Progress } from './Progress'\n\n` +
        jsx('Progress', { label: 'Armazenamento usado', value: p.indeterminate ? undefined : p.value, size: p.size, tone: p.tone, showValue: p.showValue, delay: p.indeterminate && p.delay ? p.delay : undefined }, { defaults: { size: 'md', tone: 'primary' } }),
  a11y: [
    'Usa role="progressbar" com aria-valuenow, aria-valuemin e aria-valuemax; sem valor, a barra é anunciada como indeterminada.',
    'Com atraso, carregamentos rápidos não mostram nada: não aparece uma barra que some antes de dar tempo de ler.',
    'O medidor (Meter) usa um <meter> nativo (min, max, high, optimum) por baixo da barra visível, então os leitores de tela o anunciam como uma medida, não como uma tarefa.',
  ],
})

interface SkeletonDemoProps {
  mode: 'auto' | 'presets'
  preset: 'card' | 'list' | 'profile' | 'table'
  animation: SkeletonAnimation
  rows: number
}

export const skeletonDefinition = defineComponent<SkeletonDemoProps>({
  id: 'skeleton',
  name: 'Esqueleto',
  term: 'Skeleton',
  description: 'Mostra o formato do conteúdo enquanto ele carrega, para a espera parecer menor. Pode ser gerado a partir do próprio conteúdo ou montado com peças simples e quatro modelos prontos.',
  category: 'loaders',
  tags: ['carregando', 'espaço reservado', 'brilho', 'velocidade percebida', 'skeleton'],
  addedAt: '2026-11-14T10:54:00Z',
  files: [{ name: 'Skeleton.tsx', path: 'components/skeleton/Skeleton.tsx' }],
  reference: { label: 'Nielsen Norman Group: telas de esqueleto', url: 'https://www.nngroup.com/articles/skeleton-screens/' },
  defaultProps: { mode: 'auto', preset: 'card', animation: 'shimmer', rows: 4 },
  controls: {
    mode: {
      type: 'segmented',
      label: 'Modo',
      options: [
        { value: 'auto', label: 'Automático' },
        { value: 'presets', label: 'Modelos prontos' },
      ],
      description: 'Automático: o próprio cartão vira o esqueleto',
    },
    preset: { type: 'segmented', label: 'Modelo', options: options('card', 'list', 'profile', 'table') },
    animation: {
      type: 'segmented',
      label: 'Animação',
      options: [
        { value: 'shimmer', label: 'Brilho' },
        { value: 'pulse', label: 'Pulsar' },
        { value: 'none', label: 'Sem animação' },
      ],
    },
    rows: { type: 'number', label: 'Linhas', min: 1, max: 8, description: 'Nos modelos de lista e tabela' },
  },
  variants: [
    { name: 'Automático', props: { mode: 'auto' } },
    { name: 'Cartão', props: { mode: 'presets', preset: 'card' } },
    { name: 'Lista', props: { mode: 'presets', preset: 'list' } },
    { name: 'Perfil', props: { mode: 'presets', preset: 'profile' } },
    { name: 'Tabela', props: { mode: 'presets', preset: 'table', animation: 'pulse' } },
  ],
  Preview: ({ mode, preset, animation, rows }) =>
    mode === 'auto' ? (
      <AutoSkeletonDemo animation={animation} />
    ) : (
      <div className="w-[min(420px,100%)]">
        <SkeletonPreset preset={preset} animation={animation} rows={rows} />
      </div>
    ),
  usage: (p) =>
    p.mode === 'auto'
      ? `import { SkeletonFrom } from './Skeleton'\n\n<SkeletonFrom loading={isLoading}${p.animation !== 'shimmer' ? ` animation="${p.animation}"` : ''}>\n  <ProfileCard user={user ?? placeholderUser} />\n</SkeletonFrom>`
      : `import { SkeletonPreset, Skeleton } from './Skeleton'\n\n` + jsx('SkeletonPreset', { preset: p.preset, animation: p.animation, rows: p.rows }, { defaults: { animation: 'shimmer', rows: 4 } }),
  a11y: [
    'As formas de espera ficam ocultas para leitores de tela (aria-hidden); cada modelo fica num contêiner role="status" com rótulo.',
    'Enquanto carrega, o SkeletonFrom marca o conteúdo com aria-busy e inert (nada lá dentro recebe foco) e anuncia um texto de status.',
  ],
})

function AutoSkeletonDemo({ animation }: { animation: SkeletonAnimation }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(t)
  }, [loading])
  return (
    <div className="flex w-[min(400px,100%)] flex-col items-center gap-4">
      <SkeletonFrom loading={loading} animation={animation} label="Carregando perfil" className="w-full">
        <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <img src="/fotos/pessoas/ana.webp" alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-full bg-muted object-cover" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm font-medium text-fg">Ana Souza</span>
              <span className="text-xs text-fg-muted">Líder de design · Recife</span>
            </div>
          </div>
          <p className="text-sm text-fg-muted">Cuida da biblioteca de componentes e conduz a revisão semanal de design.</p>
          <div className="flex gap-2">
            <Button size="sm">Enviar mensagem</Button>
            <Button size="sm" variant="secondary">
              Ver perfil
            </Button>
          </div>
        </article>
      </SkeletonFrom>
      <Button size="sm" variant="ghost" onClick={() => setLoading(true)} disabled={loading}>
        {loading ? 'Carregando…' : 'Recarregar'}
      </Button>
    </div>
  )
}

interface EmptyDemoProps {
  variant: 'inline' | 'compact' | 'default' | 'dashed' | 'page'
  title: string
  description: string
  actions: boolean
}

export const emptyStateDefinition = defineComponent<EmptyDemoProps>({
  id: 'empty-state',
  name: 'Estado vazio',
  term: 'Empty state',
  description: 'Explica por que uma área está vazia e mostra o próximo passo. Serve para uma linha de tabela, um painel ou uma página inteira, com o disco concêntrico do THOTH.',
  category: 'loaders',
  tags: ['sem resultados', 'primeiro uso', 'vazio', 'marca', 'empty state'],
  addedAt: '2026-11-14T10:56:00Z',
  files: [
    { name: 'EmptyState.tsx', path: 'components/empty-state/EmptyState.tsx' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'Nielsen Norman Group: como projetar estados vazios', url: 'https://www.nngroup.com/articles/empty-state-interface-design/' },
  defaultProps: { variant: 'dashed', title: 'Nenhuma referência ainda', description: 'Guarde um site, uma captura de tela ou um padrão que você queira rever enquanto cria.', actions: true },
  controls: {
    variant: { type: 'select', label: 'Nível', options: options('inline', 'compact', 'default', 'dashed', 'page') },
    title: { type: 'text', label: 'Título' },
    description: { type: 'text', label: 'Descrição' },
    actions: { type: 'boolean', label: 'Mostrar botões' },
  },
  variants: [
    { name: 'Primeiro uso', props: { variant: 'dashed' } },
    { name: 'Sem resultados', props: { variant: 'default', title: 'Nenhum componente encontrado para “carrosel”', description: 'Confira a ortografia ou limpe o filtro de categoria.', actions: false } },
    { name: 'Compacto', props: { variant: 'compact', title: 'Nenhum favorito', description: 'Marque itens com a estrela para guardá-los aqui.', actions: false } },
    { name: 'Linha de tabela', props: { variant: 'inline', title: 'Nenhuma nota fiscal ainda.', description: 'Elas aparecem aqui depois da primeira venda.', actions: false } },
    { name: 'Página inteira', props: { variant: 'page', title: 'Comece seu primeiro projeto', description: 'Os projetos reúnem seus componentes, tokens e referências. Crie um do zero ou a partir de um modelo.' } },
  ],
  Preview: ({ variant, title, description, actions }) => (
    <EmptyState
      className={variant === 'page' ? 'w-full' : 'w-[min(480px,100%)]'}
      variant={variant}
      icon={<HugeiconsIcon icon={FolderSearchIcon} aria-hidden />}
      title={title}
      description={description}
      actions={
        actions ? (
          <>
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Nova referência</Button>
            <Button variant="ghost">Importar</Button>
          </>
        ) : undefined
      }
    />
  ),
  usage: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { FolderSearchIcon } from '@hugeicons/core-free-icons'\nimport { EmptyState } from './EmptyState'\n${p.actions ? `import { Button } from './Button'\n` : ''}\n` +
    jsx('EmptyState', { variant: p.variant, title: p.title, description: p.description, icon: { __raw: '<HugeiconsIcon icon={FolderSearchIcon} aria-hidden />' }, actions: p.actions ? { __raw: '<Button>Nova referência</Button>' } : undefined }, { defaults: { variant: 'default' }, multiline: true }),
  a11y: [
    'O título é um cabeçalho de verdade, então quem navega por cabeçalhos encontra o aviso (h1 no nível de página).',
    'No nível "Na linha", o aviso é uma linha com role="status": quando um filtro esvazia a tabela, o leitor de tela anuncia.',
  ],
})
