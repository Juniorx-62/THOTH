import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  BookOpen,
  ChevronDown,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Moon,
  Package,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  Sun,
  Terminal,
  Trash2,
  X,
} from 'lucide-react'
import { catalog, getComponent, getExample } from '~/catalog'
import { blankExample } from '~/catalog/examples/registry'
import { sandboxApps } from '~/catalog/components/sandbox-apps'
import { useResolvedTheme } from '~/components/app/preferences'
import { Badge, Button, DropdownMenu, EmptyState, Kbd, Popover, Spinner, Switch, Tabs, Tooltip, useToast } from '~/components/ui'
import { updateSettings, useSettings } from '~/data/stores/settings'
import { deleteSnippet, saveDraft, saveSnippet, snippetsStore, useSnippets, type PlaygroundDraft } from '~/data/stores/snippets'
import type { SnippetFile } from '~/data/types'
import { detectDependencies } from '~/lib/code/dependencies'
import { cn, copyText, downloadFile, formatRelativeTime } from '~/lib/utils'
import { CodeEditor } from './CodeEditor'
import { buildHtmlDocument, buildReactDocument, cdnUrl, compileReact, type ResolvedDependency } from './sandbox'

interface LogEntry {
  id: number
  level: 'log' | 'info' | 'warn' | 'error' | 'debug' | 'system'
  text: string
  at: number
}

type Status = 'idle' | 'compiling' | 'running' | 'error'

const fromExample = (id: string): PlaygroundDraft | null => {
  const ex = getExample(id)
  return ex ? { title: ex.title, mode: ex.mode, files: structuredClone(ex.files), origin: { kind: 'example', id } } : null
}

const fromComponent = (id: string): PlaygroundDraft | null => {
  const def = getComponent(id)
  if (!def) return null
  const app = sandboxApps[id]
  return {
    title: `${def.name} playground`,
    mode: 'react',
    files: [
      { name: 'App.tsx', content: app ?? `export default function App() {\n  return <p className="p-8">Import ./${def.files[0].name} and render it here.</p>\n}\n` },
      ...def.files.map((f) => ({ name: f.name, content: f.source })),
    ],
    origin: { kind: 'component', id },
  }
}

const entryFile = (files: SnippetFile[]) =>
  files.find((f) => /^App\.(t|j)sx?$/.test(f.name))?.name ?? files.find((f) => /\.(t|j)sx?$/.test(f.name))?.name ?? ''

