import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  BookOpenTextIcon,
  ComputerIcon,
  LinkSquare02Icon,
  Moon02Icon,
  SmartPhone01Icon,
  SourceCodeIcon,
  Sun03Icon,
  Tablet01Icon,
  UndoIcon,
} from '@hugeicons/core-free-icons'
import { findKitGroup, getKitItem, kitFullPage, kitItems, kitStandalonePage, type KitDetail, type KitItem } from '~/catalog/kit'
import { Page, SectionHeader } from '~/components/app/PageHeader'
import { useResolvedTheme } from '~/components/app/preferences'
import { CodePanel, type CodeFile } from '~/components/code/CodePanel'
import { Badge, Button, buttonClasses, EmptyState, Skeleton, Tooltip } from '~/components/ui'
import { recordView } from '~/data/stores/history'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { KitFrame, openKitInNewTab } from '~/features/kit/KitFrame'
import { KitDownloads, KitInstallSnippet } from '~/features/kit/KitParts'
import { CopyForAi } from '~/features/library/CopyForAi'
import { useKitDetail } from '~/features/kit/use-kit-detail'
import { useHydrated } from '~/lib/use-hydrated'
import { cn, downloadFile } from '~/lib/utils'

export const Route = createFileRoute('/kit/$kitId')({
  loader: ({ params }) => {
    const item = getKitItem(params.kitId)
    if (!item) throw notFound()
    return { id: item.id, crumb: item.name }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.crumb ?? 'Componente'} · Kit HTML · THOTH` }] }),
  staticData: { trail: [{ label: 'Kit HTML', to: '/kit' }] },
  component: KitDetailPage,
})

type Viewport = 'full' | 'tablet' | 'mobile'
const widths: Record<Viewport, number | undefined> = { full: undefined, tablet: 768, mobile: 375 }

function KitDetailPage() {
  const { id } = Route.useLoaderData()
  const item = getKitItem(id)!
  const group = findKitGroup(item.group)
  const index = kitItems.findIndex((k) => k.id === id)
  const prev = kitItems[index - 1]
  const next = kitItems[index + 1]
  const { status, detail, retry } = useKitDetail(id)

  useEffect(() => recordView('kit', id), [id])

  return (
    <Page>
      <header className="flex flex-col gap-4 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl min-w-0 flex-col gap-2">
            <Link
              to="/kit"
              search={{ group: item.group }}
              className="inscription inline-flex w-fit items-center gap-1.5 text-fg-subtle hover:text-fg"
            >
              {group && <HugeiconsIcon icon={group.icon} className="size-3" aria-hidden />}
              Kit HTML · {group?.name ?? item.group}
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-fg">{item.name}</h1>
            {item.aka && (
              <p className="text-sm text-fg-subtle">
                Em inglês: <span className="font-mono text-fg-muted">{item.aka}</span>
              </p>
            )}
            <p className="text-base text-fg-muted">{item.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge tone="outline">HTML + CSS + JS puro</Badge>
              {detail && <Badge tone="outline">{detail.cssOnly ? 'Só CSS: o JS é opcional' : 'Usa o orthos.js'}</Badge>}
              {item.usesPhotos && <Badge tone="outline">{item.id === 'video' ? 'Vídeo de exemplo' : 'Fotos de exemplo'}</Badge>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {detail && <CopyForAi getText={() => detail.markdown} />}
            <FavoriteButton kind="kit" id={item.id} name={item.name} withLabel hotkey />
            <Link to="/code" search={{ kit: item.id }} className={buttonClasses('primary', 'md')}>
              <HugeiconsIcon icon={SourceCodeIcon} className="size-4" aria-hidden />
              Editar no editor
            </Link>
          </div>
        </div>
      </header>

      {status === 'error' ? (
        <EmptyState
          variant="dashed"
          title="Não foi possível carregar este componente"
          description="Verifique a conexão e tente de novo."
          actions={<Button onClick={retry}>Tentar de novo</Button>}
        />
      ) : (
        <KitWorkbench item={item} detail={detail} />
      )}

      {detail && <KitDocs item={item} detail={detail} />}

      <nav aria-label="Componentes vizinhos" className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
        {prev ? (
          <Link
            to="/kit/$kitId"
            params={{ kitId: prev.id }}
            className="group flex flex-col gap-1 rounded-xl border border-border p-4 hover:border-border-strong"
          >
            <span className="inscription inline-flex items-center gap-1 text-fg-subtle">
              <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3" aria-hidden /> Anterior
            </span>
            <span className="text-sm font-medium text-fg">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to="/kit/$kitId"
            params={{ kitId: next.id }}
            className="group flex flex-col items-end gap-1 rounded-xl border border-border p-4 text-right hover:border-border-strong"
          >
            <span className="inscription inline-flex items-center gap-1 text-fg-subtle">
              Próximo <HugeiconsIcon icon={ArrowRight02Icon} className="size-3" aria-hidden />
            </span>
            <span className="text-sm font-medium text-fg">{next.name}</span>
          </Link>
        )}
      </nav>
    </Page>
  )
}

/* ------------------------------------------------------------ preview + código */

function KitWorkbench({ item, detail }: { item: KitItem; detail?: KitDetail }) {
  const appTheme = useResolvedTheme()
  const hydrated = useHydrated()
  const [theme, setTheme] = useState<'dark' | 'light' | null>(null)
  const [viewport, setViewport] = useState<Viewport>('full')
  const [reloadKey, setReloadKey] = useState(0)
  const shown = theme ?? appTheme

  useEffect(() => {
    setViewport('full')
    setReloadKey(0)
  }, [item.id])

  const files = useMemo<CodeFile[]>(() => {
    if (!detail) return []
    return [
      { name: `${item.id}.html`, label: 'HTML', code: detail.code.html },
      ...(detail.code.script ? [{ name: `${item.id}-demo.js`, label: 'Script da demo', code: detail.code.script }] : []),
      { name: 'pagina.html', label: 'Página pronta', code: kitFullPage(item, detail) },
      { name: `${item.id}.css`, label: 'CSS isolado', code: detail.css },
      { name: `${item.id}.js`, label: 'JS isolado', code: detail.js },
      { name: `${item.id}-arquivo-unico.html`, label: 'Arquivo único', code: kitStandalonePage(item, detail) },
    ]
  }, [item, detail])

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <ToolGroup label="Tema da prévia">
          <Tool label="Prévia escura" pressed={shown === 'dark'} onClick={() => setTheme('dark')}>
            <HugeiconsIcon icon={Moon02Icon} aria-hidden />
          </Tool>
          <Tool label="Prévia clara" pressed={shown === 'light'} onClick={() => setTheme('light')}>
            <HugeiconsIcon icon={Sun03Icon} aria-hidden />
          </Tool>
        </ToolGroup>
        <ToolGroup label="Largura da tela">
          <Tool label="Largura total" pressed={viewport === 'full'} onClick={() => setViewport('full')}>
            <HugeiconsIcon icon={ComputerIcon} aria-hidden />
          </Tool>
          <Tool label="Tablet · 768 px" pressed={viewport === 'tablet'} onClick={() => setViewport('tablet')}>
            <HugeiconsIcon icon={Tablet01Icon} aria-hidden />
          </Tool>
          <Tool label="Celular · 375 px" pressed={viewport === 'mobile'} onClick={() => setViewport('mobile')}>
            <HugeiconsIcon icon={SmartPhone01Icon} aria-hidden />
          </Tool>
        </ToolGroup>
        <div className="ml-auto flex items-center gap-1.5">
          <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={UndoIcon} aria-hidden />} onClick={() => setReloadKey((k) => k + 1)} disabled={!detail}>
            Reiniciar
          </Button>
          <Tooltip content="Abrir a demonstração numa aba só dela">
            <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={LinkSquare02Icon} aria-hidden />} onClick={() => detail && openKitInNewTab(item, detail, shown)} disabled={!detail}>
              Nova aba
            </Button>
          </Tooltip>
        </div>
      </div>

      <section aria-label="Demonstração ao vivo" className="relative overflow-hidden rounded-xl border border-border bg-background-subtle">
        <div
          className={cn('mx-auto transition-[max-width] duration-300 ease-emphasized', viewport !== 'full' && 'border-x border-dashed border-border-strong/70')}
          style={{ maxWidth: widths[viewport] }}
        >
          {hydrated && detail ? (
            <KitFrame item={item} detail={detail} theme={shown} reloadKey={reloadKey} />
          ) : (
            <div className="p-6" role="status" aria-label="Carregando a demonstração">
              <Skeleton height={item.wide ? 520 : 380} />
            </div>
          )}
        </div>
      </section>

      {detail ? (
        <CodePanel
          files={files}
          maxHeight="min(560px, 70dvh)"
          ariaLabel="Arquivos de código"
          actions={
            <Tooltip content="Baixar a documentação completa (.md)">
              <button
                type="button"
                aria-label="Baixar a documentação completa"
                onClick={() => downloadFile(`${item.id}.md`, detail.markdown, 'text/markdown')}
                className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HugeiconsIcon icon={BookOpenTextIcon} className="size-3.5" aria-hidden />
              </button>
            </Tooltip>
          }
        />
      ) : (
        <Skeleton height={320} />
      )}
    </div>
  )
}

function ToolGroup({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5">
      {children}
    </div>
  )
}

function Tool({ label, pressed, onClick, children }: { label: string; pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          'grid size-7 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
          pressed ? 'bg-surface-elevated text-fg shadow-xs ring-1 ring-border-strong' : 'text-fg-subtle hover:text-fg',
        )}
      >
        {children}
      </button>
    </Tooltip>
  )
}

/* ------------------------------------------------------------ documentação */

function KitDocs({ item, detail }: { item: KitItem; detail: KitDetail }) {
  const g = detail.guide
  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-10">
        <section aria-labelledby="kit-use">
          <SectionHeader id="kit-use" title="Como usar no seu projeto" />
          <ol className="flex flex-col gap-4 text-sm text-fg-muted">
            <li className="flex flex-col gap-2">
              <span>
                <strong className="text-fg">1. Baixe a biblioteca</strong> (dois arquivos) e coloque-a na pasta do site.
              </span>
              <KitDownloads />
            </li>
            <li className="flex flex-col gap-2">
              <span>
                <strong className="text-fg">2. Ligue os arquivos na página</strong> e ponha <code className="font-mono text-xs text-fg">class="ac"</code> no{' '}
                <code className="font-mono text-xs text-fg">&lt;body&gt;</code>.
              </span>
              <KitInstallSnippet />
            </li>
            <li>
              <strong className="text-fg">3. Cole o código da aba HTML</strong> onde o componente deve aparecer e troque textos, dados e imagens pelos seus.
              {detail.code.script && ' O “Script da demo” só simula o que o seu sistema faria (salvar, enviar, avisar): adapte-o ou ligue esses pontos ao seu código.'}
            </li>
          </ol>
          <p className="mt-4 rounded-lg border border-border bg-background-subtle px-3 py-2.5 text-sm text-fg-muted">
            <strong className="text-fg">Só este componente, sem a biblioteca?</strong> Use as abas <em>CSS isolado</em> e <em>JS isolado</em>, ou baixe o{' '}
            <em>Arquivo único</em>, uma página que funciona sozinha. Para usar vários componentes na mesma página, prefira os dois arquivos da biblioteca.
          </p>
        </section>

        {detail.api.length > 0 && (
          <section aria-labelledby="kit-api">
            <SectionHeader id="kit-api" title="Opções (API)" />
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-background-subtle">
                  <tr className="border-b border-border text-left">
                    {['Propriedade', 'Descrição'].map((h) => (
                      <th key={h} scope="col" className="inscription px-3 py-2 font-medium text-fg-subtle">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.api.map(([prop, type, def, desc], i) => (
                    // The same property can appear twice (e.g. one row per mode), so the index is part of the key.
                    <tr key={`${i}-${prop}`} className="border-b border-border last:border-0">
                      <td className="max-w-64 px-3 py-2 align-top">
                        <div className="font-mono text-xs break-words text-fg">{prop}</div>
                        <div className="mt-0.5 text-xs text-fg-subtle">
                          {type}
                          {def && def !== '—' && <> · padrão {def}</>}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top text-fg-muted">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        {g?.usar && <NoteList title="Quando usar" items={g.usar} tone="yes" />}
        {g?.evitar && <NoteList title="Quando evitar" items={g.evitar} tone="no" />}
        {g?.dicas && <NoteList title="Boas práticas" items={g.dicas} tone="tip" />}
        {detail.a11y.length > 0 && <NoteList title="Teclado e leitores de tela" items={detail.a11y} tone="tip" />}
        {detail.ref && (
          <section>
            <SectionHeader title="Referência estudada" />
            {detail.ref.url ? (
              <a
                href={detail.ref.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 transition-colors hover:border-border-strong"
              >
                <span className="min-w-0 flex-1 truncate text-sm text-fg">{detail.ref.nome}</span>
                <HugeiconsIcon icon={LinkSquare02Icon} className="size-3.5 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden />
              </a>
            ) : (
              <p className="text-sm text-fg-muted">{detail.ref.nome}</p>
            )}
          </section>
        )}
        <p className="text-xs text-fg-subtle">
          {item.id === 'video'
            ? 'Vídeo: trecho de Sintel, © copyright Blender Foundation | durian.blender.org, licença CC BY 3.0. '
            : item.usesPhotos && 'Fotos da Unsplash, de uso livre. '}
          Os textos e dados da demonstração são de exemplo.
        </p>
      </div>
    </div>
  )
}

function NoteList({ title, items, tone }: { title: string; items: string[]; tone: 'yes' | 'no' | 'tip' }) {
  const mark = { yes: 'bg-success', no: 'bg-error', tip: 'bg-primary-emphasis' }[tone]
  return (
    <section>
      <SectionHeader title={title} />
      <ul className="flex flex-col gap-2">
        {items.map((note, i) => (
          <li key={`${i}-${note}`} className="flex gap-2.5 text-sm text-fg-muted">
            <span aria-hidden className={cn('mt-2 h-px w-3 shrink-0', mark)} />
            {note}
          </li>
        ))}
      </ul>
    </section>
  )
}
