/**
 * "Como escolher": the topic's criterion as a short list, one rule per line, so the eye finds the case that
 * matches before reading the cards. Criteria are written as clauses joined by ";" (src/catalog/ideas.ts);
 * a single sentence stays a paragraph. A thin lemon rule (dark olive on the light theme, where lemon would vanish) marks it, without the weight of a tinted box.
 */
export function ChoiceGuide({ criterion }: { criterion: string }) {
  const rules = criterion
    .replace(/\.$/, '')
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean)
  return (
    <section aria-labelledby="ideias-como-escolher" className="mb-12 max-w-3xl border-l-2 border-primary-emphasis pl-4 sm:pl-5">
      <h2 id="ideias-como-escolher" className="mb-2 text-sm font-medium text-fg-subtle">
        Como escolher
      </h2>
      {rules.length > 1 ? (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {rules.map((r) => (
            <li key={r} className="text-base text-fg text-pretty first-letter:uppercase">
              {r}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-fg text-pretty">{criterion}</p>
      )}
    </section>
  )
}
