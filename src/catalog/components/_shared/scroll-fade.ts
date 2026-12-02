import { useEffect, useState, type RefObject } from 'react'

/**
 * Regra única para fileiras que rolam de lado (abas, controles segmentados): a borda por onde o
 * conteúdo continua esmaece, como dica de que dá para arrastar. Devolve o `style` com a máscara.
 */
export function useScrollFade(ref: RefObject<HTMLElement | null>, dependency?: unknown) {
  const [overflow, setOverflow] = useState({ start: false, end: false })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth
      // Folga de alguns px: telas com zoom ou alta densidade param em valores fracionados.
      const start = el.scrollLeft > 4
      const end = el.scrollLeft < max - 4
      setOverflow((o) => (o.start === start && o.end === end ? o : { start, end }))
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [ref, dependency])
  const mask =
    overflow.start || overflow.end
      ? `linear-gradient(to right, ${overflow.start ? 'transparent, #000 24px' : '#000, #000 24px'}, #000 calc(100% - 24px), ${overflow.end ? 'transparent' : '#000'})`
      : undefined
  return { overflow, style: { maskImage: mask, WebkitMaskImage: mask } }
}
