import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface VoiceNoteProps {
  /** Accessible name, e.g. "Mensagem de voz de Ana". */
  label: string
  /** Heights of the bars, each from 0 to 1. */
  waveform: number[]
  /** Total length in seconds. */
  duration: number
  /** Current position in seconds. */
  position: number
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  onSeek: (seconds: number) => void
  className?: string
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/**
 * Voice message player: play button, waveform that fills as it plays and the time left.
 * It only draws and reports; the owner of the audio keeps `position` and `playing`.
 * Seeking uses a native range input laid over the waveform, so arrows and touch just work.
 */
export function VoiceNote({ label, waveform, duration, position, playing, onPlayingChange, onSeek, className }: VoiceNoteProps) {
  const id = useId()
  const share = duration > 0 ? position / duration : 0
  const lit = Math.round(share * waveform.length)
  return (
    <div className={cx('flex w-full items-center gap-3 rounded-2xl border border-border bg-surface p-2.5', className)}>
      <button
        type="button"
        aria-label={playing ? `Pausar: ${label}` : `Reproduzir: ${label}`}
        aria-pressed={playing}
        onClick={() => onPlayingChange(!playing)}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
        </svg>
      </button>
      <div className="relative flex h-9 min-w-0 flex-1 items-center">
        <div aria-hidden className="flex h-full w-full items-center gap-[2px]">
          {waveform.map((h, i) => (
            <span key={i} className={cx('w-full min-w-px rounded-full', i < lit ? 'bg-primary' : 'bg-border-strong')} style={{ height: `${Math.max(12, Math.round(h * 100))}%` }} />
          ))}
        </div>
        <input
          id={id}
          type="range"
          aria-label={`Posição de ${label}`}
          min={0}
          max={duration}
          step={1}
          value={Math.min(position, duration)}
          aria-valuetext={`${clock(position)} de ${clock(duration)}`}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="absolute inset-0 size-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
      </div>
      <span className="w-9 shrink-0 text-right text-xs tabular-nums text-fg-muted" aria-hidden>
        {clock(playing || position > 0 ? duration - position : duration)}
      </span>
    </div>
  )
}
