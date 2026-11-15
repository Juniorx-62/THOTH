import { Star } from 'lucide-react'
import { Button, Tooltip, useToast } from '~/components/ui'
import { toggleFavorite, useIsFavorite } from '~/data/stores/favorites'
import type { ItemKind } from '~/data/types'
import { useHotkeys } from '~/lib/hotkeys'
import { cn } from '~/lib/utils'

interface FavoriteButtonProps {
  kind: ItemKind
  id: string
  name: string
  /** Show the label next to the star. */
  withLabel?: boolean
  /** Bind the "f" shortcut (detail pages only). */
  hotkey?: boolean
  className?: string
}

export function FavoriteButton({ kind, id, name, withLabel, hotkey, className }: FavoriteButtonProps) {
  const active = useIsFavorite(kind, id)
  const { toast } = useToast()
  const toggle = () => {
    const now = toggleFavorite(kind, id)
    toast({ title: now ? 'Adicionado aos favoritos' : 'Removido dos favoritos', description: name, variant: now ? 'success' : 'neutral', duration: 2500 })
  }
  useHotkeys({ f: toggle }, { enabled: !!hotkey })

  const icon = <Star className={cn('transition-colors', active && 'fill-accent text-accent')} />
  const label = active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'

  if (withLabel)
    return (
      <Button variant="secondary" aria-pressed={active} onClick={toggle} leftIcon={icon} className={className}>
        {active ? 'Nos favoritos' : 'Favoritar'}
      </Button>
    )
  return (
    <Tooltip content={label} shortcut={hotkey ? 'F' : undefined}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`${label}: ${name}`}
        aria-pressed={active}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          toggle()
        }}
        className={className}
      >
        {icon}
      </Button>
    </Tooltip>
  )
}
