/**
 * Where focus goes when a dialog, drawer or popover opens.
 *
 * On a phone or tablet, focusing a text field calls up the on-screen keyboard:
 * it covers half the screen before the person has even seen what opened. So on
 * touch-only devices a text field is never focused on open — the panel itself
 * is (screen readers still land inside it and read its title), and the
 * keyboard appears only when the person taps the field. With a mouse or a
 * keyboard nothing changes: the field gets focus, ready for typing.
 */

/** No mouse or trackpad: phones and tablets. */
export function isTouchOnly() {
  return typeof matchMedia !== 'undefined' && matchMedia('(hover: none) and (pointer: coarse)').matches
}

const NO_KEYBOARD = /^(button|checkbox|radio|range|color|file|submit|reset|image|hidden)$/

/** Focusing this element would open the on-screen keyboard. */
export function opensKeyboard(el: Element | null | undefined): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true
  return el instanceof HTMLInputElement && !NO_KEYBOARD.test(el.type) && !el.readOnly
}

const FOCUSABLE =
  'button:not(:disabled), [href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'

/** First element that would take focus inside `root`: `[data-autofocus]` if there is one. */
export function firstFocusable(root: ParentNode): HTMLElement | null {
  return root.querySelector<HTMLElement>('[data-autofocus]') ?? root.querySelector<HTMLElement>(FOCUSABLE)
}

/**
 * The element to focus when `root` opens: its first focusable element, unless
 * that would open the keyboard on a touch screen — then `fallback` (the panel).
 */
export function initialFocus(root: ParentNode, fallback: HTMLElement): HTMLElement {
  const first = firstFocusable(root)
  if (!first) return fallback
  return isTouchOnly() && opensKeyboard(first) ? fallback : first
}

/**
 * Opens a <dialog> (`show` calls showModal() or show()) and puts focus where
 * initialFocus says. showModal() focuses the first focusable element by
 * itself — even for a split second, a text field there would call up the
 * keyboard — so when the panel itself should get focus, the dialog's text
 * fields are made inert while it opens, and showModal() never reaches them.
 */
export function openDialog(dialog: HTMLDialogElement, show: () => void) {
  const target = initialFocus(dialog, dialog)
  const quiet = target === dialog
  const fields = quiet
    ? [...dialog.querySelectorAll<HTMLElement>('input, textarea, [contenteditable="true"]')].filter((el) => opensKeyboard(el) && !el.inert)
    : []
  if (quiet) dialog.tabIndex = -1
  else dialog.removeAttribute('tabindex')
  for (const el of fields) el.inert = true
  try {
    show()
  } finally {
    for (const el of fields) el.inert = false
  }
  if (dialog.matches(':modal')) lockPageScroll()
  target.focus({ preventScroll: true })
}

let saved: { overflow: string; paddingRight: string } | null = null
let watcher: MutationObserver | null = null

/**
 * A modal <dialog> makes the page inert but does not stop it scrolling: a wheel or swipe that reaches
 * the end of the dialog's content would carry on to the page behind it. While any modal is open the
 * page stays put, and the scrollbar's width becomes padding so the layout does not shift. The lock goes
 * when no modal is left: it closed (lost `open`) or was removed from the page while open.
 */
function lockPageScroll() {
  const root = document.documentElement
  if (!saved) {
    saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
    const bar = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    if (bar > 0) root.style.paddingRight = `${bar}px`
  }
  const release = () => {
    if (!saved || document.querySelector('dialog:modal')) return
    root.style.overflow = saved.overflow
    root.style.paddingRight = saved.paddingRight
    saved = null
    watcher?.disconnect()
    watcher = null
  }
  // Watches the page rather than the close event, which the browser may hold back while the tab is hidden.
  if (!watcher) {
    watcher = new MutationObserver(release)
    watcher.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
  }
}
