import type { CSSProperties } from 'react'
import type { ThemeName } from '@brand/tokens/source'
import { Button } from '~/components/ui'
import { tokenSetToVars, type TokenSet } from '~/data/models/token-set'
import { contrastRatio, readableOn } from '~/lib/color'
import { cn } from '~/lib/utils'

/** Pairs the interface depends on: [label, foreground token, background token, minimum ratio (WCAG 2.2 AA)]. */
const PAIRS: [string, string, string, number][] = [
  ['Texto sobre o fundo', 'fg', 'background', 4.5],
  ['Texto secundário sobre a superfície', 'fg-muted', 'surface', 4.5],
  ['Texto do botão principal', 'primary-fg', 'primary', 4.5],
  ['Destaque (links) sobre o fundo', 'primary-emphasis', 'background', 4.5],
  ['Anel de foco sobre o fundo', 'ring', 'background', 3],
  ['Erro sobre a superfície', 'error', 'surface', 3],
]

const firstFont = (stack: string) => stack.split(',')[0]?.replace(/['"]/g, '').replace(/ Variable$/, '').trim() || 'Fonte do sistema'

function Tile({ name, hex, className }: { name: string; hex: string; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col justify-end gap-0.5 rounded-lg border border-black/10 p-3', className)} style={{ background: hex, color: readableOn(hex) }}>
      <span className="truncate font-mono text-2xs tracking-wider uppercase opacity-80">{name}</span>
      <span className="font-mono text-xs">{hex}</span>
    </div>
  )
}

/** The active token set at a glance: identity, palette, contrast, type, shape and states. Scoped to the set's own variables. */
export function DesignOverview({ set, theme }: { set: TokenSet; theme: ThemeName }) {
  const c = set.colors[theme] as Record<string, string>
  const vars = tokenSetToVars(set, theme) as CSSProperties
  const results = PAIRS.map(([label, a, b, min]) => ({ label, min, ratio: contrastRatio(c[a] ?? '#000000', c[b] ?? '#ffffff') }))
  const passing = results.filter((r) => r.ratio >= r.min).length
  const radii = Object.entries(set.radius)

  return (
    <section aria-label="Visão geral do conjunto de tokens" style={vars} className="mb-8 overflow-hidden rounded-2xl border border-border-strong bg-background text-fg">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex min-w-0 flex-col gap-6 border-b border-border p-6 lg:border-r lg:border-b-0 lg:p-8">
          <div className="flex flex-col gap-2">
            <span className="inscription text-fg-subtle">Conjunto ativo · tema {theme === 'dark' ? 'escuro' : 'claro'}</span>
            <h2 className="font-display text-4xl text-balance sm:text-5xl">{set.name}</h2>
            {set.description && <p className="max-w-md text-sm text-fg-muted">{set.description}</p>}
          </div>

          <div className="flex items-end gap-5 border-y border-border py-5">
            <span className="font-display text-7xl leading-none" style={{ fontFamily: set.typography.sans }}>
              Aa
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-base font-medium">{firstFont(set.typography.sans)}</span>
              <span className="font-mono text-xs text-fg-subtle">{firstFont(set.typography.mono)} nos rótulos técnicos</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">Contraste (WCAG 2.2 AA)</span>
              <span className={cn('font-mono text-xs tabular-nums', passing === results.length ? 'text-fg-muted' : 'text-error')}>
                {passing} de {results.length} pares
              </span>
            </div>
            <ul className="m-0 flex list-none flex-col p-0">
              {results.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3 border-b border-border py-1.5 text-sm last:border-b-0">
                  <span className="min-w-0 truncate text-fg-muted">{r.label}</span>
                  <span className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
                    {r.ratio.toFixed(1)}:1
                    <span className={r.ratio >= r.min ? 'text-fg' : 'text-error'}>{r.ratio >= r.min ? 'passa' : 'falha'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 p-6 lg:p-8">
          <span className="inscription text-fg-subtle">Paleta</span>
          <div className="grid grid-cols-2 gap-2">
            <Tile name="Ação" hex={c.primary ?? '#888888'} className="h-24" />
            <Tile name="Seleção" hex={c.accent ?? '#888888'} className="h-24" />
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {(['background', 'surface', 'surface-elevated', 'border-strong', 'fg-muted', 'fg'] as const).map((k) => (
              <Tile key={k} name={k.replace('surface-', '').replace('border-strong', 'borda')} hex={c[k] ?? '#888888'} className="h-16" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['success', 'warning', 'error', 'info'] as const).map((k) => (
              <Tile key={k} name={{ success: 'sucesso', warning: 'aviso', error: 'erro', info: 'info' }[k]} hex={c[k] ?? '#888888'} className="h-14" />
            ))}
          </div>

          <span className="inscription mt-3 text-fg-subtle">Cantos e estados</span>
          <div className="flex flex-wrap items-end gap-2">
            {radii
              .filter(([k]) => k !== 'full')
              .map(([k, v]) => (
                <span key={k} className="flex flex-col items-center gap-1">
                  <span className="size-10 border border-border-strong bg-surface-elevated" style={{ borderRadius: Number(v) }} />
                  <span className="font-mono text-2xs text-fg-subtle">{k}</span>
                </span>
              ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Principal</Button>
            <Button size="sm" variant="secondary">
              Secundário
            </Button>
            <Button size="sm" variant="outline">
              Contorno
            </Button>
            <Button size="sm" variant="destructive">
              Excluir
            </Button>
            <Button size="sm" disabled>
              Indisponível
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
