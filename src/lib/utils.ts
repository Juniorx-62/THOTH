/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function createId(prefix = 'id'): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}_${Date.now().toString(36)}${rand}`
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * "1 componente", "3 componentes". The default plural adds "s"; pass `many`
 * for irregular words: pluralize(n, 'animação', 'animações').
 */
export function pluralize(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`
}

/**
 * "agora mesmo", "há 5 min", "há 2 horas", "ontem", "há 3 dias"; from a week
 * on, the date (15/11/2026). Future dates read "em 5 min", "amanhã".
 */
export function formatRelativeTime(iso: string, now = Date.now()): string {
  const diff = (new Date(iso).getTime() - now) / 1000
  const abs = Math.abs(diff)
  const relative = (text: string) => (diff < 0 ? `há ${text}` : `em ${text}`)
  if (abs < 45) return 'agora mesmo'
  if (abs < 3600) return relative(`${Math.max(1, Math.round(abs / 60))} min`)
  if (abs < 86400) {
    const hours = Math.round(abs / 3600)
    return relative(hours === 1 ? '1 hora' : `${hours} horas`)
  }
  if (abs < 86400 * 7) {
    const days = Math.round(abs / 86400)
    if (days === 1) return diff < 0 ? 'ontem' : 'amanhã'
    return relative(`${days} dias`)
  }
  return formatDate(iso)
}

/** 15/11/2026. `utc` for catalog dates rendered on the server, so SSR and client agree. */
export function formatDate(iso: string, utc = false): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: utc ? 'UTC' : undefined })
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  // Brazilian decimal comma: "1,2 MB".
  return `${value.toFixed(value < 10 ? 1 : 0).replace('.', ',')} ${units[i]}`
}

export function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/** Deterministic small hash — used for stable "random" picks and cover hues. */
export function hashString(value: string): number {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function downloadFile(filename: string, content: string | Blob, type = 'text/plain'): void {
  const blob = typeof content === 'string' ? new Blob([content], { type }) : content
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  const ok = document.execCommand('copy')
  ta.remove()
  if (!ok) throw new Error('Não foi possível copiar: o navegador bloqueou a área de transferência.')
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (tag === 'INPUT') {
    const type = (target as HTMLInputElement).type
    return !['checkbox', 'radio', 'button', 'submit', 'range', 'color'].includes(type)
  }
  return !!target.closest('.cm-editor')
}
