import { textGuides } from './text-guides'

export function TextGuide({ id }: { id: string }) {
  const sections = textGuides[id] ?? []
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      {sections.map((s) => (
        <section key={s.title} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-tight text-fg">{s.title}</h2>
          {s.paragraphs?.map((p) => (
            <p key={p} className="text-base text-fg-muted">{p}</p>
          ))}
          {s.items && (
            <ul className="flex list-disc flex-col gap-2 pl-5 text-base text-fg-muted marker:text-fg-subtle">
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
          {s.code && (
            <pre className="overflow-x-auto rounded-lg border border-border bg-surface p-3 text-sm text-fg">
              <code>{s.code}</code>
            </pre>
          )}
        </section>
      ))}
    </div>
  )
}
