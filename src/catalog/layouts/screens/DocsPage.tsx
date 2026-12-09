import { useId, useMemo, useState } from 'react'

/** Exemplo: documentação de uma API fictícia ("Órbita"). Dados só da demonstração. */
interface Section {
  id: string
  title: string
  text: string[]
  code?: { label: string; body: string }
  note?: string
}
interface Doc {
  id: string
  group: string
  title: string
  lead: string
  sections: Section[]
}

const docs: Doc[] = [
  {
    id: 'primeiros-passos',
    group: 'Comece aqui',
    title: 'Primeiros passos',
    lead: 'Em cinco minutos você cria uma chave, faz a primeira chamada e vê a resposta.',
    sections: [
      { id: 'chave', title: 'Crie uma chave', text: ['Abra Configurações, depois Chaves de API, e crie uma chave de teste. Ela só funciona no ambiente de testes e pode ser apagada quando quiser.'], note: 'A chave aparece uma única vez. Guarde-a num cofre de senhas.' },
      { id: 'primeira-chamada', title: 'Faça a primeira chamada', text: ['Envie uma requisição para listar os seus projetos. Troque a chave de exemplo pela sua.'], code: { label: 'Terminal', body: 'curl https://api.orbita.exemplo/v1/projetos \\\n  -H "Authorization: Bearer orb_teste_123"' } },
      { id: 'resposta', title: 'Leia a resposta', text: ['A resposta é um JSON com a lista em "dados" e, quando há mais páginas, o cursor em "proxima".'], code: { label: 'Resposta', body: '{\n  "dados": [{ "id": "prj_01", "nome": "Loja" }],\n  "proxima": null\n}' } },
    ],
  },
  {
    id: 'autenticacao',
    group: 'Comece aqui',
    title: 'Autenticação',
    lead: 'Toda chamada leva uma chave no cabeçalho Authorization.',
    sections: [
      { id: 'cabecalho', title: 'O cabeçalho', text: ['Use o esquema Bearer. Chaves de teste começam com orb_teste_ e chaves de produção com orb_prod_.'], code: { label: 'Cabeçalho', body: 'Authorization: Bearer orb_prod_abc123' } },
      { id: 'rotacao', title: 'Troque a chave sem parar nada', text: ['Crie a chave nova, publique-a no seu sistema e só então apague a antiga. As duas valem ao mesmo tempo.'], note: 'Troque a chave a cada 90 dias ou quando alguém sair da equipe.' },
    ],
  },
  {
    id: 'webhooks',
    group: 'Eventos',
    title: 'Webhooks',
    lead: 'Receba um aviso no seu sistema quando algo acontecer, em vez de ficar perguntando.',
    sections: [
      { id: 'cadastro', title: 'Cadastre o endereço', text: ['Informe uma URL com HTTPS. Respondemos aos eventos com até 5 tentativas, com espera crescente.'] },
      { id: 'assinatura', title: 'Confira a assinatura', text: ['Cada envio traz o cabeçalho Orbita-Assinatura. Calcule o HMAC do corpo com o seu segredo e compare antes de confiar no evento.'], code: { label: 'Node.js', body: 'const ok = crypto.timingSafeEqual(\n  Buffer.from(assinatura),\n  Buffer.from(calculada),\n)' } },
    ],
  },
  {
    id: 'limites',
    group: 'Eventos',
    title: 'Limites de uso',
    lead: 'Os limites protegem o serviço e são renovados a cada minuto.',
    sections: [
      { id: 'taxas', title: 'Chamadas por minuto', text: ['O plano gratuito aceita 60 chamadas por minuto; o plano Pro aceita 600. Passou disso, a resposta é 429.'] },
      { id: 'repetir', title: 'Como repetir com educação', text: ['Leia o cabeçalho Retry-After e espere esse tempo, em segundos, antes de tentar de novo.'], note: 'Repetir sem esperar só prolonga o bloqueio.' },
    ],
  },
]

