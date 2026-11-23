/** Detects the example photos and videos a piece of code points to (pure: runs in the browser and in Node tests). */

const ASSET = /['"`(](\/(?:fotos|kit\/assets)\/[\w./%-]+\.(?:webp|jpe?g|png|avif|gif|svg|mp4|webm))/g

/** `const P = '/fotos/produtos/camiseta-'`: a path prefix kept in a constant. */
const ASSET_CONST = /const\s+(\w+)\s*=\s*['"`](\/(?:fotos|kit\/assets)\/[\w./%-]*)['"`]/g
/** `const photo = (file, …) => ({ src: `…/${file}-p.jpg`, thumb: … })`: a one-line helper that builds paths. */
const ASSET_HELPER = /const\s+(\w+)\s*=\s*\(\s*(\w+)[^)]*\)[^=\n]*=>([^\n]*)/g
const EXT = '(?:webp|jpe?g|png|avif|gif|svg|mp4|webm)'

/**
 * Example photos and videos a piece of code points to on THOTH (/fotos/…, /kit/assets/…): literal
 * paths, and paths built by a small helper from its calls (photo('baloes', …) → …/baloes-p.jpg),
 * also when the helper starts from a constant prefix. Anything else is caught by the validation (404).
 */
export function assetUrls(code: string) {
  let text = code
  for (const [, name, value] of code.matchAll(ASSET_CONST)) text = text.split(`\${${name}}`).join(value)
  const urls = [...text.matchAll(ASSET)].map((m) => m[1])
  for (const [, fn, arg, body] of text.matchAll(ASSET_HELPER)) {
    const templates = [...body.matchAll(new RegExp(`\`(\\/(?:fotos|kit\\/assets)\\/[\\w./%-]*)\\$\\{\\s*${arg}\\s*\\}([\\w./%-]*\\.${EXT})\``, 'g'))]
    if (!templates.length) continue
    for (const call of text.matchAll(new RegExp(`\\b${fn}\\(\\s*['"]([\\w-]+)['"]`, 'g'))) for (const t of templates) urls.push(`${t[1]}${call[1]}${t[2]}`)
  }
  // `/fotos/pessoas/${q.photo}.webp`: the file name comes from a field of a data list; its values are
  // the string literals assigned to that field (photo: 'juliana', id: 'ana').
  const memberTemplate = new RegExp('`(\\/(?:fotos|kit\\/assets)\\/[\\w./%-]*)\\$\\{\\s*\\w+\\.(\\w+)\\s*\\}([\\w./%-]*\\.' + EXT + ')`', 'g')
  for (const [, prefix, field, suffix] of text.matchAll(memberTemplate)) {
    for (const v of text.matchAll(new RegExp('\\b' + field + '\\s*:\\s*[\'"]([\\w-]+)[\'"]', 'g'))) urls.push(prefix + v[1] + suffix)
  }
  return [...new Set(urls)]
}
