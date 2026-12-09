import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AiMagicIcon,
  Alert02Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Download01Icon,
  Html5Icon,
  InformationCircleIcon,
  ReactIcon,
  ZipIcon,
} from '@hugeicons/core-free-icons'
import { CodePanel, type CodeFile } from '~/components/code/CodePanel'
import { Badge, Button, CopyButton, Popover, Select, Skeleton, Tabs, Tooltip, useToast } from '~/components/ui'
import { cn, copyText, downloadFile } from '~/lib/utils'
import { useSetting } from '~/data/stores/settings'
import { useHotkeys } from '~/lib/hotkeys'
import { STATUS_LABEL } from './report'
import { isAvailable, PORTABILITY_HELP, PORTABILITY_LABEL, RELATION_HELP, RELATION_LABEL, type ExportFile, type ExportFormat, type ExportImplementation, type Portability, type Relation } from './types'
import type { ExportState } from './use-export'

const TECH_LABEL: Record<ExportFormat, string> = { react: 'React', html: 'HTML' }

const PORTABILITY_TONE: Record<Portability, 'success' | 'info' | 'warning' | 'error'> = {
  portable: 'success',
  'portable-deps': 'info',
  adaptable: 'warning',
  'not-portable': 'error',
}

const fileName = (path: string) => path.split('/').pop() ?? path

/** Files a person copies: the implementation and the example, not the project scaffolding. */
export const visibleFiles = (impl: ExportImplementation) => impl.files.filter((f) => f.role !== 'project')

function toCodeFiles(files: ExportFile[]): CodeFile[] {
  const names = new Map<string, number>()
  for (const f of files) names.set(fileName(f.path), (names.get(fileName(f.path)) ?? 0) + 1)
  return files.map((f) => {
    const name = fileName(f.path)
    return { name: (names.get(name) ?? 0) > 1 ? f.path : name, label: f.label, code: f.code, path: f.path }
  })
}

/**
 * The implementation in one text, each file under its path (to paste into an AI or a gist): the code,
 * styles, scripts and markup, plus the runnable example — not the alternatives that repeat them
 * (single-file page, full-library page, demo-only script) nor the project scaffolding.
 */
export function joinFiles(impl: ExportImplementation) {
  return impl.files
    .filter((f) => ['source', 'style', 'script', 'markup'].includes(f.role) || (f.role === 'example' && f.zip !== false && !f.path.endsWith('arquivo-unico.html')))
    .map((f) => {
      const comment = /\.(html|md)$/.test(f.path) ? [`<!-- ${f.path} -->`] : /\.css$/.test(f.path) ? [`/* ${f.path} */`] : [`// ${f.path}`]
      return [...comment, f.code.replace(/\n$/, '')].join('\n')
    })
    .join('\n\n')
}

/** The ready-to-run project as a .zip: files plus the example photos, fetched from THOTH. */
export async function downloadZip(impl: ExportImplementation) {
  const { createZip } = await import('./zip')
  const files = impl.files.filter((f) => f.zip !== false).map((f) => ({ path: `${impl.slug}/${f.path}`, data: f.code }))
  const assets = await Promise.all(
    impl.assets.map(async (a) => {
      const res = await fetch(a.url)
      if (!res.ok) throw new Error(`Não foi possível baixar ${a.url}`)
      return { path: `${impl.slug}/${a.path}`, data: new Uint8Array(await res.arrayBuffer()) }
    }),
  )
  downloadFile(`${impl.slug}.zip`, createZip([...files, ...assets]))
}

export function PortabilityBadge({ value }: { value: Portability }) {
  return (
    <Tooltip content={PORTABILITY_HELP[value]}>
      <span tabIndex={0} className="rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
        <Badge tone={PORTABILITY_TONE[value]}>{PORTABILITY_LABEL[value]}</Badge>
      </span>
    </Tooltip>
  )
}

/** How the code relates to the piece (decisão 0027), shown when it is not the piece's own native code. */
export function RelationBadge({ value }: { value: Relation }) {
  return (
    <Tooltip content={RELATION_HELP[value]}>
      <span tabIndex={0} className="rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
        <Badge tone={value === 'static' ? 'warning' : 'outline'}>{RELATION_LABEL[value]}</Badge>
      </span>
    </Tooltip>
  )
}

