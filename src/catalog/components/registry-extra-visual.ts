import type { ComponentDefinition } from '../types'
import { donutChartDefinition } from './donut-chart/definition'
import { radarChartDefinition } from './radar-chart/definition'
import { progressRingDefinition } from './progress-ring/definition'
import { codeBlockDefinition } from './code-block/definition'
import { kbdDefinition } from './kbd/definition'
import { deviceFrameDefinition } from './device-frame/definition'
import { kanbanDefinition } from './kanban/definition'
import { carouselDefinition } from './carousel/definition'

/**
 * New components (batch "visual"). Each one lives in its own folder,
 * src/catalog/components/<id>/, like the rest of the library.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extraVisual: ComponentDefinition<any>[] = [
  donutChartDefinition,
  radarChartDefinition,
  progressRingDefinition,
  codeBlockDefinition,
  kbdDefinition,
  deviceFrameDefinition,
  kanbanDefinition,
  carouselDefinition,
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

/** Runnable App.tsx per component id for "Abrir no editor de código" (optional). */
export const extraVisualSandbox: Record<string, string> = {
  'donut-chart': wrap(
    `import { DonutChart } from './DonutChart'\n\nconst brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })`,
    `      <div className="w-full max-w-xl">
        <DonutChart title="Vendas por forma de pagamento" totalLabel="Total vendido" formatValue={brl} tableToggle
          data={[{ label: 'Pix', value: 18420 }, { label: 'Cartão de crédito', value: 12960 }, { label: 'Cartão de débito', value: 5310 }, { label: 'Boleto', value: 2140 }]} />
      </div>`,
  ),
  'radar-chart': wrap(
    `import { RadarChart } from './RadarChart'`,
    `      <div className="w-full max-w-lg">
        <RadarChart title="Avaliação de competências" max={10} levels={5} tableToggle
          axes={['Comunicação', 'Liderança', 'Conhecimento técnico', 'Colaboração', 'Organização', 'Criatividade']}
          series={[
            { name: 'Ana Souza', values: [9, 7, 8.5, 9, 6, 8] },
            { name: 'Média da equipe', values: [7, 6, 7, 7.5, 7.5, 6] },
          ]} />
      </div>`,
  ),
  'progress-ring': wrap(
    `import { useEffect, useState } from 'react'\nimport { ProgressRing } from './ProgressRing'`,
    `      <div className="flex flex-wrap items-center gap-8">
        <ProgressRing value={value} size="lg" label="Enviando fotos" showLabel description={Math.round(value / 5) + ' de 20 arquivos'} />
        <ProgressRing size="md" label="Carregando" />
        <ProgressRing value={100} size="md" tone="success" label="Concluído" />
      </div>`,
    `  const [value, setValue] = useState(0)\n  useEffect(() => {\n    const id = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 5)), 300)\n    return () => clearInterval(id)\n  }, [])`,
  ),
  'code-block': wrap(
    `import { CodeBlock } from './CodeBlock'\n\nconst format = "const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })\\n\\nexport const formatBRL = (value: number) => brl.format(value)\\n"\nconst css = ".preco {\\n  font-weight: 600;\\n  color: var(--color-success);\\n}\\n"`,
    `      <div className="w-full max-w-2xl">
        <CodeBlock files={[{ name: 'format.ts', code: format, highlight: '3' }, { name: 'preco.css', code: css }]} />
      </div>`,
  ),
  kbd: wrap(
    `import { Kbd, Shortcut, usePressedKeys } from './Kbd'`,
    `      <div className="flex flex-col items-center gap-4 text-sm">
        <Shortcut keys="mod+k" size="lg" pressed={pressed} />
        <p>Pressione <Shortcut keys="mod+shift+p" size="sm" /> para abrir os comandos ou <Kbd size="sm">Esc</Kbd> para fechar.</p>
      </div>`,
    `  const pressed = usePressedKeys()`,
  ),
  'device-frame': wrap(
    `import { BrowserFrame, PhoneFrame } from './DeviceFrame'`,
    `      <div className="flex w-full max-w-4xl flex-col items-center gap-8">
        <BrowserFrame url="cafeaurora.com.br" viewportWidth={1280} viewportHeight={720}>
          <div className="relative grid h-full place-items-center">
            <img src="/fotos/cafe/cafe-coado.webp" alt="Café passado no coador, ao lado de um pote de grãos" width={1200} height={900} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
            <span aria-hidden className="absolute inset-0 bg-black/45" />
            <p className="relative text-4xl font-semibold text-white">Café Aurora</p>
          </div>
        </BrowserFrame>
        <PhoneFrame width={260}>
          <div className="p-6 text-2xl font-semibold">Olá, Rafael</div>
        </PhoneFrame>
      </div>`,
  ),
  kanban: wrap(
    `import { useState } from 'react'\nimport { Kanban, type KanbanColumn } from './Kanban'`,
    `      <div className="w-full max-w-5xl">
        <Kanban label="Tarefas da loja" columns={columns} onChange={(next) => setColumns(next)} />
      </div>`,
    `  const [columns, setColumns] = useState<KanbanColumn[]>([
    { id: 'todo', title: 'A fazer', cards: [
      { id: 'precos', title: 'Revisar os textos da página de preços', tags: [{ label: 'Conteúdo' }], assignee: 'Juliana Ribeiro', assigneePhoto: '/fotos/pessoas/juliana.webp', due: '2026-11-20' },
      { id: 'cupom', title: 'Cupom de frete grátis', tags: [{ label: 'Marketing', tone: 'primary' }], assignee: 'Carlos Pereira', assigneePhoto: '/fotos/pessoas/carlos.webp' },
    ] },
    { id: 'doing', title: 'Em andamento', limit: 2, cards: [
      { id: 'pix', title: 'Integrar o pagamento por Pix', tags: [{ label: 'Pagamentos', tone: 'success' }], assignee: 'Rafael Lima', assigneePhoto: '/fotos/pessoas/rafael.webp' },
    ] },
    { id: 'done', title: 'Concluído', done: true, cards: [] },
  ])`,
  ),
  carousel: wrap(
    `import { Carousel } from './Carousel'\n\nconst slides = [\n  { title: 'Fernando de Noronha', text: '7 noites a partir de R$ 4.890', image: '/fotos/viagens/fernando-de-noronha.webp', alt: 'Morro Dois Irmãos no mar azul-turquesa de Fernando de Noronha' },\n  { title: 'Chapada dos Veadeiros', text: '5 noites a partir de R$ 1.980', image: '/fotos/viagens/chapada-dos-veadeiros.webp', alt: 'Cachoeira entre rochas na Chapada dos Veadeiros' },\n  { title: 'Gramado e Canela', text: '4 noites a partir de R$ 2.350', image: '/fotos/viagens/gramado.webp', alt: 'Lago com pedalinhos ao pôr do sol em Gramado' },\n]`,
    `      <div className="w-full max-w-3xl">
        <Carousel label="Pacotes de viagem" autoplay loop>
          {slides.map((s) => (
            <div key={s.title} className="relative flex aspect-[16/9] flex-col justify-end overflow-hidden rounded-2xl p-6 text-white">
              <img src={s.image} alt={s.alt} width={1600} height={900} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
              <h3 className="relative text-2xl font-semibold">{s.title}</h3>
              <p className="relative">{s.text}</p>
            </div>
          ))}
        </Carousel>
      </div>`,
  ),
}
