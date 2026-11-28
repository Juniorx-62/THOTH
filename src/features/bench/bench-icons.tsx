import type { AlignMode } from './bench-model'

/** Small drawings for the six ways to align pieces: a line (where they meet) and two bars (the pieces). */
export function AlignIcon({ mode, className }: { mode: AlignMode; className?: string }) {
  const bars: Record<AlignMode, { line: [number, number, number, number]; rects: Array<[number, number, number, number]> }> = {
    left: { line: [2, 1.5, 2, 14.5], rects: [[4.5, 3.5, 9, 3.5], [4.5, 9, 5.5, 3.5]] },
    hcenter: { line: [8, 1.5, 8, 14.5], rects: [[3, 3.5, 10, 3.5], [5, 9, 6, 3.5]] },
    right: { line: [14, 1.5, 14, 14.5], rects: [[2.5, 3.5, 9, 3.5], [6, 9, 5.5, 3.5]] },
    top: { line: [1.5, 2, 14.5, 2], rects: [[3.5, 4.5, 3.5, 9], [9, 4.5, 3.5, 5.5]] },
    vmiddle: { line: [1.5, 8, 14.5, 8], rects: [[3.5, 3, 3.5, 10], [9, 5, 3.5, 6]] },
    bottom: { line: [1.5, 14, 14.5, 14], rects: [[3.5, 2.5, 3.5, 9], [9, 6, 3.5, 5.5]] },
  }
  const { line, rects } = bars[mode]
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden fill="none">
      <path d={`M${line[0]} ${line[1]}L${line[2]} ${line[3]}`} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      {rects.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" fill="currentColor" />
      ))}
    </svg>
  )
}
