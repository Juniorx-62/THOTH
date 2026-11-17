import type { ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon, Delete02Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'
import { findReferenceCategory } from '~/catalog/categories'
import { Button, CopyButton, Drawer, buttonClasses } from '~/components/ui'
import type { Reference } from '~/data/types'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { useHotkeys } from '~/lib/hotkeys'
import { cn, formatDate, hostname } from '~/lib/utils'
import type { ReferenceActions } from './ReferenceCard'
import { ReferenceCover } from './ReferenceCover'

interface ReferenceDrawerProps {
  reference: Reference | null
  /** "3 de 12": where it sits in the board as filtered. */
  position?: string
  onClose: () => void
  onPrevious?: () => void
  onNext?: () => void
  actions: ReferenceActions
  /** Show the board filtered by this tag (the panel closes). */
  onTag: (tag: string) => void
}

/**
 * The reference, in full, beside the board. ↑ ↓ in the header (or J and K, as
 * on the item pages) step through the board in its current order and filters,
 * so a search can be reviewed one reference at a time.
 */
export function ReferenceDrawer({ reference: r, position, onClose, onPrevious, onNext, actions, onTag }: ReferenceDrawerProps) {
  useHotkeys({ j: () => onNext?.(), k: () => onPrevious?.() }, { enabled: !!r })
  const category = r ? findReferenceCategory(r.category) : undefined
  const edited = r && r.updatedAt.slice(0, 10) !== r.createdAt.slice(0, 10)

  return (
    <Drawer
      open={!!r}
      onOpenChange={(open) => !open && onClose()}
      title={r?.title ?? 'Referência'}
      description={r ? hostname(r.url) : undefined}
      onPrevious={onPrevious}
      onNext={onNext}
      position={position}
      footer={
        r && (
          <>
            <Button variant="destructive" leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />} onClick={() => actions.remove(r.id)} className="mr-auto">
              Excluir
            </Button>
            <Button variant="secondary" leftIcon={<HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />} onClick={() => actions.edit(r.id)}>
              Editar
            </Button>
            <a href={r.url} target="_blank" rel="noreferrer noopener" className={buttonClasses('primary', 'md')}>
              Abrir o site <HugeiconsIcon icon={ArrowUpRight01Icon} aria-hidden />
            </a>
          </>
        )
      }
    >
      {r && (
        <div className="flex flex-col gap-5 p-5">
          <a href={r.url} target="_blank" rel="noreferrer noopener" aria-label={`Abrir ${hostname(r.url)} em outra aba`} className="block rounded-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
            <ReferenceCover reference={r} className="aspect-[16/10] w-full rounded-lg border border-border" />
          </a>

          <div className="flex items-center gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
              {category?.icon && <HugeiconsIcon icon={category.icon} aria-hidden className="size-4 shrink-0 text-fg-subtle" />}
              <span className="truncate">{category?.name ?? 'Outros'}</span>
            </span>
            <FavoriteButton kind="reference" id={r.id} name={r.title} withLabel className="ml-auto" />
          </div>

          <Section title="Endereço">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background-subtle py-1 pr-1 pl-3">
              <a href={r.url} target="_blank" rel="noreferrer noopener" translate="no" className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted hover:text-fg hover:underline">
                {r.url}
              </a>
              <CopyButton size="sm" value={r.url} label="Copiar o link" />
            </div>
          </Section>

          {r.description && (
            <Section title="Descrição">
              <p className="text-sm text-fg">{r.description}</p>
            </Section>
          )}

          <Section title="Anotações">
            <p className={cn('text-sm whitespace-pre-wrap', r.notes ? 'text-fg' : 'text-fg-subtle')}>
              {r.notes || 'Nenhuma anotação ainda. Em Editar, anote o que aproveitar e o que evitar.'}
            </p>
          </Section>

          {r.tags.length > 0 && (
            <Section title="Etiquetas">
              <div className="flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onTag(t)}
                    aria-label={`Ver as referências com a etiqueta ${t}`}
                    className="inline-flex h-6 items-center rounded-md bg-muted px-2 text-xs text-fg-muted transition-colors duration-150 hover:bg-muted/70 hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Section>
          )}

          <p className="text-xs text-fg-subtle">
            Salva em {formatDate(r.createdAt)}
            {edited && ` · editada em ${formatDate(r.updatedAt)}`}
            {r.seeded && ' · referência de exemplo'}
          </p>
        </div>
      )}
    </Drawer>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="inscription text-fg-subtle">{title}</h3>
      {children}
    </section>
  )
}
