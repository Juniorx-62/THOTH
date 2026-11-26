import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { DashboardSquare01Icon } from '@hugeicons/core-free-icons'
import { buttonClasses } from '~/components/ui'
import { addToBench, MAX_ITEMS, useBench } from '~/data/stores/bench'

/** Puts the component on the bench and says where it went; the count is a live message. */
export function AddToBenchButton({ id, name }: { id: string; name: string }) {
  const { data } = useBench()
  const [note, setNote] = useState('')
  const count = data.items.filter((i) => i.id === id).length
  const full = data.items.length >= MAX_ITEMS
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={full}
        className={buttonClasses('secondary', 'md')}
        onClick={() => setNote(addToBench(id) ? `${name} foi para a bancada.` : `A bancada aceita até ${MAX_ITEMS} peças.`)}
      >
        <HugeiconsIcon icon={DashboardSquare01Icon} className="size-4" aria-hidden />
        Adicionar à bancada{count > 0 ? ` (${count})` : ''}
      </button>
      <span aria-live="polite" className="sr-only">
        {note}
      </span>
      {note && !full && (
        <Link to="/bench" className="text-sm text-primary-emphasis hover:underline">
          Ver a bancada
        </Link>
      )}
    </span>
  )
}
