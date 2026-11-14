import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useRef, useState } from 'react'
import { Copy, Download, FileUp, Lock, Moon, Pencil, Sun, Trash2 } from 'lucide-react'
import type { ThemeName } from '@brand/tokens/source'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { CodePanel } from '~/components/code/CodePanel'
import { Badge, Button, Dialog, DropdownMenu, Input, Select, Skeleton, Tabs, Tooltip, useToast } from '~/components/ui'
import { isTokenSet, tokenSetToCss, tokenSetToJson, type TokenSet } from '~/data/models/token-set'
import {
  allTokenSets,
  deleteTokenSet,
  duplicateTokenSet,
  getTokenSet,
  importTokenSet,
  setActiveTokenSet,
  updateTokenSet,
  useTokenSets,
} from '~/data/stores/token-sets'
import { AppearanceEditor, ColorsEditor, SpacingEditor, TypographyEditor } from '~/features/design-system/editors'
import { TokenPreview } from '~/features/design-system/TokenPreview'
import { downloadFile } from '~/lib/utils'

type StudioTab = 'colors' | 'typography' | 'spacing' | 'appearance'
const tabs: StudioTab[] = ['colors', 'typography', 'spacing', 'appearance']

export const Route = createFileRoute('/design-system')({
  validateSearch: (s: Record<string, unknown>): { tab?: StudioTab } => ({
    tab: tabs.includes(s.tab as StudioTab) ? (s.tab as StudioTab) : undefined,
  }),
  head: () => ({ meta: [{ title: 'Design System Studio · THOTH' }] }),
  staticData: { crumb: 'Design System', trail: [{ label: 'Systems' }] },
  component: Studio,
})

