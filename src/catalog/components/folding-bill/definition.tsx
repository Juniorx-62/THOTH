import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { FoldingBill, type BillLine } from './FoldingBill'

const dinner: BillLine[] = [
  { label: 'Risoto de cogumelos', cents: 5800 },
  { label: 'Salada da casa', cents: 2900 },
  { label: 'Suco de laranja (2)', cents: 2400 },
  { label: 'Serviço (10%)', cents: 1110, note: 'Opcional' },
]
const trip: BillLine[] = [
  { label: 'Diária (3 noites)', cents: 98000 },
  { label: 'Taxa de limpeza', cents: 9000 },
  { label: 'Desconto de primeira reserva', cents: -12000, note: 'Cupom BEMVINDO' },
]
const sets = { dinner, trip }

interface FoldingBillDemoProps {
  kind: 'dinner' | 'trip'
  title: string
  startOpen: boolean
}

function FoldingBillDemo({ kind, title, startOpen }: FoldingBillDemoProps) {
  return <Keyed key={`${kind}-${startOpen}`} kind={kind} title={title} startOpen={startOpen} />
}

function Keyed({ kind, title, startOpen }: FoldingBillDemoProps) {
  const [open, setOpen] = useState(startOpen)
  return (
    <div className="w-full max-w-sm">
      <FoldingBill title={title} lines={sets[kind]} open={open} onOpenChange={setOpen} />
    </div>
  )
}

export const foldingBillDefinition = defineComponent<FoldingBillDemoProps>({
  id: 'folding-bill',
  name: 'Conta dobrável',
  term: 'Folding bill',
  description: 'Resumo de uma conta com o total sempre à vista e os itens que se abrem sob demanda. O total é a soma dos itens, então nunca diverge deles.',
  category: 'tabs',
  tags: ['conta', 'recibo', 'resumo', 'total', 'itens', 'dobrável', 'pedido', 'bill'],
  addedAt: '2026-11-26T17:30:00Z',
  files: [{ name: 'FoldingBill.tsx', path: 'components/folding-bill/FoldingBill.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de divulgação', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/' },
  defaultProps: { kind: 'dinner', title: 'Jantar de sexta', startOpen: false },
  controls: {
    kind: {
      type: 'segmented',
      label: 'Exemplo',
      options: [
        { value: 'dinner', label: 'Jantar' },
        { value: 'trip', label: 'Hospedagem' },
      ],
    },
    title: { type: 'text', label: 'Título' },
    startOpen: { type: 'boolean', label: 'Começa aberta' },
  },
  variants: [
    { name: 'Fechada', props: {} },
    { name: 'Com desconto', description: 'Linha negativa em verde', props: { kind: 'trip', title: 'Reserva em Pirenópolis', startOpen: true } },
  ],
  states: [{ name: 'Aberta', props: { startOpen: true } }],
  layout: 'center',
  Preview: (props) => <FoldingBillDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { FoldingBill } from './FoldingBill'\n\n// cents em centavos de real; valor negativo é desconto\nconst itens = [{ label: 'Risoto', cents: 5800 }, { label: 'Salada', cents: 2900 }]\nconst [aberta, setAberta] = useState(${p.startOpen})\n\n` +
    jsx('FoldingBill', { title: p.title, lines: raw('itens'), open: raw('aberta'), onOpenChange: raw('setAberta') }),
  a11y: [
    'O cabeçalho é um botão de divulgação (aria-expanded) ligado à região que ele abre; Enter e Espaço abrem e fecham.',
    'O total fica sempre visível e lido como parte do botão. Quando fechada, a lista de itens fica fora da navegação por teclado e do leitor de tela.',
    'Descontos aparecem em verde, mas o sinal de menos também está escrito no valor. Com movimento reduzido, a conta abre sem animar.',
  ],
})
