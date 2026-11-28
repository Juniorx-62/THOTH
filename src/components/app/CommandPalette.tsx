import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  Add01Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  ComponentIcon,
  CornerDownLeftIcon,
  Folder01Icon,
  HistoryIcon,
  HtmlFile01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  Moon02Icon,
  Motion02Icon,
  Search01Icon,
  SourceCodeIcon,
  Sun03Icon,
} from '@hugeicons/core-free-icons'
import { Dialog, Kbd } from '~/components/ui'
import { useShell } from './shell-context'
import { allNavItems } from './navigation'
import { toggleTheme, useResolvedTheme } from './preferences'
import { useHistory } from '~/data/stores/history'
import { useReferences } from '~/data/stores/references'
import { catalogEntries, globalSearch, kindLabels, referenceEntries, type SearchEntry, type SearchKind } from '~/features/search/search-index'
import { normalize } from '~/lib/search'
import { cn } from '~/lib/utils'

const kindIcon: Record<SearchKind, IconSvgElement> = {
  page: ArrowRight02Icon,
  component: ComponentIcon,
  kit: HtmlFile01Icon,
  animation: Motion02Icon,
  layout: LayoutTemplateIcon,
  example: SourceCodeIcon,
  reference: Idea01Icon,
  category: Folder01Icon,
}

interface Command {
  key: string
  title: string
  icon: IconSvgElement
  run: () => void
  hint?: string
}

