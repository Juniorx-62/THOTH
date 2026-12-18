import { HugeiconsIcon } from '@hugeicons/react'
import { GridViewIcon, Layout3RowIcon, LeftToRightListBulletIcon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { SegmentedControl } from './SegmentedControl'
import { Stepper } from '../stepper/Stepper'
import { Button } from '../button/Button'

/* ---------------------------------------------------------------------- */
/* Segmented control                                                       */
/* ---------------------------------------------------------------------- */

interface SegmentedDemoProps {
  content: 'period' | 'view' | 'filter'
  size: 'sm' | 'md'
  fullWidth: boolean
  iconOnly: boolean
  disabledOption: boolean
}

const sets = {
  period: [
    { value: '7d', label: '7 dias' },
    { value: '30d', label: '30 dias' },
    { value: '90d', label: '90 dias' },
    { value: '12m', label: '12 meses' },
  ],
  view: [
    { value: 'grid', label: 'Grade', icon: <HugeiconsIcon icon={GridViewIcon} aria-hidden /> },
    { value: 'list', label: 'Lista', icon: <HugeiconsIcon icon={LeftToRightListBulletIcon} aria-hidden /> },
    { value: 'compact', label: 'Compacta', icon: <HugeiconsIcon icon={Layout3RowIcon} aria-hidden /> },
  ],
  filter: [
    { value: 'all', label: 'Todos', count: 128 },
    { value: 'open', label: 'Abertos', count: 24 },
    { value: 'review', label: 'Em revisão', count: 7 },
    { value: 'done', label: 'Concluídos', count: 97 },
  ],
}

export const segmentedDefinition = defineComponent<SegmentedDemoProps>({
  id: 'segmented-control',
  name: 'Controle segmentado',
  term: 'Segmented control',
  description: 'Escolha uma entre poucas opções que valem na hora, como período, modo de visualização ou filtro com contagem. O destaque desliza até a opção escolhida.',
  category: 'radio-groups',
  tags: ['alternador', 'filtro', 'período', 'modo de visualização', 'teclado', 'radiogroup'],
  addedAt: '2026-11-15T09:15:00Z',
  files: [
    { name: 'SegmentedControl.tsx', path: 'components/segmented/SegmentedControl.tsx' },
    { name: 'scroll-fade.ts', path: 'components/_shared/scroll-fade.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: grupo de botões de opção', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/' },
  defaultProps: { content: 'period', size: 'md', fullWidth: false, iconOnly: false, disabledOption: false },
  controls: {
    content: { type: 'segmented', label: 'Conteúdo', options: options('period', 'view', 'filter') },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    fullWidth: { type: 'boolean', label: 'Largura total' },
    iconOnly: { type: 'boolean', label: 'Só ícones', description: 'Vale só para o conteúdo Visualização' },
    disabledOption: { type: 'boolean', label: 'Desativar a última opção' },
  },
  variants: [
    { name: 'Período do relatório', props: { content: 'period' } },
    { name: 'Modo de visualização', props: { content: 'view', iconOnly: true, size: 'sm' } },
    { name: 'Filtro com contagem', props: { content: 'filter' } },
    { name: 'Largura total', props: { content: 'period', fullWidth: true } },
  ],
  Preview: ({ content, size, fullWidth, iconOnly, disabledOption }) => {
    const set = sets[content]
    const [value, setValue] = useSyncedState<string>(set[0].value)
    const opts = set.map((o, i) => ({ ...o, disabled: disabledOption && i === set.length - 1 }))
    return (
      <div className={fullWidth ? 'w-[min(520px,100%)]' : 'max-w-full'}>
        <SegmentedControl
          label={content === 'period' ? 'Período' : content === 'view' ? 'Visualização' : 'Status'}
          options={opts}
          value={value}
          onValueChange={setValue}
          size={size}
          fullWidth={fullWidth}
          iconOnly={iconOnly && content === 'view'}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { SegmentedControl } from './SegmentedControl'\n\n` +
    `const [period, setPeriod] = useState('7d')\n\n` +
    jsx(
      'SegmentedControl',
      {
        label: 'Período',
        options: { __raw: "[{ value: '7d', label: '7 dias' }, { value: '30d', label: '30 dias' }]" },
        value: { __raw: 'period' },
        onValueChange: { __raw: 'setPeriod' },
        size: p.size,
        fullWidth: p.fullWidth,
        iconOnly: p.iconOnly && p.content === 'view',
      },
      { defaults: { size: 'md' }, multiline: true },
    ),
  a11y: [
    'Usa role="radiogroup" com itens role="radio": o grupo inteiro é uma só parada do Tab; ← → ↑ ↓ movem e selecionam, e Home/End vão às pontas.',
    'As setas pulam as opções desativadas.',
    'Itens só com ícone mantêm o texto como nome acessível, que o leitor de tela lê.',
  ],
})

/* ---------------------------------------------------------------------- */
/* Stepper                                                                 */
/* ---------------------------------------------------------------------- */

interface StepperDemoProps {
  orientation: 'horizontal' | 'vertical'
  current: number
  descriptions: boolean
  error: boolean
  clickable: boolean
}

const wizard = [
  { title: 'Conta', description: 'Nome e e-mail' },
  { title: 'Espaço de trabalho', description: 'Equipe e endereço' },
  { title: 'Integrações', description: 'Conecte suas ferramentas', optional: true },
  { title: 'Revisão', description: 'Confirme e comece' },
]

export const stepperDefinition = defineComponent<StepperDemoProps>({
  id: 'stepper',
  name: 'Etapas',
  term: 'Stepper',
  description: 'Mostra em que ponto a pessoa está num processo de várias etapas, na horizontal ou na vertical. Marca as etapas concluídas, a atual, as com erro e as opcionais.',
  category: 'navigation',
  tags: ['assistente', 'passo a passo', 'progresso', 'primeiros passos', 'finalizar compra', 'stepper', 'wizard'],
  addedAt: '2026-11-15T09:20:00Z',
  files: [{ name: 'Stepper.tsx', path: 'components/stepper/Stepper.tsx' }],
  reference: { label: 'MDN: aria-current="step"', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current' },
  defaultProps: { orientation: 'horizontal', current: 1, descriptions: true, error: false, clickable: true },
  controls: {
    orientation: { type: 'segmented', label: 'Orientação', options: options('horizontal', 'vertical') },
    current: { type: 'number', label: 'Etapa atual', min: 0, max: 4, description: '4 = tudo concluído' },
    descriptions: { type: 'boolean', label: 'Descrições' },
    error: { type: 'boolean', label: 'Erro na etapa 2' },
    clickable: { type: 'boolean', label: 'Voltar a etapas concluídas' },
  },
  variants: [
    { name: 'Primeiros passos', props: {} },
    { name: 'Lista vertical', props: { orientation: 'vertical', current: 2 } },
    { name: 'Erro de validação', props: { current: 2, error: true } },
    { name: 'Concluído', props: { current: 4 } },
  ],
  Preview: ({ orientation, current, descriptions, error, clickable }) => {
    const [step, setStep] = useSyncedState(current)
    const steps = wizard.map((s, i) => ({ ...s, description: descriptions ? s.description : undefined, error: error && i === 1 }))
    return (
      <div className={orientation === 'vertical' ? 'flex w-[min(560px,100%)] items-start gap-8' : 'flex w-[min(640px,100%)] flex-col gap-6'}>
        <Stepper steps={steps} current={step} orientation={orientation} onStepClick={clickable ? setStep : undefined} label="Progresso da configuração" />
        <div className="flex shrink-0 justify-end gap-2">
          <Button variant="ghost" size="sm" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>
            Voltar
          </Button>
          <Button size="sm" disabled={step >= steps.length} onClick={() => setStep(Math.min(steps.length, step + 1))}>
            {step >= steps.length - 1 ? 'Concluir' : 'Avançar'}
          </Button>
        </div>
      </div>
    )
  },
  usage: (p) =>
    `import { Stepper } from './Stepper'\n\n` +
    jsx(
      'Stepper',
      {
        steps: { __raw: "[{ title: 'Conta' }, { title: 'Espaço de trabalho' }, { title: 'Revisão' }]" },
        current: { __raw: 'step' },
        orientation: p.orientation,
        onStepClick: p.clickable ? { __raw: 'setStep' } : undefined,
      },
      { defaults: { orientation: 'horizontal' }, multiline: true },
    ),
  a11y: [
    'Um <nav> com rótulo e uma lista numerada; a etapa atual tem aria-current="step".',
    'Cada etapa anuncia seu estado (concluída, etapa atual, não iniciada, precisa de atenção).',
    'Em espaços estreitos, a versão horizontal esconde os títulos só na tela (os leitores de tela continuam lendo) e mostra “Etapa N de M”.',
  ],
})
