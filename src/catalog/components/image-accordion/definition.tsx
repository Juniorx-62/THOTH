import { HugeiconsIcon } from '@hugeicons/react'
import { BeachIcon, FishFoodIcon, SunsetIcon, WaterfallDown01Icon, WavesIcon } from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ImageAccordion, type AccordionImage } from './ImageAccordion'

/* Demo: travel destinations with photos from public/fotos/viagens (credits in public/fotos/CREDITOS.md). */
const icon = (i: Parameters<typeof HugeiconsIcon>[0]['icon']) => <HugeiconsIcon icon={i} className="size-6" aria-hidden />
const places: AccordionImage[] = [
  {
    id: 'noronha',
    title: 'Fernando de Noronha',
    description: 'Mergulho com tartarugas e golfinhos no mar mais claro do Brasil, aos pés do Morro Dois Irmãos.',
    image: '/fotos/viagens/fernando-de-noronha.webp',
    alt: 'Morro Dois Irmãos no mar azul-turquesa de Fernando de Noronha',
    focus: '40% 50%',
    icon: icon(BeachIcon),
    href: '#noronha',
    linkLabel: 'Ver pacote',
  },
  {
    id: 'chapada',
    title: 'Chapada dos Veadeiros',
    description: 'Cachoeiras, cânions e trilhas no cerrado de Goiás, entre rochas de mais de um bilhão de anos.',
    image: '/fotos/viagens/chapada-dos-veadeiros.webp',
    alt: 'Cachoeira caindo entre rochas e mata na Chapada dos Veadeiros',
    focus: '45% 50%',
    icon: icon(WaterfallDown01Icon),
    href: '#chapada',
    linkLabel: 'Ver pacote',
  },
  {
    id: 'lencois',
    title: 'Lençóis Maranhenses',
    description: 'Dunas brancas a perder de vista e lagoas de água doce que se enchem com as chuvas.',
    image: '/fotos/viagens/lencois-maranhenses.webp',
    alt: 'Lagoa azul entre dunas de areia branca nos Lençóis Maranhenses',
    focus: '55% 50%',
    icon: icon(WavesIcon),
    href: '#lencois',
    linkLabel: 'Ver pacote',
  },
  {
    id: 'bonito',
    title: 'Bonito',
    description: 'Flutuação em rios transparentes, cheios de peixes, no Mato Grosso do Sul.',
    image: '/fotos/viagens/bonito.webp',
    alt: 'Rio de água cristalina com plantas aquáticas e mata na margem',
    focus: '50% 50%',
    icon: icon(FishFoodIcon),
    href: '#bonito',
    linkLabel: 'Ver pacote',
  },
  {
    id: 'gramado',
    title: 'Gramado',
    description: 'Serra gaúcha com lagos, fondue e pôr do sol entre as araucárias.',
    image: '/fotos/viagens/gramado.webp',
    alt: 'Lago com pedalinhos entre árvores ao pôr do sol em Gramado',
    focus: '45% 50%',
    icon: icon(SunsetIcon),
    href: '#gramado',
    linkLabel: 'Ver pacote',
  },
]

interface AccordionDemoProps {
  openOnHover: boolean
  grayscale: boolean
  links: boolean
  height: number
  start: number
}

export const imageAccordionDefinition = defineComponent<AccordionDemoProps>({
  id: 'image-accordion',
  name: 'Galeria sanfona',
  term: 'Image accordion',
  description:
    'Fotos lado a lado em faixas: a aberta ocupa quase toda a largura e mostra título e texto, as outras viram tiras com o nome na vertical. Abre ao passar o mouse, com o foco do teclado, com clique ou com as setas. Em espaços estreitos, as faixas ficam empilhadas e abrem para baixo.',
  category: 'media',
  tags: ['galeria', 'sanfona', 'fotos', 'faixas', 'destaques', 'expandir', 'destinos', 'image accordion', 'expanding cards'],
  addedAt: '2026-11-17T12:50:00Z',
  files: [{ name: 'ImageAccordion.tsx', path: 'components/image-accordion/ImageAccordion.tsx' }],
  reference: { label: '21st.dev: Expanding Cards (@vaib215)', url: 'https://21st.dev/@vaib215/components/expanding-cards' },
  defaultProps: { openOnHover: true, grayscale: true, links: true, height: 440, start: 0 },
  controls: {
    openOnHover: { type: 'boolean', label: 'Abrir ao passar o mouse', description: 'Só em aparelhos com mouse; no toque, abre com um toque' },
    grayscale: { type: 'boolean', label: 'Fotos fechadas em cinza' },
    links: { type: 'boolean', label: 'Botão na faixa aberta' },
    height: { type: 'number', label: 'Altura', min: 280, max: 640, step: 20, unit: 'px', description: 'Lado a lado; empilhada fica 30% mais alta' },
    start: { type: 'number', label: 'Faixa aberta no início', min: 0, max: 4, step: 1 },
  },
  variants: [
    { name: 'Destinos', props: {} },
    { name: 'Coloridas', props: { grayscale: false } },
    { name: 'Só clique', description: 'Não abre ao passar o mouse', props: { openOnHover: false } },
    { name: 'Baixa, sem botão', props: { height: 320, links: false } },
  ],
  states: [
    { name: 'Primeira aberta', props: { start: 0 } },
    { name: 'Do meio aberta', props: { start: 2 } },
  ],
  layout: 'fill',
  // Shorter and at a legible scale: the captions stay readable on the card.
  card: { props: { height: 300 }, minScale: 0.7 },
  Preview: ({ openOnHover, grayscale, links, height, start }) => (
    <div className="mx-auto w-full max-w-5xl">
      <ImageAccordion
        key={start}
        label="Destinos de viagem"
        items={links ? places : places.map(({ href: _href, ...p }) => p)}
        defaultValue={start}
        openOnHover={openOnHover}
        grayscale={grayscale}
        height={height}
      />
    </div>
  ),
  usage: (p) =>
    `import { ImageAccordion } from './ImageAccordion'\n\n// destinos: [{ id, title, description, image, alt, icon, href }]\n` +
    jsx(
      'ImageAccordion',
      { label: 'Destinos de viagem', items: raw('destinos'), defaultValue: p.start, openOnHover: p.openOnHover, grayscale: p.grayscale, height: p.height },
      { defaults: { defaultValue: 0, openOnHover: true, grayscale: true, height: 440 }, multiline: true },
    ),
  a11y: [
    'Cada faixa é um botão com o nome do lugar e aria-expanded; o texto da faixa aberta fica ligado a ele (aria-controls). As faixas fechadas ficam fora do Tab e dos leitores de tela (inert).',
    'Tab passa pelas faixas e abre cada uma ao receber o foco; as setas, Home e End também andam entre elas.',
    'Abrir ao passar o mouse só vale para aparelhos com mouse. No toque, um toque abre a faixa.',
    'Cada foto precisa de um texto alternativo; o nome na vertical é só visual.',
    'Com movimento reduzido, as faixas trocam de tamanho sem animação.',
  ],
})
