import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, ArrowDown01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface AccordionItem {
  id: string
  title: ReactNode
  content: ReactNode
  disabled?: boolean
}

export interface AccordionProps {
  items: AccordionItem[]
  /** Allow several sections open at once. */
  multiple?: boolean
  defaultOpen?: string[]
  variant?: 'separated' | 'bordered' | 'flush'
  icon?: 'chevron' | 'plus'
  className?: string
}

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  variant = 'bordered',
  icon = 'chevron',
  className,
}: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen)
  const base = useId()
  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]))

  return (
    <div
      className={cx(
        'flex flex-col',
        variant === 'bordered' && 'divide-y divide-border rounded-xl border border-border bg-surface',
        variant === 'separated' && 'gap-2',
        variant === 'flush' && 'divide-y divide-border',
        className,
      )}
    >
      {items.map((item) => {
        const isOpen = open.includes(item.id)
        const Icon = icon === 'plus' ? Add01Icon : ArrowDown01Icon
        return (
          <div
            key={item.id}
            className={cx(variant === 'separated' && 'rounded-xl border border-border bg-surface')}
          >
            <h3 className="m-0">
              <button
                type="button"
                id={`${base}-${item.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={`${base}-${item.id}-panel`}
                disabled={item.disabled}
                onClick={() => toggle(item.id)}
                className={cx(
                  'flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-fg transition-colors',
                  'outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40',
                  variant === 'flush' ? 'py-3' : 'rounded-xl px-4 py-3 hover:bg-muted/50',
                )}
              >
                {item.title}
                <HugeiconsIcon icon={Icon}
                  aria-hidden
                  className={cx(
                    'size-4 shrink-0 text-fg-subtle transition-transform duration-200 ease-emphasized',
                    isOpen && (icon === 'plus' ? 'rotate-45' : 'rotate-180'),
                  )}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${base}-${item.id}-panel`}
                  role="region"
                  aria-labelledby={`${base}-${item.id}-trigger`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className={cx('text-sm text-fg-muted', variant === 'flush' ? 'pb-3' : 'px-4 pb-4')}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