type Row = { type: 'entry'; entry: SearchEntry; group: string } | { type: 'command'; command: Command; group: string }

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, setShortcutsOpen } = useShell()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const { data: refs } = useReferences()
  const { data: history } = useHistory()
  const theme = useResolvedTheme()

  useEffect(() => {
    if (paletteOpen) {
      setQuery('')
      setActive(0)
    }
  }, [paletteOpen])

  const close = () => setPaletteOpen(false)
  const go = (to: string) => {
    close()
    router.history.push(to)
  }

  const commands: Command[] = useMemo(
    () => [
      {
        key: 'theme',
        title: theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro',
        icon: theme === 'dark' ? Sun03Icon : Moon02Icon,
        hint: 'T',
        run: () => {
          close()
          toggleTheme()
        },
      },
      { key: 'new-ref', title: 'Adicionar uma referência em Inspirações', icon: Add01Icon, run: () => go('/inspiration?new=1') },
      { key: 'new-snippet', title: 'Criar um trecho no Editor de código', icon: SourceCodeIcon, run: () => go('/code?new=1') },
      {
        key: 'shortcuts',
        title: 'Ver os atalhos de teclado',
        icon: CornerDownLeftIcon,
        hint: '?',
        run: () => {
          close()
          setShortcutsOpen(true)
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  )

  const rows: Row[] = useMemo(() => {
    const q = query.trim()
    if (!q) {
      const all = [...catalogEntries(), ...referenceEntries(refs.items)]
      const recent = history.entries
        .slice(0, 5)
        .map((h) => all.find((e) => e.key === `${h.kind}:${h.id}`))
        .filter((e): e is SearchEntry => !!e)
      return [
        ...recent.map((entry) => ({ type: 'entry' as const, entry, group: 'Recentes' })),
        ...allNavItems.map((n) => ({
          type: 'entry' as const,
          entry: all.find((e) => e.key === `page:${n.id}`)!,
          group: 'Ir para',
        })),
        ...commands.map((command) => ({ type: 'command' as const, command, group: 'Ações' })),
      ]
    }
    const results = globalSearch(q, refs.items).slice(0, 40)
    // Groups follow their best result (results come sorted by score): an exact page or screen
    // name ("Configurações", "Rodapés") is not buried under components that only mention it.
    const order: SearchKind[] = [...new Set(results.map((r) => r.kind))]
    const grouped = order.flatMap((kind) =>
      results
        .filter((r) => r.kind === kind)
        .slice(0, 7)
        .map((entry) => ({ type: 'entry' as const, entry, group: kindLabels[kind] })),
    )
    const cmd = commands
      .filter((c) => normalize(c.title).includes(normalize(q)))
      .map((command) => ({ type: 'command' as const, command, group: 'Ações' }))
    return [...grouped, ...cmd]
  }, [query, refs.items, history.entries, commands])

  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const runRow = (row: Row | undefined) => {
    if (!row) return
    if (row.type === 'command') row.command.run()
    else go(row.entry.to)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(rows.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runRow(rows[active])
    }
  }

  let lastGroup = ''

  return (
    <Dialog open={paletteOpen} onOpenChange={setPaletteOpen} title="Buscar no THOTH" hideHeader size="lg" className="self-start mt-[12dvh]">
      <div className="-mx-5 -my-4 flex max-h-[min(560px,70dvh)] flex-col">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
          <input
            data-autofocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Buscar componentes, animações, páginas…"
            aria-label="Buscar"
            role="combobox"
            aria-expanded
            aria-controls="palette-results"
            aria-activedescendant={rows[active] ? `palette-row-${active}` : undefined}
            className="h-13 min-w-0 flex-1 bg-transparent text-md text-fg outline-none placeholder:text-fg-subtle"
          />
          <button
            type="button"
            onClick={() => setPaletteOpen(false)}
            aria-label="Fechar a busca"
            className="-mr-1.5 grid min-h-8 min-w-8 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Kbd keys="Esc" className="pointer-coarse:hidden" />
            <HugeiconsIcon icon={Cancel01Icon} className="hidden size-4 pointer-coarse:block" aria-hidden />
          </button>
        </div>
        <div ref={listRef} id="palette-results" role="listbox" aria-label="Resultados" className="min-h-0 flex-1 overflow-y-auto p-2">
          {rows.length === 0 && (
            <div className="flex flex-col items-center gap-1 px-4 py-12 text-center">
              <p className="text-sm text-fg">Nada encontrado para “{query}”</p>
              {/* Three tries that always find something: a category, a Portuguese name, an English one. */}
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                <span className="text-xs text-fg-subtle">Tente</span>
                {['tabelas', 'botão', 'Tooltip'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQuery(t)}
                    className="rounded-full border border-border px-2 py-0.5 text-xs text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
          {rows.map((row, i) => {
            const showGroup = row.group !== lastGroup
            lastGroup = row.group
            const Icon = row.type === 'command' ? row.command.icon : row.group === 'Recentes' ? HistoryIcon : kindIcon[row.entry.kind]
            const title = row.type === 'command' ? row.command.title : row.entry.title
            const subtitle = row.type === 'command' ? null : row.entry.subtitle
            return (
              <div key={row.type === 'command' ? row.command.key : `${row.group}-${row.entry.key}`}>
                {showGroup && <div className="inscription px-2 pt-3 pb-1.5 text-fg-subtle first:pt-1">{row.group}</div>}
                <div
                  id={`palette-row-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === active}
                  onPointerMove={() => setActive(i)}
                  onClick={() => runRow(row)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm',
                    i === active ? 'bg-muted text-fg' : 'text-fg-muted',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-md border border-border bg-surface',
                      i === active && 'border-border-strong text-fg',
                    )}
                  >
                    <HugeiconsIcon icon={Icon} className="size-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-fg">{title}</span>
                  {subtitle && <span className="hidden shrink-0 truncate text-xs text-fg-subtle sm:block">{subtitle}</span>}
                  {row.type === 'command' && row.command.hint && <Kbd keys={row.command.hint} />}
                  {i === active && <HugeiconsIcon icon={CornerDownLeftIcon} className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />}
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-border bg-background-subtle/60 px-4 py-2 text-xs text-fg-subtle pointer-coarse:hidden">
          <span className="inline-flex items-center gap-1.5">
            <Kbd keys="↑" /> <Kbd keys="↓" /> navegar
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd keys="enter" /> abrir
          </span>
          <span className="ml-auto hidden sm:inline">Busca por nome, categoria, descrição e etiquetas</span>
        </div>
      </div>
    </Dialog>
  )
}
