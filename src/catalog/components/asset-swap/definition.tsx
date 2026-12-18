import { useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { AssetSwap, type SwapOption } from './AssetSwap'

const money: SwapOption[] = [
  { id: 'BRL', name: 'Real (BRL)' },
  { id: 'USD', name: 'Dólar (USD)' },
  { id: 'EUR', name: 'Euro (EUR)' },
  { id: 'GBP', name: 'Libra (GBP)' },
]
const cities: SwapOption[] = [
  { id: 'gyn', name: 'Goiânia' },
  { id: 'bsb', name: 'Brasília' },
  { id: 'ssa', name: 'Salvador' },
  { id: 'poa', name: 'Porto Alegre' },
]
const sets = { money, cities }
/** Exemplo: cotação fixa em reais por unidade (só para a demonstração). */
const inReais: Record<string, number> = { BRL: 1, USD: 5.4, EUR: 5.9, GBP: 6.9 }

interface AssetSwapDemoProps {
  kind: 'money' | 'cities'
  fromLabel: string
  toLabel: string
  disabled: boolean
}

function AssetSwapDemo({ kind, fromLabel, toLabel, disabled }: AssetSwapDemoProps) {
  return <Keyed key={kind} kind={kind} fromLabel={fromLabel} toLabel={toLabel} disabled={disabled} />
}

function Keyed({ kind, fromLabel, toLabel, disabled }: AssetSwapDemoProps) {
  const options = sets[kind]
  const [pair, setPair] = useState({ from: options[0]!.id, to: options[1]!.id })
  const rate = kind === 'money' ? inReais[pair.from]! / inReais[pair.to]! : null
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <AssetSwap options={options} from={pair.from} to={pair.to} onChange={setPair} fromLabel={fromLabel} toLabel={toLabel} disabled={disabled} />
      {rate !== null && (
        <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-fg-muted">
          1 {pair.from} = <span className="font-medium text-fg tabular-nums">{rate.toLocaleString('pt-BR', { maximumFractionDigits: 3 })}</span> {pair.to}
        </p>
      )}
    </div>
  )
}

export const assetSwapDefinition = defineComponent<AssetSwapDemoProps>({
  id: 'asset-swap',
  name: 'Troca de ativos',
  term: 'Asset swap',
  description: 'Dois campos "De" e "Para" com um botão no meio que inverte os dois, como em conversor de moedas ou escolha de trajeto. Nunca deixa o mesmo item dos dois lados.',
  category: 'selects',
  tags: ['trocar', 'inverter', 'moeda', 'origem', 'destino', 'swap', 'conversor', 'trajeto'],
  addedAt: '2026-11-26T17:20:00Z',
  files: [{ name: 'AssetSwap.tsx', path: 'components/asset-swap/AssetSwap.tsx' }],
  reference: { label: 'MDN: elemento select', url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/select' },
  defaultProps: { kind: 'money', fromLabel: 'De', toLabel: 'Para', disabled: false },
  controls: {
    kind: {
      type: 'segmented',
      label: 'Exemplo',
      options: [
        { value: 'money', label: 'Moedas' },
        { value: 'cities', label: 'Cidades' },
      ],
    },
    fromLabel: { type: 'text', label: 'Rótulo da origem' },
    toLabel: { type: 'text', label: 'Rótulo do destino' },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Conversor de moedas', props: {} },
    { name: 'Trajeto', description: 'Origem e destino de uma viagem', props: { kind: 'cities', fromLabel: 'Saída', toLabel: 'Chegada' } },
  ],
  states: [{ name: 'Desativado', props: { disabled: true } }],
  layout: 'center',
  Preview: (props) => <AssetSwapDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { AssetSwap } from './AssetSwap'\n\nconst moedas = [{ id: 'BRL', name: 'Real (BRL)' }, { id: 'USD', name: 'Dólar (USD)' }]\nconst [par, setPar] = useState({ from: 'BRL', to: 'USD' })\n\n` +
    jsx('AssetSwap', { options: raw('moedas'), from: raw('par.from'), to: raw('par.to'), onChange: raw('setPar'), fromLabel: p.fromLabel, toLabel: p.toLabel, disabled: p.disabled }, { defaults: { fromLabel: 'De', toLabel: 'Para', disabled: false } }),
  a11y: [
    'Os dois campos são listas nativas (select) com rótulo; o botão do meio é um botão comum, com nome que diz o que troca ("Trocar: Real (BRL) e Dólar (USD)").',
    'Escolher em um lado o item que está no outro troca os dois, então o par nunca fica repetido. O par atual é anunciado numa região de aviso.',
    'O ícone gira ao apertar, e não gira com movimento reduzido.',
  ],
})
