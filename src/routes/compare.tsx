import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Suspense, use, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { catalogIndex, findComponentMeta } from '~/catalog/catalog-index'
import { loadComponent } from '~/catalog/lazy-pieces'
import { findComponentCategory } from '~/catalog/categories'
import { getKitItem } from '~/catalog/kit'
import { Page, PageHeader, SectionHeader } from '~/components/app/PageHeader'
import { componentToKit } from '~/features/export/counterparts'
import { loadReport, STATUS_LABEL, type ValidationReport } from '~/features/export/report'
import { Select, Skeleton } from '~/components/ui'
import { parseCompareIds, quotedList } from '~/features/library/compare-ids'
import { privateHead } from '~/features/seo/page-heads'

const MAX = 3

export const Route = createFileRoute('/compare')({
  // `ids`: os ids dos componentes separados por vírgula, no máximo três. Fica como veio: o que não existe
  // (ou passa de três) é deixado de fora pela página, que avisa quais foram ignorados.
  validateSearch: (s: Record<string, unknown>) => ({
    ids: typeof s.ids === 'string' ? s.ids || undefined : typeof s.ids === 'number' ? String(s.ids) : undefined,
  }),
  head: () => privateHead('Comparar componentes', '/compare', 'Duas ou três peças lado a lado, com as propriedades de partida de cada uma.'),
  staticData: { crumb: 'Comparar', trail: [{ label: 'Biblioteca' }] },
  component: ComparePage,
})

function ComparePage() {
  const { ids } = Route.useSearch()
  const navigate = useNavigate({ from: '/compare' })
  const { list, unknown, extra } = parseCompareIds(ids, (id) => !!findComponentMeta(id), MAX)
  const go = (next: string[]) => navigate({ search: { ids: next.join(',') || undefined }, replace: true })
  const options = catalogIndex.components.filter((c) => !list.includes(c.id)).map((c) => ({ value: c.id, label: `${c.name} (${c.term ?? c.techName})` }))

  return (
    <Page>
      <PageHeader
        title="Comparar componentes"
        description="Coloque duas ou três peças lado a lado, cada uma com as propriedades de partida, e compare os dados (propriedades, pacotes, HTML puro, acessibilidade e validação) antes de abrir a que servir melhor. Dá para comparar variações do mesmo tipo (dois selecionáveis, três botões) ou peças que fazem coisas parecidas."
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
      {(unknown.length > 0 || extra.length > 0) && (
        <p className="-mt-3 mb-6 text-xs text-fg-subtle">
          {unknown.length > 0 &&
            `${quotedList(unknown)} não ${unknown.length > 1 ? 'são componentes' : 'é um componente'} do catálogo: ${unknown.length > 1 ? 'foram ignorados' : 'foi ignorado'}. `}
          {extra.length > 0 && `A comparação mostra até ${MAX} peças: ${quotedList(extra)} ${extra.length > 1 ? 'ficaram' : 'ficou'} de fora.`}
        </p>
      )}
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong p-8 text-center text-sm text-fg-muted">
          Escolha uma peça acima. Na página de cada componente, o menu <strong className="text-fg">…</strong> também tem o item <strong className="text-fg">Comparar com outras peças</strong>.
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
      {list.length > 0 && (
        <Suspense fallback={<Skeleton height={360} className="mt-8" />}>
          <CompareTable ids={list} />
        </Suspense>
      )}
    </Page>
  )
}

/** One promise per set of pieces (React's `use` needs the same promise across renders). */
const tableData = new Map<string, Promise<[Array<Awaited<ReturnType<typeof loadComponent>>>, ValidationReport]>>()
function loadTable(ids: string[]) {
  const key = ids.join(',')
  let p = tableData.get(key)
  if (!p) {
    // A failed load leaves the cache, so the next render (or a retry) tries again instead of reusing the error.
    const next: Promise<[Array<Awaited<ReturnType<typeof loadComponent>>>, ValidationReport]> = Promise.all([Promise.all(ids.map(loadComponent)), loadReport()]).catch((err: unknown) => {
      if (tableData.get(key) === next) tableData.delete(key)
      throw err
    })
    p = next
    tableData.set(key, p)
  }
  return p
}

