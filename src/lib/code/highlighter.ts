import { cssLanguage } from '@codemirror/lang-css'
import { htmlLanguage } from '@codemirror/lang-html'
import { javascriptLanguage, tsxLanguage } from '@codemirror/lang-javascript'
import { highlightCode, tagHighlighter, tags as t } from '@lezer/highlight'

/**
 * One highlighter for the whole app — static code blocks and the CodeMirror
 * editor emit the same `tok-*` classes, coloured by --syntax-* tokens.
 */
export const thothHighlighter = tagHighlighter([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.definitionKeyword, t.operatorKeyword, t.modifier, t.self], class: 'tok-keyword' },
  { tag: [t.string, t.special(t.string), t.regexp, t.escape, t.docString], class: 'tok-string' },
  { tag: [t.number, t.bool, t.null, t.atom, t.unit, t.color, t.integer, t.float], class: 'tok-number' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.function(t.definition(t.variableName))], class: 'tok-function' },
  { tag: [t.typeName, t.className, t.namespace, t.standard(t.typeName)], class: 'tok-type' },
  { tag: [t.tagName, t.standard(t.tagName)], class: 'tok-tag' },
  { tag: [t.attributeName, t.propertyName, t.definition(t.propertyName), t.special(t.propertyName)], class: 'tok-property' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], class: 'tok-comment' },
  { tag: [t.punctuation, t.bracket, t.angleBracket, t.squareBracket, t.paren, t.brace, t.separator], class: 'tok-punctuation' },
  { tag: [t.operator, t.derefOperator, t.arithmeticOperator, t.logicOperator, t.compareOperator, t.definitionOperator], class: 'tok-operator' },
  { tag: [t.variableName, t.labelName], class: 'tok-variable' },
  { tag: t.definition(t.variableName), class: 'tok-definition' },
  { tag: [t.heading, t.strong], class: 'tok-heading' },
  { tag: t.invalid, class: 'tok-invalid' },
])

export type CodeLanguage = 'tsx' | 'jsx' | 'ts' | 'js' | 'css' | 'html' | 'json' | 'text'

export function languageFromFilename(name: string): CodeLanguage {
  const ext = name.split('.').pop()?.toLowerCase()
  if (ext === 'tsx') return 'tsx'
  if (ext === 'jsx') return 'jsx'
  if (ext === 'ts' || ext === 'mts') return 'ts'
  if (ext === 'js' || ext === 'mjs') return 'js'
  if (ext === 'css') return 'css'
  if (ext === 'html' || ext === 'htm') return 'html'
  if (ext === 'json') return 'json'
  return 'text'
}

function parserFor(lang: CodeLanguage) {
  switch (lang) {
    case 'tsx':
    case 'ts':
      return tsxLanguage.parser
    case 'jsx':
    case 'js':
    case 'json':
      return javascriptLanguage.parser.configure({ dialect: 'jsx' })
    case 'css':
      return cssLanguage.parser
    case 'html':
      return htmlLanguage.parser
    default:
      return null
  }
}

export interface Token {
  text: string
  cls: string
}

/** Tokenises code into lines of classed spans. */
export function highlightLines(code: string, lang: CodeLanguage): Token[][] {
  const lines: Token[][] = [[]]
  const parser = parserFor(lang)
  if (!parser) {
    return code.split('\n').map((l) => [{ text: l, cls: '' }])
  }
  highlightCode(
    code,
    parser.parse(code),
    thothHighlighter,
    (text, cls) => lines[lines.length - 1].push({ text, cls }),
    () => lines.push([]),
  )
  return lines
}
