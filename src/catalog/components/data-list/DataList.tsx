import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type DataListTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export interface DataListItem {
  label: string
  /** Empty (null, undefined or '') shows a dash and is read as "Não informado". */
  value?: ReactNode
  /** Copy button: true copies the value when it is text; a string copies that text. */
  copy?: boolean | string
  /** Shows the value as a status badge in this tone. */
  status?: DataListTone
  /** Monospaced value, for codes, keys and ids. */
  mono?: boolean
  /** Short help under the label. */
  hint?: ReactNode
}

export interface DataListProps {
  items: DataListItem[]
  /** horizontal: label beside the value (it stacks in narrow spaces). vertical: label above the value. */
  orientation?: 'horizontal' | 'vertical'
  /** Columns in wide spaces. They drop to one as the space narrows. */
  columns?: 1 | 2 | 3
  size?: 'sm' | 'md'
  /** Lines between the rows. */
  dividers?: boolean
  /** What empty values show. */
  emptyText?: string
  /** What screen readers say for empty values. */
  emptyLabel?: string
  className?: string
}

const tones: Record<DataListTone, string> = {
  success: 'bg-success/14 text-success',
  warning: 'bg-warning/14 text-warning',
  error: 'bg-error/14 text-error',
  info: 'bg-info/14 text-info',
  neutral: 'bg-muted text-fg-muted',
}

const isEmpty = (v: ReactNode) => v === null || v === undefined || v === '' || v === false

function CopyValue({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      ok = false
    }
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 1600)
  }

  const Icon = status === 'copied' ? Tick02Icon : status === 'failed' ? Cancel01Icon : Copy01Icon
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copiar ${label}`}
      title={status === 'copied' ? 'Copiado' : `Copiar ${label}`}
      className={cx(
        'grid size-6 shrink-0 place-items-center rounded-md transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-ring',
        status === 'copied' ? 'text-success' : status === 'failed' ? 'text-error' : 'text-fg-subtle hover:bg-muted hover:text-fg',
      )}
    >
      <HugeiconsIcon icon={Icon} className="size-3.5" aria-hidden />
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? `${label} copiado` : status === 'failed' ? 'Não foi possível copiar. Copie o texto manualmente.' : ''}
      </span>
    </button>
  )
}

/**
 * Label and value pairs (a <dl>), for details of a customer, an order or a
 * setting. Side by side or stacked, in one to three columns, with copy
 * buttons, status badges and a dash for empty values. It follows the width
 * of its container, not of the window.
 */
export function DataList({
  items,
  orientation = 'horizontal',
  columns = 1,
  size = 'md',
  dividers = true,
  emptyText = '–',
  emptyLabel = 'Não informado',
  className,
}: DataListProps) {
  const horizontal = orientation === 'horizontal'
  const grid = columns === 3 ? '@lg:grid-cols-2 @2xl:grid-cols-3' : columns === 2 ? '@lg:grid-cols-2' : ''
  // Label beside the value only when each cell has room for both.
  const sideBySide =
    columns === 3
      ? '@5xl:grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)] @5xl:items-baseline @5xl:gap-4'
      : columns === 2
        ? '@3xl:grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)] @3xl:items-baseline @3xl:gap-4'
        : '@sm:grid-cols-[minmax(7rem,2fr)_minmax(0,3fr)] @sm:items-baseline @sm:gap-4'
  const pad = size === 'sm' ? 'py-2' : 'py-3'
  const text = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    // overflow-hidden + -mt-px hide the first row's top lines in every column count.
    <div className={cx('@container', dividers && 'overflow-hidden', className)}>
      <dl className={cx('grid grid-cols-1 gap-x-8', grid, dividers && '-mt-px')}>
        {items.map((item, i) => {
          const empty = isEmpty(item.value)
          const copyText = typeof item.copy === 'string' ? item.copy : item.copy && typeof item.value === 'string' ? item.value : null
          return (
            <div
              key={`${item.label}-${i}`}
              className={cx(
                'min-w-0',
                pad,
                dividers && 'border-t border-border',
                horizontal ? cx('grid gap-1', sideBySide) : 'flex flex-col gap-1',
              )}
            >
              <dt className={cx(text, 'text-fg-muted')}>
                {item.label}
                {item.hint && <span className="mt-0.5 block text-xs text-fg-subtle">{item.hint}</span>}
              </dt>
              <dd className={cx('flex min-w-0 items-center gap-1.5 text-fg', text)}>
                {empty ? (
                  <>
                    <span aria-hidden className="text-fg-subtle">
                      {emptyText}
                    </span>
                    <span className="sr-only">{emptyLabel}</span>
                  </>
                ) : item.status ? (
                  <span className={cx('inline-flex h-5 items-center gap-1.5 rounded-md px-1.5 text-xs font-medium', tones[item.status])}>
                    <span aria-hidden className="size-1.5 rounded-full bg-current" />
                    {item.value}
                  </span>
                ) : (
                  <span className={cx('min-w-0 break-words', item.mono && 'font-mono text-[0.95em] tracking-tight')}>{item.value}</span>
                )}
                {!empty && copyText && <CopyValue text={copyText} label={item.label} />}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
