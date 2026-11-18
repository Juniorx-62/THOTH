import { useEffect, useState, type RefObject } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, ArrowDown01Icon, CheckmarkCircle02Icon, CrosshairIcon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import { Tooltip } from '~/components/ui'
import { cn } from '~/lib/utils'
import { auditElement, type A11yIssue } from '~/lib/a11y-check'

/**
 * Live accessibility report for a preview: re-runs whenever the preview's DOM
 * changes (props, state, open menus inside the canvas).
 */
export function A11yReport({ root, className }: { root: RefObject<HTMLElement | null>; className?: string }) {
  const [issues, setIssues] = useState<A11yIssue[] | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    let t: ReturnType<typeof setTimeout> | undefined
    const run = () => {
      clearTimeout(t)
      t = setTimeout(() => setIssues(auditElement(el)), 350)
    }
    run()
    const mo = new MutationObserver(run)
    mo.observe(el, { subtree: true, childList: true, attributes: true, characterData: true })
    return () => {
      clearTimeout(t)
      mo.disconnect()
    }
  }, [root])

  const show = (node: Element) => {
    const el = node as HTMLElement
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    const prev = el.style.outline
    el.style.outline = '2px solid var(--color-warning)'
    el.style.outlineOffset = '2px'
    setTimeout(() => {
      el.style.outline = prev
      el.style.outlineOffset = ''
    }, 1800)
  }

  if (!issues) return null
  const errors = issues.filter((i) => i.severity === 'error').length
  const ok = issues.length === 0

  return (
    <div className={cn('rounded-lg border border-border bg-background-subtle text-sm', className)}>
      <div className="flex items-center gap-2 px-3 py-2">
        {ok ? <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-success" aria-hidden /> : <HugeiconsIcon icon={Alert02Icon} className={cn('size-4 shrink-0', errors ? 'text-error' : 'text-warning')} aria-hidden />}
        <p className="min-w-0 flex-1 text-fg-muted" aria-live="polite">
          <strong className="font-medium text-fg">Acessibilidade:</strong>{' '}
          {ok ? 'nenhum problema nas verificações automáticas.' : `${issues.length} ${issues.length === 1 ? 'ponto para revisar' : 'pontos para revisar'}.`}
        </p>
        <Tooltip content="Confere nomes de botões, rótulos de campos, texto alternativo de imagens, foco e ids repetidos. Não substitui um teste com leitor de tela.">
          <button type="button" aria-label="O que é verificado" className="grid size-6 place-items-center rounded text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
            <HugeiconsIcon icon={InformationCircleIcon} className="size-3.5" aria-hidden />
          </button>
        </Tooltip>
        {!ok && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            {open ? 'Esconder' : 'Ver'} <HugeiconsIcon icon={ArrowDown01Icon} className={cn('size-3.5 transition-transform', open && 'rotate-180')} aria-hidden />
          </button>
        )}
      </div>
      {open && !ok && (
        <ul className="flex flex-col divide-y divide-border border-t border-border">
          {issues.map((i) => (
            <li key={i.id} className="flex items-start gap-3 px-3 py-2.5">
              <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', i.severity === 'error' ? 'bg-error' : 'bg-warning')} aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium text-fg">
                  {i.rule}
                  <span className="sr-only">{i.severity === 'error' ? ' (erro)' : ' (aviso)'}</span>
                </span>
                <span className="text-xs text-fg-muted">{i.help}</span>
                <code translate="no" className="truncate font-mono text-2xs text-fg-subtle">
                  {i.element}
                </code>
              </div>
              <button
                type="button"
                onClick={() => show(i.node)}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HugeiconsIcon icon={CrosshairIcon} className="size-3.5" aria-hidden /> Mostrar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
