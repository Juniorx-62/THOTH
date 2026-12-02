import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Suspense, use } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { catalogIndex, findComponentMeta } from '~/catalog/catalog-index'
import { loadComponent } from '~/catalog/lazy-pieces'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Select, Skeleton } from '~/components/ui'
import { privateHead } from '~/features/seo/page-heads'

const MAX = 3

export const Route = createFileRoute('/compare')({
  // `ids`: os ids dos componentes separados por vírgula, no máximo três; o que não existe é ignorado.
  validateSearch: (s: Record<string, unknown>) => ({
    ids: typeof s.ids === 'string' ? [...new Set(s.ids.split(',').filter((id) => findComponentMeta(id)))].slice(0, MAX).join(',') || undefined : undefined,
  }),
  head: () => privateHead('Comparar componentes', '/compare', 'Duas ou três peças lado a lado, com as propriedades de partida de cada uma.'),
  staticData: { crumb: 'Comparar', trail: [{ label: 'Biblioteca' }] },
  component: ComparePage,
})

function ComparePage() {
  const { ids } = Route.useSearch()
  const navigate = useNavigate({ from: '/compare' })
  const list = ids ? ids.split(',') : []
  const go = (next: string[]) => navigate({ search: { ids: next.join(',') || undefined }, replace: true })
  const options = catalogIndex.components.filter((c) => !list.includes(c.id)).map((c) => ({ value: c.id, label: `${c.name} (${c.term ?? c.techName})` }))

  return (
    <Page>
      <PageHeader
        title="Comparar componentes"
        description="Coloque duas ou três peças lado a lado, cada uma com as propriedades de partida, e abra a que servir melhor. Dá para comparar variantes do mesmo tipo (dois selecionáveis, três botões) ou peças que fazem coisas parecidas."
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {list.map((id) => (
          <span key={id} className="inline-flex h-8 items-center gap-1 rounded-full border border-border-strong pr-1 pl-3 text-sm text-fg">
            {findComponentMeta(id)?.name}
            <button type="button" aria-label={`Tirar ${findComponentMeta(id)?.name} da comparação`} onClick={() => go(list.filter((x) => x !== id))} className="grid size-6 place-items-center rounded-full text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-9">
              <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
            </button>
          </span>
        ))}
        {list.length < MAX && (
          <Select aria-label="Adicionar uma peça à comparação" className="w-72" value="" placeholder={list.length ? 'Adicionar outra peça…' : 'Escolher uma peça…'} onValueChange={(id) => go([...list, id])} options={options} />
        )}
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong p-8 text-center text-sm text-fg-muted">
          Escolha uma peça acima. Em cada página de componente também há o botão <strong className="text-fg">Comparar</strong>.
        </p>
      ) : (
        <div className="grid gap-4 @container" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${list.length === 1 ? '28rem' : '18rem'}), 1fr))` }}>
          {list.map((id) => (
            <Suspense key={id} fallback={<Skeleton height={320} />}>
              <ComparedPiece id={id} />
            </Suspense>
          ))}
        </div>
      )}
    </Page>
  )
}

function ComparedPiece({ id }: { id: string }) {
  const def = use(loadComponent(id))
  if (!def) return null
  const Preview = def.Preview
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface">
      <div className="grid min-h-64 flex-1 place-items-center overflow-auto border-b border-border bg-construction p-5">
        <Preview {...def.defaultProps} />
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium text-fg">{def.name}</span>
          <span lang="en" translate="no" className="truncate text-xs text-fg-subtle">
            {def.term}
          </span>
        </div>
        <Link to="/components/$componentId" params={{ componentId: def.id }} className="inline-flex shrink-0 items-center rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
          Abrir
        </Link>
      </div>
    </article>
  )
}
