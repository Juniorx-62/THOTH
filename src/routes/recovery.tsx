import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge } from '~/components/ui'
import { archivedPieces } from '~/features/recovery/archive-index.generated'
import { commitInfo, statusTone } from '~/features/recovery/status'
import { privateHead } from '~/features/seo/page-heads'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/recovery')({
  head: () => privateHead('Recuperados: peças removidas do catálogo', '/recovery', 'Peças que saíram do catálogo e continuam guardadas no Git como referência histórica.'),
  staticData: { crumb: 'Recuperados', trail: [{ label: 'Ferramentas' }] },
  component: RecoveryPage,
})

const groups = ['Todos', ...Array.from(new Set(archivedPieces.map((p) => p.group))).sort()]

function RecoveryPage() {
  const [group, setGroup] = useState('Todos')
  const [q, setQ] = useState('')
  const list = useMemo(
    () => archivedPieces.filter((p) => (group === 'Todos' || p.group === group) && p.name.toLowerCase().includes(q.trim().toLowerCase())),
    [group, q],
  )
  return (
    <Page>
      <PageHeader
        eyebrow="Memória técnica"
        title="Recuperados"
        description="Peças que saíram do catálogo. O código fica no Git e em archive/, fora do app: aqui estão só o histórico e como trazê-las de volta. Nenhuma é recomendada para novos projetos."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar peça…"
          aria-label="Buscar peça arquivada"
          className="h-9 min-w-48 rounded-md border border-border-strong bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-2 focus-visible:outline-ring"
        />
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={g === group}
            onClick={() => setGroup(g)}
            className={cn('h-9 rounded-md border px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring', g === group ? 'border-primary bg-primary/14 text-primary-emphasis' : 'border-border text-fg-muted hover:bg-muted')}
          >
            {g}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-fg-muted" role="status">{list.length} de {archivedPieces.length} peças</p>
      {list.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface p-6 text-center text-fg-muted">Nenhuma peça com esse nome. Limpe a busca ou escolha outro grupo.</p>
      ) : (
        <ul className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const info = commitInfo[p.commit]
            return (
              <li key={p.id} className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-fg">{p.name}</h2>
                  {info && <Badge tone={statusTone[info.status]}>{info.status}</Badge>}
                </div>
                <p className="text-xs text-fg-muted">{p.group} · removida em {p.date.split('-').reverse().join('/')}</p>
                {info && <p className="text-sm text-fg-muted">{info.reason}</p>}
                {info && <p className="text-xs text-fg-subtle">Decisão: {info.decision}</p>}
                <code className="mt-auto block max-w-full overflow-x-auto rounded-md bg-muted px-2 py-1.5 text-xs text-fg-muted">git show {p.commit}^:src/catalog/{p.path.replace(/^src\/catalog\//, '')}</code>
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}
