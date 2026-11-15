import { useEffect, useRef } from 'react'
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { bracketMatching, foldGutter, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { Compartment, EditorState, type Extension } from '@codemirror/state'
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view'
import { useSettings } from '~/data/stores/settings'
import { thothHighlighter } from '~/lib/code/highlighter'

/** Line wrapping follows the shared code-wrap setting. */
const wrapping = new Compartment()
const wrapExt = (on: boolean) => (on ? EditorView.lineWrapping : [])

function languageFor(name: string): Extension {
  if (name.endsWith('.css')) return css()
  if (name.endsWith('.html')) return html()
  return javascript({ jsx: true, typescript: /\.tsx?$/.test(name) })
}

/** Editor chrome themed entirely with THOTH tokens. */
const thothTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'transparent', color: 'var(--syntax-fg)', fontSize: '12.5px' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.7' },
  '.cm-content': { caretColor: 'var(--color-primary-emphasis)', padding: '10px 0' },
  '.cm-cursor': { borderLeftColor: 'var(--color-primary-emphasis)', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--color-fg-disabled)', border: 'none' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--color-fg-muted)' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--color-muted) 45%, transparent)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in oklab, var(--color-primary) 30%, transparent) !important',
  },
  '.cm-matchingBracket': { backgroundColor: 'color-mix(in oklab, var(--color-primary) 22%, transparent)', outline: 'none' },
  '.cm-selectionMatch': { backgroundColor: 'color-mix(in oklab, var(--color-accent) 18%, transparent)' },
  '.cm-foldGutter span': { color: 'var(--color-fg-subtle)' },
  '.cm-tooltip': { backgroundColor: 'var(--color-surface-overlay)', border: '1px solid var(--color-border-strong)', borderRadius: '8px' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--color-muted)', color: 'var(--color-fg)' },
  '.cm-panels': { backgroundColor: 'var(--color-surface)', color: 'var(--color-fg)', borderColor: 'var(--color-border)' },
  '.cm-searchMatch': { backgroundColor: 'color-mix(in oklab, var(--color-warning) 30%, transparent)' },
  '&.cm-focused': { outline: 'none' },
})

function createState(doc: string, name: string, onChange: (value: string) => void, extraKeys: Extension, wrap: boolean): EditorState {
  return EditorState.create({
    doc,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      foldGutter(),
      history(),
      drawSelection(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      autocompletion(),
      rectangularSelection(),
      crosshairCursor(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      extraKeys,
      keymap.of([indentWithTab, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap]),
      languageFor(name),
      syntaxHighlighting(thothHighlighter),
      thothTheme,
      EditorState.tabSize.of(2),
      wrapping.of(wrapExt(wrap)),
      EditorView.updateListener.of((u) => u.docChanged && onChange(u.state.doc.toString())),
      EditorView.contentAttributes.of({ 'aria-label': `Editor de código: ${name}` }),
    ],
  })
}

interface CodeEditorProps {
  /** Unique key per file — each file keeps its own undo history. */
  fileName: string
  value: string
  onChange: (value: string) => void
  /** Bump to discard cached states (new project loaded). */
  resetKey: number
  onRun: () => void
  onSave: () => void
}

export function CodeEditor({ fileName, value, onChange, resetKey, onRun, onSave }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const states = useRef(new Map<string, EditorState>())
  const current = useRef(fileName)
  const { data: settings } = useSettings()
  const wrapRef = useRef(settings.codeWrap)
  wrapRef.current = settings.codeWrap
  const handlers = useRef({ onChange, onRun, onSave })
  handlers.current = { onChange, onRun, onSave }

  const keys = useRef(
    keymap.of([
      { key: 'Mod-Enter', run: () => (handlers.current.onRun(), true) },
      { key: 'Mod-s', preventDefault: true, run: () => (handlers.current.onSave(), true) },
    ]),
  )

  const make = (doc: string, name: string) => createState(doc, name, (v) => handlers.current.onChange(v), keys.current, wrapRef.current)

  useEffect(() => {
    view.current?.dispatch({ effects: wrapping.reconfigure(wrapExt(settings.codeWrap)) })
    // Cached per-file states keep their own config; drop them so they pick the new one.
    states.current.clear()
  }, [settings.codeWrap])

  useEffect(() => {
    if (!host.current) return
    view.current = new EditorView({ state: make(value, fileName), parent: host.current })
    return () => view.current?.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    states.current.clear()
    view.current?.setState(make(value, fileName))
    current.current = fileName
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  useEffect(() => {
    const v = view.current
    if (!v || current.current === fileName) return
    states.current.set(current.current, v.state)
    const cached = states.current.get(fileName)
    v.setState(cached && cached.doc.toString() === value ? cached : make(value, fileName))
    current.current = fileName
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileName])

  return <div ref={host} translate="no" className="h-full min-h-0 overflow-hidden [&_.cm-editor]:h-full" />
}