export default function DocsPageLayout() {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(docs[0]!.id)
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const term = query.trim().toLowerCase()
  const visible = useMemo(() => docs.filter((d) => !term || `${d.title} ${d.lead}`.toLowerCase().includes(term)), [term])
  const groups = [...new Set(visible.map((d) => d.group))]
  const doc = docs.find((d) => d.id === current) ?? docs[0]!
  const index = docs.findIndex((d) => d.id === doc.id)
  const prev = docs[index - 1]
  const next = docs[index + 1]

  const go = (id: string) => {
    setCurrent(id)
    setMenuOpen(false)
  }
  const copy = (key: string, body: string) => {
    void navigator.clipboard?.writeText(body).then(() => {
      setCopied(key)
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800)
    })
  }

  const nav = (
    <nav aria-label="Documentação" className="flex flex-col gap-4">
      <div>
        <label htmlFor={searchId} className="sr-only">
          Buscar na documentação
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar…"
          className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
      </div>
      {groups.map((g) => (
        <div key={g}>
          <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">{g}</p>
          <ul className="flex flex-col">
            {visible
              .filter((d) => d.group === g)
              .map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    aria-current={d.id === doc.id ? 'page' : undefined}
                    onClick={() => go(d.id)}
                    className={`w-full rounded-md px-2 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring ${d.id === doc.id ? 'bg-primary/12 font-medium text-primary-emphasis' : 'text-fg-muted hover:bg-muted hover:text-fg'}`}
                  >
                    {d.title}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {visible.length === 0 && (
        <p role="status" className="px-2 text-sm text-fg-muted">
          Nenhuma página com “{query}”. Tente outra palavra.
        </p>
      )}
    </nav>
  )

  return (
    <div className="@container flex min-h-[max(34rem,100%)] w-full flex-col bg-background text-fg">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <p className="text-sm font-semibold">Órbita · Documentação</p>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="docs-menu"
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-md border border-border px-3 py-1.5 text-sm text-fg-muted focus-visible:outline-2 focus-visible:outline-ring @3xl:hidden"
        >
          Menu
        </button>
      </header>

      <div className="grid flex-1 @3xl:grid-cols-[14rem_minmax(0,1fr)] @5xl:grid-cols-[14rem_minmax(0,1fr)_12rem]">
        <aside id="docs-menu" className={`border-b border-border p-4 @3xl:block @3xl:border-r @3xl:border-b-0 ${menuOpen ? 'block' : 'hidden'}`}>
          {nav}
        </aside>

        <main className="min-w-0 p-4 @3xl:p-8">
          <article className="mx-auto flex max-w-2xl flex-col gap-6">
            <header className="flex flex-col gap-2">
              <p className="text-xs font-semibold tracking-wide text-fg-subtle uppercase">{doc.group}</p>
              <h1 className="font-display text-3xl text-fg">{doc.title}</h1>
              <p className="text-base text-fg-muted">{doc.lead}</p>
            </header>

            {doc.sections.map((s) => (
              <section key={s.id} id={`${doc.id}-${s.id}`} aria-labelledby={`${doc.id}-${s.id}-t`} className="flex scroll-mt-4 flex-col gap-3">
                <h2 id={`${doc.id}-${s.id}-t`} className="text-xl font-semibold text-fg">
                  {s.title}
                </h2>
                {s.text.map((t) => (
                  <p key={t} className="text-sm leading-relaxed text-fg-muted">
                    {t}
                  </p>
                ))}
                {s.code && (
                  <figure className="overflow-hidden rounded-lg border border-border">
                    <figcaption className="flex items-center justify-between gap-2 border-b border-border bg-muted/50 px-3 py-1.5 text-xs text-fg-muted">
                      {s.code.label}
                      <button
                        type="button"
                        onClick={() => copy(s.id, s.code!.body)}
                        className="rounded px-1.5 py-0.5 font-medium text-primary-emphasis hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {copied === s.id ? 'Copiado' : 'Copiar'}
                      </button>
                    </figcaption>
                    <pre tabIndex={0} className="overflow-x-auto bg-surface p-3 font-mono text-xs leading-relaxed text-fg">
                      {s.code.body}
                    </pre>
                  </figure>
                )}
                {s.note && (
                  <p className="rounded-lg border-l-2 border-primary bg-primary/8 px-3 py-2 text-sm text-fg">
                    <strong className="font-semibold">Atenção: </strong>
                    {s.note}
                  </p>
                )}
              </section>
            ))}

            <nav aria-label="Páginas vizinhas" className="mt-4 grid gap-2 border-t border-border pt-4 @xl:grid-cols-2">
              {prev ? (
                <button type="button" onClick={() => go(prev.id)} className="rounded-lg border border-border p-3 text-left hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="block text-xs text-fg-subtle">Anterior</span>
                  <span className="text-sm font-medium text-fg">{prev.title}</span>
                </button>
              ) : (
                <span />
              )}
              {next && (
                <button type="button" onClick={() => go(next.id)} className="rounded-lg border border-border p-3 text-right hover:border-border-strong focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="block text-xs text-fg-subtle">Próxima</span>
                  <span className="text-sm font-medium text-fg">{next.title}</span>
                </button>
              )}
            </nav>
          </article>
        </main>

        <aside aria-label="Nesta página" className="hidden border-l border-border p-4 @5xl:block">
          <p className="mb-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">Nesta página</p>
          <ul className="flex flex-col gap-1.5">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${doc.id}-${s.id}`} className="text-sm text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
