import { Fragment, useEffect, useState, type HTMLAttributes } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type KbdSize = 'sm' | 'md' | 'lg'
export type KbdVariant = 'raised' | 'outline' | 'soft'
export type KbdPlatform = 'auto' | 'mac' | 'windows'

const sizes: Record<KbdSize, string> = {
  sm: 'h-5 min-w-5 rounded-[5px] px-1 text-2xs',
  md: 'h-6 min-w-6 rounded-md px-1.5 text-xs',
  lg: 'h-8 min-w-8 rounded-md px-2 text-sm',
}

const variants: Record<KbdVariant, { idle: string; pressed: string }> = {
  // A key cap: the thicker bottom edge is the side of the key; pressed, it sinks.
  raised: {
    idle: 'border border-b-2 border-border-strong bg-surface-elevated text-fg-muted',
    pressed: 'translate-y-px border border-primary/60 bg-muted text-fg',
  },
  outline: { idle: 'border border-border-strong text-fg-muted', pressed: 'border border-primary/60 bg-primary/10 text-fg' },
  soft: { idle: 'bg-muted text-fg-muted', pressed: 'bg-primary/15 text-fg' },
}

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  size?: KbdSize
  variant?: KbdVariant
  /** Draws the key pushed down, e.g. while the person holds it. */
  pressed?: boolean
}

/** One key cap. Use <Shortcut> for combinations like "Ctrl + K". */
export function Kbd({ size = 'md', variant = 'raised', pressed = false, className, children, ...rest }: KbdProps) {
  const look = variants[variant]
  return (
    <kbd
      {...rest}
      className={cx(
        'inline-grid shrink-0 place-items-center font-mono leading-none font-medium whitespace-nowrap transition-[translate,background-color,border-color,color] duration-100 motion-reduce:transition-none',
        sizes[size],
        pressed ? look.pressed : look.idle,
        className,
      )}
    >
      {children}
    </kbd>
  )
}

/* Visible label and spoken name of each special key, per platform. */
type KeyName = readonly [label: string, spoken: string]

const macKeys: Record<string, KeyName> = {
  mod: ['⌘', 'Command'], cmd: ['⌘', 'Command'], command: ['⌘', 'Command'], meta: ['⌘', 'Command'],
  ctrl: ['⌃', 'Control'], control: ['⌃', 'Control'],
  alt: ['⌥', 'Option'], option: ['⌥', 'Option'],
  shift: ['⇧', 'Shift'],
  enter: ['↩', 'Return'], return: ['↩', 'Return'],
  backspace: ['⌫', 'Delete'], delete: ['⌦', 'Forward Delete'], del: ['⌦', 'Forward Delete'],
  tab: ['⇥', 'Tab'], capslock: ['⇪', 'Caps Lock'],
}

const windowsKeys: Record<string, KeyName> = {
  mod: ['Ctrl', 'Ctrl'], cmd: ['Ctrl', 'Ctrl'], command: ['Ctrl', 'Ctrl'], meta: ['Win', 'Windows'],
  ctrl: ['Ctrl', 'Ctrl'], control: ['Ctrl', 'Ctrl'],
  alt: ['Alt', 'Alt'], option: ['Alt', 'Alt'],
  shift: ['Shift', 'Shift'],
  enter: ['Enter', 'Enter'], return: ['Enter', 'Enter'],
  backspace: ['Backspace', 'Backspace'], delete: ['Del', 'Delete'], del: ['Del', 'Delete'],
  tab: ['Tab', 'Tab'], capslock: ['Caps Lock', 'Caps Lock'],
}

const sharedKeys: Record<string, KeyName> = {
  esc: ['Esc', 'Esc'], escape: ['Esc', 'Esc'], space: ['Espaço', 'Espaço'],
  up: ['↑', 'Seta para cima'], down: ['↓', 'Seta para baixo'], left: ['←', 'Seta para a esquerda'], right: ['→', 'Seta para a direita'],
  pageup: ['PgUp', 'Page Up'], pagedown: ['PgDn', 'Page Down'], home: ['Home', 'Home'], end: ['End', 'End'],
  plus: ['+', 'Mais'], minus: ['-', 'Menos'],
}

