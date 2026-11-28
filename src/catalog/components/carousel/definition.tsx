import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar03Icon, Location01Icon } from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Carousel } from './Carousel'

/* Demo slides: travel packages with photos from public/fotos/viagens (credits in public/fotos/CREDITOS.md). */
const trips = [
  {
    place: 'Fernando de Noronha, PE',
    title: 'Mergulho com tartarugas e golfinhos',
    nights: '7 noites',
    price: 'R$ 4.890',
    image: '/fotos/viagens/fernando-de-noronha.webp',
    alt: 'Morro Dois Irmãos no mar azul-turquesa de Fernando de Noronha',
    focus: '40% 50%',
  },
  {
    place: 'Chapada dos Veadeiros, GO',
    title: 'Cachoeiras e trilhas no cerrado',
    nights: '5 noites',
    price: 'R$ 1.980',
    image: '/fotos/viagens/chapada-dos-veadeiros.webp',
    alt: 'Cachoeira caindo entre rochas e mata na Chapada dos Veadeiros',
    focus: '45% 50%',
  },
  {
    place: 'Gramado e Canela, RS',
    title: 'Serra gaúcha com fondue e vinho',
    nights: '4 noites',
    price: 'R$ 2.350',
    image: '/fotos/viagens/gramado.webp',
    alt: 'Lago com pedalinhos entre árvores ao pôr do sol em Gramado',
    focus: '45% 50%',
  },
  {
    place: 'Lençóis Maranhenses, MA',
    title: 'Dunas brancas e lagoas de água doce',
    nights: '6 noites',
    price: 'R$ 3.120',
    image: '/fotos/viagens/lencois-maranhenses.webp',
    alt: 'Lagoa azul entre dunas de areia branca nos Lençóis Maranhenses',
    focus: '55% 50%',
  },
  {
    place: 'Bonito, MS',
    title: 'Flutuação em rios de água cristalina',
    nights: '5 noites',
    price: 'R$ 2.780',
    image: '/fotos/viagens/bonito.webp',
    alt: 'Rio de água cristalina com plantas aquáticas e mata na margem',
    focus: '50% 50%',
  },
] as const

function TripSlide({ trip }: { trip: (typeof trips)[number] }) {
  // The wrapper is the size container, so the slide shape follows its own width (portrait when narrow).
  return (
    <div className="@container">
      <article className="relative isolate flex aspect-[4/5] min-h-60 flex-col justify-end overflow-hidden rounded-2xl bg-muted p-5 text-white @[22rem]:aspect-[16/9] @[40rem]:aspect-[21/9]">
        {/* The photo crops to the slide shape; `focus` keeps the subject in view when the slide turns portrait. */}
        <img
          src={trip.image}
          alt={trip.alt}
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: trip.focus }}
        />
        {/* Dark scrim behind the text keeps it readable on any photo. */}
        <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-transparent" />
        <div className="relative flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-white/85">
            <HugeiconsIcon icon={Location01Icon} className="size-3.5" aria-hidden />
            {trip.place}
          </p>
          <h4 className="text-xl leading-tight font-semibold tracking-tight text-balance @md:text-2xl">{trip.title}</h4>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 text-white/85">
              <HugeiconsIcon icon={Calendar03Icon} className="size-4" aria-hidden />
              {trip.nights} a partir de <strong className="font-semibold text-white">{trip.price}</strong>
            </span>
            <button type="button" className="ml-auto rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition-opacity hover:opacity-90">
              Ver pacote
            </button>
          </div>
        </div>
      </article>
    </div>
  )
}

interface CarouselDemoProps {
  perView: '1' | '2' | '3'
  peek: boolean
  autoplay: boolean
  interval: number
  loop: boolean
  showArrows: boolean
  showDots: boolean
}

