import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  BookOpen01Icon,
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  FileAddIcon,
  FloppyDiskIcon,
  FolderOpenIcon,
  Moon02Icon,
  PackageIcon,
  PlayIcon,
  Refresh04Icon,
  SecurityCheckIcon,
  SourceCodeIcon,
  Sun03Icon,
  TerminalIcon,
} from '@hugeicons/core-free-icons'
import { absolutizeAssets, getKitItem, loadKitDetail } from '~/catalog/kit'
import { loadSources } from '~/catalog/sources'
import { blankExample, exampleRegistry } from '~/catalog/examples/registry'
import { sandboxApps } from '~/catalog/components/sandbox-apps'
import { appFromUsage } from '~/features/export/app-from-usage'
import { useResolvedTheme } from '~/components/app/preferences'
import { Badge, Button, DropdownMenu, EmptyState, Kbd, Popover, Spinner, Switch, TabPanel, Tabs, Tooltip, useToast } from '~/components/ui'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { deleteSnippet, saveDraft, saveSnippet, snippetsStore, useSnippets, type PlaygroundDraft } from '~/data/stores/snippets'
import type { SnippetFile } from '~/data/types'
import { detectDependencies } from '~/lib/code/dependencies'
import { cn, copyText, downloadFile, formatRelativeTime } from '~/lib/utils'
import { useMediaMatch } from '~/lib/use-media-query'
import { CodeEditor } from './CodeEditor'
import { LayoutControls, MaximizeButton } from './LayoutControls'
import { TestAreaModes } from './TestAreaModes'
import { Splitter, useElementSize } from './Splitter'
import {
  DEFAULT_EDITOR_SIZE,
  DEFAULT_LAYOUT,
  baseArrangement,
  buildGrid,
  consoleAxis,
  defaultConsoleSize,
  editorAxis,
  effectiveLayout,
  loadLayout,
  paneLimits,
  saveLayout,
  withArrangement,
  type Arrangement,
  type ConsolePlacement,
  type GridPart,
  type LayoutState,
  type PaneId,
} from './layout'
import { createLogBuffer } from './log-buffer'
import { SANDBOX_PLAYGROUND, buildHtmlDocument, buildReactDocument, cdnUrl, compileReact, type ResolvedDependency } from '~/features/sandbox/sandbox'

interface LogEntry {
  id: number
  level: 'log' | 'info' | 'warn' | 'error' | 'debug' | 'system'
  text: string
  at: number
}

type Status = 'idle' | 'compiling' | 'running' | 'error'

const fromExample = (id: string): PlaygroundDraft | null => {
  const ex = exampleRegistry.find((e) => e.id === id)
  return ex ? { title: ex.title, mode: ex.mode, files: structuredClone(ex.files), origin: { kind: 'example', id } } : null
}

