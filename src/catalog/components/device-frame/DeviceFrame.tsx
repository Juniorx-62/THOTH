import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, BatteryFullIcon, RedoIcon, SignalFull02Icon, SquareLock01Icon, Wifi01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* Measure before paint in the browser; on the server, fall back to a plain effect. */
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Width of an element in px, kept up to date (0 until measured). */
function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

export interface BrowserFrameProps {
  children: ReactNode
  /** Address shown in the bar, without the protocol. */
  url?: string
  /**
   * Lay the content out at this width (px) and scale it down to fit, like a
   * screenshot of a desktop page. Leave it out to let the content flow at the frame's width.
   */
  viewportWidth?: number
  /** Height of the visible page at `viewportWidth`; taller content scrolls inside. Defaults to 10:16 of the width. */
  viewportHeight?: number
  /** Window buttons in colour or in grey. */
  dots?: 'color' | 'mono'
  /** Content that can't be clicked or focused, for showcases. */
  inert?: boolean
  /** Accessible name of the frame; defaults to the address. */
  label?: string
  className?: string
}

/** A browser window around live content or a screenshot, with an address bar. */
export function BrowserFrame({ children, url = 'exemplo.com.br', viewportWidth, viewportHeight, dots = 'color', inert = false, label, className }: BrowserFrameProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const vw = viewportWidth ?? 0
  const vh = viewportHeight ?? Math.round(vw * 0.625)
  const scale = vw > 0 && width > 0 ? Math.min(1, width / vw) : 1
  const dot = 'size-3 rounded-full'
  return (
    <figure
      aria-label={label ?? `Janela do navegador: ${url}`}
      className={cx('@container m-0 flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-lg', className)}
    >
      {/* Window chrome: decoration only, the address is in the frame's name. */}
      <div aria-hidden className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-surface-elevated px-3">
        <span className="flex shrink-0 gap-1.5">
          <span className={cx(dot, dots === 'color' ? 'bg-error/85' : 'bg-border-strong')} />
          <span className={cx(dot, dots === 'color' ? 'bg-warning/85' : 'bg-border-strong')} />
          <span className={cx(dot, dots === 'color' ? 'bg-success/85' : 'bg-border-strong')} />
        </span>
        <span className="hidden shrink-0 items-center gap-2 text-fg-subtle @lg:flex [&_svg]:size-4">
          <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
          <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
          <HugeiconsIcon icon={RedoIcon} aria-hidden className="size-3.5!" />
        </span>
        <span className="flex h-6 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-background-subtle px-2.5 text-xs text-fg-muted @2xl:mx-auto @2xl:max-w-md">
          <HugeiconsIcon icon={SquareLock01Icon} aria-hidden className="size-3 shrink-0 text-fg-subtle" />
          <span className="truncate">{url}</span>
        </span>
        {/* Balances the buttons on the left, so the address stays centred. */}
        <span className="hidden w-[88px] shrink-0 @lg:block" />
      </div>
      {vw > 0 ? (
        <div ref={ref} className="relative w-full overflow-hidden bg-background" style={{ aspectRatio: `${vw} / ${vh}` }}>
          <div
            inert={inert}
            className="absolute top-0 left-0 origin-top-left overflow-y-auto [scrollbar-width:none]"
            style={{ width: vw, height: vh, transform: `scale(${scale})`, visibility: width > 0 ? 'visible' : 'hidden' }}
          >
            {children}
          </div>
        </div>
      ) : (
        <div inert={inert} className="relative min-w-0 bg-background">
          {children}
        </div>
      )}
    </figure>
  )
}

const SCREEN = { w: 390, h: 844 }
const BEZEL = 12
const DEVICE = { w: SCREEN.w + BEZEL * 2, h: SCREEN.h + BEZEL * 2 }

export interface PhoneFrameProps {
  children: ReactNode
  /** Width in px. The phone keeps its proportions and never grows past its container. */
  width?: number
  camera?: 'island' | 'notch' | 'none'
  /** Clock, signal and battery at the top of the screen. */
  statusBar?: boolean
  time?: string
  /** The bar at the bottom of the screen. */
  homeIndicator?: boolean
  /** Content that can't be clicked or focused, for showcases. */
  inert?: boolean
  /** Accessible name of the frame. */
  label?: string
  className?: string
}

