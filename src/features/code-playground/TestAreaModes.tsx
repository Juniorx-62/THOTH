import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { SlidersHorizontalIcon, SourceCodeIcon } from '@hugeicons/core-free-icons'
import { cn } from '~/lib/utils'

export type TestAreaMode = 'props' | 'code'

/** A component and the props changed in Propriedades: what travels between the two modes. */
export interface TestAreaTarget {
  id: string
  props?: Record<string, unknown>
}

/** Same props whatever the key order (the URL and the defaults list them differently). */
export const sameProps = (a?: Record<string, unknown>, b?: Record<string, unknown>) => {
  const key = (p?: Record<string, unknown>) => JSON.stringify(Object.entries(p ?? {}).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)))
  return key(a) === key(b)
}

const ITEM =
  'inline-flex h-control-sm flex-1 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring sm:flex-none [&_svg]:size-3.5 [&_svg]:shrink-0'
const ON = 'border-border-strong bg-surface-elevated text-fg shadow-xs'
const OFF = 'border-transparent text-fg-muted hover:text-fg'

const propsLabel = (
  <>
    <HugeiconsIcon icon={SlidersHorizontalIcon} aria-hidden />
    Propriedades
  </>
)
const codeLabel = (
  <>
    <HugeiconsIcon icon={SourceCodeIcon} aria-hidden />
    Editor de código
  </>
)

/**
 * The Área de testes is one screen with two modes: Propriedades (/playground/<id>) and Editor de
 * código (/code). The switch opens each toolbar, so it stays in the same corner when the mode
 * changes. Going to the editor carries the component and its props; coming back reopens them.
 *
 * - `target`: in Propriedades, the component on screen; in the editor, the component the project
 *   came from (none for a project written from scratch).
 * - `resume`: in Propriedades, the editor already holds this exact component and props, so the
 *   link reopens that project (and its edits) instead of loading the component again.
 */
export function TestAreaModes({ active, target, resume = false }: { active: TestAreaMode; target?: TestAreaTarget; resume?: boolean }) {
  return (
    <nav aria-label="Modo da Área de testes" className="flex w-full gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5 sm:w-auto">
      {active === 'props' ? (
        <span aria-current="page" className={cn(ITEM, ON)}>
          {propsLabel}
        </span>
      ) : target ? (
        <Link to="/playground/$componentId" params={{ componentId: target.id }} search={{ props: target.props }} className={cn(ITEM, OFF)}>
          {propsLabel}
        </Link>
      ) : (
        <Link to="/playground" className={cn(ITEM, OFF)}>
          {propsLabel}
        </Link>
      )}
      {active === 'code' ? (
        <span aria-current="page" className={cn(ITEM, ON)}>
          {codeLabel}
        </span>
      ) : (
        <Link to="/code" search={resume || !target ? {} : { component: target.id, props: target.props }} className={cn(ITEM, OFF)}>
          {codeLabel}
        </Link>
      )}
    </nav>
  )
}
