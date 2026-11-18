import { useRef, type ReactNode } from 'react'
import { cn } from '~/lib/utils'
import { CssNumberField, type StyleBinding } from './fields'
import { boxRects, formatSize, readBox } from './measure'
import { formatNumber } from '~/components/preview/scrub'
import { ScrubInput } from '~/components/preview/ScrubInput'

type Side = 'top' | 'right' | 'bottom' | 'left'

const RINGS = {
  margin: { label: 'Margem', prop: (s: Side) => `margin-${s}`, min: undefined, ring: 'border-warning/55 bg-warning/8', dot: 'bg-warning/70' },
  border: { label: 'Borda', prop: (s: Side) => `border-${s}-width`, min: 0, ring: 'border-accent/60 bg-accent/10', dot: 'bg-accent/80' },
  padding: { label: 'Espaço interno', prop: (s: Side) => `padding-${s}`, min: 0, ring: 'border-success/55 bg-success/8', dot: 'bg-success/70' },
} as const

const SIDE_PT: Record<Side, string> = { top: 'em cima', right: 'à direita', bottom: 'embaixo', left: 'à esquerda' }

/**
 * The DevTools box model: margin, border and padding around the content, each
 * side a number you can type or drag sideways.
 */
export function BoxModel({ b }: { b: StyleBinding }) {
  const rects = boxRects(readBox(b.el))

  const ring = (kind: keyof typeof RINGS, inner: ReactNode) => {
    const r = RINGS[kind]
    const field = (side: Side) => (
      <CssNumberField b={b} prop={r.prop(side)} label={`${r.label} ${SIDE_PT[side]}`} min={r.min} compact sensitivity={3} />
    )
    return (
      <div role="group" aria-label={r.label} className={cn('flex min-w-0 flex-col items-stretch gap-0.5 rounded-md border border-dashed p-0.5', r.ring)}>
        <div className="flex justify-center">{field('top')}</div>
        <div className="flex min-w-0 items-center gap-0.5">
          {field('left')}
          <div className="min-w-0 flex-1">{inner}</div>
          {field('right')}
        </div>
        <div className="flex justify-center">{field('bottom')}</div>
      </div>
    )
  }

  const content = (
    <div
      role="group"
      aria-label="Conteúdo"
      className="flex min-w-0 items-center justify-center gap-0.5 rounded-sm border border-info/60 bg-info/12 p-0.5 font-mono text-2xs text-fg-subtle"
      title={`Tamanho do conteúdo: ${formatSize(rects.content.width, rects.content.height)} (largura × altura)`}
    >
      <ContentSize b={b} axis="width" />
      <span aria-hidden>×</span>
      <ContentSize b={b} axis="height" />
    </div>
  )

  return (
    <div className="flex flex-col gap-2">
      {ring('margin', ring('border', ring('padding', content)))}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-2xs text-fg-subtle" aria-label="Legenda">
        {(['margin', 'border', 'padding'] as const).map((k) => (
          <li key={k} className="flex items-center gap-1">
            <span className={cn('size-2 rounded-xs', RINGS[k].dot)} aria-hidden />
            {RINGS[k].label}
          </li>
        ))}
        <li className="flex items-center gap-1">
          <span className="size-2 rounded-xs bg-info/70" aria-hidden />
          Conteúdo
        </li>
      </ul>
    </div>
  )
}

/**
 * Content width or height, like the centre of the DevTools box model. With
 * box-sizing: border-box (Tailwind's default) the padding and border are added
 * back, so the content ends up exactly the size typed.
 */
function ContentSize({ b, axis }: { b: StyleBinding; axis: 'width' | 'height' }) {
  const group = useRef<number | undefined>(undefined)
  const m = readBox(b.el)
  const size = axis === 'width' ? boxRects(m).content.width : boxRects(m).content.height
  const extra =
    b.computed('box-sizing') === 'border-box'
      ? axis === 'width'
        ? m.padding.left + m.padding.right + m.borderWidth.left + m.borderWidth.right
        : m.padding.top + m.padding.bottom + m.borderWidth.top + m.borderWidth.bottom
      : 0
  return (
    <ScrubInput
      value={Math.round(size)}
      min={0}
      size="xs"
      align="center"
      sensitivity={2}
      changed={b.changed(axis)}
      onChange={(n) => b.set(axis, `${formatNumber(n + extra, false, 2)}px`, group.current)}
      onText={(t) => b.set(axis, t)}
      onScrubStart={() => {
        group.current = b.controller.beginGroup()
      }}
      onScrubEnd={() => {
        group.current = undefined
      }}
      aria-label={axis === 'width' ? 'Largura do conteúdo' : 'Altura do conteúdo'}
      title={`${axis === 'width' ? 'Largura' : 'Altura'} do conteúdo: arraste para os lados ou clique para digitar`}
      className="w-9"
    />
  )
}