/** The two badges in words, for whoever doesn't know them yet (Configurações › "Mostrar as explicações"). */
function badgeExplanation(portability: Portability, state: ExportState) {
  const v = state.validation
  const validation = !v
    ? 'Ainda não passou pelo teste automático fora do THOTH.'
    : state.freshness === 'stale'
      ? 'O código mudou depois do último teste automático fora do THOTH; o resultado anterior pode não valer mais.'
      : v.status === 'fail'
        ? 'O teste automático fora do THOTH achou problemas: veja em “Usar em outro projeto”.'
        : 'Testado fora do THOTH, num projeto limpo, só com estes arquivos.'
  return `${PORTABILITY_LABEL[portability]}: ${PORTABILITY_HELP[portability].charAt(0).toLowerCase()}${PORTABILITY_HELP[portability].slice(1)} ${validation}`
}

export function ValidationBadge({ state, href = '#usar-fora' }: { state: ExportState; href?: string }) {
  const v = state.validation
  const when = v?.validatedAt ?? state.report?.generatedAt
  const date = when ? new Date(when).toLocaleDateString('pt-BR') : null
  const stale = !!v && state.freshness === 'stale'
  const tone = !v ? 'neutral' : stale ? 'warning' : v.status === 'fail' ? 'error' : 'success'
  const label = !v ? 'Não validado' : stale ? 'Validação desatualizada' : STATUS_LABEL[v.status]
  const help = !v
    ? 'Ainda não passou pela validação automática fora do THOTH.'
    : stale
      ? `O código mudou depois da validação${date ? ` de ${date}` : ''} (${STATUS_LABEL[v.status].toLowerCase()}). A nova validação roda sozinha depois da publicação.`
      : `Validação fora do THOTH${date ? ` em ${date}` : ''}: veja os detalhes em “Usar em outro projeto”.`
  return (
    <Tooltip content={help}>
      <a href={href} className="rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
        <Badge tone={tone}>
          {v && <HugeiconsIcon icon={stale || v.status === 'fail' ? Alert02Icon : CheckmarkCircle02Icon} className="size-3" aria-hidden />}
          {label}
        </Badge>
      </a>
    </Tooltip>
  )
}

/**
 * Code of a catalogue item in the technology the person picks (React or HTML),
 * or the Markdown spec for an AI assistant. Unavailable formats say why and
 * point to the Markdown; nothing is presented as equivalent when it is not.
 */
