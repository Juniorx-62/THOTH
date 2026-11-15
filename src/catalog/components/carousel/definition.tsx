import { CalendarDays, MapPin } from 'lucide-react'
import { defineComponent } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Carousel } from './Carousel'

/* Demo slides: travel packages drawn with theme gradients and shapes, no images. */
const trips = [
  {
    place: 'Fernando de Noronha, PE',
    title: 'Mergulho com tartarugas e golfinhos',
    nights: '7 noites',
    price: 'R$ 4.890',
    sky: 'from-chart-3 via-chart-1 to-primary',
    art: 'sea',
  },
  {
    place: 'Chapada dos Veadeiros, GO',
    title: 'Cachoeiras e trilhas no cerrado',
    nights: '5 noites',
    price: 'R$ 1.980',
    sky: 'from-chart-2 via-chart-4 to-chart-3',
    art: 'hills',
  },
  {
    place: 'Gramado e Canela, RS',
    title: 'Serra gaúcha com fondue e vinho',
    nights: '4 noites',
    price: 'R$ 2.350',
    sky: 'from-accent via-chart-2 to-chart-5',
    art: 'pines',
  },
  {
    place: 'Lençóis Maranhenses, MA',
    title: 'Dunas brancas e lagoas de água doce',
    nights: '6 noites',
    price: 'R$ 3.120',
    sky: 'from-chart-2 via-accent to-chart-3',
    art: 'dunes',
  },
  {
    place: 'Bonito, MS',
    title: 'Flutuação em rios de água cristalina',
    nights: '5 noites',
    price: 'R$ 2.780',
    sky: 'from-chart-4 via-chart-3 to-chart-1',
    art: 'sea',
  },
] as const

/** Simple landscape silhouettes in white, drawn over the gradient. */
function Landscape({ art }: { art: (typeof trips)[number]['art'] }) {
  return (
    <svg aria-hidden viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
      <circle cx="310" cy="70" r="34" className="fill-white/35" />
      <circle cx="310" cy="70" r="58" className="fill-white/10" />
      {art === 'sea' && (
        <>
          <path d="M0 170 Q50 155 100 170 T200 170 T300 170 T400 170 V240 H0Z" className="fill-white/15" />
          <path d="M0 192 Q50 178 100 192 T200 192 T300 192 T400 192 V240 H0Z" className="fill-white/20" />
          <path d="M0 214 Q50 202 100 214 T200 214 T300 214 T400 214 V240 H0Z" className="fill-white/25" />
        </>
      )}
      {art === 'hills' && (
        <>
          <path d="M0 175 C70 120 130 130 200 165 S330 120 400 150 V240 H0Z" className="fill-white/15" />
          <path d="M0 205 C90 160 170 190 250 175 S360 170 400 190 V240 H0Z" className="fill-white/25" />
          <path d="M268 110 L272 175 M276 112 L274 175" className="stroke-white/40" strokeWidth="3" fill="none" />
        </>
      )}
      {art === 'pines' && (
        <>
          <path d="M0 200 C80 180 160 190 240 182 S360 186 400 178 V240 H0Z" className="fill-white/15" />
          {[40, 80, 120, 300, 345].map((x, i) => (
            <path key={x} d={`M${x} ${120 + (i % 2) * 18} l22 70 h-44Z`} className="fill-white/25" />
          ))}
        </>
      )}
      {art === 'dunes' && (
        <>
          <path d="M0 160 C60 130 120 150 170 170 S290 140 400 165 V240 H0Z" className="fill-white/20" />
          <path d="M0 200 C80 175 150 205 230 190 S350 195 400 205 V240 H0Z" className="fill-white/30" />
          <ellipse cx="150" cy="212" rx="46" ry="7" className="fill-chart-3/60" />
        </>
      )}
    </svg>
  )
}

function TripSlide({ trip }: { trip: (typeof trips)[number] }) {
  // The wrapper is the size container, so the slide shape follows its own width (portrait when narrow).
  return (
    <div className="@container">
      <article
        className={`relative isolate flex aspect-[4/5] min-h-60 flex-col justify-end overflow-hidden rounded-2xl bg-linear-to-br p-5 text-white @[22rem]:aspect-[16/9] @[40rem]:aspect-[21/9] ${trip.sky}`}
      >
        <Landscape art={trip.art} />
        {/* Dark scrim behind the text keeps it readable on any gradient. */}
        <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-transparent" />
        <div className="relative flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-white/85">
            <MapPin className="size-3.5" aria-hidden />
            {trip.place}
          </p>
          <h4 className="text-xl leading-tight font-semibold tracking-tight text-balance @md:text-2xl">{trip.title}</h4>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 text-white/85">
              <CalendarDays className="size-4" aria-hidden />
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
    interval: { type: 'number', label: 'Tempo em cada slide', min: 2000, max: 10000, step: 500, unit: 'ms' },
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
