import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { BulbIcon } from '@hugeicons/core-free-icons'
import { ideaTopics, type IdeaKind } from '~/catalog/ideas'

/** The "Ideias para…" topics that cite this piece: other ways to solve the same problem, and when to pick each. */
export function RelatedIdeas({ kind, id }: { kind: IdeaKind; id: string }) {
  const topics = ideaTopics.filter((t) => t.variations.some((v) => v.kind === kind && v.id === id))
  if (!topics.length) return null
  return (
    <aside aria-label="Ideias relacionadas" className="mt-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background-subtle px-4 py-3 text-sm">
      <HugeiconsIcon icon={BulbIcon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
      <span className="text-fg-muted">Outros jeitos de resolver, e quando usar cada um:</span>
      {topics.map((t) => (
        <Link key={t.id} to="/ideias/$topicId" params={{ topicId: t.id }} className="inline-flex min-h-6 items-center text-primary-emphasis underline underline-offset-2 pointer-coarse:min-h-11">
          Ideias para {t.title}
        </Link>
      ))}
    </aside>
  )
}
