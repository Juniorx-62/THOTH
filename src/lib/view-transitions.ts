/**
 * Silences the AbortError of View Transitions that were skipped on purpose.
 *
 * When a new transition starts before the previous one finished (quick clicks between pages, or the theme
 * switching during a navigation), the browser skips the old one and rejects its `ready` promise with
 * "AbortError: Transition was skipped". That is the expected outcome, not a failure, but the router
 * (@tanstack/router-core) only awaits `updateCallbackDone` and leaves `ready` unhandled, so each skip
 * printed "Uncaught (in promise)" in the console. This wraps `document.startViewTransition` once to give
 * every `ready` a no-op handler. Whoever awaits `ready` still sees the rejection on their own chain.
 */
export function quietSkippedViewTransitions() {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') return
  const doc = document as Document & { __quietViewTransitions?: true }
  if (doc.__quietViewTransitions) return
  doc.__quietViewTransitions = true
  const original = document.startViewTransition.bind(document)
  document.startViewTransition = ((arg?: Parameters<Document['startViewTransition']>[0]) => {
    const transition = original(arg)
    transition.ready.catch(() => {})
    return transition
  }) as Document['startViewTransition']
}