export const carouselDefinition = defineComponent<CarouselDemoProps>({
  id: 'carousel',
  name: 'Carrossel',
  term: 'Carousel',
  description: 'Mostra vários destaques no mesmo espaço, um ao lado do outro. Troca com as setas, os pontos, o teclado ou deslizando o dedo, e pode passar sozinho, com pausa ao passar o mouse.',
  category: 'data-display',
  tags: ['carrossel', 'slides', 'destaques', 'galeria', 'deslizar', 'reprodução automática', 'carousel', 'slider'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Carousel.tsx', path: 'components/carousel/Carousel.tsx' }],
  reference: { label: 'WAI-ARIA APG: padrão de carrossel', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/carousel/' },
  defaultProps: { perView: '1', peek: false, autoplay: false, interval: 5000, loop: true, showArrows: true, showDots: true },
  controls: {
    perView: {
      type: 'segmented',
      label: 'Slides por vez',
      options: [
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: '3', label: '3' },
      ],
      description: 'Em larguras estreitas, aparece sempre um por vez',
    },
    peek: { type: 'boolean', label: 'Mostrar a ponta do próximo', description: 'Uma pista de que há mais slides' },
    autoplay: { type: 'boolean', label: 'Troca automática', description: 'Pausa com o mouse em cima e para quando o foco do teclado entra. Com movimento reduzido, começa pausada' },
    interval: { type: 'number', label: 'Tempo em cada slide', min: 2000, max: 10000, step: 500, unit: 'ms', description: 'Só com “Troca automática” ligada.' },
    loop: { type: 'boolean', label: 'Voltar ao início', description: 'Depois do último slide, o próximo é o primeiro' },
    showArrows: { type: 'boolean', label: 'Setas' },
    showDots: { type: 'boolean', label: 'Pontos' },
  },
  variants: [
    { name: 'Destaque', props: { perView: '1' } },
    { name: 'Troca automática', props: { autoplay: true, interval: 4000 } },
    { name: 'Vários por vez', props: { perView: '3' } },
    { name: 'Com a ponta do próximo', props: { peek: true, perView: '1' } },
    { name: 'Só pontos', props: { showArrows: false } },
  ],
  layout: 'fill',
  Preview: ({ perView, peek, autoplay, interval, loop, showArrows, showDots }) => (
    <div className="mx-auto w-full max-w-4xl">
      <Carousel
        key={`${perView}-${autoplay}`}
        label="Pacotes de viagem para o verão"
        title={<h3 className="text-sm font-medium text-fg">Pacotes para o verão</h3>}
        perView={Number(perView) as 1 | 2 | 3}
        peek={peek}
        autoplay={autoplay}
        interval={interval}
        loop={loop}
        showArrows={showArrows}
        showDots={showDots}
      >
        {trips.map((t) => (
          <TripSlide key={t.place} trip={t} />
        ))}
      </Carousel>
    </div>
  ),
  usage: (p) =>
    `import { Carousel } from './Carousel'\n\n` +
    jsx(
      'Carousel',
      { label: 'Pacotes de viagem', perView: Number(p.perView), peek: p.peek, autoplay: p.autoplay, interval: p.autoplay ? p.interval : undefined, loop: p.loop, showArrows: p.showArrows, showDots: p.showDots },
      { defaults: { perView: 1, peek: false, autoplay: false, interval: 5000, loop: false, showArrows: true, showDots: true }, children: '{pacotes.map((p) => <Slide key={p.id} {...p} />)}' },
    ),
  a11y: [
    'Segue o padrão de carrossel do WAI-ARIA: o conjunto tem aria-roledescription="carrossel" e cada slide é um grupo com nome ("2 de 5").',
    'Setas do teclado, Home e End trocam de slide quando o foco está no carrossel; no celular, basta deslizar o dedo.',
    'A troca automática pausa com o mouse em cima e para quando o foco do teclado entra. O botão de pausar vem antes dos slides, e a troca só é anunciada quando a pessoa muda o slide.',
    'Com movimento reduzido, a rolagem é instantânea e a troca automática começa pausada; o botão de reproduzir continua disponível.',
  ],
})
