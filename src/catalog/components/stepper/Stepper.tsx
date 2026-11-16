import type { ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface Step {
  title: ReactNode
  description?: ReactNode
  optional?: boolean
  /** Marks a step that failed validation. */
  error?: boolean
}

export interface StepperProps {
  steps: Step[]
  /** Index of the current step. `steps.length` means everything is done. */
  current: number
  orientation?: 'horizontal' | 'vertical'
  /** Lets people jump back to completed steps. */
  onStepClick?: (index: number) => void
  /** Accessible name of the list. */
  label?: string
  className?: string
}

type StepState = 'complete' | 'current' | 'upcoming' | 'error'

const stateOf = (step: Step, i: number, current: number): StepState =>
  step.error ? 'error' : i < current ? 'complete' : i === current ? 'current' : 'upcoming'

const markerStyle: Record<StepState, string> = {
  complete: 'border-primary bg-primary text-primary-fg',
  current: 'border-primary bg-primary/14 text-primary-emphasis',
  upcoming: 'border-border-strong bg-surface text-fg-subtle',
  error: 'border-error bg-error/14 text-error',
}

const stateLabel: Record<StepState, string> = {
  complete: 'concluída',
  current: 'etapa atual',
  upcoming: 'não iniciada',
  error: 'precisa de atenção',
}

/**
 * Progress through a multi-step flow. Horizontal steppers drop their
 * descriptions when their container gets narrow, so they never overflow.
 */
export function Stepper({ steps, current, orientation = 'horizontal', onStepClick, label = 'Progresso', className }: StepperProps) {
  const vertical = orientation === 'vertical'
  return (
    <nav aria-label={label} className={cx('@container w-full', className)}>
      <ol className={cx('flex', vertical ? 'flex-col' : 'items-start')}>
        {steps.map((step, i) => {
          const state = stateOf(step, i, current)
          const last = i === steps.length - 1
          const clickable = !!onStepClick && state === 'complete'
          const marker = (
            <span
              aria-hidden
              className={cx(
                'relative z-10 grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-200',
                markerStyle[state],
              )}
            >
              {state === 'complete' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5" strokeWidth={2.5} /> : state === 'error' ? <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" strokeWidth={2.5} /> : i + 1}
            </span>
          )
          const text = (
            <span className={cx('flex min-w-0 flex-col gap-0.5', !vertical && 'items-center text-center @max-md:sr-only')}>
              <span className={cx('text-sm font-medium', state === 'upcoming' ? 'text-fg-muted' : 'text-fg', state === 'error' && 'text-error')}>
                {step.title}
              </span>
              {step.optional && <span className="text-2xs text-fg-subtle">Opcional</span>}
              {step.description && (
                <span className={cx('text-xs text-fg-subtle', !vertical && '@max-2xl:hidden')}>{step.description}</span>
              )}
            </span>
          )
          const content = (
            <>
              {marker}
              {text}
              <span className="sr-only">, {stateLabel[state]}</span>
            </>
          )
          const itemClass = cx(
            'group flex rounded-md text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring',
            vertical ? 'items-start gap-3' : 'flex-col items-center gap-2',
          )
          return (
            <li
              key={i}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cx('relative flex', vertical ? (last ? '' : 'pb-6') : 'flex-1 justify-center')}
            >
              {/* Connector to the next step */}
              {!last && (
                <span
                  aria-hidden
                  className={cx(
                    'absolute transition-colors duration-300',
                    vertical ? 'top-8 bottom-1 left-3.5 w-px -translate-x-1/2' : 'top-3.5 right-[calc(-50%+1.25rem)] left-[calc(50%+1.25rem)] h-px',
                    i < current ? 'bg-primary' : 'bg-border-strong',
                  )}
                />
              )}
              {clickable ? (
                <button type="button" onClick={() => onStepClick(i)} className={cx(itemClass, 'cursor-pointer [&:hover_span]:text-fg')}>
                  {content}
                </button>
              ) : (
                <div className={itemClass}>{content}</div>
              )}
            </li>
          )
        })}
      </ol>
      {/* Narrow horizontal steppers keep only the markers; name the current step below them. */}
      {!vertical && steps[current] && (
        <p aria-hidden className="mt-3 hidden text-center text-sm @max-md:block">
          <span className="text-fg-subtle">
            Etapa {current + 1} de {steps.length} ·{' '}
          </span>
          <span className="font-medium text-fg">{steps[current].title}</span>
        </p>
      )}
    </nav>
  )
}