/**
 * A phone around a 390 × 844 screen. The whole device is drawn at its real
 * size and scaled to `width`, so the content inside looks like it would on the phone.
 */
export function PhoneFrame({
  children,
  width = 300,
  camera = 'island',
  statusBar = true,
  time = '9:41',
  homeIndicator = true,
  inert = false,
  label = 'Tela de celular',
  className,
}: PhoneFrameProps) {
  const [ref, measured] = useElementWidth<HTMLDivElement>()
  const scale = (measured || width) / DEVICE.w
  const top = statusBar ? 54 : camera === 'none' ? 0 : 40
  return (
    // A definite width (capped by the container) keeps the phone from collapsing inside shrink-to-fit parents.
    <figure aria-label={label} className={cx('m-0 max-w-full shrink-0', className)} style={{ width }}>
      <div ref={ref} className="relative w-full" style={{ aspectRatio: `${DEVICE.w} / ${DEVICE.h}` }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: DEVICE.w, height: DEVICE.h, transform: `scale(${scale})` }}>
          {/* Side buttons */}
          <span aria-hidden className="absolute top-[150px] -left-[4px] h-[32px] w-[4px] rounded-l-sm bg-border-strong" />
          <span aria-hidden className="absolute top-[205px] -left-[4px] h-[62px] w-[4px] rounded-l-sm bg-border-strong" />
          <span aria-hidden className="absolute top-[280px] -left-[4px] h-[62px] w-[4px] rounded-l-sm bg-border-strong" />
          <span aria-hidden className="absolute top-[230px] -right-[4px] h-[96px] w-[4px] rounded-r-sm bg-border-strong" />
          <div className="relative size-full rounded-[62px] bg-black p-[12px] shadow-xl ring-1 ring-border-strong">
            <div className="relative size-full overflow-hidden rounded-[50px] bg-background ring-1 ring-white/10">
              {statusBar && (
                <div aria-hidden className="absolute inset-x-0 top-0 z-10 flex h-[54px] items-center justify-between px-[34px] pt-[4px] text-md font-semibold text-fg tabular-nums">
                  <span className="w-[72px] text-center">{time}</span>
                  <span className="flex w-[72px] items-center justify-center gap-[6px] [&_svg]:size-[17px]">
                    <HugeiconsIcon icon={SignalFull02Icon} aria-hidden />
                    <HugeiconsIcon icon={Wifi01Icon} aria-hidden />
                    <HugeiconsIcon icon={BatteryFullIcon} aria-hidden className="size-[22px]!" />
                  </span>
                </div>
              )}
              {camera === 'island' && <span aria-hidden className="absolute top-[11px] left-1/2 z-20 h-[35px] w-[122px] -translate-x-1/2 rounded-full bg-black" />}
              {camera === 'notch' && <span aria-hidden className="absolute top-0 left-1/2 z-20 h-[32px] w-[170px] -translate-x-1/2 rounded-b-[20px] bg-black" />}
              {/* The phone lives inside a page: at either end of its screen (or when nothing
                  scrolls) the wheel goes on to the page instead of stopping here. */}
              <div
                inert={inert}
                className="absolute inset-0 overflow-y-auto [scrollbar-width:none]"
                style={{ paddingTop: top, paddingBottom: homeIndicator ? 30 : 0 }}
              >
                {children}
              </div>
              {homeIndicator && <span aria-hidden className="pointer-events-none absolute bottom-[8px] left-1/2 z-10 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-fg/70" />}
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

export type DeviceFrameProps = ({ device?: 'browser' } & BrowserFrameProps) | ({ device: 'phone' } & PhoneFrameProps)

/** One entry point for both frames: <DeviceFrame device="phone">…</DeviceFrame>. */
export function DeviceFrame(props: DeviceFrameProps) {
  return props.device === 'phone' ? <PhoneFrame {...props} /> : <BrowserFrame {...props} />
}
