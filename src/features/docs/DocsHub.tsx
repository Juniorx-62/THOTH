import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { cn } from '~/lib/utils'
import { MarkdownLite } from './markdown-lite'
import index from './docs-index.json'

interface DocEntry {
  path: string
  title: string
  summary: string
  group: string
}
const docs = index as DocEntry[]
const groups = [...new Set(docs.map((d) => d.group))]

const loaders = {
  ...import.meta.glob('/docs/**/*.md', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/{CLAUDE,RECOVERY}.md', { query: '?raw', import: 'default' }),
} as Record<string, () => Promise<string>>

/** Lowercase, no accents: "decisao" finds "Decisão". */
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function DocsHub({ q, group, doc }: { q: string; group: string; doc: string }) {
  const navigate = useNavigate({ from: '/docs' })
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')
  const open = docs.find((d) => d.path === doc)

  const list = useMemo(() => {
    const terms = plain(q).split(/\s+/).filter(Boolean)
    return docs.filter((d) => (!group || d.group === group) && terms.every((t) => plain(`${d.title} ${d.summary} ${d.path} ${d.group}`).includes(t)))
  }, [q, group])

  useEffect(() => {
    if (!open) return
    const load = loaders[`/${open.path}`]
    if (!load) return setState('error')
    let alive = true
    setState('loading')
    load().then(
      (t) => alive && (setText(t), setState('idle')),
      () => alive && setState('error'),
    )
    return () => {
      alive = false
    }
  }, [open])

  const set = (patch: Partial<{ q: string; group: string; doc: string }>) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true })
  const chip = (active: boolean) =>
    cn(
      'inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11',
      active ? 'border-primary/60 bg-primary/12 text-primary-emphasis' : 'border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg',
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => set({ q: e.target.value })}
          aria-label="Buscar na documentação"
          placeholder="Buscar por título, assunto ou arquivo…"
          className="h-11 w-full max-w-xl rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por grupo">
          <button type="button" aria-pressed={!group} className={chip(!group)} onClick={() => set({ group: '' })}>
            Todos
          </button>
          {groups.map((g) => (
            <button key={g} type="button" aria-pressed={group === g} className={chip(group === g)} onClick={() => set({ group: group === g ? '' : g })}>
              {g}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-xs text-fg-subtle">
          {list.length} {list.length === 1 ? 'documento' : 'documentos'}
          {q || group ? ` de ${docs.length}` : ''}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <ul className="flex max-h-[70vh] min-w-0 flex-col divide-y divide-border overflow-y-auto rounded-xl border border-border bg-surface">
          {list.map((d) => (
            <li key={d.path}>
              <button
                type="button"
                aria-current={d.path === doc ? 'true' : undefined}
                onClick={() => set({ doc: d.path })}
                className={cn('flex w-full flex-col gap-0.5 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring', d.path === doc ? 'bg-primary/8' : 'hover:bg-muted')}
              >
                <span className="text-sm font-medium text-fg">{d.title}</span>
                {d.summary && <span className="line-clamp-2 text-xs text-fg-muted">{d.summary}</span>}
                <span className="mt-0.5 text-xs text-fg-subtle">
                  {d.group} · <code className="font-mono">{d.path}</code>
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="px-4 py-6 text-sm text-fg-muted">Nenhum documento encontrado. Tente outra palavra ou limpe o filtro.</li>}
        </ul>

        <article aria-label="Documento aberto" className="min-w-0 rounded-xl border border-border bg-surface p-5">
          {!open ? (
            <p className="text-sm text-fg-muted">Escolha um documento na lista para ler aqui.</p>
          ) : state === 'loading' ? (
            <p className="text-sm text-fg-muted">Abrindo {open.title}…</p>
          ) : state === 'error' ? (
            <p role="alert" className="text-sm text-error">Não foi possível abrir {open.path}.</p>
          ) : (
            <>
              <p className="mb-3 text-xs text-fg-subtle">
                <code className="font-mono">{open.path}</code>
              </p>
              <MarkdownLite source={text} />
            </>
          )}
        </article>
      </div>
    </div>
  )
}
