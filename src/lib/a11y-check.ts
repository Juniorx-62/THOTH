/**
 * Quick, dependency-free accessibility checks for a live preview. It covers the
 * mistakes that most often slip into copied UI code — it is not a full audit
 * (no colour contrast, no screen-reader testing).
 */
export interface A11yIssue {
  id: string
  /** Short rule name shown to the user. */
  rule: string
  /** What is wrong and how to fix it, in plain words. */
  help: string
  /** Readable description of the element (tag, text, classes). */
  element: string
  node: Element
  severity: 'error' | 'warning'
}

const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

function textOf(el: Element) {
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim()
}

function hidden(el: Element) {
  if (el.closest('[hidden], [inert]')) return true
  const s = getComputedStyle(el)
  return s.display === 'none' || s.visibility === 'hidden'
}

/** Accessible name, close enough for the common cases (aria-labelledby, aria-label, label, alt, title, text). */
export function accessibleName(el: Element): string {
  const by = el.getAttribute('aria-labelledby')
  if (by) {
    const txt = by
      .split(/\s+/)
      .map((id) => el.ownerDocument.getElementById(id))
      .map((n) => (n ? textOf(n) : ''))
      .join(' ')
      .trim()
    if (txt) return txt
  }
  const aria = el.getAttribute('aria-label')?.trim()
  if (aria) return aria
  // Labelable elements (button, input, select, textarea, meter, output, progress) take <label> text.
  const labelled = (el as HTMLButtonElement).labels
  if (labelled && labelled.length) {
    const labels = [...labelled].map(textOf).join(' ').trim()
    if (labels) return labels
  }
  if (el instanceof HTMLInputElement && ['button', 'submit', 'reset'].includes(el.type)) return el.value
  if (el instanceof HTMLImageElement) return el.alt
  const own = textOf(el) || [...el.querySelectorAll('img[alt], svg[aria-label], [role="img"][aria-label]')].map((n) => n.getAttribute('alt') ?? n.getAttribute('aria-label') ?? '').join(' ')
  return (own || el.getAttribute('title') || '').trim()
}

function describe(el: Element) {
  const tag = el.tagName.toLowerCase()
  const role = el.getAttribute('role')
  const txt = textOf(el).slice(0, 40)
  const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter(Boolean).slice(0, 2).join('.') : ''
  return `<${tag}${role ? ` role="${role}"` : ''}${cls ? ` class="${cls}…"` : ''}>${txt ? ` “${txt}”` : ''}`
}

export function auditElement(root: Element): A11yIssue[] {
  const issues: A11yIssue[] = []
  let n = 0
  const add = (node: Element, rule: string, help: string, severity: A11yIssue['severity'] = 'error') =>
    issues.push({ id: `${rule}-${n++}`, rule, help, node, severity, element: describe(node) })

  // 1. Controls without a name.
  for (const el of root.querySelectorAll('button, a[href], [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"], [role="slider"]')) {
    if (hidden(el)) continue
    if (!accessibleName(el)) add(el, 'Controle sem nome', 'Quem usa leitor de tela não sabe o que este controle faz. Dê um texto visível ou um aria-label.')
  }

  // 2. Form fields without a label.
  for (const el of root.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea, [role="combobox"], [role="textbox"], [role="spinbutton"]')) {
    if (hidden(el)) continue
    if (!accessibleName(el)) {
      const ph = el.getAttribute('placeholder')
      add(
        el,
        'Campo sem rótulo',
        ph ? `O campo só tem o texto de exemplo “${ph}”, que some ao digitar. Use um <label> ou aria-label.` : 'Ligue o campo a um <label> (for/id) ou use aria-label.',
        ph ? 'warning' : 'error',
      )
    }
  }

  // 3. Images without a text alternative.
  for (const el of root.querySelectorAll('img')) {
    if (hidden(el) || el.closest('[aria-hidden="true"]')) continue
    if (!el.hasAttribute('alt')) add(el, 'Imagem sem alt', 'Toda imagem precisa de alt: descreva o conteúdo, ou use alt="" se ela for só decorativa.')
  }
  for (const el of root.querySelectorAll('[role="img"]')) {
    if (!el.closest('[aria-hidden="true"]') && !accessibleName(el)) add(el, 'Imagem sem descrição', 'Elementos com role="img" precisam de aria-label ou aria-labelledby.')
  }

  // 4. Focusable content inside aria-hidden.
  for (const el of root.querySelectorAll('[aria-hidden="true"]')) {
    if (el.closest('[inert]')) continue
    const f = [...el.querySelectorAll(FOCUSABLE)].find((x) => !hidden(x) && (x as HTMLElement).tabIndex >= 0)
    if (f) add(f, 'Foco escondido', 'Este elemento recebe foco pelo teclado, mas está dentro de aria-hidden: o leitor de tela não o anuncia. Tire o aria-hidden ou o foco.')
  }

  // 5. Positive tabindex reorders the keyboard path.
  for (const el of root.querySelectorAll('[tabindex]')) {
    if (Number(el.getAttribute('tabindex')) > 0) add(el, 'tabindex positivo', 'Valores acima de 0 mudam a ordem do Tab e confundem quem navega pelo teclado. Use 0 ou -1.', 'warning')
  }

  // 6. Duplicate ids break label/aria references.
  const seen = new Map<string, Element>()
  for (const el of root.querySelectorAll('[id]')) {
    const id = el.id
    if (seen.has(id)) add(el, 'id repetido', `O id “${id}” aparece mais de uma vez: rótulos e aria-* podem apontar para o elemento errado.`)
    else seen.set(id, el)
  }

  // 7. Buttons that don't say what kind they are inside forms.
  for (const el of root.querySelectorAll('form button:not([type])')) {
    add(el, 'Botão sem type', 'Dentro de um formulário, um <button> sem type envia o formulário. Use type="button" quando não for o envio.', 'warning')
  }
  return issues
}