export function CodePlayground({ search }: { search: { component?: string; example?: string; new?: number } }) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data: settings } = useSettings()
  const { data: snippets, status: snippetsStatus } = useSnippets()
  const appTheme = useResolvedTheme()

  const [draft, setDraft] = useState<PlaygroundDraft | null>(null)
  const [activeFile, setActiveFile] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [doc, setDoc] = useState('')
  const [runId, setRunId] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [deps, setDeps] = useState<ResolvedDependency[]>([])
  const [bottomTab, setBottomTab] = useState<'console' | 'deps'>('console')
  const [mobilePane, setMobilePane] = useState<'code' | 'preview'>('code')
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light' | null>(null)
  const [addingFile, setAddingFile] = useState(false)
  const iframe = useRef<HTMLIFrameElement>(null)
  const logSeq = useRef(0)
  const theme = previewTheme ?? appTheme

  const load = useCallback((next: PlaygroundDraft) => {
    setDraft(next)
    setActiveFile(next.files[0]?.name ?? '')
    setResetKey((k) => k + 1)
    setLogs([])
  }, [])

  // Initial project: URL intent → saved draft → first example.
  const initialized = useRef(false)
  useEffect(() => {
    const hasIntent = !!(search.component || search.example || search.new)
    // After we strip the intent from the URL, keep the loaded project.
    if (initialized.current && !hasIntent) return
    let cancelled = false
    void snippetsStore.ready().then((state) => {
      if (cancelled) return
      // Mark as initialised only once a project is actually loaded: if the
      // effect is cleaned up before ready() resolves (double-invoked effects in
      // development, a fast remount), the next run must still load one.
      initialized.current = true
      const intent =
        (search.component && fromComponent(search.component)) ||
        (search.example && fromExample(search.example)) ||
        (search.new ? { ...structuredClone(blankExample('react')), origin: undefined, title: 'Untitled' } : null)
      const initial = intent ?? state.draft ?? fromExample(catalog.examples[0].id)!
      load(initial as PlaygroundDraft)
      if (intent) navigate({ to: '/code', search: {}, replace: true })
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.component, search.example, search.new])

  // Persist the working draft.
  useEffect(() => {
    if (!draft) return
    const t = setTimeout(() => saveDraft(draft), 400)
    return () => clearTimeout(t)
  }, [draft])

  // Console bridge — only messages from our own iframe are accepted.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!iframe.current || e.source !== iframe.current.contentWindow) return
      const data = e.data as { __thoth?: boolean; level?: LogEntry['level']; text?: string }
      if (!data?.__thoth || typeof data.text !== 'string') return
      setLogs((l) => [...l.slice(-499), { id: ++logSeq.current, level: data.level ?? 'log', text: data.text!.slice(0, 20000), at: Date.now() }])
      if (data.level === 'error') setStatus('error')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const run = useCallback(async () => {
    if (!draft) return
    setStatus('compiling')
    setLogs([])
    if (draft.mode === 'html') {
      const js = draft.files.filter((f) => /\.m?js$/.test(f.name)).map((f) => f.content).join('\n')
      setDeps(
        detectDependencies(js)
          .filter((d) => d.kind === 'package')
          .map((d) => ({ specifier: d.name, url: cdnUrl(d.name), version: d.version })),
      )
      setDoc(buildHtmlDocument(draft.files, theme))
    } else {
      const entry = entryFile(draft.files)
      if (!entry) {
        setStatus('error')
        setLogs([{ id: ++logSeq.current, level: 'error', text: 'Add an App.tsx (or any .tsx/.jsx) file with a default export.', at: Date.now() }])
        return
      }
      const result = await compileReact(draft.files)
      if (!result.ok) {
        setStatus('error')
        setLogs([{ id: ++logSeq.current, level: 'error', text: `Compile error: ${result.error}`, at: Date.now() }])
        return
      }
      setDeps(result.dependencies)
      const css = draft.files.filter((f) => f.name.endsWith('.css')).map((f) => f.content).join('\n')
      setDoc(buildReactDocument(result, entry, css, theme))
    }
    setRunId((n) => n + 1)
    setStatus('running')
  }, [draft, theme])

  // Auto-run (debounced) after edits, and once after a project loads.
  useEffect(() => {
    if (!draft || !settings.autoRunCode) return
    const t = setTimeout(() => void run(), resetKey && runId === 0 ? 50 : 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.files, settings.autoRunCode, theme])

  useEffect(() => {
    if (draft && !settings.autoRunCode && runId === 0) void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  const file = draft?.files.find((f) => f.name === activeFile) ?? draft?.files[0]

  const updateFile = (content: string) =>
    setDraft((d) => (d ? { ...d, files: d.files.map((f) => (f.name === file?.name ? { ...f, content } : f)) } : d))

  const save = () => {
    if (!draft) return
    const wasSaved = draft.origin?.kind === 'snippet'
    const id = saveSnippet(draft)
    setDraft((d) => (d ? { ...d, origin: { kind: 'snippet', id } } : d))
    toast({ title: wasSaved ? 'Snippet updated' : 'Snippet saved', description: draft.title, variant: 'success' })
  }

  const addFile = (name: string) => {
    if (!draft) return
    const clean = name.trim()
    if (!/^[\w.-]+\.(tsx|ts|jsx|js|css|html)$/.test(clean)) {
      toast({ title: 'Invalid file name', description: 'Use letters, numbers and one of .tsx .ts .jsx .js .css', variant: 'error' })
      return
    }
    if (draft.files.some((f) => f.name === clean)) {
      toast({ title: 'A file with that name exists', variant: 'warning' })
      return
    }
    const content = /\.(t|j)sx$/.test(clean)
      ? `export function ${clean.replace(/\..*$/, '').replace(/[^A-Za-z0-9]/g, '')}() {\n  return <div />\n}\n`
      : ''
    setDraft({ ...draft, files: [...draft.files, { name: clean, content }] })
    setActiveFile(clean)
    setAddingFile(false)
  }

  const removeFile = (name: string) => {
    if (!draft) return
    setDraft({ ...draft, files: draft.files.filter((f) => f.name !== name) })
    if (activeFile === name) setActiveFile(draft.files[0].name)
  }

  const exampleMenu = useMemo(
    () => [
      { type: 'label' as const, label: 'React (esm.sh)' },
      ...catalog.examples.filter((e) => e.mode === 'react').map((e) => ({ label: e.title, onSelect: () => load(fromExample(e.id)!) })),
      { type: 'separator' as const },
      { type: 'label' as const, label: 'HTML · CSS · JS (offline)' },
      ...catalog.examples.filter((e) => e.mode === 'html').map((e) => ({ label: e.title, onSelect: () => load(fromExample(e.id)!) })),
    ],
    [load],
  )

  if (!draft || !file) {
    return (
      <div className="flex flex-1 items-center justify-center p-10">
        <Spinner variant="stylus" size="lg" label="Loading editor" />
      </div>
    )
  }

  const errors = logs.filter((l) => l.level === 'error').length

  return (
    <div className="flex min-h-[calc(100dvh-var(--layout-header))] flex-col lg:h-[calc(100dvh-var(--layout-header))]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 sm:px-4">
        <input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          aria-label="Snippet title"
          className="h-8 min-w-0 flex-1 rounded-md bg-transparent px-2 text-sm font-medium text-fg outline-none hover:bg-muted/60 focus:bg-muted sm:max-w-64"
        />
        <Badge mono tone={draft.mode === 'react' ? 'primary' : 'neutral'}>
          {draft.mode === 'react' ? 'React · TSX' : 'HTML · CSS · JS'}
        </Badge>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <DropdownMenu items={exampleMenu} align="end">
            <Button variant="ghost" size="sm" leftIcon={<BookOpen />} rightIcon={<ChevronDown />}>
              Examples
            </Button>
          </DropdownMenu>
          <Popover
            label="Saved snippets"
            align="end"
            className="w-80 p-2"
            content={(close) => (
              <div className="flex flex-col">
                <div className="inscription px-2 pt-1 pb-2 text-fg-subtle">Saved snippets</div>
                {snippetsStatus === 'loading' ? (
                  <Spinner className="m-4" />
                ) : snippets.items.length === 0 ? (
                  <EmptyState variant="compact" title="No saved snippets" description="Press Save (Ctrl/⌘ S) to keep this project." />
                ) : (
                  <ul className="flex max-h-72 flex-col overflow-y-auto">
                    {snippets.items.map((s) => (
                      <li key={s.id} className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted">
                        <button
                          className="flex min-w-0 flex-1 flex-col text-left"
                          onClick={() => {
                            load({ title: s.title, mode: s.mode, files: structuredClone(s.files), origin: { kind: 'snippet', id: s.id } })
                            close()
                          }}
                        >
                          <span className="truncate text-sm text-fg">{s.title}</span>
                          <span className="text-xs text-fg-subtle">
                            {s.mode === 'react' ? 'React' : 'HTML'} · {formatRelativeTime(s.updatedAt)}
                          </span>
                        </button>
                        <button
                          aria-label={`Delete ${s.title}`}
                          onClick={() => {
                            deleteSnippet(s.id)
                            toast({ title: 'Snippet deleted', description: s.title })
                          }}
                          className="grid size-7 place-items-center rounded-md text-fg-subtle opacity-0 group-hover:opacity-100 hover:text-error focus-visible:opacity-100"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          >
            <Button variant="ghost" size="sm" leftIcon={<FolderOpen />}>
              Snippets{snippets.items.length ? ` · ${snippets.items.length}` : ''}
            </Button>
          </Popover>
          <DropdownMenu
            align="end"
            items={[
              { label: 'New React project', onSelect: () => load({ ...structuredClone(blankExample('react')), title: 'Untitled', origin: undefined } as PlaygroundDraft) },
              { label: 'New HTML project', onSelect: () => load({ ...structuredClone(blankExample('html')), title: 'Untitled', origin: undefined } as PlaygroundDraft) },
            ]}
          >
            <Button variant="ghost" size="sm" rightIcon={<ChevronDown />}>
              New
            </Button>
          </DropdownMenu>
          <Tooltip content="Save snippet" shortcut="Ctrl S">
            <Button variant="secondary" size="sm" leftIcon={<Save />} onClick={save}>
              Save
            </Button>
          </Tooltip>
          <Tooltip content="Run" shortcut="Ctrl ↵">
            <Button size="sm" leftIcon={<Play />} onClick={() => void run()} loading={status === 'compiling'}>
              Run
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="border-b border-border px-3 py-2 lg:hidden">
        <Tabs
          aria-label="Pane"
          variant="segmented"
          size="sm"
          fullWidth
          value={mobilePane}
          onValueChange={(v) => setMobilePane(v as 'code' | 'preview')}
          items={[
            { id: 'code', label: 'Code' },
            { id: 'preview', label: 'Preview', badge: errors || undefined },
          ]}
        />
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        {/* Editor */}
        <section aria-label="Editor" className={cn('flex min-h-[60dvh] min-w-0 flex-col border-border lg:min-h-0 lg:border-r', mobilePane !== 'code' && 'hidden lg:flex')}>
          <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-background-subtle px-2 scrollbar-none">
            {draft.files.map((f) => {
              const isEntry = f.name === entryFile(draft.files) || (draft.mode === 'html' && f.name === 'index.html')
              return (
                <div
                  key={f.name}
                  className={cn(
                    'group flex h-9 shrink-0 items-center gap-1 border-b-2 px-2 text-xs',
                    f.name === file.name ? 'border-primary-emphasis text-fg' : 'border-transparent text-fg-muted hover:text-fg',
                  )}
                >
                  <button onClick={() => setActiveFile(f.name)} className="font-mono outline-none focus-visible:underline">
                    {f.name}
                  </button>
                  {!isEntry && (
                    <button aria-label={`Remove ${f.name}`} onClick={() => removeFile(f.name)} className="grid size-4 place-items-center rounded text-fg-subtle opacity-0 group-hover:opacity-100 hover:bg-muted focus-visible:opacity-100">
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              )
            })}
            {addingFile ? (
              <form
                className="flex shrink-0 items-center"
                onSubmit={(e) => {
                  e.preventDefault()
                  addFile(String(new FormData(e.currentTarget).get('name') ?? ''))
                }}
              >
                <input
                  name="name"
                  autoFocus
                  placeholder={draft.mode === 'react' ? 'Card.tsx' : 'extra.css'}
                  aria-label="New file name"
                  onBlur={() => setAddingFile(false)}
                  onKeyDown={(e) => e.key === 'Escape' && setAddingFile(false)}
                  className="h-6 w-28 rounded border border-border-strong bg-surface px-1.5 font-mono text-xs text-fg outline-none focus:border-primary"
                />
              </form>
            ) : (
              <Tooltip content="Add file">
                <button aria-label="Add file" onClick={() => setAddingFile(true)} className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <FilePlus2 className="size-3.5" />
                </button>
              </Tooltip>
            )}
            <div className="ml-auto flex shrink-0 items-center gap-0.5 pl-2">
              <Tooltip content={`Copy ${file.name}`}>
                <button
                  aria-label={`Copy ${file.name}`}
                  onClick={() =>
                    copyText(file.content).then(
                      () => toast({ title: 'Copied to clipboard', description: file.name, duration: 2000 }),
                      () => toast({ title: 'Clipboard unavailable', variant: 'error' }),
                    )
                  }
                  className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
                >
                  <Copy className="size-3.5" />
                </button>
              </Tooltip>
              <Tooltip content={`Download ${file.name}`}>
                <button aria-label={`Download ${file.name}`} onClick={() => downloadFile(file.name, file.content)} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <Download className="size-3.5" />
                </button>
              </Tooltip>
            </div>
          </div>
          <div className="min-h-0 flex-1 bg-background">
            <CodeEditor fileName={file.name} value={file.content} onChange={updateFile} resetKey={resetKey} onRun={() => void run()} onSave={save} />
          </div>
          <div className="flex items-center gap-3 border-t border-border px-3 py-1.5 text-xs text-fg-subtle">
            <Switch size="sm" checked={settings.autoRunCode} onCheckedChange={(v) => updateSettings({ autoRunCode: v })} label="Auto-run" />
            <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
              <Kbd keys="mod+enter" /> run <Kbd keys="mod+s" /> save
            </span>
          </div>
        </section>

        {/* Preview + console */}
        <section aria-label="Preview" className={cn('flex min-h-[70dvh] min-w-0 flex-col lg:min-h-0', mobilePane !== 'preview' && 'hidden lg:flex')}>
          <div className="flex items-center gap-2 border-b border-border bg-background-subtle px-3 py-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
              <ShieldCheck className="size-3.5 text-success" aria-hidden />
              Sandboxed iframe · isolated origin
            </span>
            <span
              className={cn(
                'ml-auto inline-flex items-center gap-1.5 font-mono text-2xs',
                status === 'error' ? 'text-error' : status === 'compiling' ? 'text-warning' : 'text-fg-subtle',
              )}
              aria-live="polite"
            >
              <span className={cn('size-1.5 rounded-full', status === 'error' ? 'bg-error' : status === 'compiling' ? 'bg-warning' : status === 'running' ? 'bg-success' : 'bg-fg-subtle')} />
              {status === 'compiling' ? 'compiling' : status === 'error' ? 'error' : status === 'running' ? 'running' : 'idle'}
            </span>
            <Tooltip content={theme === 'dark' ? 'Light preview' : 'Dark preview'}>
              <button
                aria-label="Toggle preview theme"
                onClick={() => setPreviewTheme(theme === 'dark' ? 'light' : 'dark')}
                className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
              >
                {theme === 'dark' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              </button>
            </Tooltip>
            <Tooltip content="Reload preview">
              <button aria-label="Reload preview" onClick={() => void run()} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                <RefreshCw className="size-3.5" />
              </button>
            </Tooltip>
          </div>
          <div className="relative min-h-0 flex-1 bg-background">
            {doc ? (
              <iframe
                key={runId}
                ref={iframe}
                title="Code preview"
                srcDoc={doc}
                sandbox="allow-scripts allow-modals"
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full border-0 bg-background"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-sm text-fg-subtle">Press Run to render.</div>
            )}
          </div>
          <div className="flex h-56 shrink-0 flex-col border-t border-border bg-background-subtle">
            <div className="flex items-center gap-2 border-b border-border px-2">
              <Tabs
                aria-label="Output"
                size="sm"
                variant="pills"
                className="py-1"
                value={bottomTab}
                onValueChange={(v) => setBottomTab(v as 'console' | 'deps')}
                items={[
                  { id: 'console', label: 'Console', icon: <Terminal />, badge: logs.length || undefined },
                  { id: 'deps', label: 'Dependencies', icon: <Package />, badge: deps.length || undefined },
                ]}
              />
              {bottomTab === 'console' && logs.length > 0 && (
                <button onClick={() => setLogs([])} className="ml-auto rounded px-2 py-1 text-xs text-fg-subtle hover:bg-muted hover:text-fg">
                  Clear
                </button>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto font-mono text-xs" role="log" aria-label="Console output">
              {bottomTab === 'console' ? (
                logs.length === 0 ? (
                  <p className="px-3 py-3 text-fg-subtle">Console output from the sandbox appears here.</p>
                ) : (
                  logs.map((l) => (
                    <div
                      key={l.id}
                      className={cn(
                        'flex gap-3 border-b border-border/60 px-3 py-1.5 whitespace-pre-wrap',
                        l.level === 'error' && 'bg-error/8 text-error',
                        l.level === 'warn' && 'bg-warning/8 text-warning',
                        l.level === 'info' && 'text-info',
                        l.level === 'system' && 'text-fg-subtle italic',
                        (l.level === 'log' || l.level === 'debug') && 'text-fg',
                      )}
                    >
                      <span className="shrink-0 text-fg-disabled">{new Date(l.at).toLocaleTimeString('en', { hour12: false })}</span>
                      <span className="min-w-0 break-words">{l.text}</span>
                    </div>
                  ))
                )
              ) : deps.length === 0 ? (
                <p className="px-3 py-3 text-fg-subtle">No package imports detected. HTML projects run fully offline.</p>
              ) : (
                <ul>
                  {deps.map((d) => (
                    <li key={d.specifier} className="flex items-center gap-3 border-b border-border/60 px-3 py-1.5">
                      <span className="text-fg">{d.specifier}</span>
                      {d.version ? <Badge mono>{d.version}</Badge> : <Badge mono tone="warning">latest</Badge>}
                      <span className="ml-auto truncate text-fg-subtle">{d.url.replace('https://', '')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
