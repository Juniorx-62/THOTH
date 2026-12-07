/**
 * Fingerprint of an export: it changes whenever something the validation looks
 * at changes (the files that go into the validation project, the media it
 * fetches, how portable it is) and only then. scripts/check-exports.mjs stores
 * it next to each result in report.json; the export panel computes it again to
 * tell whether the stored result still describes the code on the page.
 *
 * Plain JavaScript on purpose: `crypto.subtle` only exists on secure origins
 * (not on http://192.168.x.x when testing on a phone), and the same synchronous
 * function runs in Node and in the browser. Line endings are normalised because
 * Windows checkouts have CRLF and the GitHub and Vercel builds have LF.
 */
import { LOADING_CODE } from '~/catalog/animations/definitions/code-defaults'
import type { ExportImplementation } from './types'

const normalize = (text: string) => text.replace(/\r\n?/g, '\n')
const byFirst = (a: string[], b: string[]) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)

/** cyrb53 (bryc, public domain): a fast 53-bit string hash with good spread. */
export function cyrb53(text: string) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

/**
 * The fingerprint of one export, or null while part of its code is still
 * loading (an animation's own file): unknown, not changed. Always compute it
 * from `loadExport(ref)` without options, as the validation does: the props and
 * parameters chosen on a page are not what was validated.
 */
export function exportFingerprint(impl: ExportImplementation): string | null {
  const files = impl.files.filter((f) => f.zip !== false)
  if (files.some((f) => f.code.includes(LOADING_CODE))) return null
  const canonical = JSON.stringify([
    impl.format,
    impl.slug,
    impl.portability,
    files.map((f) => [f.path, normalize(f.code)]).sort(byFirst),
    impl.assets.map((a) => [a.path, a.url]).sort(byFirst),
  ])
  return cyrb53(canonical).toString(16).padStart(14, '0')
}
