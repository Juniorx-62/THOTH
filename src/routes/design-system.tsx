import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Delete02Icon, Download01Icon, FileUploadIcon, Moon02Icon, PencilEdit01Icon, SquareLock01Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import type { ThemeName } from '@brand/tokens/source'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { CodePanel } from '~/components/code/CodePanel'
import { Badge, Button, Dialog, DropdownMenu, Input, Select, Skeleton, Tabs, Tooltip, useToast } from '~/components/ui'
import { isTokenSet, tokenSetSlug, tokenSetToCss, tokenSetToJson, type TokenSet } from '~/data/models/token-set'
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
import { DesignOverview } from '~/features/design-system/DesignOverview'
import { AppearanceEditor, ColorsEditor, SpacingEditor, TypographyEditor } from '~/features/design-system/editors'
import { TokenPreview } from '~/features/design-system/TokenPreview'
import { downloadFile } from '~/lib/utils'
import { designSystemHead } from '~/features/seo/page-heads'

type StudioTab = 'colors' | 'typography' | 'spacing' | 'appearance'
const tabs: StudioTab[] = ['colors', 'typography', 'spacing', 'appearance']

export const Route = createFileRoute('/design-system')({
  validateSearch: (s: Record<string, unknown>): { tab?: StudioTab } => ({
    tab: tabs.includes(s.tab as StudioTab) ? (s.tab as StudioTab) : undefined,
  }),
  head: () => designSystemHead(),
  staticData: { crumb: 'Sistema de design', trail: [{ label: 'Ferramentas' }] },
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
  const slug = tokenSetSlug(set.name)

  const onImport = async (file: File | undefined) => {
    if (!file) return
    try {
      let parsed: Record<string, unknown> | null = null
      try {
        const json: unknown = JSON.parse(await file.text())
        parsed = json && typeof json === 'object' && !Array.isArray(json) ? (json as Record<string, unknown>) : null
      } catch {
        throw new Error('Este arquivo não é um JSON válido. Escolha um arquivo exportado nesta página.')
      }
      const candidate = parsed && { ...parsed, name: parsed.$name ?? parsed.name }
      if (!isTokenSet(candidate)) throw new Error('Este arquivo JSON não tem um conjunto de tokens completo do THOTH. Escolha um arquivo exportado nesta página.')
      const created = importTokenSet(candidate as TokenSet)
      toast({ title: 'Conjunto de tokens importado', description: created.name, variant: 'success' })
    } catch (e) {
      toast({ title: 'Não foi possível importar', description: e instanceof Error ? e.message : 'Arquivo inválido', variant: 'error' })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const editorProps = { set, theme: editTheme, readOnly, update }

  return (
    <Page>
      <PageHeader
        eyebrow="Ferramentas"
        title="Sistema de design"
        description="Tokens de design são os valores de cor, fonte, espaçamento e forma reutilizados em toda a interface. Mude qualquer um e veja os componentes reais se ajustarem na hora. Depois, exporte o resultado como variáveis CSS ou JSON."
        actions={
          <>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onImport(e.target.files?.[0])} />
            <Button variant="ghost" leftIcon={<HugeiconsIcon icon={FileUploadIcon} aria-hidden />} onClick={() => fileRef.current?.click()}>
              Importar
            </Button>
            <Button leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} onClick={() => setExportOpen(true)}>
              Exportar tokens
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
            <Input name="name" defaultValue={set.name} autoFocus aria-label="Nome do conjunto de tokens" className="w-56" />
            <Button type="submit" size="sm">
              Salvar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRenaming(false)}>
              Cancelar
            </Button>
          </form>
        ) : (
          <div className="w-full sm:w-64">
            <Select
              aria-label="Conjunto de tokens"
              value={set.id}
              onValueChange={setActiveTokenSet}
              options={allTokenSets(data).map((s) => ({ value: s.id, label: s.name, description: s.builtIn ? 'Padrão do THOTH · só leitura' : 'Criado por você' }))}
            />
          </div>
        )}
        {readOnly ? (
          <Badge tone="outline">
            <HugeiconsIcon icon={SquareLock01Icon} aria-hidden /> Conjunto da marca: duplique para editar
          </Badge>
        ) : (
          <Badge tone="primary">Editável · salvo automaticamente</Badge>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant={readOnly ? 'primary' : 'secondary'} size="sm" leftIcon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={() => duplicateTokenSet(set)}>
            Duplicar
          </Button>
          {!readOnly && (
            <DropdownMenu
              align="end"
              items={[
                { label: 'Renomear', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, onSelect: () => setRenaming(true) },
                { type: 'separator' },
                { label: 'Excluir conjunto', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => setConfirmDelete(true) },
              ]}
            >
              <Button variant="ghost" size="sm">
                Mais
              </Button>
            </DropdownMenu>
          )}
          <div role="group" aria-label="Tema em edição" className="flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
            {(['dark', 'light'] as const).map((t) => (
              <Tooltip key={t} content={`Editar o tema ${t === 'dark' ? 'escuro' : 'claro'}`}>
                <button
                  type="button"
                  aria-pressed={editTheme === t}
                  aria-label={`Editar o tema ${t === 'dark' ? 'escuro' : 'claro'}`}
                  onClick={() => setTheme(t)}
                  className={`grid size-7 place-items-center rounded-md ${editTheme === t ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg'}`}
                >
                  {t === 'dark' ? <HugeiconsIcon icon={Moon02Icon} aria-hidden className="size-3.5" /> : <HugeiconsIcon icon={Sun03Icon} aria-hidden className="size-3.5" />}
                </button>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>

      <DesignOverview set={set} theme={editTheme} />

      <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        <div className="min-w-0">
          <Tabs
            aria-label="Grupos de tokens"
            idBase="studio"
            className="mb-6"
            value={tab}
            onValueChange={(v) => navigate({ search: { tab: v as StudioTab }, replace: true })}
            items={[
              { id: 'colors', label: 'Cores' },
              { id: 'typography', label: 'Fontes' },
              { id: 'spacing', label: 'Espaçamento' },
              { id: 'appearance', label: 'Cantos e sombras' },
            ]}
          />
          <div role="tabpanel" id={`studio-panel-${tab}`} aria-labelledby={`studio-tab-${tab}`}>
            <h2 className="sr-only">{{ colors: 'Cores', typography: 'Fontes', spacing: 'Espaçamento', appearance: 'Cantos e sombras' }[tab]}</h2>
            {tab === 'colors' && <ColorsEditor {...editorProps} />}
            {tab === 'typography' && <TypographyEditor {...editorProps} />}
            {tab === 'spacing' && <SpacingEditor {...editorProps} />}
            {tab === 'appearance' && <AppearanceEditor {...editorProps} />}
          </div>
        </div>
        <aside aria-label="Prévia ao vivo dos tokens" className="min-w-0 xl:sticky xl:top-[calc(var(--layout-header)+1.5rem)] xl:self-start">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
            <span className="inscription text-fg-subtle">Prévia ao vivo · tema {editTheme === 'dark' ? 'escuro' : 'claro'}</span>
            <span className="text-xs text-fg-subtle">Componentes reais da biblioteca</span>
          </div>
          <TokenPreview set={set} theme={editTheme} />
        </aside>
      </div>

      <Dialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        title={`Exportar “${set.name}”`}
        description="Cole o CSS em qualquer projeto com Tailwind CSS 4, logo depois do bloco @theme da marca. Guarde o JSON como a versão principal dos valores: é ele que você importa de volta nesta página."
        size="xl"
      >
        <div className="flex flex-col gap-3">
          <CodePanel
            files={[
              { name: `${slug}.css`, label: 'Variáveis CSS', code: css },
              { name: `${slug}.tokens.json`, label: 'JSON', code: json },
            ]}
            maxHeight="50dvh"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} onClick={() => downloadFile(`${slug}.tokens.json`, json, 'application/json')}>
              Baixar JSON
            </Button>
            <Button leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} onClick={() => downloadFile(`${slug}.css`, css, 'text/css')}>
              Baixar CSS
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Excluir “${set.name}”?`}
        description="O conjunto de tokens será apagado deste navegador. Se puder precisar dele de novo, exporte-o antes."
        size="sm"
        dismissible={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const name = set.name
                deleteTokenSet(set.id)
                setConfirmDelete(false)
                toast({ title: 'Conjunto de tokens excluído', description: name })
              }}
            >
              Excluir conjunto
            </Button>
          </>
        }
      />
    </Page>
  )
}
