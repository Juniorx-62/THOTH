import { useEffect, useState } from 'react'
import { defineComponent, options, toneOptions } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { ProgressRing, type ProgressRingSize, type ProgressRingTone } from './ProgressRing'

interface RingDemoProps {
  example: 'upload' | 'goals' | 'sizes'
  value: number
  indeterminate: boolean
  simulate: boolean
  size: ProgressRingSize
  tone: ProgressRingTone
  thickness: number
  showValue: boolean
  showLabel: boolean
}

/** Counts 0 → 100 in steps, pauses at the end and starts over. */
function useSimulatedUpload(on: boolean) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!on) return
    setV(0)
    const id = setInterval(() => setV((x) => (x >= 112 ? 0 : x + 4)), 140)
    return () => clearInterval(id)
  }, [on])
  return Math.min(100, v)
}

const sizeNames: Record<ProgressRingSize, string> = { sm: 'pequeno', md: 'médio', lg: 'grande', xl: 'muito grande' }

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export const progressRingDefinition = defineComponent<RingDemoProps>({
  id: 'progress-ring',
  name: 'Anel de progresso',
  term: 'Progress ring',
  description: 'Mostra em um anel quanto de uma tarefa ou meta já foi cumprido, com a porcentagem no centro. Também tem um modo para quando não dá para saber quanto falta.',
  category: 'loaders',
  tags: ['progresso', 'anel', 'círculo', 'porcentagem', 'meta', 'envio', 'carregando', 'progress ring', 'circular progress'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'ProgressRing.tsx', path: 'components/progress-ring/ProgressRing.tsx' }],
  reference: { label: 'MDN: papel ARIA progressbar', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role' },
  defaultProps: { example: 'upload', value: 64, indeterminate: false, simulate: false, size: 'lg', tone: 'primary', thickness: 0, showValue: true, showLabel: true },
  controls: {
    example: {
      type: 'segmented',
      label: 'Exemplo',
      options: [
        { value: 'upload', label: 'Envio' },
        { value: 'goals', label: 'Metas' },
        { value: 'sizes', label: 'Tamanhos' },
      ],
    },
    value: { type: 'number', label: 'Valor', min: 0, max: 100, unit: '%' },
    indeterminate: { type: 'boolean', label: 'Indeterminado', description: 'Para quando não dá para saber quanto falta' },
    simulate: { type: 'boolean', label: 'Simular envio', description: 'Anima de 0 a 100%' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg', 'xl') },
    tone: { type: 'color', label: 'Cor', options: toneOptions('primary', 'success', 'warning', 'error', 'accent') },
    thickness: { type: 'number', label: 'Espessura do traço', min: 0, max: 12, step: 0.5, unit: 'px', description: '0 usa a espessura padrão de cada tamanho' },
    showValue: { type: 'boolean', label: 'Porcentagem no centro', description: 'O tamanho pequeno não mostra texto' },
    showLabel: { type: 'boolean', label: 'Rótulo ao lado' },
  },
  variants: [
    { name: 'Envio de arquivos', props: { example: 'upload', simulate: true } },
    { name: 'Envio sem porcentagem', props: { example: 'upload', indeterminate: true } },
    { name: 'Painel de metas', props: { example: 'goals' } },
    { name: 'Tamanhos', props: { example: 'sizes', showLabel: false } },
    { name: 'Traço grosso', props: { size: 'xl', thickness: 12, tone: 'accent', showLabel: false } },
  ],
  states: [
    { name: 'Vazio', props: { value: 0 } },
    { name: 'Em andamento', props: { value: 64 } },
    { name: 'Concluído', props: { value: 100, tone: 'success' } },
    { name: 'Indeterminado', props: { indeterminate: true } },
  ],
  Preview: ({ example, value, indeterminate, simulate, size, tone, thickness, showValue, showLabel }) => {
    const sim = useSimulatedUpload(simulate)
    const current = indeterminate ? undefined : simulate ? sim : value
    const common = { size, tone, thickness: thickness > 0 ? thickness : undefined, showValue, showLabel }
    if (example === 'goals') {
      const goals = [
        { label: 'Meta de vendas', pct: value, description: `${brl((value / 100) * 50000)} de ${brl(50000)}`, tone },
        { label: 'Novos clientes', pct: 45, description: '45 de 100 clientes', tone: 'accent' as const },
        { label: 'Avaliações 5 estrelas', pct: 90, description: '270 de 300 avaliações', tone: 'success' as const },
      ]
      return (
        <div className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-3">
          {goals.map((g) => (
            <div key={g.label} className="rounded-xl border border-border bg-surface p-4">
              <ProgressRing {...common} tone={g.tone} value={indeterminate ? undefined : g.pct} label={g.label} description={g.description} />
            </div>
          ))}
        </div>
      )
    }
    if (example === 'sizes') {
      return (
        <div className="flex flex-wrap items-center justify-center gap-6">
          {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
            <ProgressRing key={s} {...common} size={s} showLabel={false} value={current} label={`Progresso, tamanho ${sizeNames[s]}`} />
          ))}
        </div>
      )
    }
    const files = Math.round(((current ?? 0) / 100) * 20)
    // In an upload card, so the ring is seen at the size it has in a real screen.
    return (
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-fg">Álbum “Férias em Porto de Galinhas”</span>
          <span className="text-xs text-fg-subtle">20 fotos · 48 MB</span>
        </div>
        <ProgressRing
          {...common}
          value={current}
          label={indeterminate ? 'Preparando o envio' : (current ?? 0) >= 100 ? 'Fotos enviadas' : 'Enviando fotos'}
          description={indeterminate ? 'Calculando o tempo restante' : `${files} de 20 arquivos`}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { ProgressRing } from './ProgressRing'\n\n` +
    jsx(
      'ProgressRing',
      {
        value: p.indeterminate ? undefined : p.value,
        size: p.size,
        tone: p.tone,
        thickness: p.thickness > 0 ? p.thickness : undefined,
        showValue: p.showValue,
        label: 'Enviando fotos',
        showLabel: p.showLabel,
        description: p.showLabel ? '12 de 20 arquivos' : undefined,
      },
      { defaults: { size: 'md', tone: 'primary', showValue: true }, multiline: true },
    ),
  a11y: [
    'Usa role="progressbar" com aria-valuenow, aria-valuemin, aria-valuemax e aria-valuetext ("64%" ou o texto que você passar). Sem valor, é anunciado como indeterminado.',
    'O rótulo dá nome ao anel (aria-labelledby) e a descrição vira aria-describedby. Sem rótulo visível, o texto vai em aria-label.',
    'O desenho e o número do centro ficam ocultos para leitores de tela, que já recebem o valor pelos atributos ARIA.',
    'Com movimento reduzido, o anel indeterminado para de girar e vira um anel tracejado; o determinado muda de valor sem animar.',
  ],
})