const listOrDash = (items: string[], mono = false, empty = 'Nenhum') =>
  items.length ? (
    <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
      {items.map((i) => (
        <li key={i} className={mono ? 'rounded bg-muted px-1.5 py-0.5 font-mono text-2xs text-fg' : 'rounded-full border border-border px-2 py-0.5 text-xs text-fg-muted'}>
          {i}
        </li>
      ))}
    </ul>
  ) : (
    <span className="text-fg-subtle">{empty}</span>
  )

/**
 * The same facts for each piece, row by row: what it takes, what it offers and how it did outside THOTH,
 * so the choice doesn't rest on the previews alone.
 */
function CompareTable({ ids }: { ids: string[] }) {
  const [defs, report] = use(loadTable(ids))
  const pieces = defs.filter((d): d is NonNullable<typeof d> => !!d)
  if (!pieces.length) return null
  const deps = (id: string) =>
    (report.results[`component:${id}`]?.react?.checks.deps?.detail ?? '')
      .split(',')
      .map((d) => d.trim())
      .filter((d) => d && d !== 'react' && d !== 'react-dom')
  const rows: Array<{ label: string; cell: (d: (typeof pieces)[number]) => ReactNode }> = [
    { label: 'Categoria', cell: (d) => findComponentCategory(d.category)?.name ?? d.category },
    { label: 'Nome no código', cell: (d) => <code className="font-mono text-xs text-fg">{`<${findComponentMeta(d.id)?.techName ?? d.term ?? d.name} />`}</code> },
    {
      label: 'Propriedades',
      cell: (d) => {
        const keys = Object.keys(d.controls ?? {})
        return (
          <div className="flex flex-col gap-1.5">
            <span className="tabular-nums">{keys.length}</span>
            {listOrDash(keys, true, 'Nenhuma')}
          </div>
        )
      },
    },
    { label: 'Variações', cell: (d) => listOrDash(d.variants.map((v) => v.name), false, 'Nenhuma') },
    { label: 'Estados', cell: (d) => listOrDash((d.states ?? []).map((s) => s.name)) },
    { label: 'Arquivos', cell: (d) => listOrDash(d.files.map((f) => f.name), true) },
    {
      label: 'Pacotes além do React',
      cell: (d) => {
        const list = deps(d.id)
        return report.results[`component:${d.id}`] ? (list.length ? listOrDash(list, true) : <span className="text-fg-subtle">Nenhum</span>) : <span className="text-fg-subtle">Sem validação</span>
      },
    },
    {
      label: 'HTML puro',
      cell: (d) => {
        const pair = componentToKit[d.id]
        const item = pair && getKitItem(pair.kit)
        return item ? (
          <Link to="/kit/$kitId" params={{ kitId: item.id }} className="text-primary-emphasis underline underline-offset-2">
            Equivalente no Orthos UI: {item.name}
          </Link>
        ) : (
          <span className="text-fg-subtle">Só React</span>
        )
      },
    },
    {
      label: 'Teclado e leitores de tela',
      cell: (d) =>
        d.a11y?.length ? (
          <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-xs">
            {d.a11y.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        ) : (
          <span className="text-fg-subtle">Segue o padrão do elemento nativo</span>
        ),
    },
    {
      label: 'Validação fora do THOTH',
      cell: (d) => {
        const v = report.results[`component:${d.id}`]?.react
        return v ? STATUS_LABEL[v.status] : <span className="text-fg-subtle">Ainda não validado</span>
      },
    },
  ]
  return (
    <section aria-labelledby="compare-data" className="mt-10">
      <SectionHeader id="compare-data" title="Lado a lado, em dados" />
      {/* Wide on purpose: on a phone the table scrolls sideways inside its own box, never the page. */}
      <div tabIndex={0} role="region" aria-labelledby="compare-data" className="overflow-x-auto rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-ring">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-background-subtle">
              <th scope="col" className="w-44 px-3 py-2.5 text-xs font-medium text-fg-subtle">
                <span className="sr-only">Característica</span>
              </th>
              {pieces.map((d) => (
                <th key={d.id} scope="col" className="px-3 py-2.5 font-medium text-fg">
                  {d.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border last:border-0">
                <th scope="row" className="px-3 py-2.5 align-top text-xs font-medium text-fg-subtle">
                  {r.label}
                </th>
                {pieces.map((d) => (
                  <td key={d.id} className="px-3 py-2.5 align-top text-fg-muted">
                    {r.cell(d)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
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
