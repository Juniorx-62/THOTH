import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { ContextMeter } from './ContextMeter'

interface ContextMeterDemoProps {
  label: string
  used: number
  total: number
  unit: string
  segments: number
  size: 'sm' | 'md'
}

export const contextMeterDefinition = defineComponent<ContextMeterDemoProps>({
  id: 'context-meter',
  name: 'Medidor de uso',
  term: 'Context meter',
  description: 'Barra em segmentos que mostra quanto de um limite já foi usado (conversa, armazenamento, cota) e muda de cor perto do fim, sempre com o estado escrito.',
  category: 'data-display',
  tags: ['medidor', 'uso', 'cota', 'limite', 'contexto', 'meter', 'usage', 'tokens'],
  addedAt: '2026-11-26T12:00:00Z',
  files: [{ name: 'ContextMeter.tsx', path: 'components/context-meter/ContextMeter.tsx' }],
  reference: { label: 'WAI-ARIA APG: medidor', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/meter/' },
  defaultProps: { label: 'Contexto da conversa', used: 64000, total: 200000, unit: 'tokens', segments: 20, size: 'md' },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    used: { type: 'number', label: 'Usado', min: 0, max: 200000, step: 2000 },
    total: { type: 'number', label: 'Limite', min: 10000, max: 200000, step: 10000 },
    unit: { type: 'text', label: 'Unidade' },
    segments: { type: 'number', label: 'Segmentos', min: 5, max: 40 },
    size: { type: 'segmented', label: 'Altura', options: options('sm', 'md') },
  },
  variants: [
    { name: 'Folga', props: {} },
    { name: 'Armazenamento', props: { label: 'Espaço usado', used: 7000, total: 15000, unit: 'MB', segments: 12 } },
  ],
  states: [
    { name: 'Enchendo', props: { used: 150000 } },
    { name: 'Quase no limite', props: { used: 190000 } },
  ],
  layout: 'center',
  Preview: (props) => (
    <div className="w-full max-w-sm">
      <ContextMeter {...props} />
    </div>
  ),
  usage: (p) =>
    `import { ContextMeter } from './ContextMeter'\n\n` +
    jsx('ContextMeter', { label: p.label, used: p.used, total: p.total, unit: p.unit || undefined, segments: p.segments, size: p.size }, { defaults: { segments: 20, size: 'md' } }),
  a11y: [
    'É um medidor (role meter): o leitor de tela anuncia o nome, a porcentagem usada e o estado em palavras (folga, enchendo, quase no limite).',
    'A cor muda perto do limite, mas o estado também aparece escrito abaixo da barra, então a cor nunca é o único sinal.',
    'Não recebe foco nem se move: não há animação para reduzir.',
  ],
})