export function ExportPanel({
  state,
  maxHeight = 'min(560px, 70dvh)',
  className,
  actions,
  fallback,
  detailsHref = '#usar-fora',
}: {
  state: ExportState
  maxHeight?: string
  className?: string
  /** Extra toolbar items next to the copy and download buttons of the code. */
  actions?: ReactNode
  /** Code still worth showing when a format has no export (an animation snippet). */
  fallback?: Partial<Record<ExportFormat, CodeFile[]>>
  /** Where "Usar em outro projeto" lives (another page when this one has no such section). */
  detailsHref?: string
}) {
  const { bundle, error, tech, view } = state
  const impl = bundle?.[tech]
  const ownBar = !error && !!bundle && (view === 'markdown' || isAvailable(impl))

  return (
    <div id="codigo" className={cn('flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-xl border border-border bg-background-subtle', className)}>
      {/* The code and the prompt carry the version menu in their own bar; the other states get it alone. */}
      {!ownBar && (
        <div className="flex items-center gap-2 border-b border-border bg-surface/60 px-2 py-1.5">
          <VersionSelect state={state} />
        </div>
      )}

      {error ? (
        <div className="flex flex-col items-start gap-3 p-4 text-sm text-fg-muted" role="alert">
          Não foi possível montar o código para exportação. {error.message}
          <Button size="sm" variant="secondary" onClick={state.retry}>
            Tentar de novo
          </Button>
        </div>
      ) : !bundle ? (
        <div className="flex flex-col gap-2 p-3" role="status" aria-label="Montando o código para exportação">
          <Skeleton height={28} />
          <Skeleton height={240} />
        </div>
      ) : view === 'markdown' ? (
        <MarkdownView state={state} maxHeight={maxHeight} />
      ) : isAvailable(impl) ? (
        <CodeView state={state} impl={impl} maxHeight={maxHeight} actions={actions} detailsHref={detailsHref} />
      ) : fallback?.[tech]?.length ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-start gap-2.5 border-b border-border px-3 py-3 text-sm">
            <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
            <div className="flex flex-col items-start gap-2">
              <p className="text-fg-muted">
                <strong className="font-medium text-fg">{impl?.title ?? `Sem implementação em ${TECH_LABEL[tech]}.`} </strong>
                {impl?.reason}
              </p>
              <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={AiMagicIcon} aria-hidden />} onClick={() => state.setView('markdown')}>
                Ver o prompt para {TECH_LABEL[tech]}
              </Button>
            </div>
          </div>
          <CodePanel key={`fallback-${tech}`} files={fallback[tech]!} maxHeight={maxHeight} actions={actions} className="min-h-0 flex-1 rounded-none border-0" ariaLabel="Trecho de código" />
        </div>
      ) : (
        <div className="flex min-h-56 flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
          <HugeiconsIcon icon={tech === 'html' ? Html5Icon : ReactIcon} className="size-6 text-fg-subtle" aria-hidden />
          <p className="max-w-md text-sm text-fg-muted">
            <strong className="block font-medium text-fg">{impl?.title ?? `Sem implementação em ${TECH_LABEL[tech]}.`}</strong>
            {impl?.reason}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" leftIcon={<HugeiconsIcon icon={AiMagicIcon} aria-hidden />} onClick={() => state.setView('markdown')}>
              Ver o prompt para {TECH_LABEL[tech]}
            </Button>
            {isAvailable(bundle[tech === 'html' ? 'react' : 'html']) && (
              <Button size="sm" variant="secondary" onClick={() => state.setTech(tech === 'html' ? 'react' : 'html')}>
                Ver o código em {TECH_LABEL[tech === 'html' ? 'react' : 'html']}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Which code is shown: React, HTML or the prompt for an AI. A menu, not tabs, so the bar has one
 * row of tabs-like controls at most (the files are the other choice, in their own menu).
 */
function VersionSelect({ state }: { state: ExportState }) {
  return (
    <Select
      size="sm"
      aria-label="Versão do código"
      className="w-auto! shrink-0"
      value={state.view === 'markdown' ? 'markdown' : state.tech}
      onValueChange={(v) => {
        if (v === 'markdown') state.setView('markdown')
        else {
          state.setView('code')
          state.setTech(v as ExportFormat)
        }
      }}
      options={[
        { value: 'react', label: 'React', icon: <HugeiconsIcon icon={ReactIcon} aria-hidden /> },
        { value: 'html', label: 'HTML', icon: <HugeiconsIcon icon={Html5Icon} aria-hidden /> },
        { value: 'markdown', label: 'Prompt para IA', description: 'Para pedir a uma IA que implemente a peça', icon: <HugeiconsIcon icon={AiMagicIcon} aria-hidden /> },
      ]}
    />
  )
}

/** Packages to install before the code runs (fonts, files and tooling are explained in "Usar em outro projeto"). */
const npmPackages = (impl: ExportImplementation) => impl.dependencies.filter((d) => d.kind === 'npm' && !d.optional)

/**
 * The footer's status: whether the code passed outside THOTH and what it needs. The details
 * (stack, portability, install command, dependencies) open in a popover, so they are one line here.
 */
function CodeStatus({ state, impl, detailsHref }: { state: ExportState; impl: ExportImplementation; detailsHref: string }) {
  const explain = useSetting('explanations')
  const pkgs = npmPackages(impl)
  return (
    <>
      <ValidationBadge state={state} href={detailsHref} />
      {impl.relation !== 'native' && <RelationBadge value={impl.relation} />}
      <span className="text-xs text-fg-subtle">{pkgs.length ? `precisa de ${pkgs.length === 1 ? '1 pacote' : `${pkgs.length} pacotes`}` : 'nenhum pacote para instalar'}</span>
      <Popover
        label="Instalação e detalhes"
        side="top"
        align="end"
        className="w-[min(26rem,calc(100vw-2rem))]"
        content={
          <div className="flex flex-col gap-3 p-3 text-sm">
            {impl.relation !== 'native' && (
              <p className="text-xs text-pretty text-fg-muted">
                <strong className="font-medium text-fg">{RELATION_LABEL[impl.relation]}. </strong>
                {impl.equivalence ?? RELATION_HELP[impl.relation]}
              </p>
            )}
            {impl.install ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-fg">Instale antes</span>
                <div className="flex items-center gap-1 rounded-md border border-border bg-background py-1 pr-1 pl-2.5">
                  <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-fg-muted scrollbar-none">{impl.install}</code>
                  <CopyButton size="sm" value={impl.install} label="Copiar o comando de instalação" />
                </div>
              </div>
            ) : (
              <p className="text-xs text-fg-muted">Não precisa instalar pacotes: copie os arquivos e use.</p>
            )}
            {pkgs.length > 0 && (
              <ul className="flex flex-col gap-1 text-xs text-fg-muted">
                {pkgs.map((d) => (
                  <li key={d.name}>
                    <code className="font-mono text-fg">{d.name}</code> · {d.reason}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="font-mono text-2xs text-fg-subtle">{impl.stack}</span>
              <PortabilityBadge value={impl.portability} />
            </div>
            {explain && <p className="text-2xs text-pretty text-fg-subtle">{badgeExplanation(impl.portability, state)}</p>}
            <a href={detailsHref} className="self-start text-xs font-medium text-primary-emphasis hover:underline">
              Passo a passo completo
            </a>
          </div>
        }
      >
        <button type="button" className="rounded text-xs font-medium text-primary-emphasis hover:underline focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:py-2">
          {impl.install ? 'Ver instalação' : 'Detalhes'}
        </button>
      </Popover>
    </>
  )
}

function CodeView({ state, impl, maxHeight, actions, detailsHref }: { state: ExportState; impl: ExportImplementation; maxHeight: string; actions?: ReactNode; detailsHref: string }) {
  const { toast } = useToast()
  const [zipping, setZipping] = useState(false)
  const files = useMemo(() => toCodeFiles(visibleFiles(impl)), [impl])
  const copyAll = () =>
    copyText(joinFiles(impl)).then(
      () => toast({ title: 'Arquivos copiados', description: 'Cada arquivo vem com o caminho dele no projeto.', variant: 'success' }),
      () => toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' }),
    )
  // "c" copies every file, like the button: the quick way for whoever already knows the piece.
  // A hidden copy of the panel (the Área de testes keeps one per layout) stays quiet.
  const bar = useRef<HTMLDivElement>(null)
  useHotkeys({ c: () => bar.current?.offsetParent && void copyAll() })
  const zip = async () => {
    setZipping(true)
    try {
      await downloadZip(impl)
    } catch {
      toast({ title: 'Não foi possível montar o .zip', description: 'Tente de novo. Se continuar, copie os arquivos um a um.', variant: 'error' })
    } finally {
      setZipping(false)
    }
  }
  return (
    <>
      {impl.relation !== 'native' && (
        // One line: the whole text is in "Detalhes", in the footer.
        <p className="flex items-start gap-2 border-b border-border px-3 py-1.5 text-xs text-fg-muted">
          <HugeiconsIcon icon={InformationCircleIcon} className="mt-px size-3.5 shrink-0 text-fg-subtle" aria-hidden />
          <span className="line-clamp-1">
            <strong className="font-medium text-fg">{impl.relation === 'counterpart' ? 'Equivalente, não idêntico. ' : impl.relation === 'generated' ? 'Gerado. ' : impl.relation === 'static' ? 'Só estrutura e visual. ' : 'Mesmo componente, montado pelo React. '}</strong>
            {impl.relation === 'generated' || impl.relation === 'static' ? (
              <>{impl.equivalence ?? RELATION_HELP[impl.relation]}</>
            ) : impl.relation === 'counterpart' && impl.counterpart ? (
              <>
                Esta é a implementação do Orthos UI “{impl.counterpart.name}”: mesmo padrão e comportamento, com o visual do Orthos UI.{' '}
                <Link to={impl.counterpart.href} className="text-primary-emphasis hover:underline">
                  Ver no Orthos UI
                </Link>
              </>
            ) : (
              <>
                O HTML, o CSS e o JS do Orthos UI, iniciados pelo React.
                {impl.counterpart && (
                  <>
                    {' '}
                    Há também um componente React nativo:{' '}
                    <Link to={impl.counterpart.href} className="text-primary-emphasis hover:underline">
                      {impl.counterpart.name}
                    </Link>
                    .
                  </>
                )}
              </>
            )}
          </span>
        </p>
      )}
      <div ref={bar} className="contents">
        <CodePanel
          key={`${state.tech}-${impl.slug}`}
          files={files}
          maxHeight={maxHeight}
          compact
          expandable
          leading={<VersionSelect state={state} />}
          actions={
            <>
              {actions}
              <Tooltip content="Copia todos os arquivos num texto só, cada um com o caminho dele" shortcut="C">
                <Button size="sm" className="ml-1" leftIcon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={copyAll}>
                  Copiar tudo
                </Button>
              </Tooltip>
            </>
          }
          footer={
            <>
              <CodeStatus state={state} impl={impl} detailsHref={detailsHref} />
              <Tooltip content="Projeto pronto para rodar, com os arquivos nas pastas certas">
                <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={ZipIcon} aria-hidden />} onClick={zip} loading={zipping}>
                  .zip
                </Button>
              </Tooltip>
            </>
          }
          ariaLabel={`Arquivos em ${TECH_LABEL[impl.format]}`}
          className="min-h-0 flex-1 rounded-none border-0"
        />
      </div>
    </>
  )
}

function MarkdownView({ state, maxHeight }: { state: ExportState; maxHeight: string }) {
  const { toast } = useToast()
  const [text, setText] = useState<string | null>(null)
  // The summary is what "Copiar para IA" copies; the full one carries the reference code (a screen passes 100 thousand characters).
  const [size, setSize] = useState<'short' | 'full'>('short')
  const { tech, markdown } = state
  useEffect(() => {
    let alive = true
    setText(null)
    markdown(tech, size).then(
      (t) => alive && setText(t),
      () => alive && setText('Não foi possível gerar o Markdown. Tente de novo.'),
    )
    return () => {
      alive = false
    }
  }, [markdown, tech, size])
  const name = `implementar-${state.item.id}-${tech}${size === 'short' ? '-resumo' : ''}.md`
  const copy = () =>
    text &&
    copyText(text).then(
      () => toast({ title: 'Prompt copiado', description: 'Cole numa IA (Claude, ChatGPT…) dentro do projeto de destino.', variant: 'success' }),
      () => toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' }),
    )
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface/60 px-2 py-1.5">
        <VersionSelect state={state} />
        <span className="text-xs text-fg-subtle">para</span>
        <Select
          size="sm"
          aria-label="Tecnologia de destino do prompt"
          className="w-auto! shrink-0"
          value={tech}
          onValueChange={(v) => state.setTech(v as ExportFormat)}
          options={[
            { value: 'react', label: 'React' },
            { value: 'html', label: 'HTML' },
          ]}
        />
        <Tabs
          aria-label="Tamanho do prompt"
          variant="segmented"
          size="sm"
          value={size}
          onValueChange={(v) => setSize(v as 'short' | 'full')}
          items={[
            { id: 'short', label: 'Resumo' },
            { id: 'full', label: 'Completo, com o código' },
          ]}
        />
      </div>
      {text === null ? (
        <div className="p-3" role="status" aria-label="Gerando o Markdown">
          <Skeleton height={240} />
        </div>
      ) : (
        <CodePanel key={name} files={[{ name, label: 'Prompt', code: text }]} maxHeight={maxHeight} ariaLabel="Prompt para IA (Markdown)" className="min-h-0 flex-1 rounded-none border-0" />
      )}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-border px-2 py-1.5">
        <span className="mr-auto pl-1 text-2xs text-fg-subtle">{text ? (text.length < 1000 ? `${text.length} caracteres` : `${Math.round(text.length / 1000)} mil caracteres`) : ''}</span>
        <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />} onClick={() => text && downloadFile(name, text, 'text/markdown')} disabled={!text}>
          Baixar .md
        </Button>
        <Button size="sm" leftIcon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={copy} disabled={!text}>
          Copiar prompt
        </Button>
      </div>
    </>
  )
}
