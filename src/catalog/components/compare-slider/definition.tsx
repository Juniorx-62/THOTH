import { useId } from 'react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { CompareSlider } from './CompareSlider'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* Demo 1 — a photo before and after colour grading. Both sides are the same file
   (public/fotos/viagens, credits in public/fotos/CREDITOS.md): "Sem tratamento"
   is that photo with a CSS filter that takes the grading away. */
const photo = {
  src: '/fotos/viagens/lencois-maranhenses.webp',
  width: 1600,
  height: 900,
  focus: '55% 50%',
}

function PhotoSide({ graded }: { graded: boolean }) {
  return (
    <img
      src={photo.src}
      alt={graded ? 'Lagoa azul entre dunas brancas nos Lençóis Maranhenses, com cores tratadas' : 'A mesma foto sem tratamento: cores apagadas e pouco contraste'}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="size-full object-cover"
      style={{ objectPosition: photo.focus, filter: graded ? undefined : 'saturate(0.3) contrast(0.82) brightness(1.04)' }}
    />
  )
}

/* Demo 2 — the reference's own idea: the wireframe of a screen against the finished
   screen. Both are the same 640 × 400 drawing, so every block lines up across the
   divider. The finished side uses the theme tokens, so it follows light and dark. */
function ScreenSide({ wire }: { wire: boolean }) {
  const grid = useId()
  const box = (x: number, y: number, w: number, h: number, finished: string, r = 12) =>
    wire ? (
      <rect x={x} y={y} width={w} height={h} rx={r} className="fill-none stroke-primary-emphasis" strokeWidth={1.5} strokeDasharray="6 5" />
    ) : (
      <rect x={x} y={y} width={w} height={h} rx={r} className={finished} />
    )
  /** Text on the finished side; a grey bar of the same length in the wireframe. */
  const text = (x: number, y: number, label: string, size: number, finished: string, weight = 400, anchor: 'start' | 'end' = 'start') =>
    wire ? (
      <rect x={anchor === 'end' ? x - label.length * size * 0.56 : x} y={y - size * 0.8} width={label.length * size * 0.56} height={size * 0.8} rx={2} className="fill-primary-emphasis/35" />
    ) : (
      <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} className={finished}>
        {label}
      </text>
    )
  const bars = [40, 62, 48, 78, 56, 88, 70]
  const orders: Array<[string, string, string]> = [
    ['Ana Souza', 'Pago', 'R$ 389,90'],
    ['Rafael Lima', 'Em separação', 'R$ 1.240,00'],
    ['Juliana Ribeiro', 'Pago', 'R$ 96,50'],
  ]
  return (
    <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
      {wire ? (
        <>
          <defs>
            <pattern id={grid} width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32 0H0v32" fill="none" className="stroke-border" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="640" height="400" className="fill-background" />
          <rect width="640" height="400" fill={`url(#${grid})`} />
        </>
      ) : (
        <rect width="640" height="400" className="fill-background-subtle" />
      )}

      {/* Header */}
      {wire ? (
        <line x1="0" x2="640" y1="48" y2="48" className="stroke-primary-emphasis" strokeWidth={1.5} strokeDasharray="6 5" />
      ) : (
        <>
          <rect width="640" height="48" className="fill-surface" />
          <line x1="0" x2="640" y1="48.5" y2="48.5" className="stroke-border" />
        </>
      )}
      <circle cx="30" cy="24" r="9" className={wire ? 'fill-none stroke-primary-emphasis' : 'fill-primary'} strokeWidth={1.5} strokeDasharray={wire ? '4 3' : undefined} />
      {text(48, 29, 'Vendas', 14, 'fill-fg', 600)}
      {box(424, 13, 150, 22, 'fill-muted', 11)}
      {text(446, 28, 'Buscar pedidos', 11, 'fill-fg-subtle')}
      <circle cx="604" cy="24" r="11" className={wire ? 'fill-none stroke-primary-emphasis' : 'fill-accent'} strokeWidth={1.5} strokeDasharray={wire ? '4 3' : undefined} />

      {/* Revenue card with sparkline */}
      {box(20, 68, 290, 140, 'fill-surface stroke-border')}
      {text(38, 96, 'Receita do mês', 12, 'fill-fg-muted')}
      {text(38, 130, 'R$ 48.920', 26, 'fill-fg', 600)}
      {box(38, 146, 62, 20, 'fill-success/15', 10)}
      {text(48, 160, '+12,4%', 11, 'fill-success', 500)}
      {wire ? (
        <>
          <rect x="150" y="150" width="144" height="44" rx="4" className="fill-none stroke-primary-emphasis" strokeWidth={1.5} strokeDasharray="6 5" />
          <path d="M150 150L294 194M294 150L150 194" className="stroke-primary-emphasis/50" strokeWidth={1} />
        </>
      ) : (
        <>
          <path d="M150 190 L174 182 L198 186 L222 170 L246 174 L270 158 L294 150 L294 196 L150 196Z" className="fill-primary/15" />
          <path d="M150 190 L174 182 L198 186 L222 170 L246 174 L270 158 L294 150" fill="none" className="stroke-primary" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        </>
      )}

      {/* Orders per day */}
      {box(330, 68, 290, 140, 'fill-surface stroke-border')}
      {text(348, 96, 'Pedidos por dia', 12, 'fill-fg-muted')}
      {bars.map((h, i) => (
        <g key={i}>
          {wire ? (
            <rect x={352 + i * 37} y={186 - h} width={22} height={h} rx={3} className="fill-none stroke-primary-emphasis" strokeWidth={1.5} strokeDasharray="5 4" />
          ) : (
            <rect x={352 + i * 37} y={186 - h} width={22} height={h} rx={4} className={i === 5 ? 'fill-primary' : 'fill-chart-1/45'} />
          )}
          {text(363 + i * 37, 200, 'STQQSSD'[i], 9, 'fill-fg-subtle', 500)}
        </g>
      ))}

      {/* Latest orders */}
      {box(20, 228, 600, 152, 'fill-surface stroke-border')}
      {text(38, 256, 'Últimos pedidos', 13, 'fill-fg', 600)}
      {orders.map(([who, status, total], i) => {
        const y = 286 + i * 32
        const paid = status === 'Pago'
        return (
          <g key={who}>
            {i > 0 && <line x1="38" x2="602" y1={y - 16} y2={y - 16} className={wire ? 'stroke-primary-emphasis/40' : 'stroke-border'} strokeDasharray={wire ? '4 4' : undefined} />}
            <circle cx="50" cy={y} r="10" className={wire ? 'fill-none stroke-primary-emphasis' : 'fill-muted'} strokeWidth={1.5} strokeDasharray={wire ? '3 3' : undefined} />
            {!wire && (
              <text x="50" y={y + 4} fontSize={10} fontWeight={600} textAnchor="middle" className="fill-fg-muted">
                {who[0]}
              </text>
            )}
            {text(70, y + 4, who, 12, 'fill-fg')}
            {box(300, y - 10, paid ? 44 : 92, 20, paid ? 'fill-success/15' : 'fill-warning/15', 10)}
            {text(310, y + 4, status, 11, paid ? 'fill-success' : 'fill-warning', 500)}
            {text(602, y + 4, total, 12, 'fill-fg tabular-nums', 500, 'end')}
          </g>
        )
      })}
    </svg>
  )
}