/** Label and spoken name of a key token ("mod", "shift", "k", "f5"…). */
export function keyName(token: string, mac: boolean): { label: string; spoken: string } {
  const k = token.trim().toLowerCase()
  const hit = (mac ? macKeys : windowsKeys)[k] ?? sharedKeys[k]
  if (hit) return { label: hit[0], spoken: hit[1] }
  const label = k.length === 1 || /^f\d{1,2}$/.test(k) ? k.toUpperCase() : token.charAt(0).toUpperCase() + token.slice(1)
  return { label, spoken: label }
}

/** The KeyboardEvent.key (lower case) that a token stands for, to light keys up while held. */
function eventKey(token: string, mac: boolean) {
  const k = token.trim().toLowerCase()
  const map: Record<string, string> = {
    mod: mac ? 'meta' : 'control', cmd: 'meta', command: 'meta', ctrl: 'control', option: 'alt', return: 'enter',
    esc: 'escape', del: 'delete', space: ' ', up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright',
    plus: '+', minus: '-',
  }
  return map[k] ?? k
}

/** True on Apple platforms. "auto" detects after mount, so server and client HTML match. */
export function useIsMac(platform: KbdPlatform = 'auto') {
  const [detected, setDetected] = useState(false)
  useEffect(() => {
    if (platform !== 'auto') return
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
    setDetected(/mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent))
  }, [platform])
  return platform === 'mac' || (platform === 'auto' && detected)
}

/** Keys held right now, as lower-case KeyboardEvent.key values. Feed it to `pressed`. */
export function usePressedKeys(enabled = true) {
  const [keys, setKeys] = useState<string[]>([])
  useEffect(() => {
    if (!enabled) return
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      setKeys((list) => (list.includes(k) ? list : [...list, k]))
    }
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      // Releasing a modifier on macOS swallows the keyup of other keys: clear everything.
      setKeys((list) => (['meta', 'control', 'alt', 'shift'].includes(k) ? [] : list.filter((x) => x !== k)))
    }
    const reset = () => setKeys([])
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
    }
  }, [enabled])
  return keys
}

export interface ShortcutProps {
  /**
   * Keys joined by "+", steps of a sequence separated by spaces:
   * "mod+k", "ctrl+shift+p", "g h". "mod" is ⌘ on Apple and Ctrl elsewhere.
   */
  keys: string
  platform?: KbdPlatform
  /** "auto": no sign on Mac (⌘K), "+" elsewhere (Ctrl + K). */
  separator?: 'auto' | 'plus' | 'none'
  size?: KbdSize
  variant?: KbdVariant
  /** Lower-case KeyboardEvent.key values to draw pressed (see usePressedKeys). */
  pressed?: string[]
  className?: string
}

/**
 * A shortcut: nested <kbd> elements, as HTML recommends for key combinations.
 * Symbols such as ⌘ get their spoken name for screen readers and a tooltip.
 */
export function Shortcut({ keys, platform = 'auto', separator = 'auto', size = 'md', variant = 'raised', pressed = [], className }: ShortcutProps) {
  const mac = useIsMac(platform)
  const steps = keys
    .trim()
    .split(/\s+/)
    .map((step) => step.split('+').filter(Boolean))
    .filter((step) => step.length > 0)
  const plus = separator === 'plus' || (separator === 'auto' && !mac)
  const gap = size === 'lg' ? 'gap-1.5' : 'gap-1'
  return (
    <kbd translate="no" className={cx('inline-flex flex-wrap items-center align-middle font-sans', gap, className)}>
      {steps.map((step, si) => (
        <Fragment key={si}>
          {si > 0 && <span className={cx('px-0.5 text-fg-subtle', size === 'lg' ? 'text-sm' : 'text-xs')}>depois</span>}
          {step.map((token, ki) => {
            const { label, spoken } = keyName(token, mac)
            const symbol = label !== spoken
            return (
              <Fragment key={ki}>
                {ki > 0 &&
                  (plus ? (
                    <span className={cx('text-fg-subtle', size === 'lg' ? 'text-sm' : 'text-xs')}>+</span>
                  ) : (
                    <span className="sr-only"> + </span>
                  ))}
                <Kbd size={size} variant={variant} pressed={pressed.includes(eventKey(token, mac))} title={symbol ? spoken : undefined}>
                  {symbol ? (
                    <>
                      <span aria-hidden>{label}</span>
                      <span className="sr-only">{spoken}</span>
                    </>
                  ) : (
                    label
                  )}
                </Kbd>
              </Fragment>
            )
          })}
        </Fragment>
      ))}
    </kbd>
  )
}
