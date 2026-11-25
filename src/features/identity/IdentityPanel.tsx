import { useEffect, useState } from 'react'
import { useResolvedTheme } from '~/components/app/preferences'
import { Button } from '~/components/ui'
import { contrastRatio, readableOn } from '~/lib/color'
import { cn } from '~/lib/utils'
import { getIdentity, getTweaks, IDENTITIES, saveTweaks, setIdentity, startIdentityWatch, type IdentityId, type Tweaks, type TitleVoice } from './identity'

const VOICES: { id: TitleVoice; label: string }[] = [
  { id: 'identidade', label: 'Da identidade' },
  { id: 'serifa', label: 'Serifados' },
  { id: 'sem-serifa', label: 'Sem serifa' },
]

/** Escolha e ajuste da identidade visual do site, aplicados na hora e salvos neste navegador. */
export function IdentityPanel() {
  const theme = useResolvedTheme()
  const [id, setId] = useState<IdentityId>('g')
  const [tweaks, setTweaks] = useState<Tweaks>({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setId(getIdentity())
    setTweaks(getTweaks())
    setReady(true)
    startIdentityWatch()
  }, [])

  const pick = (next: IdentityId) => {
    setIdentity(next)
    setId(next)
  }
  const update = (patch: Partial<Tweaks>) => {
    const next = { ...tweaks, ...patch }
    setTweaks(next)
    saveTweaks(next)
  }
  const reset = () => {
    setTweaks({})
    saveTweaks({})
  }

  const current = IDENTITIES.find((i) => i.id === id)
  const base = current ? current[theme === 'light' ? 'light' : 'dark'] : undefined
  const actionColor = tweaks.primary ?? base?.[2] ?? '#888888'
  const label = readableOn(actionColor)
  const ratio = contrastRatio(label, actionColor)
  const customized = tweaks.radius !== undefined || (tweaks.title && tweaks.title !== 'identidade') || !!tweaks.primary

  return (
    <div className="flex flex-col gap-8">
      <div role="group" aria-label="Identidades visuais" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {IDENTITIES.map((i) => {
          const sw = i[theme === 'light' ? 'light' : 'dark']
          const active = ready && i.id === id
          return (
            <button
              key={i.id}
              type="button"
              aria-pressed={active}
              onClick={() => pick(i.id)}
              className={cn(
                'flex min-w-0 flex-col gap-2 rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                active ? 'border-accent bg-surface-elevated' : 'border-border bg-surface hover:border-border-strong',
              )}
            >
              <span aria-hidden className="grid h-8 grid-cols-[2fr_1fr_1fr] overflow-hidden rounded-sm border border-border">
                <i style={{ background: sw[0] }} />
                <i style={{ background: sw[2] }} />
                <i style={{ background: sw[3] }} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-fg">{i.name}</span>
                <span className="mt-0.5 block text-xs text-fg-muted">{i.about}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-fg">Ajustes finos</h3>
          <Button size="sm" variant="ghost" onClick={reset} disabled={!customized}>
            Voltar ao da identidade
          </Button>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="identity-radius" className="flex items-center justify-between text-sm text-fg-muted">
            Arredondamento dos cantos
            <span className="tabular-nums text-fg">{tweaks.radius === undefined ? 'da identidade' : `${tweaks.radius} px`}</span>
          </label>
          <input
            id="identity-radius"
            type="range"
            min={0}
            max={24}
            step={1}
            value={tweaks.radius ?? 6}
            onChange={(e) => update({ radius: Number(e.target.value) })}
            className="w-full accent-[var(--color-primary)]"
          />
        </div>

        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-sm text-fg-muted">Voz dos títulos</legend>
          <div className="flex flex-wrap gap-2">
            {VOICES.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={(tweaks.title ?? 'identidade') === v.id}
                onClick={() => update({ title: v.id })}
                className={cn(
                  'h-9 rounded-md border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  (tweaks.title ?? 'identidade') === v.id ? 'border-accent bg-surface-elevated text-fg' : 'border-border text-fg-muted hover:bg-muted',
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-1.5">
          <label htmlFor="identity-action" className="text-sm text-fg-muted">
            Cor de ação (botões principais)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="identity-action"
              type="color"
              value={actionColor.length === 7 ? actionColor : '#888888'}
              onChange={(e) => update({ primary: e.target.value })}
              className="h-9 w-14 cursor-pointer rounded-md border border-border bg-surface p-1"
            />
            <span className="rounded-md px-3 py-1.5 text-sm font-medium" style={{ background: actionColor, color: label }}>
              Botão de exemplo
            </span>
            <span className="text-xs text-fg-muted">
              Texto do botão {ratio.toFixed(1)}:1 {ratio >= 4.5 ? '(passa AA)' : '(abaixo de AA)'}. O texto de destaque é ajustado sozinho para continuar legível.
            </span>
            {tweaks.primary && (
              <Button size="sm" variant="ghost" onClick={() => update({ primary: undefined })}>
                Voltar à cor da identidade
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