interface CompareDemoProps {
  content: 'photo' | 'interface'
  orientation: 'horizontal' | 'vertical'
  tone: 'primary' | 'accent' | 'neutral'
  start: number
  introSweep: boolean
  showLabels: boolean
  snap: boolean
  stiffness: number
  damping: number
}

export const compareSliderDefinition = defineComponent<CompareDemoProps>({
  id: 'compare-slider',
  name: 'Antes e depois',
  term: 'Compare slider',
  description:
    'Mostra duas versões da mesma imagem, uma sobre a outra, separadas por um divisor que você arrasta. O divisor segue o dedo ou o mouse com uma mola, dá para clicar em qualquer ponto, usar o teclado e voltar ao meio com dois cliques. Na primeira vez que aparece, ele passeia de um lado ao outro para mostrar que se move.',
  category: 'media',
  tags: ['antes e depois', 'comparar', 'divisor', 'foto', 'edição de imagem', 'wireframe', 'mola', 'before after', 'compare', 'image comparison'],
  addedAt: '2026-11-17T12:00:00Z',
  files: [{ name: 'CompareSlider.tsx', path: 'components/compare-slider/CompareSlider.tsx' }],
  reference: { label: '21st.dev: Compare Reveal (@rmahammad)', url: 'https://21st.dev/@rmahammad/components/compare-reveal' },
  defaultProps: { content: 'photo', orientation: 'horizontal', tone: 'primary', start: 50, introSweep: true, showLabels: true, snap: true, stiffness: 140, damping: 18 },
  controls: {
    content: {
      type: 'segmented',
      label: 'Exemplo',
      options: [
        { value: 'photo', label: 'Foto' },
        { value: 'interface', label: 'Interface' },
      ],
    },
    orientation: { type: 'segmented', label: 'Direção', options: options('horizontal', 'vertical') },
    tone: { type: 'segmented', label: 'Cor do divisor', options: options('primary', 'accent', 'neutral') },
    start: { type: 'number', label: 'Posição inicial', min: 0, max: 100, step: 5, unit: '%' },
    introSweep: { type: 'boolean', label: 'Passeio ao aparecer', description: 'Uma volta de um lado ao outro, só na primeira vez. Não acontece com movimento reduzido' },
    showLabels: { type: 'boolean', label: 'Rótulos', description: 'Somem quando o divisor chega perto deles' },
    snap: { type: 'boolean', label: 'Dois cliques voltam ao meio' },
    stiffness: { type: 'number', label: 'Rigidez da mola', min: 40, max: 400, step: 10, description: 'Mais rígida, o divisor chega mais rápido' },
    damping: { type: 'number', label: 'Amortecimento', min: 4, max: 60, step: 1, description: 'Menos amortecimento, mais o divisor balança antes de parar' },
  },
  variants: [
    { name: 'Foto', props: { content: 'photo' } },
    { name: 'Wireframe e interface', props: { content: 'interface' } },
    { name: 'Vertical', props: { orientation: 'vertical' } },
    { name: 'Mola solta', description: 'Balança antes de parar', props: { stiffness: 90, damping: 8 } },
    { name: 'Divisor neutro', props: { tone: 'neutral' } },
  ],
  states: [
    { name: 'Começa em 25%', props: { start: 25, introSweep: false } },
    { name: 'Sem rótulos', props: { showLabels: false, introSweep: false } },
    { name: 'Interface, divisor em destaque', props: { content: 'interface', tone: 'accent', introSweep: false } },
  ],
  layout: 'fill',
  Preview: ({ content, orientation, tone, start, introSweep, showLabels, snap, stiffness, damping }) => {
    const photoSide = content === 'photo'
    return (
      <div className={cx('mx-auto w-full', orientation === 'vertical' ? 'max-w-sm' : 'max-w-3xl')}>
        <CompareSlider
          // A new start position or intro setting is a fresh slider (the intro runs once per mount).
          key={`${orientation}-${start}-${introSweep}-${content}`}
          before={photoSide ? <PhotoSide graded={false} /> : <ScreenSide wire />}
          after={photoSide ? <PhotoSide graded /> : <ScreenSide wire={false} />}
          labels={photoSide ? ['Sem tratamento', 'Tratada'] : ['Wireframe', 'Interface']}
          defaultValue={start}
          orientation={orientation}
          tone={tone}
          introSweep={introSweep}
          showLabels={showLabels}
          snapTo={snap ? 50 : null}
          stiffness={stiffness}
          damping={damping}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { CompareSlider } from './CompareSlider'\n\n` +
    jsx(
      'CompareSlider',
      {
        // The demo's own photo (public/fotos/viagens): the untreated side is that photo with the grading taken away.
        before: raw(
          `<img src="${photo.src}" alt="Foto sem tratamento de cor" draggable={false} className="size-full object-cover" style={{ filter: 'saturate(0.3) contrast(0.82)' }} />`,
        ),
        after: { src: photo.src, alt: 'A mesma foto com as cores tratadas' },
        labels: ['Sem tratamento', 'Tratada'],
        defaultValue: p.start,
        orientation: p.orientation,
        tone: p.tone,
        introSweep: p.introSweep,
        showLabels: p.showLabels,
        // Off must be written out: the component's own default is 50 (double-click to centre).
        snapTo: p.snap ? 50 : raw('null'),
        stiffness: p.stiffness,
        damping: p.damping,
      },
      { defaults: { defaultValue: 50, orientation: 'horizontal', tone: 'primary', introSweep: true, showLabels: true, snapTo: 50, stiffness: 140, damping: 18 }, multiline: true },
    ),
  a11y: [
    'O divisor é um controle deslizante (role="slider"): Tab chega nele, as setas movem 2% (com Shift, 10%), Page Up e Page Down movem 10%, Home e End vão às pontas. As teclas seguem a direção que você vê: na vertical, a seta para baixo desce o divisor.',
    'O leitor de tela ouve quanto de cada lado está à mostra ("Sem tratamento 62%, Tratada 38%"), só quando o valor muda, e não a cada quadro da animação.',
    'Clicar ou tocar em qualquer ponto leva o divisor até lá e passa o foco para ele, como num controle deslizante nativo. Dois cliques voltam ao meio.',
    'No celular, arrastar na direção do divisor move o divisor; arrastar na outra direção continua rolando a página.',
    'Com movimento reduzido, não há passeio inicial nem mola: o divisor vai direto para o ponto escolhido.',
    'Cada imagem precisa de um texto alternativo que diga qual versão ela é.',
  ],
})
