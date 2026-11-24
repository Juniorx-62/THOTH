import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import { AiBrain01Icon, AiMagicIcon, ArrowUp02Icon, Cancel01Icon, FlashIcon, Mic01Icon, PlusSignIcon, SourceCodeIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** The curve of the whole component: a quick start with a small overshoot. */
const SPRINGY = 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
/** Menus pop with a little more overshoot. */
const POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

const WIDTH = { collapsed: 320, expanded: 480 }
const PILL_HEIGHT = 48
const TEXT_MIN = 68
const TEXT_MAX = 160
const TOOLBAR = 48
/** Height of a model in the menu (32 px) plus the gap (2 px): the hover highlight moves by this. */
const MENU_ROW = 34

export interface PromptModel {
  id: string
  name: string
  icon?: IconSvgElement
}

export interface PromptAttachment {
  id: string
  file: File
  /** Object URL for the thumbnail; revoked when the image is removed or sent. */
  url: string
  name: string
  width: number
  height: number
}

export interface PromptSubmission {
  text: string
  /** Id of the chosen model. */
  model: string
  effort: string
  attachments: File[]
}

export interface PromptInputProps {
  placeholder?: string
  /** Text of the prompt. Controlled. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Enter or the send button. The field empties and closes afterwards. */
  onSubmit?: (prompt: PromptSubmission) => void
  /** Models offered in the menu. With one model (or none) the menu is hidden. */
  models?: PromptModel[]
  defaultModel?: string
  /** Reasoning effort levels, from least to most. Empty hides the button. */
  efforts?: string[]
  /** Index of the starting effort. */
  defaultEffort?: number
  /** Images that can be attached at once. 0 hides the attach button. */
  maxAttachments?: number
  /** Dictation through the browser's speech recognition, when the browser has it. */
  voice?: boolean
  /** Language for dictation. */
  lang?: string
  /** An answer is being written: the round button becomes Stop and Enter does not send. */
  busy?: boolean
  onStop?: () => void
  /** Starts open instead of as a pill. */
  defaultExpanded?: boolean
  className?: string
}

export const defaultPromptModels: PromptModel[] = [
  { id: 'equilibrado', name: 'Equilibrado', icon: AiBrain01Icon },
  { id: 'rapido', name: 'Rápido', icon: FlashIcon },
  { id: 'criativo', name: 'Criativo', icon: AiMagicIcon },
  { id: 'codigo', name: 'Código', icon: SourceCodeIcon },
]

/* ---------------------------------------------------------------------- */
/* Browser speech recognition (Chrome, Edge and Safari name it differently) */
/* ---------------------------------------------------------------------- */

interface SpeechResult {
  isFinal: boolean
  0: { transcript: string }
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechResult> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function speechRecognition(): SpeechRecognitionCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const VOICE_ERRORS: Record<string, string> = {
  'not-allowed': 'O navegador não deixou usar o microfone.',
  'service-not-allowed': 'O ditado por voz está bloqueado neste navegador.',
  'no-speech': 'Nenhuma fala foi ouvida. Tente de novo.',
  'audio-capture': 'Nenhum microfone foi encontrado.',
  network: 'O ditado por voz precisa de internet.',
}

/**
 * Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">.
 * The OS setting is read after mount, so the server HTML and the first render match.
 */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

/* ---------------------------------------------------------------------- */
/* Small parts                                                             */
/* ---------------------------------------------------------------------- */

/** A label whose width eases to fit the new text, which fades in. */
function MorphingText({ text, still }: { text: string; still: boolean }) {
  const measure = useRef<HTMLSpanElement>(null)
  const shown = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()
  const first = useRef(true)
  useIsoLayoutEffect(() => {
    if (measure.current) setWidth(measure.current.offsetWidth)
    if (first.current) {
      first.current = false
      return
    }
    if (!still) shown.current?.animate?.([{ opacity: 0, transform: 'scale(0.95)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: SPRINGY })
  }, [text])
  return (
    <span className="relative inline-flex items-center justify-center overflow-hidden" style={{ width, transition: `width 0.3s ${SPRINGY}` }}>
      <span ref={measure} aria-hidden className="invisible px-1 whitespace-nowrap">
        {text}
      </span>
      <span ref={shown} className="absolute inset-0 flex items-center justify-center whitespace-nowrap">
        {text}
      </span>
    </span>
  )
}

/** Three bars, more of them lit for more effort. */
function EffortBars({ level, total }: { level: number; total: number }) {
  const lit = Math.max(1, Math.round(((level + 1) / Math.max(1, total)) * 3))
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      {[
        [1.5, 8, 4.5],
        [5.75, 5, 7.5],
        [10, 2, 10.5],
      ].map(([x, y, h], i) => (
        <rect key={i} x={x} y={y} width="2.5" height={h} rx="1" fill="currentColor" opacity={i < lit ? 1 : 0.3} className="transition-opacity duration-300" />
      ))}
    </svg>
  )
}

/** Full-size look at an attached image: it grows out of its thumbnail and shrinks back into it. */
function AttachmentPreview({ attachment, origin, still, onClose }: { attachment: PromptAttachment; origin: DOMRect; still: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [phase, setPhase] = useState<'opening' | 'open' | 'closing'>('opening')
  const [target, setTarget] = useState<{ top: number; left: number; width: number; height: number } | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    const maxW = Math.min(window.innerWidth * 0.86, 560)
    const maxH = Math.min(window.innerHeight * 0.78, 720)
    const k = Math.min(maxW / attachment.width, maxH / attachment.height, 1.6)
    const width = attachment.width * k
    const height = attachment.height * k
    setTarget({ top: (window.innerHeight - height) / 2, left: (window.innerWidth - width) / 2, width, height })
    const frame = requestAnimationFrame(() => setPhase('open'))
    return () => cancelAnimationFrame(frame)
  }, [attachment])

  const finish = () => {
    dialogRef.current?.close() // returns focus to the thumbnail
    onClose()
  }
  const close = () => (still ? finish() : setPhase('closing'))

  const open = phase === 'open' && target
  const box = open ? { ...target, radius: 20 } : { top: origin.top, left: origin.left, width: origin.width, height: origin.height, radius: 12 }
  const timing = phase === 'closing' ? '0.3s ease-out' : `0.4s ${SPRINGY}`
  const move = ['top', 'left', 'width', 'height', 'border-radius'].map((p) => `${p} ${timing}`).join(', ')

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={`Imagem anexada: ${attachment.name}`}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <div
        aria-hidden
        onClick={close}
        className="absolute inset-0 bg-background/70 backdrop-blur-md"
        style={{ opacity: open ? 1 : 0, transition: 'opacity 0.35s ease-out' }}
      />
      <div
        onTransitionEnd={(e) => {
          if (phase === 'closing' && e.propertyName === 'width') finish()
        }}
        className="fixed overflow-hidden bg-muted"
        style={{
          top: box.top,
          left: box.left,
          width: box.width,
          height: box.height,
          borderRadius: box.radius,
          transition: still ? undefined : move,
          boxShadow: open ? '0 24px 60px -12px rgb(0 0 0 / 0.45)' : 'none',
        }}
      >
        <img src={attachment.url} alt={attachment.name} draggable={false} className="size-full object-cover" />
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Fechar"
        className="fixed top-4 right-4 grid size-9 place-items-center rounded-full bg-surface/90 text-fg-muted shadow-md backdrop-blur-sm outline-offset-2 hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        style={{ opacity: open ? 1 : 0, transform: open ? 'scale(1)' : 'scale(0.7)', transition: `opacity 0.3s ${SPRINGY}, transform 0.3s ${SPRINGY}` }}
      >
        <HugeiconsIcon icon={Cancel01Icon} className="size-5" aria-hidden />
      </button>
    </dialog>,
    document.body,
  )
}

/* ---------------------------------------------------------------------- */
/* PromptInput                                                             */
/* ---------------------------------------------------------------------- */

/**
 * Message box for AI assistants. It rests as a slim pill and opens into a
 * composer: the text grows with what you write, a menu picks the model, a
 * button cycles the reasoning effort, images can be attached (and opened
 * full size), and the round button sends, dictates or stops.
 */
export function PromptInput({
  placeholder = 'Pergunte qualquer coisa',
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  models = defaultPromptModels,
  defaultModel,
  efforts = ['Baixo', 'Médio', 'Máximo'],
  defaultEffort = 1,
  maxAttachments = 6,
  voice = true,
  lang = 'pt-BR',
  busy = false,
  onStop,
  defaultExpanded = false,
  className,
}: PromptInputProps) {
  const still = usePrefersReducedMotion()
  const [expanded, setExpanded] = useState(defaultExpanded)
  /** While typing, sizes follow the text quickly instead of with the bounce. */
  const [quick, setQuick] = useState(false)
  const [inner, setInner] = useState(defaultValue)
  const text = value ?? inner
  const [modelId, setModelId] = useState(defaultModel ?? models[0]?.id ?? '')
  const model = models.find((m) => m.id === modelId) ?? models[0]
  const [effort, setEffort] = useState(() => Math.max(0, Math.min(defaultEffort, efforts.length - 1)))
  const [menuOpen, setMenuOpen] = useState(false)
  const [highlight, setHighlight] = useState<{ index: number; visible: boolean; moved: boolean }>({ index: 0, visible: false, moved: false })
  const [attachments, setAttachments] = useState<PromptAttachment[]>([])
  const [preview, setPreview] = useState<{ attachment: PromptAttachment; origin: DOMRect } | null>(null)
  const [recording, setRecording] = useState(false)
  const [canDictate, setCanDictate] = useState(false)
  const [status, setStatus] = useState<{ text: string; visible: boolean }>({ text: '', visible: false })
  const [textHeight, setTextHeight] = useState(TEXT_MIN)
  const [scrollable, setScrollable] = useState(false)

  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const pillRef = useRef<HTMLButtonElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const topFadeRef = useRef<HTMLDivElement>(null)
  const bottomFadeRef = useRef<HTMLDivElement>(null)
  const barRefs = useRef<Array<HTMLDivElement | null>>([])
  const textRef = useRef(text)
  textRef.current = text
  const attachmentsRef = useRef(attachments)
  attachmentsRef.current = attachments

  const hasContent = text.trim() !== '' || attachments.length > 0
  const showModels = models.length > 1
  const showEffort = efforts.length > 0
  const canAttach = maxAttachments > 0

  // Dictation is offered only where the browser can do it (checked after mount: no SSR mismatch).
  useEffect(() => setCanDictate(voice && Boolean(speechRecognition())), [voice])

  const changeText = useCallback(
    (next: string) => {
      setQuick(true)
      if (value === undefined) setInner(next)
      onValueChange?.(next)
    },
    [value, onValueChange],
  )

  const focusText = () => setTimeout(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.focus({ preventScroll: true })
    ta.setSelectionRange(ta.value.length, ta.value.length)
  }, 50)

  const expand = (focus: boolean) => {
    setQuick(false)
    setExpanded(true)
    if (focus) focusText()
  }

  const collapse = (refocus: boolean) => {
    setQuick(false)
    setExpanded(false)
    setMenuOpen(false)
    // Keyboard focus stays on the component: on the pill, ready to open it again.
    if (refocus) setTimeout(() => pillRef.current?.focus({ preventScroll: true }), 0)
  }

  // Text or images keep it open.
  useEffect(() => {
    if (hasContent && !expanded) {
      setQuick(false)
      setExpanded(true)
    }
  }, [hasContent, expanded])

  const updateFades = useCallback(() => {
    const ta = textareaRef.current
    if (!ta) return
    const { scrollTop, scrollHeight, clientHeight } = ta
    if (topFadeRef.current) topFadeRef.current.style.opacity = String(Math.min(scrollTop / 20, 1))
    if (bottomFadeRef.current) bottomFadeRef.current.style.opacity = String(Math.min(Math.max(scrollHeight - clientHeight - scrollTop - 16, 0) / 10, 1))
  }, [])

  // The text area grows with its content, from two lines up to TEXT_MAX; then it scrolls.
  useIsoLayoutEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    const transition = ta.style.transition
    const height = ta.style.height
    ta.style.transition = 'none'
    ta.style.height = '0px'
    const full = ta.scrollHeight
    ta.style.height = height
    void ta.offsetHeight // restart the transition from the old height
    ta.style.transition = transition
    const next = Math.max(TEXT_MIN, Math.min(full, TEXT_MAX))
    ta.style.height = `${next}px`
    setTextHeight(next)
    setScrollable(full > TEXT_MAX)
    const t = setTimeout(updateFades, 0)
    return () => clearTimeout(t)
  }, [text, expanded, updateFades])

  /* ------------------------------ model menu ------------------------------ */

  const openMenu = (fromKeyboard: boolean) => {
    const index = Math.max(0, models.findIndex((m) => m.id === model?.id))
    setMenuOpen(true)
    setHighlight({ index, visible: fromKeyboard, moved: false })
    if (fromKeyboard) setTimeout(() => itemRefs.current[index]?.focus(), 0)
  }

  const closeMenu = (refocus: boolean) => {
    setMenuOpen(false)
    setHighlight((h) => ({ ...h, visible: false }))
    if (refocus) menuButtonRef.current?.focus()
  }

  const pickModel = (m: PromptModel, refocus: boolean) => {
    setModelId(m.id)
    closeMenu(refocus)
  }

  const moveHighlight = (index: number) => setHighlight((h) => ({ index, visible: true, moved: h.visible }))

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return
      closeMenu(false)
    }
    document.addEventListener('pointerdown', onPointer, true)
    return () => document.removeEventListener('pointerdown', onPointer, true)
  }, [menuOpen])

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const count = models.length
    const current = itemRefs.current.findIndex((el) => el === document.activeElement)
    let next = -1
    if (e.key === 'ArrowDown') next = (current + 1) % count
    else if (e.key === 'ArrowUp') next = (current - 1 + count) % count
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = count - 1
    else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closeMenu(true)
      return
    } else if (e.key === 'Tab') {
      closeMenu(false)
      return
    } else return
    e.preventDefault()
    itemRefs.current[next]?.focus()
    moveHighlight(next)
  }

  /* ------------------------------ attachments ----------------------------- */

  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/'))
    e.target.value = ''
    const room = Math.max(0, maxAttachments - attachmentsRef.current.length)
    const picked = files.slice(0, room)
    if (files.length > room) setStatus({ text: `Dá para anexar até ${maxAttachments} imagens por vez.`, visible: true })
    if (!picked.length) return
    if (expanded) setQuick(true)
    else expand(false)
    for (const file of picked) {
      const url = URL.createObjectURL(file)
      const probe = new Image()
      const add = (width: number, height: number) =>
        setAttachments((list) => [...list, { id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`, file, url, name: file.name, width, height }])
      probe.onload = () => add(probe.naturalWidth || 800, probe.naturalHeight || 600)
      probe.onerror = () => add(800, 600)
      probe.src = url
    }
    focusText()
  }

  const removeAttachment = (attachment: PromptAttachment) => {
    setQuick(true)
    URL.revokeObjectURL(attachment.url)
    setAttachments((list) => list.filter((a) => a.id !== attachment.id))
    setStatus({ text: `${attachment.name} removida.`, visible: false })
    focusText()
  }

  useEffect(() => () => attachmentsRef.current.forEach((a) => URL.revokeObjectURL(a.url)), [])

  /* -------------------------------- voice --------------------------------- */

  const voiceRef = useRef<{ rec?: SpeechRecognitionLike; stream?: MediaStream; audio?: AudioContext; frame: number } | null>(null)

  const stopVoice = useCallback(() => {
    const session = voiceRef.current
    if (!session) return
    voiceRef.current = null
    try {
      session.rec?.stop()
    } catch {
      /* already stopped */
    }
    session.stream?.getTracks().forEach((t) => t.stop())
    cancelAnimationFrame(session.frame)
    session.audio?.close().catch(() => {})
    barRefs.current.forEach((bar) => bar && (bar.style.height = '4px'))
    setRecording(false)
  }, [])

  useEffect(() => stopVoice, [stopVoice])

  const startVoice = async () => {
    const Recognition = speechRecognition()
    if (!Recognition) return
    expand(false)
    const session: NonNullable<typeof voiceRef.current> = { frame: 0 }
    voiceRef.current = session
    setRecording(true)
    setStatus({ text: 'Ouvindo. Fale e depois toque em parar.', visible: false })
    const rec = new Recognition()
    rec.lang = lang
    rec.continuous = true
    rec.interimResults = true
    let spoken = textRef.current.trim()
    rec.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) spoken = `${spoken} ${result[0].transcript.trim()}`.trim()
        else interim += result[0].transcript
      }
      changeText(`${spoken} ${interim.trim()}`.trim())
    }
    rec.onerror = (event) => {
      if (event.error !== 'aborted') setStatus({ text: VOICE_ERRORS[event.error] ?? 'O ditado parou por um erro.', visible: true })
      if (voiceRef.current === session) stopVoice()
    }
    rec.onend = () => {
      if (voiceRef.current === session) stopVoice()
    }
    session.rec = rec
    try {
      rec.start()
    } catch {
      setStatus({ text: 'Não foi possível começar o ditado.', visible: true })
      stopVoice()
      return
    }
    // The bars follow the microphone level, read from a second stream by an analyser.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (voiceRef.current !== session) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const audio = new AudioContext()
      const analyser = audio.createAnalyser()
      analyser.fftSize = 64
      audio.createMediaStreamSource(stream).connect(analyser)
      session.stream = stream
      session.audio = audio
      const bins = new Uint8Array(analyser.frequencyBinCount)
      const per = Math.floor(bins.length / 5)
      const draw = () => {
        analyser.getByteFrequencyData(bins)
        for (let b = 0; b < 5; b++) {
          let sum = 0
          for (let i = 0; i < per; i++) sum += bins[b * per + i]
          const bar = barRefs.current[b]
          if (bar) bar.style.height = `${Math.max(4, (sum / per / 255) * 24)}px`
        }
        session.frame = requestAnimationFrame(draw)
      }
      draw()
    } catch {
      /* No level meter (permission or no device): dictation itself reports its own errors. */
    }
  }

  /* ------------------------------- sending -------------------------------- */

  const submit = () => {
    if (!hasContent || busy || recording) return
    onSubmit?.({ text: text.trim(), model: model?.id ?? '', effort: efforts[effort] ?? '', attachments: attachments.map((a) => a.file) })
    changeText('')
    attachments.forEach((a) => URL.revokeObjectURL(a.url))
    setAttachments([])
    setStatus({ text: 'Mensagem enviada.', visible: false })
    collapse(true)
  }

  const action = recording ? 'stop-voice' : busy ? 'stop-answer' : hasContent || !canDictate ? 'send' : 'voice'
  const actionLabel = { 'stop-voice': 'Parar o ditado', 'stop-answer': 'Parar a resposta', send: 'Enviar', voice: 'Ditar por voz' }[action]
  const actionDisabled = action === 'send' && !hasContent

  const onAction = () => {
    if (action === 'stop-voice') stopVoice()
    else if (action === 'stop-answer') onStop?.()
    else if (action === 'send') submit()
    else void startVoice()
  }

  const onTextKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      if (menuOpen) closeMenu(false)
      else if (!hasContent) collapse(true)
    }
  }

  // Leaving the component closes it when there is nothing in it. A blur caused by the
  // window losing focus (the file picker opening, another app) is ignored.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(e.relatedTarget as Node | null)) return
    setTimeout(() => {
      if (!document.hasFocus() || preview) return
      if (rootRef.current?.contains(document.activeElement)) return
      if (!textRef.current.trim() && attachmentsRef.current.length === 0 && !voiceRef.current) {
        setQuick(false)
        setExpanded(false)
        setMenuOpen(false)
      }
    }, 0)
  }

  const tx = (fast: string, slow: string) => (still ? undefined : quick ? fast : slow)
  const boxHeight = expanded ? Math.max(TEXT_MIN, textHeight) + TOOLBAR : PILL_HEIGHT
  const trayOpen = attachments.length > 0 && expanded
  const swap = (on: boolean, turn: number): CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? 'none' : `scale(0.5) rotate(${turn}deg)`,
    filter: on ? 'none' : 'blur(1px)',
    transition: `opacity 0.3s ${SPRINGY}, transform 0.3s ${SPRINGY}, filter 0.3s ${SPRINGY}`,
  })

  return (
    <div
      ref={rootRef}
      onBlur={onBlur}
      className={cx('relative flex w-full flex-col', className)}
      style={{ maxWidth: expanded ? WIDTH.expanded : WIDTH.collapsed, transition: tx('max-width 0.15s ease-out', `max-width 0.4s ${SPRINGY}`) }}
    >
      <input ref={fileRef} type="file" accept="image/*" multiple onChange={onFiles} className="hidden" tabIndex={-1} aria-hidden />

      {/* Attached images: a tray that slides up from behind the box. */}
      <div
        aria-hidden={!trayOpen}
        inert={!trayOpen}
        className="relative z-0 w-full overflow-hidden"
        style={{ height: trayOpen ? 68 : 0, transition: tx('height 0.15s ease-out', `height 0.4s ${SPRINGY}`) }}
      >
        <ul
          aria-label="Imagens anexadas"
          className="absolute inset-x-5 -bottom-2 flex h-17 items-start gap-2 overflow-x-auto rounded-t-2xl border border-b-0 border-border bg-muted px-2 pt-2 pb-1 scrollbar-none"
          style={{
            transform: trayOpen ? 'translateY(0)' : 'translateY(100%)',
            opacity: trayOpen ? 1 : 0,
            transition: tx('transform 0.15s ease-out, opacity 0.15s ease-out', `transform 0.4s ${SPRINGY}, opacity 0.3s ease-out`),
          }}
        >
          {attachments.map((a, i) => (
            <li
              key={a.id}
              ref={(el) => {
                if (el && !el.dataset.shown && !still) {
                  el.dataset.shown = ''
                  el.animate?.(
                    [
                      { opacity: 0, transform: 'translateY(-12px) scale(0.9)' },
                      { opacity: 1, transform: 'none' },
                    ],
                    { duration: 400, delay: i * 35, easing: SPRINGY, fill: 'backwards' },
                  )
                }
              }}
              className="group/thumb relative size-12 shrink-0"
            >
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => setPreview({ attachment: a, origin: e.currentTarget.getBoundingClientRect() })}
                aria-label={`Ver ${a.name}`}
                className="block size-12 overflow-hidden rounded-xl border border-border bg-surface outline-offset-2 transition-transform duration-200 hover:scale-104 focus-visible:outline-2 focus-visible:outline-ring active:scale-96"
                style={{ transitionTimingFunction: SPRINGY }}
              >
                <img src={a.url} alt="" draggable={false} className="size-full object-cover" />
                <span aria-hidden className="absolute inset-0 rounded-xl bg-black/0 transition-colors duration-200 group-hover/thumb:bg-black/25" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => removeAttachment(a)}
                aria-label={`Remover ${a.name}`}
                className={cx(
                  'absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-surface/90 text-fg-muted shadow-sm outline-offset-1',
                  'scale-50 opacity-0 transition-[transform,opacity,color] duration-200 group-hover/thumb:scale-100 group-hover/thumb:opacity-100 hover:scale-110 hover:text-fg',
                  'focus-visible:scale-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring',
                  // Touch screens: always visible, and a 24 px target instead of 16 px.
                  'pointer-coarse:-top-1 pointer-coarse:-right-1 pointer-coarse:size-6 pointer-coarse:scale-100 pointer-coarse:opacity-100',
                )}
                style={{ transitionTimingFunction: SPRINGY }}
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-2.5" strokeWidth={2.5} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* The box: a 48 px pill closed, a composer open. */}
      <div
        onMouseDown={(e) => {
          // A click on the empty parts of the composer goes to the text.
          if (expanded && !recording && e.target === e.currentTarget) {
            e.preventDefault()
            textareaRef.current?.focus()
          }
        }}
        className={cx(
          'relative z-10 w-full border border-border-strong bg-surface shadow-sm',
          'transition-[border-color,box-shadow] duration-150 hover:border-fg-subtle/60',
          'focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20',
          expanded ? 'cursor-text' : 'cursor-default',
        )}
        style={{
          borderRadius: 24,
          height: boxHeight,
          overflow: expanded ? 'visible' : 'hidden',
          transition: tx('height 0.15s ease-out', `height 0.4s ${SPRINGY}`),
        }}
      >
        <label htmlFor={`${id}-text`} className="sr-only">
          Mensagem para o assistente
        </label>
        <textarea
          ref={textareaRef}
          id={`${id}-text`}
          value={text}
          onChange={(e) => changeText(e.target.value)}
          onScroll={updateFades}
          onKeyDown={onTextKeyDown}
          placeholder={placeholder}
          disabled={recording}
          tabIndex={expanded ? 0 : -1}
          aria-hidden={!expanded}
          aria-describedby={`${id}-status`}
          rows={2}
          className={cx(
            'absolute inset-x-0 top-0 z-1 w-full resize-none rounded-3xl bg-transparent py-3.5 pr-12 pl-4 text-sm leading-relaxed text-fg outline-none placeholder:font-medium placeholder:text-fg-subtle pointer-coarse:text-base',
            expanded ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-1 scale-95 opacity-0',
            // Thin scrollbar that only shows under the pointer, like the reference.
            scrollable ? 'overflow-y-auto [scrollbar-color:transparent_transparent] [scrollbar-width:thin] hover:[scrollbar-color:var(--color-border-strong)_transparent]' : 'overflow-y-hidden',
            recording && 'pointer-events-none',
          )}
          style={{ transition: tx('height 0.15s ease-out', `opacity 0.3s ease-out, transform 0.3s ease-out, height 0.4s ${SPRINGY}`) }}
        />
        <div ref={topFadeRef} aria-hidden className="pointer-events-none absolute top-0 right-12 left-4 z-2 h-8 bg-linear-to-b from-surface via-surface/90 to-transparent" style={{ opacity: 0 }} />
        <div
          ref={bottomFadeRef}
          aria-hidden
          className="pointer-events-none absolute right-12 left-4 z-2 h-8 bg-linear-to-t from-surface via-surface/90 to-transparent"
          style={{ opacity: 0, top: textHeight - 32, transition: tx('top 0.15s ease-out', `top 0.4s ${SPRINGY}`) }}
        />

        {/* Closed: the pill shows the placeholder and opens on click. */}
        <button
          ref={pillRef}
          type="button"
          onClick={() => expand(true)}
          tabIndex={expanded ? -1 : 0}
          aria-hidden={expanded}
          aria-label={`Escrever uma mensagem: ${placeholder}`}
          className={cx(
            'absolute inset-x-0 top-0 z-1 h-12 cursor-text truncate rounded-full py-3.5 pr-12 pl-4 text-left text-sm font-medium text-fg-subtle outline-none',
            expanded ? 'pointer-events-none translate-y-1 scale-105 opacity-0' : 'translate-y-0 scale-100 opacity-100',
          )}
          style={{ transition: still ? undefined : `all 0.4s ${SPRINGY}` }}
        >
          {placeholder}
        </button>

        {/* Toolbar: model, effort and attach. */}
        <div
          inert={!expanded || recording}
          className={cx(
            'absolute right-12 bottom-2 left-3 z-10 flex items-center',
            expanded && !recording ? 'pointer-events-auto translate-y-0 opacity-100 blur-none' : 'pointer-events-none translate-y-2 opacity-0 blur-sm',
          )}
          style={{ transition: still ? undefined : `opacity 0.3s ${SPRINGY}, transform 0.3s ${SPRINGY}, filter 0.3s ${SPRINGY}` }}
        >
          {showModels && model && (
            <div className="relative">
              <button
                ref={menuButtonRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls={menuOpen ? `${id}-menu` : undefined}
                aria-label={`Modelo: ${model.name}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => (menuOpen ? closeMenu(false) : openMenu(e.detail === 0))}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault()
                    openMenu(true)
                  }
                }}
                className={cx(
                  'group/model flex h-8 items-center gap-1 rounded-full px-2 text-fg-muted outline-offset-1 transition-colors duration-200 hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring',
                  menuOpen && 'bg-muted text-fg',
                )}
              >
                {model.icon && <HugeiconsIcon icon={model.icon} className="size-3.5 opacity-80 transition-opacity group-hover/model:opacity-100" aria-hidden />}
                <span className="text-xs font-semibold select-none">
                  <MorphingText text={model.name} still={still} />
                </span>
              </button>
              <div
                ref={menuRef}
                id={`${id}-menu`}
                role="menu"
                aria-label="Modelo"
                inert={!menuOpen}
                onKeyDown={onMenuKeyDown}
                onMouseLeave={() => setHighlight((h) => ({ ...h, visible: false }))}
                className="surface-overlay absolute bottom-full left-0 z-50 mb-2.5 flex w-44 flex-col gap-0.5 rounded-2xl p-1 backdrop-blur-md"
                style={{
                  transformOrigin: 'bottom left',
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.95)',
                  pointerEvents: menuOpen ? 'auto' : 'none',
                  transition: still ? undefined : `opacity 0.4s ${menuOpen ? POP : SPRINGY}, transform 0.4s ${menuOpen ? POP : SPRINGY}`,
                }}
              >
                {/* The highlight slides between the models under the pointer or the keyboard focus. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-1 top-1 -z-10 h-8 rounded-xl bg-muted"
                  style={{
                    opacity: highlight.visible ? 1 : 0,
                    transform: `translateY(${highlight.index * MENU_ROW}px) scale(${highlight.visible ? 1 : 0.95})`,
                    transition: still ? undefined : highlight.moved ? `transform 0.3s ${SPRINGY}, opacity 0.15s ease` : 'opacity 0.15s ease-out',
                  }}
                />
                {models.map((m, i) => (
                  <button
                    key={m.id}
                    ref={(el) => {
                      itemRefs.current[i] = el
                    }}
                    type="button"
                    role="menuitemradio"
                    aria-checked={m.id === model.id}
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => moveHighlight(i)}
                    onFocus={() => moveHighlight(i)}
                    onClick={(e) => pickModel(m, e.detail === 0)}
                    className="group/item relative flex h-8 w-full items-center justify-between rounded-xl px-2.5 text-left text-xs font-medium text-fg/80 outline-none active:scale-98"
                  >
                    <span className="flex items-center gap-2">
                      {m.icon && <HugeiconsIcon icon={m.icon} className="size-3.5 opacity-85 group-hover/item:opacity-100" aria-hidden />}
                      {m.name}
                    </span>
                    {m.id === model.id && <span aria-hidden className="size-1.5 rounded-full bg-primary" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showEffort && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setEffort((n) => (n + 1) % efforts.length)}
              aria-label={`Esforço de raciocínio: ${efforts[effort]}. Clique para trocar`}
              className="flex h-8 items-center gap-1 rounded-full px-2 text-fg-muted outline-offset-1 transition-colors duration-200 hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <EffortBars level={effort} total={efforts.length} />
              <span className="text-xs font-semibold select-none">
                <MorphingText text={efforts[effort]} still={still} />
              </span>
            </button>
          )}

          {canAttach && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              disabled={attachments.length >= maxAttachments}
              aria-label={attachments.length >= maxAttachments ? `Limite de ${maxAttachments} imagens` : 'Anexar imagens'}
              className="ml-auto grid size-7 place-items-center rounded-full text-fg-muted outline-offset-1 transition-colors duration-200 hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" aria-hidden />
            </button>
          )}
        </div>

        {/* Microphone level while dictating. */}
        <div
          aria-hidden
          className={cx(
            'absolute right-12 bottom-2 z-10 flex h-8 items-center justify-end gap-0.75',
            recording ? 'w-16 translate-x-0 opacity-100' : 'pointer-events-none w-0 translate-x-4 opacity-0',
          )}
          style={{ transition: still ? undefined : `all 0.4s ${SPRINGY}` }}
        >
          {[0, 1, 2, 3, 4].map((b) => (
            <div
              key={b}
              ref={(el) => {
                barRefs.current[b] = el
              }}
              className="w-1 rounded-full bg-primary transition-[height] duration-75 ease-out"
              style={{ height: 4 }}
            />
          ))}
        </div>

        {/* Send, dictate or stop. */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onAction}
          disabled={actionDisabled}
          aria-label={actionLabel}
          className="absolute right-2 bottom-2 z-10 grid size-8 place-items-center rounded-full bg-primary text-primary-fg outline-offset-2 transition-opacity duration-300 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
        >
          <span className="relative grid size-full place-items-center">
            <span className="absolute inset-0 grid place-items-center" style={swap(action === 'send', 45)}>
              <HugeiconsIcon icon={ArrowUp02Icon} className="size-4" strokeWidth={2} aria-hidden />
            </span>
            <span className="absolute inset-0 grid place-items-center" style={swap(action === 'voice', -45)}>
              <HugeiconsIcon icon={Mic01Icon} className="size-4" aria-hidden />
            </span>
            <span className="absolute inset-0 grid place-items-center" style={swap(action === 'stop-voice' || action === 'stop-answer', 45)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="currentColor" />
              </svg>
            </span>
          </span>
        </button>
      </div>

      <p id={`${id}-status`} aria-live="polite" className={cx('px-4 pt-2 text-xs text-fg-muted', !status.visible && 'sr-only')}>
        {status.text}
      </p>

      {preview && <AttachmentPreview attachment={preview.attachment} origin={preview.origin} still={still} onClose={() => setPreview(null)} />}
    </div>
  )
}
