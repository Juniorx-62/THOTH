import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { kitGroups, kitItems } from '~/catalog/kit'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Button, EmptyState, Input } from '~/components/ui'
import { KitCard, KitDownloads, KitInstallSnippet } from '~/features/kit/KitParts'
import { searchItems } from '~/lib/search'
import { cn } from '~/lib/utils'
import { kitHead } from '~/features/seo/page-heads'

interface KitSearch {
  group?: string
  q?: string
}

export const Route = createFileRoute('/kit/')({
  validateSearch: (s: Record<string, unknown>): KitSearch => ({
    group: typeof s.group === 'string' ? s.group : undefined,
    q: typeof s.q === 'string' && s.q ? s.q : undefined,
  }),
  head: () => kitHead(),
  staticData: { crumb: 'Kit HTML', trail: [{ label: 'Biblioteca' }] },
  component: KitPage,
})

function KitPage() {
  const { group, q = '' } = Route.useSearch()
  const navigate = useNavigate({ from: '/kit/' })
  const setSearch = (patch: KitSearch) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true })

  const results = useMemo(() => {
    const scoped = group ? kitItems.filter((k) => k.group === group) : kitItems
    return searchItems(scoped, q, (k) => [
      { value: k.name, weight: 4 },
      { value: k.aka ?? '', weight: 3 },
      { value: k.group, weight: 2 },
      { value: k.keywords, weight: 1.5 },
      { value: k.description, weight: 1 },
    ])
  }, [group, q])

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const k of kitItems) m.set(k.group, (m.get(k.group) ?? 0) + 1)
    return m
  }, [])
  const active = kitGroups.find((g) => g.id === group)

  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Kit HTML"
        description={`${kitItems.length} componentes em HTML, CSS e JavaScript puro: não precisam de React nem de instalação. Teste cada um aqui e leve o código para qualquer site, seja HTML estático, WordPress ou Laravel/Blade.`}
      />

      <section aria-labelledby="kit-howto" className="mb-8 grid gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-3">
          <h2 id="kit-howto" className="text-md font-medium tracking-tight text-fg">
            Como usar no seu projeto
          </h2>
          <ol className="flex flex-col gap-2 text-sm text-fg-muted">
            <li>
              <strong className="text-fg">1. Baixe os dois arquivos da biblioteca</strong> e coloque-os na pasta do seu site.
            </li>
            <li>
              <strong className="text-fg">2. Ligue os arquivos na página</strong> com as linhas ao lado e ponha <code className="font-mono text-xs text-fg">class="ac"</code> no{' '}
              <code className="font-mono text-xs text-fg">&lt;body&gt;</code>.
            </li>
            <li>
              <strong className="text-fg">3. Copie o HTML do componente</strong> na página dele e troque os textos pelos seus.
            </li>
          </ol>
          <p className="text-xs text-fg-subtle">
            Precisa de um só componente? Cada página também traz o CSS e o JS só dele e um arquivo único que funciona sozinho.
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <KitDownloads />
          <KitInstallSnippet />
        </div>
      </section>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <nav aria-label="Grupos" className="lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:w-52 lg:shrink-0">
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 scrollbar-none lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            <li>
              <GroupButton label="Todos" count={kitItems.length} active={!group} onClick={() => setSearch({ group: undefined })} />
            </li>
            {kitGroups.map((g) => (
              <li key={g.id}>
                <GroupButton
                  label={g.name}
                  icon={<HugeiconsIcon icon={g.icon} className="size-3.5" aria-hidden />}
                  count={counts.get(g.id) ?? 0}
                  active={group === g.id}
                  onClick={() => setSearch({ group: g.id })}
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              className="min-w-0 flex-1 sm:max-w-sm"
              value={q}
              onChange={(e) => setSearch({ q: e.target.value || undefined })}
              placeholder={active ? `Buscar em ${active.name}…` : 'Buscar por nome, em português ou inglês…'}
              aria-label="Buscar no Kit HTML"
              leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              trailing={
                q ? (
                  <button
                    type="button"
                    aria-label="Limpar busca"
                    onClick={() => setSearch({ q: undefined })}
                    className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
                  </button>
                ) : undefined
              }
            />
            <span className="text-sm text-fg-subtle tabular-nums" aria-live="polite">
              {results.length} {results.length === 1 ? 'componente' : 'componentes'}
              {active && <> em {active.name}</>}
            </span>
          </div>

          {active && <p className="-mt-1 text-sm text-fg-muted">{active.description}</p>}

          {results.length === 0 ? (
            <EmptyState
              variant="dashed"
              icon={<HugeiconsIcon icon={Search01Icon} aria-hidden />}
              title={`Nada encontrado para “${q}”`}
              description="Tente o nome em inglês (por exemplo, “tooltip” ou “carousel”) ou limpe o filtro de grupo."
              actions={
                <Button variant="secondary" onClick={() => setSearch({ q: undefined, group: undefined })}>
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((item) => (
                <KitCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}

function GroupButton({ label, icon, count, active, onClick }: { label: string; icon?: ReactNode; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2.5 text-left text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring',
        active ? 'bg-muted text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
      )}
    >
      {icon && <span className={active ? 'text-fg' : 'text-fg-subtle'}>{icon}</span>}
      <span className="flex-1">{label}</span>
      <span className="font-mono text-2xs text-fg-subtle tabular-nums">{count}</span>
    </button>
  )
}
