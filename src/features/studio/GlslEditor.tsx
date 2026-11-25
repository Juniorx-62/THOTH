import { useEffect, useRef } from 'react'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, indentWithTab, history, historyKeymap } from '@codemirror/commands'
import { bracketMatching, indentOnInput } from '@codemirror/language'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { EditorState, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, ViewPlugin, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, type DecorationSet, type ViewUpdate } from '@codemirror/view'
import { glslTokens } from './glsl'

const marks = {
  'tok-keyword': Decoration.mark({ class: 'tok-keyword' }),
  'tok-type': Decoration.mark({ class: 'tok-type' }),
  'tok-function': Decoration.mark({ class: 'tok-function' }),
  'tok-number': Decoration.mark({ class: 'tok-number' }),
  'tok-comment': Decoration.mark({ class: 'tok-comment' }),
  'tok-variable': Decoration.mark({ class: 'tok-variable' }),
  'tok-operator': Decoration.mark({ class: 'tok-operator' }),
} as const

/** Syntax highlighting for GLSL: tokens come from glsl.ts (pure, tested), the editor only paints them. */
const highlight = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = this.build(view)
    }
    update(u: ViewUpdate) {
      if (u.docChanged) this.decorations = this.build(u.view)
    }
    build(view: EditorView) {
      const b = new RangeSetBuilder<Decoration>()
      for (const t of glslTokens(view.state.doc.toString())) b.add(t.from, t.to, marks[t.cls])
      return b.finish()
    }
  },
  { decorations: (v) => v.decorations },
)

const setErrorLines = StateEffect.define<number[]>()
const errorLine = Decoration.line({ class: 'cm-glsl-error' })
/** The lines the compiler complained about, marked with a red band and a red line number. */
const errorField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(setErrorLines)) {
        const b = new RangeSetBuilder<Decoration>()
        for (const n of [...e.value].sort((a, b2) => a - b2)) if (n >= 1 && n <= tr.state.doc.lines) b.add(tr.state.doc.line(n).from, tr.state.doc.line(n).from, errorLine)
        deco = b.finish()
      }
    }
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

const theme = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: 'var(--syntax-fg)', fontSize: 'var(--text-xs)', maxHeight: '28rem' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65', overflow: 'auto' },
  '.cm-content': { caretColor: 'var(--color-primary-emphasis)', padding: '8px 0' },
  '.cm-cursor': { borderLeftColor: 'var(--color-primary-emphasis)', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--color-fg-disabled)', border: 'none' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--color-fg-muted)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--color-muted) 45%, transparent)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in oklab, var(--color-primary) 30%, transparent) !important' },
  '.cm-matchingBracket': { backgroundColor: 'color-mix(in oklab, var(--color-primary) 22%, transparent)', outline: 'none' },
  '.cm-selectionMatch': { backgroundColor: 'color-mix(in oklab, var(--color-accent) 18%, transparent)' },
  '.cm-glsl-error': { backgroundColor: 'color-mix(in oklab, var(--color-danger, #ef4444) 18%, transparent)', boxShadow: 'inset 3px 0 0 var(--color-danger, #ef4444)' },
  '&.cm-focused': { outline: 'none' },
})

export interface GlslEditorProps {
  value: string
  onChange: (value: string) => void
  /** 1-based lines to mark as errors. */
  errorLines: number[]
  /** Line to scroll to and select (bump `jump.n` to repeat). */
  jump?: { line: number; n: number }
}

/** CodeMirror for the shader: line numbers, highlighting, error lines, undo and the usual keys. Loaded on demand. */
export default function GlslEditor({ value, onChange, errorLines, jump }: GlslEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const change = useRef(onChange)
  change.current = onChange

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          keymap.of([indentWithTab, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap]),
          highlight,
          errorField,
          theme,
          EditorState.tabSize.of(2),
          EditorView.lineWrapping,
          EditorView.updateListener.of((u) => u.docChanged && change.current(u.state.doc.toString())),
          EditorView.contentAttributes.of({ 'aria-label': 'Código do fragment shader (GLSL)', spellcheck: 'false', autocapitalize: 'off' }),
        ],
      }),
    })
    view.current = v
    return () => {
      v.destroy()
      view.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the editor is created once; later values come in through the effects below
  }, [])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
  }, [value])

  useEffect(() => {
    view.current?.dispatch({ effects: setErrorLines.of(errorLines) })
  }, [errorLines, value])

  useEffect(() => {
    const v = view.current
    if (!v || !jump || jump.line < 1 || jump.line > v.state.doc.lines) return
    const line = v.state.doc.line(jump.line)
    v.dispatch({ selection: { anchor: line.from, head: line.to }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) })
    v.focus()
  }, [jump])

  return <div ref={host} className="overflow-hidden rounded-lg border border-border bg-surface focus-within:outline-2 focus-within:outline-ring" />
}
