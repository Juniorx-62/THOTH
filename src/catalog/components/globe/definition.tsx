import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Globe, type GlobeArc, type GlobeMarker, type GlobeTone } from './Globe'

/* Example data: offices of a fictional company, with real city coordinates. */
const cities: GlobeMarker[] = [
  { id: 'sp', lat: -23.55, lon: -46.63, label: 'São Paulo' },
  { id: 'lis', lat: 38.72, lon: -9.14, label: 'Lisboa' },
  { id: 'ny', lat: 40.71, lon: -74.01, label: 'Nova York' },
  { id: 'lag', lat: 6.52, lon: 3.38, label: 'Lagos' },
  { id: 'tok', lat: 35.68, lon: 139.69, label: 'Tóquio' },
  { id: 'syd', lat: -33.87, lon: 151.21, label: 'Sydney' },
  { id: 'mex', lat: 19.43, lon: -99.13, label: 'Cidade do México' },
]
const links: GlobeArc[] = [
  { from: 'sp', to: 'lis' },
  { from: 'sp', to: 'ny' },
  { from: 'sp', to: 'lag' },
  { from: 'lis', to: 'tok' },
  { from: 'ny', to: 'mex' },
  { from: 'tok', to: 'syd' },
]

interface GlobeDemoProps {
  autoRotate: number
  density: 'low' | 'medium' | 'high'
  graticule: boolean
  showLabels: boolean
  showArcs: boolean
  tone: GlobeTone
}

const DENSITY = { low: 5000, medium: 9000, high: 15000 } as const

export const globeDefinition = defineComponent<GlobeDemoProps>({
  id: 'globe',
  name: 'Globo',
  term: 'Globe',
  description:
    'Um globo de pontos que gira devagar: os continentes aparecem como pontos, os locais pulsam, e as conexões entre eles são arcos com uma luz que corre. Arraste para girar (ele continua um pouco depois que você solta) ou use as setas. Desenhado num canvas comum, sem WebGL e sem bibliotecas.',
  category: 'charts',
  tags: ['globo', 'mapa', 'mundo', '3D', 'terra', 'pontos', 'locais', 'conexões', 'canvas', 'globe', 'world map'],
  addedAt: '2026-11-17T12:40:00Z',
  files: [{ name: 'Globe.tsx', path: 'components/globe/Globe.tsx' }],
  reference: { label: '21st.dev: COBE Globe (@shuding)', url: 'https://21st.dev/@shuding/components/cobe-globe' },
  defaultProps: { autoRotate: 8, density: 'medium', graticule: false, showLabels: true, showArcs: true, tone: 'primary' },
  controls: {
    autoRotate: { type: 'number', label: 'Giro sozinho', min: 0, max: 40, step: 2, unit: '°/s', description: 'Pausa enquanto você arrasta. Com movimento reduzido, não gira sozinho' },
    density: { type: 'segmented', label: 'Densidade dos pontos', options: options('low', 'medium', 'high').map((o, i) => ({ ...o, label: ['Baixa', 'Média', 'Alta'][i] })) },
    graticule: { type: 'boolean', label: 'Paralelos e meridianos', description: 'Linhas a cada 30°, no estilo aramado' },
    showLabels: { type: 'boolean', label: 'Nomes dos locais' },
    showArcs: { type: 'boolean', label: 'Conexões' },
    tone: { type: 'segmented', label: 'Cor dos locais', options: [...options('primary', 'accent', 'success'), { value: 'info', label: 'Azul-claro' }] },
  },
  variants: [
    { name: 'Rede de escritórios', props: {} },
    { name: 'Aramado', description: 'Com paralelos e meridianos', props: { graticule: true, showArcs: false } },
    { name: 'Só os pontos', props: { showArcs: false, showLabels: false } },
    { name: 'Dourado e denso', props: { tone: 'accent', density: 'high' } },
  ],
  states: [
    { name: 'Parado', props: { autoRotate: 0 } },
    { name: 'Sem nomes', props: { showLabels: false } },
  ],
  Preview: ({ autoRotate, density, graticule, showLabels, showArcs, tone }) => (
    <div className="mx-auto w-full max-w-md">
      <Globe
        markers={cities}
        arcs={showArcs ? links : []}
        autoRotate={autoRotate}
        density={DENSITY[density]}
        graticule={graticule}
        showLabels={showLabels}
        tone={tone}
        label="Escritórios da empresa (dados de exemplo)"
        initialView={{ lat: 14, lon: -38 }}
      />
    </div>
  ),
  usage: (p) =>
    `import { Globe } from './Globe'\n\nconst locais = [{ id: 'sp', lat: -23.55, lon: -46.63, label: 'São Paulo' }, { id: 'lis', lat: 38.72, lon: -9.14, label: 'Lisboa' }]\n\n` +
    jsx(
      'Globe',
      {
        markers: raw('locais'),
        arcs: p.showArcs ? [{ from: 'sp', to: 'lis' }] : undefined,
        autoRotate: p.autoRotate,
        density: DENSITY[p.density],
        graticule: p.graticule,
        showLabels: p.showLabels,
        tone: p.tone,
        label: 'Onde estamos',
      },
      { defaults: { autoRotate: 8, density: 9000, graticule: false, showLabels: true, tone: 'primary' }, multiline: true },
    ),
  a11y: [
    'O globo é um grupo focável com nome e descrição: quantos locais e conexões há, e a lista deles em texto para leitores de tela. O canvas em si é decorativo.',
    'Com o foco nele, as setas giram 15° (com Shift, 45°), para cima e para baixo inclinam, e Home volta à vista inicial.',
    'Arrastar com o mouse gira e inclina; no celular, arrastar na horizontal gira e na vertical continua rolando a página.',
    'Fora da tela ou com a aba escondida, a animação para. Com movimento reduzido, ele não gira sozinho, não pulsa e não continua girando depois de soltar; arrastar e as setas continuam funcionando.',
    'As cores vêm dos tokens do tema, então o globo acompanha os temas claro e escuro.',
  ],
})
