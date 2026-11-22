/* The THOTH symbol (brand/geometry.ts) at text size, for the demo scenes. */
const RING = 'M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z'
const STYLUS = 'M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z'

export function ThothSymbolMini({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden className="shrink-0">
      <path d={STYLUS} className="fill-primary-emphasis" />
      <path d={RING} fillRule="evenodd" className="fill-current" />
    </svg>
  )
}