async function fromComponent(id: string, props?: Record<string, unknown>): Promise<PlaygroundDraft | null> {
  // The full catalogue (previews included) is only needed to test a component, so it loads on demand.
  const { catalog, getComponent } = await import('~/catalog')
  const def = getComponent(id)
  if (!def) return null
  const changed = props && Object.keys(props).length ? props : undefined
  // Props chosen in Propriedades: the editor starts from that exact configuration. Otherwise, the
  // hand-written demo of the component.
  const app = changed ? appFromUsage(def.usage({ ...def.defaultProps, ...changed })) : sandboxApps[id]
  // A usage snippet may show the component with another catalogue piece (the Tooltip on a Button):
  // that piece's files come along, or the import would have nothing to point at.
  const names = new Set(def.files.map((f) => f.name.replace(/\.(t|j)sx?$/, '')))
  const extra = [...(app ?? '').matchAll(/from\s+['"]\.\/([\w-]+)['"]/g)]
    .map((m) => m[1])
    .filter((name) => !names.has(name))
    .flatMap((name) => catalog.components.find((c) => c.files.some((f) => f.name.replace(/\.(t|j)sx?$/, '') === name))?.files ?? [])
  const files = [...def.files, ...extra].filter((f, i, all) => all.findIndex((g) => g.name === f.name) === i)
  const sources = await loadSources(files)
  return {
    title: `Teste: ${def.name}`,
    mode: 'react',
    files: [
      { name: 'App.tsx', content: app ?? `export default function App() {\n  return <p className="p-8">Importe ./${def.files[0].name} e mostre o componente aqui.</p>\n}\n` },
      ...sources.map((f) => ({ name: f.name, content: f.source })),
    ],
    origin: { kind: 'component', id, props: changed },
  }
}

/** A Orthos UI component as a self-contained HTML project: its HTML, its CSS and JS slices and the demo script. */
async function fromKit(id: string): Promise<PlaygroundDraft | null> {
  const item = getKitItem(id)
  if (!item) return null
  const d = await loadKitDetail(id)
  const origin = location.origin
  return {
    title: item.name,
    mode: 'html',
    files: [
      { name: 'index.html', content: absolutizeAssets([d.symbols, d.code.html].filter(Boolean).join('\n'), origin) + '\n' },
      {
        name: 'componente.css',
        content: `${d.css}\nhtml { min-height: 100%; background: var(--ac-bg); }\nbody { padding: 32px 16px; font: var(--ac-fs-base)/1.55 var(--ac-font); color: var(--ac-text); background: var(--ac-bg); }\n`,
      },
      {
        name: 'componente.js',
        // The kit styles the page through class="ac" on <body> (also for toasts and dialogs it creates there).
        content: [
          "document.body.classList.add('ac');",
          d.js,
          ...(d.code.script ? ['', '// Script da demonstração', absolutizeAssets(d.code.script, origin)] : []),
          '',
        ].join('\n'),
      },
    ],
  }
}

const entryFile = (files: SnippetFile[]) =>
  files.find((f) => /^App\.(t|j)sx?$/.test(f.name))?.name ?? files.find((f) => /\.(t|j)sx?$/.test(f.name))?.name ?? ''

export function CodePlayground({ search }: { search: { component?: string; example?: string; kit?: string; new?: number; props?: Record<string, unknown> } }) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const autoRunCode = useSetting('autoRunCode')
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
  // Workbench layout: arrangement and sizes are kept in this browser; maximizing is only for the session.
  const [layout, setLayout] = useState<LayoutState>(loadLayout)
  const [maximized, setMaximized] = useState<PaneId | null>(null)
  const [resizing, setResizing] = useState(false)
  const [stage, setStage] = useState<HTMLDivElement | null>(null)
  const bounds = useElementSize(stage)
  // Not 768 px wide: tabs instead of side-by-side panels. Wide until measured so a desktop never flashes the phone layout.
  const wide = useMediaMatch('(min-width: 768px)') ?? true
  const iframe = useRef<HTMLIFrameElement>(null)
  const logSeq = useRef(0)
  // Console messages are queued and shown in batches: code that logs in a loop would freeze the app otherwise.
  const logBuffer = useRef(createLogBuffer<LogEntry>(500))
  const logTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clearLogs = useCallback(() => {
    logBuffer.current.clear()
    setLogs([])
  }, [])
  const theme = previewTheme ?? appTheme
  // Documents are built with the theme of the moment; later switches reach the
  // running preview as a message (no reload), see the effect below.
  const themeRef = useRef(theme)
  themeRef.current = theme

  // The project on screen, for an intent that replaces it (the stored copy lags behind by the save delay).
  const draftRef = useRef<PlaygroundDraft | null>(null)
  draftRef.current = draft

  const load = useCallback((next: PlaygroundDraft) => {
    setDraft(next)
    setActiveFile(next.files[0]?.name ?? '')
    setResetKey((k) => k + 1)
    clearLogs()
  }, [clearLogs])

  // Initial project: URL intent → saved draft → first example.
  const initialized = useRef(false)
  useEffect(() => {
    const hasIntent = !!(search.component || search.example || search.kit || search.new)
    // After we strip the intent from the URL, keep the loaded project.
    if (initialized.current && !hasIntent) return
    let cancelled = false
    void snippetsStore.ready().then(async (state) => {
      const kitDraft = search.kit ? await fromKit(search.kit).catch(() => null) : null
      const componentDraft = search.component ? await fromComponent(search.component, search.props).catch(() => null) : null
      if (cancelled) return
      // Mark as initialised only once a project is actually loaded: if the
      // effect is cleaned up before ready() resolves (double-invoked effects in
      // development, a fast remount), the next run must still load one.
      initialized.current = true
      const intent =
        kitDraft ||
        componentDraft ||
        (search.example && fromExample(search.example)) ||
        (search.new ? { ...structuredClone(blankExample('react')), origin: undefined, title: 'Sem título' } : null)
      const previous = draftRef.current ?? state.draft
      const initial = intent ?? state.draft ?? fromExample(exampleRegistry[0].id)!
      load(initial as PlaygroundDraft)
      if (intent) {
        navigate({ to: '/code', search: {}, replace: true })
        // A project changed by hand and not saved would be lost: offer the way back.
        if (previous?.edited)
          toast({
            title: 'O projeto anterior foi trocado',
            description: `“${previous.title}” tinha mudanças não salvas.`,
            variant: 'info',
            duration: 10000,
            action: { label: 'Voltar a ele', onClick: () => load(previous) },
          })
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.component, search.example, search.kit, search.new, search.props])

  // Persist the working draft.
  useEffect(() => {
    if (!draft) return
    const t = setTimeout(() => saveDraft(draft), 400)
    return () => clearTimeout(t)
  }, [draft])

  // Persist the panel layout (a drag changes it on every move, so wait for it to settle).
  useEffect(() => {
    const t = setTimeout(() => saveLayout(layout), 200)
    return () => clearTimeout(t)
  }, [layout])

  // Console bridge — only messages from our own iframe are accepted.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!iframe.current || e.source !== iframe.current.contentWindow) return
      const data = e.data as { __thoth?: boolean; level?: LogEntry['level']; text?: string }
      if (!data?.__thoth || typeof data.text !== 'string') return
      logBuffer.current.push({ id: ++logSeq.current, level: data.level ?? 'log', text: data.text.slice(0, 20000), at: Date.now() })
      if (data.level === 'error') setStatus('error')
      logTimer.current ??= setTimeout(() => {
        logTimer.current = null
        const { items, dropped } = logBuffer.current.take()
        if (!items.length) return
        const note: LogEntry[] = dropped
          ? [{ id: ++logSeq.current, level: 'system', text: `${dropped.toLocaleString('pt-BR')} mensagens foram omitidas: o código imprimiu rápido demais.`, at: Date.now() }]
          : []
        setLogs((l) => [...l, ...note, ...items].slice(-500))
      }, 100)
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      if (logTimer.current) clearTimeout(logTimer.current)
      logTimer.current = null
    }
  }, [])

  const run = useCallback(async () => {
    if (!draft) return
    setStatus('compiling')
    clearLogs()
    if (draft.mode === 'html') {
      const js = draft.files.filter((f) => /\.m?js$/.test(f.name)).map((f) => f.content).join('\n')
      setDeps(
        detectDependencies(js)
          .filter((d) => d.kind === 'package')
          .map((d) => ({ specifier: d.name, url: cdnUrl(d.name), version: d.version })),
      )
      setDoc(buildHtmlDocument(draft.files, themeRef.current))
    } else {
      const entry = entryFile(draft.files)
      if (!entry) {
        setStatus('error')
        setLogs([{ id: ++logSeq.current, level: 'error', text: 'Falta o arquivo principal. Adicione um App.tsx (ou outro arquivo .tsx ou .jsx) com export default.', at: Date.now() }])
        return
      }
      const result = await compileReact(draft.files)
      if (!result.ok) {
        setStatus('error')
        setLogs([{ id: ++logSeq.current, level: 'error', text: `Erro no código em ${result.error}`, at: Date.now() }])
        return
      }
      setDeps(result.dependencies)
      const css = draft.files.filter((f) => f.name.endsWith('.css')).map((f) => f.content).join('\n')
      setDoc(buildReactDocument(result, entry, css, themeRef.current))
    }
    setRunId((n) => n + 1)
    setStatus('running')
  }, [draft, clearLogs])

  // Theme switches repaint the running preview in place (the sandbox listens for
  // this message), so the code isn't rebuilt and nothing flashes.
  useEffect(() => {
    iframe.current?.contentWindow?.postMessage({ __thothTheme: theme }, '*')
  }, [theme])

  // Auto-run (debounced) after edits, and once after a project loads.
  useEffect(() => {
    if (!draft || !autoRunCode) return
    const t = setTimeout(() => void run(), resetKey && runId === 0 ? 50 : 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.files, autoRunCode])

  useEffect(() => {
    if (draft && !autoRunCode && runId === 0) void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  const file = draft?.files.find((f) => f.name === activeFile) ?? draft?.files[0]

  const updateFile = (content: string) =>
    setDraft((d) => (d ? { ...d, edited: true, files: d.files.map((f) => (f.name === file?.name ? { ...f, content } : f)) } : d))

  const save = () => {
    if (!draft) return
    const wasSaved = draft.origin?.kind === 'snippet'
    const id = saveSnippet(draft)
    setDraft((d) => (d ? { ...d, edited: false, origin: { kind: 'snippet', id } } : d))
    toast({ title: wasSaved ? 'Trecho atualizado' : 'Trecho salvo', description: draft.title, variant: 'success' })
  }

  const addFile = (name: string) => {
    if (!draft) return
    const clean = name.trim()
    if (!/^[\w.-]+\.(tsx|ts|jsx|js|css|html)$/.test(clean)) {
      toast({
        title: 'Nome de arquivo inválido',
        description: 'Use letras sem acento, números, hífen ou sublinhado e termine com .tsx, .ts, .jsx, .js, .css ou .html.',
        variant: 'error',
      })
      return
    }
    if (draft.files.some((f) => f.name === clean)) {
      toast({ title: 'Já existe um arquivo com esse nome', description: 'Escolha outro nome.', variant: 'warning' })
      return
    }
    const content = /\.(t|j)sx$/.test(clean)
      ? `export function ${clean.replace(/\..*$/, '').replace(/[^A-Za-z0-9]/g, '')}() {\n  return <div />\n}\n`
      : ''
    setDraft({ ...draft, edited: true, files: [...draft.files, { name: clean, content }] })
    setActiveFile(clean)
    setAddingFile(false)
  }

  const removeFile = (name: string) => {
    if (!draft) return
    setDraft({ ...draft, edited: true, files: draft.files.filter((f) => f.name !== name) })
    if (activeFile === name) setActiveFile(draft.files[0].name)
  }

  const exampleMenu = useMemo(
    () => [
      { type: 'label' as const, label: 'React (precisa de internet)' },
      ...exampleRegistry.filter((e) => e.mode === 'react').map((e) => ({ label: e.title, onSelect: () => load(fromExample(e.id)!) })),
      { type: 'separator' as const },
      { type: 'label' as const, label: 'HTML · CSS · JS (funciona offline)' },
      ...exampleRegistry.filter((e) => e.mode === 'html').map((e) => ({ label: e.title, onSelect: () => load(fromExample(e.id)!) })),
    ],
    [load],
  )

  if (!draft || !file) {
    return (
      <div className="flex flex-1 items-center justify-center p-10">
        {/* O projeto só abre no navegador: o título da página já vem no HTML do servidor. */}
        <h1 className="sr-only">Área de testes: editor de código</h1>
        <Spinner variant="stylus" size="lg" label="Carregando o editor" />
      </div>
    )
  }

  const errors = logs.filter((l) => l.level === 'error').length

  /* Layout ------------------------------------------------------------------ */
  const eff = effectiveLayout(layout, bounds, wide)
  const plan = buildGrid({ layout: eff, wide, maximized, mobilePane })
  const shows = (part: GridPart) => plan.visible.has(part)
  const base = baseArrangement(eff)
  const editorLimits = paneLimits('editor', eff, bounds, wide)
  const consoleLimits = paneLimits('console', eff, bounds, wide)
  const editorAx = editorAxis(eff)
  const consoleAx = consoleAxis(eff, wide)
  const space = (axis: 'x' | 'y') => (axis === 'x' ? bounds.w : bounds.h)
  const setArrangement = (a: Arrangement) => {
    setLayout((l) => withArrangement(l, a))
    setMaximized(null)
  }
  const setConsoleOpen = (open: boolean) => {
    setLayout((l) => ({ ...l, consoleOpen: open }))
    if (!open) setMaximized((m) => (m === 'console' ? null : m))
  }
  const setConsolePlacement = (p: ConsolePlacement) => setLayout((l) => (l.consolePlacement === p ? l : { ...l, consolePlacement: p, consoleSize: defaultConsoleSize(p) }))
  const resetLayout = () => {
    setLayout({ ...DEFAULT_LAYOUT })
    setMaximized(null)
    toast({ title: 'Disposição restaurada', description: 'Os painéis voltaram ao arranjo e aos tamanhos padrão.', duration: 2500 })
  }
  const toggleMax = (pane: PaneId) => setMaximized((m) => (m === pane ? null : pane))
  const cell = (part: GridPart, extra?: string) => cn(shows(part) ? 'flex' : 'hidden', extra)

  return (
    <div className="flex h-[calc(100dvh-var(--layout-header))] flex-col">
      {/* The editable project title stands in for a heading visually; screen readers get a real one. */}
      <h1 className="sr-only">Área de testes: editor de código</h1>
      {/* Toolbar */}
      {/* Same padding as the Propriedades toolbar: the mode switch stays put when the mode changes. */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 sm:px-6">
        <TestAreaModes active="code" target={draft.origin?.kind === 'component' ? { id: draft.origin.id, props: draft.origin.props } : undefined} />
        <input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, edited: true, title: e.target.value })}
          aria-label="Título do projeto"
          title={draft.title}
          className="h-8 min-w-40 flex-1 basis-40 text-ellipsis rounded-md bg-transparent px-2 text-sm font-medium text-fg focus-visible:outline-2 focus-visible:outline-ring hover:bg-muted/60 focus:bg-muted pointer-coarse:text-base sm:max-w-64"
        />
        <Badge mono tone={draft.mode === 'react' ? 'primary' : 'neutral'}>
          {draft.mode === 'react' ? 'React · TSX' : 'HTML · CSS · JS'}
        </Badge>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <DropdownMenu items={exampleMenu} align="end">
            <Button variant="ghost" size="sm" leftIcon={<HugeiconsIcon icon={BookOpen01Icon} aria-hidden />} rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />}>
              Exemplos
            </Button>
          </DropdownMenu>
          <Popover
            label="Trechos salvos"
            align="end"
            className="w-80 p-2"
            content={(close) => (
              <div className="flex flex-col">
                <div className="inscription px-2 pt-1 pb-2 text-fg-subtle">Trechos salvos</div>
                {snippetsStatus === 'loading' ? (
                  <Spinner className="m-4" />
                ) : snippets.items.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    title="Nenhum trecho salvo"
                    description="Seus projetos salvos ficam aqui. Clique em Salvar (Ctrl/⌘ S) para guardar o projeto atual."
                  />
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
                          aria-label={`Excluir ${s.title}`}
                          onClick={() => {
                            deleteSnippet(s.id)
                            toast({ title: 'Trecho excluído', description: s.title })
                          }}
                          className="grid size-7 place-items-center rounded-md text-fg-subtle opacity-0 group-hover:opacity-100 hover:text-error focus-visible:opacity-100"
                        >
                          <HugeiconsIcon icon={Delete02Icon} aria-hidden className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          >
            <Button variant="ghost" size="sm" leftIcon={<HugeiconsIcon icon={FolderOpenIcon} aria-hidden />}>
              Trechos salvos{snippets.items.length ? ` · ${snippets.items.length}` : ''}
            </Button>
          </Popover>
          <DropdownMenu
            align="end"
            items={[
              { label: 'Novo projeto React', onSelect: () => load({ ...structuredClone(blankExample('react')), title: 'Sem título', origin: undefined } as PlaygroundDraft) },
              { label: 'Novo projeto HTML', onSelect: () => load({ ...structuredClone(blankExample('html')), title: 'Sem título', origin: undefined } as PlaygroundDraft) },
            ]}
          >
            <Button variant="ghost" size="sm" rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />}>
              Novo
            </Button>
          </DropdownMenu>
          <LayoutControls
            wide={wide}
            arrangement={layout.arrangement}
            consoleOpen={layout.consoleOpen}
            consolePlacement={layout.consolePlacement}
            onArrangement={setArrangement}
            onConsoleOpen={setConsoleOpen}
            onConsolePlacement={setConsolePlacement}
            onReset={resetLayout}
          />
          <Tooltip content="Guardar este projeto nos trechos salvos" shortcut="Ctrl S">
            <Button variant="secondary" size="sm" leftIcon={<HugeiconsIcon icon={FloppyDiskIcon} aria-hidden />} onClick={save}>
              Salvar
            </Button>
          </Tooltip>
          <Tooltip content="Executar o código" shortcut="Ctrl ↵">
            <Button size="sm" leftIcon={<HugeiconsIcon icon={PlayIcon} aria-hidden />} onClick={() => void run()} loading={status === 'compiling'}>
              Executar
            </Button>
          </Tooltip>
        </div>
      </div>

      {!wide && (
        <div className="border-b border-border px-3 py-2">
          <Tabs
            aria-label="Mostrar código ou prévia"
            variant="segmented"
            size="sm"
            fullWidth
            value={mobilePane}
            onValueChange={(v) => setMobilePane(v as 'code' | 'preview')}
            items={[
              { id: 'code', label: 'Código' },
              { id: 'preview', label: 'Prévia', badge: errors || undefined },
            ]}
          />
        </div>
      )}

      {/* The panels never move in the DOM (the preview would reload): only the grid templates change. */}
      <div
        ref={setStage}
        className="grid min-h-[22rem] min-w-0 flex-1"
        style={{ gridTemplateAreas: plan.areas, gridTemplateColumns: plan.columns, gridTemplateRows: plan.rows }}
      >
        {/* Editor */}
        <section
          id="code-pane-editor"
          aria-label="Editor de código"
          style={{ gridArea: 'editor' }}
          className={cell('editor', '@container min-h-0 min-w-0 flex-col overflow-hidden')}
        >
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
                  {/* aria-current tells a screen reader which file is open (the border alone only shows it); the ring is the global focus outline. */}
                  <button onClick={() => setActiveFile(f.name)} aria-current={f.name === file.name ? 'true' : undefined} className="self-stretch rounded-sm font-mono">
                    {f.name}
                  </button>
                  {!isEntry && (
                    <button aria-label={`Remover ${f.name}`} onClick={() => removeFile(f.name)} className="grid size-4 place-items-center rounded text-fg-subtle opacity-0 group-hover:opacity-100 hover:bg-muted focus-visible:opacity-100 pointer-coarse:size-8 pointer-coarse:opacity-100">
                      <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" />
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
                  aria-label="Nome do novo arquivo"
                  onBlur={() => setAddingFile(false)}
                  onKeyDown={(e) => e.key === 'Escape' && setAddingFile(false)}
                  className="h-6 w-28 rounded border border-border-strong bg-surface px-1.5 font-mono text-xs text-fg outline-none focus:border-primary pointer-coarse:text-base"
                />
              </form>
            ) : (
              <Tooltip content="Adicionar arquivo">
                <button aria-label="Adicionar arquivo" onClick={() => setAddingFile(true)} className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <HugeiconsIcon icon={FileAddIcon} aria-hidden className="size-3.5" />
                </button>
              </Tooltip>
            )}
            <div className="ml-auto flex shrink-0 items-center gap-0.5 pl-2">
              <Tooltip content={`Copiar ${file.name}`}>
                <button
                  aria-label={`Copiar ${file.name}`}
                  onClick={() =>
                    copyText(file.content).then(
                      () => toast({ title: 'Código copiado', description: file.name, duration: 2000 }),
                      () =>
                        toast({
                          title: 'Não foi possível copiar',
                          description: 'O navegador bloqueou a área de transferência; selecione o código e copie manualmente.',
                          variant: 'error',
                        }),
                    )
                  }
                  className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
                >
                  <HugeiconsIcon icon={Copy01Icon} aria-hidden className="size-3.5" />
                </button>
              </Tooltip>
              <Tooltip content={`Baixar ${file.name}`}>
                <button aria-label={`Baixar ${file.name}`} onClick={() => downloadFile(file.name, file.content)} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <HugeiconsIcon icon={Download01Icon} aria-hidden className="size-3.5" />
                </button>
              </Tooltip>
              {wide && <MaximizeButton panel="o editor" maximized={maximized === 'editor'} onToggle={() => toggleMax('editor')} />}
            </div>
          </div>
          <div className="min-h-0 flex-1 bg-background">
            <CodeEditor fileName={file.name} value={file.content} onChange={updateFile} resetKey={resetKey} onRun={() => void run()} onSave={save} />
          </div>
          <div className="flex items-center gap-3 border-t border-border px-3 py-1.5 text-xs text-fg-subtle">
            <Switch size="sm" checked={autoRunCode} onCheckedChange={(v) => updateSettings({ autoRunCode: v })} label="Executar ao editar" />
            <span className="ml-auto hidden items-center gap-1.5 whitespace-nowrap @2xl:inline-flex">
              <Kbd keys="mod+enter" /> executar <Kbd keys="mod+s" /> salvar
              <span aria-hidden className="text-border">·</span> <Kbd keys="escape" /> e depois <Kbd keys="Tab" /> sai do editor
            </span>
          </div>
        </section>

        {/* Stands in for the editor while the preview is in focus. */}
        <div
          style={{ gridArea: 'editor' }}
          className={cell(
            'rail',
            cn(
              'min-h-0 min-w-0 items-stretch overflow-hidden bg-background-subtle',
              base === 'stacked' ? 'flex-row border-b border-border' : base === 'editor-right' ? 'flex-col border-l border-border' : 'flex-col border-r border-border',
            ),
          )}
        >
          <Tooltip content="Mostrar o editor" side={base === 'stacked' ? 'bottom' : base === 'editor-right' ? 'left' : 'right'}>
            <button
              type="button"
              aria-label="Mostrar o editor"
              onClick={() => setArrangement(layout.restoreTo)}
              className={cn(
                'flex min-h-0 min-w-0 flex-1 items-center justify-center gap-2 text-xs text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                base === 'stacked' ? 'flex-row px-3' : 'flex-col py-3',
              )}
            >
              <HugeiconsIcon icon={SourceCodeIcon} aria-hidden className="size-4 shrink-0" />
              <span aria-hidden className={cn('font-medium', base !== 'stacked' && '[writing-mode:vertical-rl]')}>
                Editor
              </span>
            </button>
          </Tooltip>
        </div>

        {/* Divider: editor | rest */}
        <Splitter
          orientation={editorAx === 'x' ? 'vertical' : 'horizontal'}
          label="Editor"
          controls="code-pane-editor"
          value={eff.editorSize}
          min={editorLimits.min}
          max={editorLimits.max}
          panel={base === 'editor-right' ? 'after' : 'before'}
          space={space(editorAx)}
          onChange={(v) => setLayout((l) => ({ ...l, editorSize: v }))}
          onReset={() => setLayout((l) => ({ ...l, editorSize: DEFAULT_EDITOR_SIZE }))}
          onDraggingChange={setResizing}
          style={{ gridArea: 'sepA' }}
          className={shows('sepA') ? undefined : 'hidden'}
        />

        {/* Preview */}
        <section id="code-pane-preview" aria-label="Prévia" style={{ gridArea: 'preview' }} className={cell('preview', 'min-h-0 min-w-0 flex-col overflow-hidden')}>
          <div className="flex items-center gap-2 border-b border-border bg-background-subtle px-3 py-1.5">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-fg-muted">
              <HugeiconsIcon icon={SecurityCheckIcon} className="size-3.5 shrink-0 text-success" aria-hidden />
              <span className="truncate">Ambiente isolado e seguro</span>
            </span>
            <span
              className={cn(
                'ml-auto inline-flex shrink-0 items-center gap-1.5 font-mono text-2xs',
                status === 'error' ? 'text-error' : status === 'compiling' ? 'text-warning' : 'text-fg-subtle',
              )}
              aria-live="polite"
            >
              <span className={cn('size-1.5 rounded-full', status === 'error' ? 'bg-error' : status === 'compiling' ? 'bg-warning' : status === 'running' ? 'bg-success' : 'bg-fg-subtle')} />
              {status === 'compiling' ? 'preparando' : status === 'error' ? 'erro' : status === 'running' ? 'em execução' : 'aguardando'}
            </span>
            <Tooltip content={theme === 'dark' ? 'Ver a prévia no tema claro' : 'Ver a prévia no tema escuro'}>
              <button
                aria-label="Alternar o tema da prévia"
                onClick={() => setPreviewTheme(theme === 'dark' ? 'light' : 'dark')}
                className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
              >
                {theme === 'dark' ? <HugeiconsIcon icon={Sun03Icon} aria-hidden className="size-3.5" /> : <HugeiconsIcon icon={Moon02Icon} aria-hidden className="size-3.5" />}
              </button>
            </Tooltip>
            <Tooltip content="Recarregar a prévia">
              <button aria-label="Recarregar a prévia" onClick={() => void run()} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                <HugeiconsIcon icon={Refresh04Icon} aria-hidden className="size-3.5" />
              </button>
            </Tooltip>
            <Tooltip content={layout.consoleOpen ? 'Ocultar o console e as dependências' : 'Mostrar o console e as dependências'}>
              <button
                aria-label="Console e dependências"
                aria-pressed={layout.consoleOpen}
                onClick={() => setConsoleOpen(!layout.consoleOpen)}
                className={cn(
                  'relative grid size-7 shrink-0 place-items-center rounded-md hover:bg-muted hover:text-fg',
                  layout.consoleOpen ? 'bg-muted text-fg' : 'text-fg-subtle',
                )}
              >
                <HugeiconsIcon icon={TerminalIcon} aria-hidden className="size-3.5" />
                {!layout.consoleOpen && errors > 0 && <span aria-hidden className="absolute top-1 right-1 size-1.5 rounded-full bg-error" />}
              </button>
            </Tooltip>
            {wide && <MaximizeButton panel="a prévia" maximized={maximized === 'preview'} onToggle={() => toggleMax('preview')} />}
          </div>
          <div className="relative min-h-0 flex-1 bg-background">
            {doc ? (
              <iframe
                key={runId}
                ref={iframe}
                // Follows app theme switches inside the page's single cross-fade
                // (see setThemePreference), unless the preview theme is pinned.
                data-theme-channel={previewTheme ? undefined : ''}
                title="Prévia do código"
                srcDoc={doc}
                sandbox={SANDBOX_PLAYGROUND}
                referrerPolicy="no-referrer"
                // While a divider is dragged the page must not swallow the pointer.
                className={cn('absolute inset-0 size-full border-0 bg-background', resizing && 'pointer-events-none')}
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-sm text-fg-subtle">Clique em Executar para ver o resultado.</div>
            )}
          </div>
        </section>

        {/* Divider: preview | console */}
        <Splitter
          orientation={consoleAx === 'x' ? 'vertical' : 'horizontal'}
          label="Console e dependências"
          controls="code-pane-console"
          value={eff.consoleSize}
          min={consoleLimits.min}
          max={consoleLimits.max}
          panel={consoleAx === 'x' && base === 'editor-right' ? 'before' : 'after'}
          space={space(consoleAx)}
          onChange={(v) => setLayout((l) => ({ ...l, consoleSize: v }))}
          onReset={() => setLayout((l) => ({ ...l, consoleSize: defaultConsoleSize(l.consolePlacement) }))}
          onDraggingChange={setResizing}
          style={{ gridArea: 'sepB' }}
          className={shows('sepB') ? undefined : 'hidden'}
        />

        {/* Console and dependencies */}
        <section
          id="code-pane-console"
          aria-label="Console e dependências"
          style={{ gridArea: 'console' }}
          className={cell('console', 'min-h-0 min-w-0 flex-col overflow-hidden bg-background-subtle')}
        >
          <div className="flex shrink-0 items-center gap-1 border-b border-border px-2">
            <div className="min-w-0 flex-1 overflow-x-auto scrollbar-none">
              <Tabs
                aria-label="Console e dependências"
                idBase="console-deps"
                size="sm"
                variant="pills"
                className="py-1"
                value={bottomTab}
                onValueChange={(v) => setBottomTab(v as 'console' | 'deps')}
                items={[
                  { id: 'console', label: 'Console', icon: <HugeiconsIcon icon={TerminalIcon} aria-hidden />, badge: logs.length || undefined },
                  { id: 'deps', label: 'Dependências', icon: <HugeiconsIcon icon={PackageIcon} aria-hidden />, badge: deps.length || undefined },
                ]}
              />
            </div>
            {bottomTab === 'console' && logs.length > 0 && (
              <button onClick={clearLogs} className="shrink-0 rounded px-2 py-1 text-xs text-fg-subtle hover:bg-muted hover:text-fg">
                Limpar
              </button>
            )}
            <MaximizeButton panel="o console" maximized={maximized === 'console'} onToggle={() => toggleMax('console')} />
            <Tooltip content="Ocultar o console e as dependências">
              <button
                aria-label="Ocultar o console e as dependências"
                onClick={() => setConsoleOpen(false)}
                className="grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg"
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
              </button>
            </Tooltip>
          </div>
          <TabPanel idBase="console-deps" tabId={bottomTab} active className="min-h-0 flex-1 overflow-y-auto font-mono text-xs focus-visible:-outline-offset-2">
            {bottomTab === 'console' ? (
              <div role="log" aria-label="Mensagens do console">
              {logs.length === 0 ? (
                <p className="px-3 py-3 text-fg-subtle">As mensagens do código (console.log e erros) aparecem aqui.</p>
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
                    <span className="shrink-0 text-fg-subtle">{new Date(l.at).toLocaleTimeString('pt-BR', { hour12: false })}</span>
                    <span className="min-w-0 break-words">{l.text}</span>
                  </div>
                ))
              )}
              </div>
            ) : deps.length === 0 ? (
              <p className="px-3 py-3 text-fg-subtle">Este código não usa pacotes externos. Projetos HTML funcionam sem internet.</p>
            ) : (
              <ul>
                {deps.map((d) => (
                  <li key={d.specifier} className="flex items-center gap-3 border-b border-border/60 px-3 py-1.5">
                    <span className="text-fg">{d.specifier}</span>
                    {d.version ? <Badge mono>{d.version}</Badge> : <Badge mono tone="warning">mais recente</Badge>}
                    <span className="ml-auto truncate text-fg-subtle">{d.url.replace('https://', '')}</span>
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>
        </section>
      </div>
    </div>
  )
}
