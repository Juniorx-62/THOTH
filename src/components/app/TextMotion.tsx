import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { useReducedMotionPreference } from '~/components/app/preferences'
import { useHydrated } from '~/lib/use-hydrated'

/** Frase que entra palavra por palavra. O texto fica inteiro no HTML do servidor; a animação é só CSS (effects.css). */
export function WordReveal({ text, shimmerLast }: { text: string; shimmerLast?: boolean }) {
  const words = text.split(' ')
  return (
    <span className="word-reveal">
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span style={{ '--i': i } as CSSProperties} className={shimmerLast && i === words.length - 1 ? 'text-shimmer' : undefined}>
            {w}
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  )
}

/**
 * Alterna entre termos. Todos ficam no DOM (o leitor de tela lê só o primeiro e o resto é aria-hidden);
 * sem JavaScript, ou com movimento reduzido, fica o primeiro.
 */
export function Rotator({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const hydrated = useHydrated()
  const reduced = useReducedMotionPreference()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!hydrated || reduced || words.length < 2) return
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval)
    return () => clearInterval(id)
  }, [hydrated, reduced, words.length, interval])
  return (
    <span className="rotator">
      {words.map((w, n) => (
        <span key={w} data-on={n === i ? '' : undefined} aria-hidden={n === 0 ? undefined : true}>
          {w}
        </span>
      ))}
    </span>
  )
}

/** Atualiza --mx e --my (posição do cursor dentro do elemento) sem re-renderizar. */
export function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
