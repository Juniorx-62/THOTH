import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDownLeft01Icon,
  ArrowUpRight01Icon,
  BarCode01Icon,
  Coffee03Icon,
  FlashIcon,
  Leaf01Icon,
  QrCodeIcon,
  SmartPhone01Icon,
  TruckIcon,
  ViewIcon,
} from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { BrowserFrame, PhoneFrame } from './DeviceFrame'

/* ---------------------------------------------------------------------- */
/* Demo content: a coffee shop landing page and a banking app screen,      */
/* built with tokens plus photos from public/fotos (see CREDITOS.md).      */
/* ---------------------------------------------------------------------- */

function CoffeeLanding() {
  return (
    <div className="@container min-h-full bg-background text-fg">
      <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 @3xl:px-12 @3xl:py-5">
        <span className="flex items-center gap-2 font-semibold @3xl:text-lg">
          <HugeiconsIcon icon={Coffee03Icon} className="size-5 text-accent" aria-hidden />
          Café Aurora
        </span>
        <div className="hidden gap-8 text-sm text-fg-muted @3xl:flex">
          <span>Cafés</span>
          <span>Assinatura</span>
          <span>Lojas</span>
          <span>Contato</span>
        </div>
        <button type="button" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-fg">
          Assinar
        </button>
      </header>
      <section className="grid items-center gap-8 px-5 py-8 @3xl:grid-cols-2 @3xl:gap-12 @3xl:px-12 @3xl:py-16">
        <div>
          <p className="text-sm font-medium text-accent">Torrefação artesanal em Belo Horizonte</p>
          <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance @3xl:text-4xl">Café fresco na sua porta, toda semana</h2>
          <p className="mt-4 text-fg-muted @3xl:text-lg">
            Grãos do Sul de Minas torrados sob encomenda. Assinatura a partir de R$ 39,90 por mês, com frete grátis para todo o Brasil.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 @3xl:mt-8">
            <button type="button" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg">
              Conhecer os planos
            </button>
            <button type="button" className="rounded-full border border-border-strong px-5 py-2.5 text-sm font-medium">
              Ver os cafés
            </button>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
          <img
            src="/fotos/cafe/cafe-coado.webp"
            alt="Café passado no coador, com um pote de grãos ao lado"
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="surface-overlay absolute right-6 bottom-6 left-6 rounded-2xl p-4 @3xl:right-auto @3xl:w-72">
            <p className="text-xs text-fg-subtle">Café do mês</p>
            <p className="mt-1 font-semibold">Bourbon Amarelo, Carmo de Minas</p>
            <p className="mt-1 text-sm text-fg-muted">Notas de caramelo e laranja. 250 g por R$ 42,00.</p>
          </div>
        </div>
      </section>
      <section className="grid gap-4 px-5 pb-10 @3xl:grid-cols-3 @3xl:gap-6 @3xl:px-12 @3xl:pb-16">
        {[
          { icon: Leaf01Icon, title: 'Direto do produtor', text: 'Compramos de seis sítios familiares e pagamos acima do mercado.' },
          { icon: TruckIcon, title: 'Entrega em 2 dias', text: 'Torrado na segunda, na sua casa até quarta, nas capitais.' },
          { icon: Coffee03Icon, title: 'Moído do seu jeito', text: 'Em grãos, para coado, prensa francesa ou espresso.' },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-surface p-5">
            <HugeiconsIcon icon={f.icon} className="size-5 text-primary-emphasis" aria-hidden />
            <p className="mt-3 font-medium">{f.title}</p>
            <p className="mt-1 text-sm text-fg-muted">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

const movements = [
  { title: 'Pix recebido', detail: 'Ana Souza', value: 120, when: 'Hoje' },
  { title: 'Supermercado Bom Preço', detail: 'Cartão de débito', value: -87.45, when: 'Hoje' },
  { title: 'Conta de luz', detail: 'Boleto pago', value: -154.2, when: 'Ontem' },
  { title: 'Salário', detail: 'Empresa Horizonte Ltda.', value: 4850, when: '05/11' },
  { title: 'Pix enviado', detail: 'Rafael Lima', value: -60, when: '04/11' },
]

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function BankApp() {
  return (
    <div className="flex min-h-full flex-col gap-6 bg-background px-5 pt-2 pb-6 text-fg">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-fg-muted">Olá,</p>
          <p className="text-xl font-semibold">Rafael Lima</p>
        </div>
        <img src="/fotos/pessoas/rafael.webp" alt="" width={44} height={44} loading="lazy" decoding="async" className="size-11 rounded-full bg-muted object-cover" />
      </header>
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-chart-1 to-chart-3 p-5 text-white">
        <span aria-hidden className="absolute inset-0 bg-black/55" />
        <span aria-hidden className="absolute -top-12 -right-10 size-40 rounded-full bg-white/10" />
        <p className="relative flex items-center gap-2 text-sm text-white/90">
          Saldo em conta <HugeiconsIcon icon={ViewIcon} className="size-4" aria-hidden />
        </p>
        <p className="relative mt-1 text-3xl font-semibold tracking-tight tabular-nums">R$ 4.218,30</p>
        <p className="relative mt-4 text-sm text-white/90">Rende 100% do CDI todos os dias</p>
      </section>
      <div role="group" aria-label="Ações rápidas" className="grid grid-cols-4 gap-3 text-center text-xs">
        {[
          { icon: QrCodeIcon, label: 'Pix' },
          { icon: BarCode01Icon, label: 'Pagar' },
          { icon: ArrowUpRight01Icon, label: 'Transferir' },
          { icon: SmartPhone01Icon, label: 'Recarga' },
        ].map((a) => (
          <button key={a.label} type="button" className="flex flex-col items-center gap-2 text-fg-muted">
            <span className="grid size-14 place-items-center rounded-2xl bg-muted text-fg">
              <HugeiconsIcon icon={a.icon} className="size-6" aria-hidden />
            </span>
            {a.label}
          </button>
        ))}
      </div>
      <section>
        <h2 className="mb-2 flex items-center justify-between text-md font-semibold">
          Últimas movimentações
          <HugeiconsIcon icon={FlashIcon} className="size-4 text-accent" aria-hidden />
        </h2>
        <ul className="divide-y divide-border">
          {movements.map((m) => (
            <li key={m.title + m.when} className="flex items-center gap-3 py-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-full ${m.value > 0 ? 'bg-success/15 text-success' : 'bg-muted text-fg-muted'}`}>
                {m.value > 0 ? <HugeiconsIcon icon={ArrowDownLeft01Icon} className="size-5" aria-hidden /> : <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-5" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-medium">{m.title}</span>
                <span className="block truncate text-sm text-fg-muted">
                  {m.detail} · {m.when}
                </span>
              </span>
              <span className={`text-base font-medium tabular-nums ${m.value > 0 ? 'text-success' : 'text-fg'}`}>
                {m.value > 0 ? '+' : '−'}
                {brl(Math.abs(m.value))}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

interface FrameDemoProps {
  device: 'browser' | 'phone' | 'both'
  url: string
  scaleContent: boolean
  dots: 'color' | 'mono'
  camera: 'island' | 'notch' | 'none'
  statusBar: boolean
  phoneWidth: number
  inert: boolean
}

export const deviceFrameDefinition = defineComponent<FrameDemoProps>({
  id: 'device-frame',
  name: 'Moldura de dispositivo',
  term: 'Device frame',
  description: 'Coloca uma tela dentro de uma janela de navegador ou de um celular, para apresentar capturas de tela ou conteúdo ao vivo. O conteúdo é montado no tamanho real e reduzido para caber em qualquer largura.',
  category: 'layout',
  tags: ['moldura', 'navegador', 'celular', 'vitrine', 'captura de tela', 'apresentação', 'mockup', 'device frame'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'DeviceFrame.tsx', path: 'components/device-frame/DeviceFrame.tsx' }],
  reference: { label: 'MDN: atributo inert', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert' },
  defaultProps: { device: 'both', url: 'cafeaurora.com.br', scaleContent: true, dots: 'color', camera: 'island', statusBar: true, phoneWidth: 240, inert: false },
  controls: {
    device: {
      type: 'segmented',
      label: 'Dispositivo',
      options: [
        { value: 'browser', label: 'Navegador' },
        { value: 'phone', label: 'Celular' },
        { value: 'both', label: 'Os dois' },
      ],
    },
    url: { type: 'text', label: 'Endereço', placeholder: 'cafeaurora.com.br' },
    scaleContent: { type: 'boolean', label: 'Escalar a página', description: 'Monta a página com 1280 px de largura e reduz para caber, como uma captura de tela. Desligado, a página se adapta à janela' },
    dots: {
      type: 'segmented',
      label: 'Botões da janela',
      options: [
        { value: 'color', label: 'Coloridos' },
        { value: 'mono', label: 'Cinza' },
      ],
    },
    camera: {
      type: 'segmented',
      label: 'Câmera do celular',
      options: [
        { value: 'island', label: 'Ilha' },
        { value: 'notch', label: 'Entalhe' },
        { value: 'none', label: 'Nenhuma' },
      ],
    },
    statusBar: { type: 'boolean', label: 'Barra de status', description: 'Hora, sinal e bateria no topo da tela' },
    phoneWidth: { type: 'number', label: 'Largura do celular', min: 180, max: 360, step: 10, unit: 'px' },
    inert: { type: 'boolean', label: 'Só para mostrar', description: 'O conteúdo não recebe cliques nem foco (atributo inert)' },
  },
  variants: [
    { name: 'Navegador e celular', props: { device: 'both' } },
    { name: 'Navegador', props: { device: 'browser' } },
    { name: 'Celular', props: { device: 'phone', phoneWidth: 280 } },
    { name: 'Página que se adapta', props: { device: 'browser', scaleContent: false } },
    { name: 'Celular com entalhe', props: { device: 'phone', camera: 'notch', phoneWidth: 260 } },
  ],
  layout: 'fill',
  // The whole pair shrunk into a card leaves 5 px text: the card shows the phone, cropped at a legible scale.
  card: { props: { device: 'phone' }, layout: 'center', minScale: 0.8 },
  Preview: ({ device, url, scaleContent, dots, camera, statusBar, phoneWidth, inert }) => {
    const browser = (
      <BrowserFrame url={url || 'cafeaurora.com.br'} viewportWidth={scaleContent ? 1280 : undefined} viewportHeight={760} dots={dots} inert={inert}>
        <CoffeeLanding />
      </BrowserFrame>
    )
    const phone = (
      <PhoneFrame width={phoneWidth} camera={camera} statusBar={statusBar} inert={inert} label="Celular com o aplicativo do banco">
        <BankApp />
      </PhoneFrame>
    )
    if (device === 'browser') return <div className="mx-auto w-full max-w-4xl">{browser}</div>
    if (device === 'phone') return <div className="flex w-full justify-center">{phone}</div>
    return (
      <div className="@container mx-auto w-full max-w-5xl">
        <div className="flex flex-col items-center gap-6 @3xl:flex-row @3xl:items-end @3xl:gap-0">
          {/* On a phone-width screen a shrunk browser window says little: only the phone stays. */}
          <div className="hidden w-full min-w-0 @lg:block @3xl:flex-1 @3xl:pb-10">{browser}</div>
          <div className="relative z-10 flex w-full shrink-0 justify-center @3xl:-ml-24 @3xl:w-auto">{phone}</div>
        </div>
      </div>
    )
  },
  usage: (p) =>
    `import { BrowserFrame, PhoneFrame } from './DeviceFrame'\n\n` +
    (p.device !== 'phone'
      ? jsx('BrowserFrame', { url: p.url || 'cafeaurora.com.br', viewportWidth: p.scaleContent ? 1280 : undefined, viewportHeight: p.scaleContent ? 760 : undefined, dots: p.dots, inert: p.inert }, { defaults: { dots: 'color' }, children: '<LandingPage />' }) + '\n'
      : '') +
    (p.device !== 'browser'
      ? jsx('PhoneFrame', { width: p.phoneWidth, camera: p.camera, statusBar: p.statusBar, inert: p.inert }, { defaults: { width: 300, camera: 'island', statusBar: true }, children: '<AppScreen />' })
      : ''),
  a11y: [
    'Cada moldura é um <figure> com nome ("Janela do navegador: cafeaurora.com.br"). Botões da janela, barra de status e câmera são decoração e ficam ocultos para leitores de tela.',
    'O conteúdo de dentro continua acessível e clicável. Para uma vitrine que só mostra, use inert: nada lá dentro recebe foco nem cliques.',
    'A redução de escala é só visual (transform): o texto continua sendo texto, e o zoom do navegador funciona normalmente.',
  ],
})
