/**
 * The invitation of a stage whose effect answers the pointer (cursor and hover
 * effects). Without it the stage opens still and the visitor has to guess that
 * moving the mouse does something, and on a phone there is no mouse to move.
 *
 *  - Until the visitor moves the pointer, a demonstration pointer wanders over
 *    the stage and sends the same pointer events a mouse would send.
 *  - A real mouse takes over at once; when it leaves, the demonstration resumes.
 *  - A finger on the stage is relayed as a mouse, so the effect follows it
 *    (touch screens have no cursor, but the effect can still be tried).
 */
import { useEffect, useRef, useState, type RefObject } from 'react'

const PATH = (t: number) => ({ x: 0.5 + 0.34 * Math.sin(t * 0.8), y: 0.5 + 0.3 * Math.sin(t * 1.25 + 1) })

function send(type: string, target: Element, x: number, y: number) {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, composed: true, pointerType: 'mouse', pointerId: 77, isPrimary: true, cancelable: false }))
}

export function StageInvite({ stage, active, touchHint, tap = false, tapHint = ['Clique no palco para experimentar', 'Toque no palco para experimentar'] }: { stage: RefObject<HTMLElement | null>; active: boolean; touchHint: string; tap?: boolean; tapHint?: [string, string] }) {
  const arrow = useRef<HTMLSpanElement>(null)
  const [demo, setDemo] = useState(true)
  const [coarse, setCoarse] = useState(false)
  const live = useRef({ user: false, resume: 0 })

  useEffect(() => setCoarse(window.matchMedia('(pointer: coarse)').matches), [])

  useEffect(() => {
    const el = stage.current
    if (!el || !active) return
    const st = live.current
    if (tap) {
      // Click and menu effects answer a press: no wandering pointer, only a tip that goes away at the first press.
      const press = (e: PointerEvent) => e.isTrusted && hold(0)
      el.addEventListener('pointerdown', press)
      return () => el.removeEventListener('pointerdown', press)
    }
    const hold = (ms: number) => {
      st.user = true
      setDemo(false)
      window.clearTimeout(st.resume)
      if (ms) st.resume = window.setTimeout(() => { st.user = false; setDemo(true) }, ms)
    }
    const move = (e: PointerEvent) => {
      if (!e.isTrusted) return
      if (e.pointerType === 'mouse') return hold(0)
      // Finger: pass it on as a mouse, so cursor effects follow it.
      hold(2500)
      const under = document.elementFromPoint(e.clientX, e.clientY) ?? el
      send('pointermove', under, e.clientX, e.clientY)
    }
    const leave = (e: PointerEvent) => {
      if (!e.isTrusted) return
      if (e.pointerType === 'mouse') hold(600)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerdown', move)
    el.addEventListener('pointerleave', leave)

    let raf = 0
    let last: Element | null = null
    const t0 = performance.now()
    const tick = (now: number) => {
      if (!st.user && !document.hidden) {
        const r = el.getBoundingClientRect()
        const p = PATH((now - t0) / 1000)
        const x = r.left + r.width * p.x
        const y = r.top + r.height * p.y
        const visible = r.bottom > 0 && r.top < innerHeight
        if (visible) {
          const under = document.elementFromPoint(x, y)
          if (under && el.contains(under)) {
            if (last && last !== under) send('pointerout', last, x, y)
            if (last !== under) send('pointerover', under, x, y)
            send('pointermove', under, x, y)
            last = under
          }
        }
        if (arrow.current) arrow.current.style.transform = `translate(${r.width * p.x - el.clientLeft}px, ${r.height * p.y - el.clientTop}px)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(st.resume)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerdown', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [stage, active, tap])

  if (!active) return null
  return (
    <>
      {!tap && (
      <span
        ref={arrow}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-300"
        style={{ opacity: demo ? 1 : 0 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">
          <path d="M5 3l14 7-6 2-2 6z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </span>
      )}
      <span
        className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/65 px-3 py-1 text-center text-xs text-white/90 backdrop-blur transition-opacity duration-300"
        style={{ opacity: demo ? 1 : 0 }}
        aria-hidden
      >
        {tap ? tapHint[coarse ? 1 : 0] : coarse ? touchHint : 'Demonstração: mova o mouse sobre o palco para assumir'}
      </span>
    </>
  )
}
