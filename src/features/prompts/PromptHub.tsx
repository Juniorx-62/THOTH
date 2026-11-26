import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Badge } from '~/components/ui'
import { deletePromptVersion, savePromptVersion, usePromptVersions } from '~/data/stores/prompt-versions'
import { cn } from '~/lib/utils'
import { fillPrompt, promptCategories, promptTemplates, type PromptLevel } from './templates'

const levelTone: Record<PromptLevel, 'outline' | 'info' | 'success'> = { cadastrado: 'outline', testado: 'info', validado: 'success' }
const levelHint: Record<PromptLevel, string> = {
  cadastrado: 'Escrito e listado aqui; ainda não foi executado com um modelo.',
  testado: 'Executado com um modelo e o resultado conferido.',
  validado: 'Uma pessoa aprovou o resultado.',
}
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const field =
  'w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30'

export function PromptHub({ id, q }: { id: string; q: string }) {
  const navigate = useNavigate({ from: '/prompts' })
  const { data } = usePromptVersions()
  const current = promptTemplates.find((t) => t.id === id) ?? promptTemplates[0]!
  const [values, setValues] = useState<Record<string, string>>({})
  const [name, setName] = useState('')
  const [note, setNote] = useState('')

  const list = useMemo(() => {
    const terms = plain(q).split(/\s+/).filter(Boolean)
    return promptTemplates.filter((t) => terms.every((w) => plain(`${t.title} ${t.description} ${t.category}`).includes(w)))
  }, [q])
  const text = fillPrompt(current, values)
  const versions = data.byTemplate[current.id] ?? []

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setNote('Prompt copiado.')
    } catch {
      setNote('Não foi possível copiar. Selecione o texto e copie à mão.')
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => navigate({ search: (s) => ({ ...s, q: e.target.value }), replace: true })}
          aria-label="Buscar modelo de prompt"
          placeholder="Buscar modelo…"
          className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
        <nav aria-label="Modelos de prompt" className="flex flex-col gap-4">
          {promptCategories.map((cat) => {
            const items = list.filter((t) => t.category === cat)
            if (!items.length) return null
            return (
              <div key={cat}>
                <h2 className="inscription mb-1.5 text-fg-subtle">{cat}</h2>
                <ul className="flex flex-col gap-1">
                  {items.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        aria-current={t.id === current.id ? 'true' : undefined}
                        onClick={() => {
                          setValues({})
                          setNote('')
                          navigate({ search: (s) => ({ ...s, id: t.id }), replace: true })
                        }}
                        className={cn(
                          'flex w-full flex-col gap-0.5 rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring',
                          t.id === current.id ? 'border-primary/60 bg-primary/8' : 'border-border bg-surface hover:border-border-strong',
                        )}
                      >
                        <span className="text-sm font-medium text-fg">{t.title}</span>
                        <span className="line-clamp-2 text-xs text-fg-muted">{t.description}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          {list.length === 0 && <p className="text-sm text-fg-muted">Nenhum modelo com essa busca.</p>}
        </nav>
      </div>

      <section aria-labelledby="prompt-h" className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="prompt-h" className="font-display text-xl text-fg">
            {current.title}
          </h2>
          <span title={levelHint[current.level]} className="inline-flex">
            <Badge tone={levelTone[current.level]}>{current.level[0]!.toUpperCase() + current.level.slice(1)}</Badge>
          </span>
        </div>
        <p className="text-sm text-fg-muted">{current.description}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {current.variables.map((v) => (
            <label key={v.key} className={cn('flex flex-col gap-1', v.long && 'sm:col-span-2')}>
              <span className="text-xs font-medium text-fg">{v.label}</span>
              {v.long ? (
                <textarea rows={4} value={values[v.key] ?? ''} placeholder={v.placeholder} onChange={(e) => setValues((s) => ({ ...s, [v.key]: e.target.value }))} className={field} />
              ) : (
                <input value={values[v.key] ?? ''} placeholder={v.placeholder} onChange={(e) => setValues((s) => ({ ...s, [v.key]: e.target.value }))} className={cn(field, 'h-10')} />
              )}
            </label>
          ))}
        </div>

        <div>
          <h3 className="mb-1.5 text-sm font-semibold text-fg">Prompt pronto</h3>
          <pre tabIndex={0} aria-label="Prévia do prompt" className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-fg">
            {text}
          </pre>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={copy} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Copiar prompt
          </button>
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nome da versão" placeholder="Nome da versão" className={cn(field, 'h-10 w-48')} />
          <button
            type="button"
            onClick={() => {
              savePromptVersion(current.id, name, values)
              setName('')
              setNote('Versão salva neste navegador.')
            }}
            className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            Salvar versão
          </button>
        </div>
        <p aria-live="polite" className="min-h-5 text-xs text-fg-subtle">
          {note}
        </p>

        <div>
          <h3 className="mb-1.5 text-sm font-semibold text-fg">Versões salvas</h3>
          {versions.length === 0 ? (
            <p className="text-sm text-fg-muted">Nenhuma versão salva deste modelo. Preencha os campos e use “Salvar versão”.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {versions.map((v) => (
                <li key={v.id} className="flex items-center gap-2 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-fg">{v.name}</p>
                    <p className="text-xs text-fg-subtle">{new Date(v.savedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                  </div>
                  <button type="button" onClick={() => { setValues(v.values); setNote(`Versão “${v.name}” carregada.`) }} className="rounded-md px-2 py-1 text-xs font-medium text-primary-emphasis hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
                    Carregar
                  </button>
                  <button type="button" aria-label={`Apagar a versão ${v.name}`} onClick={() => deletePromptVersion(current.id, v.id)} className="rounded-md px-2 py-1 text-xs font-medium text-fg-subtle hover:bg-muted hover:text-error focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
                    Apagar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