function Studio() {
  const { tab = 'colors' } = Route.useSearch()
  const navigate = useNavigate({ from: '/design-system' })
  const { data, status } = useTokenSets()
  const appTheme = useResolvedTheme()
  const [theme, setTheme] = useState<ThemeName | null>(null)
  const editTheme = theme ?? appTheme
  const [exportOpen, setExportOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const set = getTokenSet(data, data.activeId)
  const readOnly = !!set.builtIn
  const update = (updater: (s: TokenSet) => TokenSet) => updateTokenSet(set.id, updater)

  const css = useMemo(() => tokenSetToCss(set), [set])
  const json = useMemo(() => tokenSetToJson(set), [set])
  const slug = set.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const onImport = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const candidate = { ...parsed, name: parsed.$name ?? parsed.name }
      if (!isTokenSet(candidate)) throw new Error('This JSON does not contain a THOTH token set.')
      const created = importTokenSet(candidate as TokenSet)
      toast({ title: 'Token set imported', description: created.name, variant: 'success' })
    } catch (e) {
      toast({ title: 'Import failed', description: e instanceof Error ? e.message : 'Invalid file', variant: 'error' })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const editorProps = { set, theme: editTheme, readOnly, update }

  return (
    <Page>
      <PageHeader
        eyebrow="Systems"
        title="Design System Studio"
        description="Edit colour, type, space and shape tokens and watch real components react. Export as CSS variables or JSON."
        actions={
          <>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onImport(e.target.files?.[0])} />
            <Button variant="ghost" leftIcon={<FileUp />} onClick={() => fileRef.current?.click()}>
              Import
            </Button>
            <Button leftIcon={<Download />} onClick={() => setExportOpen(true)}>
              Export tokens
            </Button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-3">
        {status === 'loading' ? (
          <Skeleton width={240} height={32} />
        ) : renaming && !readOnly ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const name = String(new FormData(e.currentTarget).get('name') ?? '').trim()
              if (name) update((s) => ({ ...s, name }))
              setRenaming(false)
            }}
          >
            <Input name="name" defaultValue={set.name} autoFocus aria-label="Token set name" className="w-56" />
            <Button type="submit" size="sm">
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRenaming(false)}>
              Cancel
            </Button>
          </form>
        ) : (
          <div className="w-full sm:w-64">
            <Select
              aria-label="Token set"
              value={set.id}
              onValueChange={setActiveTokenSet}
              options={allTokenSets(data).map((s) => ({ value: s.id, label: s.name, description: s.builtIn ? 'Built-in · read-only' : 'Custom' }))}
            />
          </div>
        )}
        {readOnly ? (
          <Badge tone="outline">
            <Lock /> Brand set — duplicate to edit
          </Badge>
        ) : (
          <Badge tone="primary">Editable · auto-saved</Badge>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant={readOnly ? 'primary' : 'secondary'} size="sm" leftIcon={<Copy />} onClick={() => duplicateTokenSet(set)}>
            Duplicate
          </Button>
          {!readOnly && (
            <DropdownMenu
              align="end"
              items={[
                { label: 'Rename', icon: <Pencil />, onSelect: () => setRenaming(true) },
                { type: 'separator' },
                { label: 'Delete set', icon: <Trash2 />, destructive: true, onSelect: () => setConfirmDelete(true) },
              ]}
            >
              <Button variant="ghost" size="sm">
                More
              </Button>
            </DropdownMenu>
          )}
          <div role="group" aria-label="Edit theme" className="flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
            {(['dark', 'light'] as const).map((t) => (
              <Tooltip key={t} content={`Edit ${t} theme`}>
                <button
                  type="button"
                  aria-pressed={editTheme === t}
                  aria-label={`Edit ${t} theme`}
                  onClick={() => setTheme(t)}
                  className={`grid size-7 place-items-center rounded-md ${editTheme === t ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg'}`}
                >
                  {t === 'dark' ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
                </button>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>

      <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        <div className="min-w-0">
          <Tabs
            aria-label="Token groups"
            idBase="studio"
            className="mb-6"
            value={tab}
            onValueChange={(v) => navigate({ search: { tab: v as StudioTab }, replace: true })}
            items={[
              { id: 'colors', label: 'Colors' },
              { id: 'typography', label: 'Typography' },
              { id: 'spacing', label: 'Spacing' },
              { id: 'appearance', label: 'Appearance' },
            ]}
          />
          <div role="tabpanel" id={`studio-panel-${tab}`} aria-labelledby={`studio-tab-${tab}`}>
            {tab === 'colors' && <ColorsEditor {...editorProps} />}
            {tab === 'typography' && <TypographyEditor {...editorProps} />}
            {tab === 'spacing' && <SpacingEditor {...editorProps} />}
            {tab === 'appearance' && <AppearanceEditor {...editorProps} />}
          </div>
        </div>
        <aside aria-label="Live token preview" className="min-w-0 xl:sticky xl:top-[calc(var(--layout-header)+1.5rem)] xl:self-start">
          <div className="mb-2 flex items-center justify-between">
            <span className="inscription text-fg-subtle">Live preview · {editTheme}</span>
            <span className="text-xs text-fg-subtle">Real library components</span>
          </div>
          <TokenPreview set={set} theme={editTheme} />
        </aside>
      </div>

      <Dialog open={exportOpen} onOpenChange={setExportOpen} title={`Export “${set.name}”`} description="Drop the CSS into any Tailwind 4 project after the brand @theme block, or keep the JSON as the source of truth." size="xl">
        <div className="flex flex-col gap-3">
          <CodePanel
            files={[
              { name: `${slug}.css`, label: 'CSS variables', code: css },
              { name: `${slug}.tokens.json`, label: 'JSON', code: json },
            ]}
            maxHeight="50dvh"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" leftIcon={<Download />} onClick={() => downloadFile(`${slug}.tokens.json`, json, 'application/json')}>
              Download JSON
            </Button>
            <Button leftIcon={<Download />} onClick={() => downloadFile(`${slug}.css`, css, 'text/css')}>
              Download CSS
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${set.name}”?`}
        description="This removes the token set from this browser. Export it first if you may need it again."
        size="sm"
        dismissible={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const name = set.name
                deleteTokenSet(set.id)
                setConfirmDelete(false)
                toast({ title: 'Token set deleted', description: name })
              }}
            >
              Delete set
            </Button>
          </>
        }
      />
    </Page>
  )
}
