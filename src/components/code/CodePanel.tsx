import { useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Download01Icon, FileCodeIcon, FolderCodeIcon, FullScreenIcon, TextWrapIcon } from '@hugeicons/core-free-icons'
import { CopyButton, Dialog, Select, Tabs, Tooltip, useToast } from '~/components/ui'
import { updateSettings, useSetting } from '~/data/stores/settings'
import { languageFromFilename } from '~/lib/code/highlighter'
import { cn, downloadFile } from '~/lib/utils'
import { CodeBlock } from './CodeBlock'

export interface CodeFile {
  name: string
  code: string
  /** Optional label for the tab (defaults to the file name). */
  label?: string
  /** Where the file goes in a project (src/components/…); shown above the code when it differs from the name. */
  path?: string
}

interface CodePanelProps {
  files: CodeFile[]
  className?: string
  maxHeight?: string
  /** Extra toolbar items (e.g. "Open in Code Playground"). */
  actions?: ReactNode
  ariaLabel?: string
  /** Controls at the start of the bar, before the file chooser (e.g. the code version). */
  leading?: ReactNode
  /**
   * Compact layout: the files in a menu instead of tabs, the path in a footer under the code
   * and no per-file download (the caller offers a .zip). Leaves the code most of the height.
   */
  compact?: boolean
  /** Row under the code, after the file's path (compact layout). */
  footer?: ReactNode
  /** Adds a button that opens the code in a wide window. */
  expandable?: boolean
}

/**
 * A file's name in the compact menu: its label ("Como usar"), unless the label only says the
 * language ("HTML", "CSS"), which next to the version menu read as "HTML / HTML".
 */
const menuName = (f: CodeFile) => (f.label && !/^(html|css|javascript|js|typescript|tsx|react)$/i.test(f.label) ? f.label : f.name)

/** Tabbed code viewer with copy, download and wrap toggle. Long lines wrap by default. */
export function CodePanel(props: CodePanelProps) {
  const { files, expandable, ariaLabel = 'Arquivos de código' } = props
  const [active, setActive] = useState(files[0]?.name ?? '')
  const [expanded, setExpanded] = useState(false)
  const file = files.find((f) => f.name === active) ?? files[0]
  if (!file) return null
  return (
    <>
      <PanelBody {...props} file={file} setActive={setActive} onExpand={expandable ? () => setExpanded(true) : undefined} />
      {expandable && (
        <Dialog open={expanded} onOpenChange={setExpanded} title={ariaLabel} hideHeader size="xl" className="max-w-6xl! [&>div]:p-0!">
          <PanelBody
            {...props}
            className="rounded-none border-0"
            maxHeight="calc(100dvh - 9rem)"
            file={file}
            setActive={setActive}
            onClose={() => setExpanded(false)}
          />
        </Dialog>
      )}
    </>
  )
}

function PanelBody({
  files,
  className,
  maxHeight = '520px',
  actions,
  ariaLabel = 'Arquivos de código',
  leading,
  compact,
  footer,
  file,
  setActive,
  onExpand,
  onClose,
}: CodePanelProps & { file: CodeFile; setActive: (name: string) => void; onExpand?: () => void; onClose?: () => void }) {
  const codeWrap = useSetting('codeWrap')
  const { toast } = useToast()
  const copyFile = (
    <CopyButton
      size="sm"
      value={file.code}
      label={/^usage\./.test(file.name) ? 'Copiar só o exemplo de uso (sem o componente)' : `Copiar ${file.name}`}
      onCopied={(ok) => !ok && toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Selecione o código e copie manualmente.', variant: 'error' })}
    />
  )
  const iconButton = 'grid size-7 pointer-coarse:size-11 place-items-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring'

  return (
    <div className={cn('@container flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background-subtle', className)}>
      <div className={cn('flex items-center gap-2 border-b border-border bg-surface/60 pr-2 pl-1', compact && 'flex-wrap py-1.5 pl-2')}>
        {leading}
        {compact ? (
          <div className="flex min-w-0 items-center gap-2">
            {leading && files.length > 0 && (
              <span className="text-sm text-fg-subtle" aria-hidden>
                /
              </span>
            )}
            {files.length > 1 ? (
              <>
                <Select
                  size="sm"
                  aria-label={ariaLabel}
                  className="w-auto! max-w-full shrink-0"
                  value={file.name}
                  onValueChange={setActive}
                  options={files.map((f) => ({ value: f.name, label: menuName(f), description: f.path && f.path !== f.name ? f.path : undefined, icon: <HugeiconsIcon icon={FileCodeIcon} aria-hidden /> }))}
                />
                <span className="shrink-0 text-xs text-fg-subtle @max-xl:sr-only">{files.length} arquivos</span>
              </>
            ) : (
              <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-fg-muted">
                <HugeiconsIcon icon={FileCodeIcon} className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{menuName(file)}</span>
              </span>
            )}
          </div>
        ) : files.length > 1 ? (
          <>
            {/* Narrow panel (phones): the tabs would hide most files behind a scroll; a list shows them all, and how many. */}
            <label className="relative flex min-w-0 flex-1 items-center py-1.5 @lg:hidden">
              <span className="sr-only">{ariaLabel}</span>
              <HugeiconsIcon icon={FileCodeIcon} className="pointer-events-none absolute left-2 size-3.5 text-fg-subtle" aria-hidden />
              <select
                value={file.name}
                onChange={(e) => setActive(e.target.value)}
                className="h-8 min-w-0 flex-1 appearance-none truncate rounded-md border border-border bg-surface pr-7 pl-7 font-mono text-xs text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11"
              >
                {files.map((f, i) => (
                  <option key={f.name} value={f.name}>
                    {`${i + 1}/${files.length} · ${f.label ?? f.name}`}
                  </option>
                ))}
              </select>
              <HugeiconsIcon icon={ArrowDown01Icon} className="pointer-events-none absolute right-2 size-3.5 text-fg-subtle" aria-hidden />
            </label>
            <Tabs
              aria-label={ariaLabel}
              size="sm"
              variant="pills"
              className="min-w-0 flex-1 py-1.5 @max-lg:hidden"
              value={file.name}
              onValueChange={setActive}
              items={files.map((f) => ({ id: f.name, label: f.label ?? f.name, icon: <HugeiconsIcon icon={FileCodeIcon} aria-hidden /> }))}
            />
          </>
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-2.5 font-mono text-xs text-fg-muted">
            <HugeiconsIcon icon={FileCodeIcon} className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{file.label ?? file.name}</span>
          </span>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <Tooltip content={codeWrap ? 'Rolar para o lado em vez de quebrar as linhas' : 'Quebrar as linhas longas'}>
            <button type="button" aria-pressed={codeWrap} aria-label="Quebrar linhas longas" onClick={() => updateSettings({ codeWrap: !codeWrap })} className={cn(iconButton, codeWrap ? 'text-fg' : 'text-fg-subtle')}>
              <HugeiconsIcon icon={TextWrapIcon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
          {!compact && (
            <Tooltip content={`Baixar ${file.name}`}>
              <button type="button" aria-label={`Baixar ${file.name}`} onClick={() => downloadFile(file.name, file.code)} className={cn(iconButton, 'text-fg-subtle hover:text-fg')}>
                <HugeiconsIcon icon={Download01Icon} className="size-3.5" aria-hidden />
              </button>
            </Tooltip>
          )}
          {!compact && copyFile}
          {actions}
          {onExpand && (
            <Tooltip content="Abrir o código numa janela larga">
              <button type="button" aria-label="Expandir o código" aria-haspopup="dialog" onClick={onExpand} className={cn(iconButton, 'text-fg-subtle hover:text-fg')}>
                <HugeiconsIcon icon={FullScreenIcon} className="size-3.5" aria-hidden />
              </button>
            </Tooltip>
          )}
          {onClose && (
            <button type="button" onClick={onClose} className="ml-1 h-7 rounded-md px-2.5 text-sm font-medium text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:h-11">
              Fechar
            </button>
          )}
        </div>
      </div>
      {!compact && file.path && file.path !== file.name && (
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-1 font-mono text-2xs text-fg-subtle" title="Caminho no projeto">
          <HugeiconsIcon icon={FolderCodeIcon} className="size-3 shrink-0" aria-hidden />
          <span className="sr-only">Caminho no projeto: </span>
          <span className="truncate">{file.path}</span>
        </div>
      )}
      <CodeBlock code={file.code} language={languageFromFilename(file.name)} wrap={codeWrap} maxHeight={maxHeight} label={`Código de ${file.name}`} className="min-h-0 flex-1" />
      {compact && (
        // One row: the path (only when it says more than the file menu), copy this file, then the status.
        <div className="flex items-center gap-x-2 gap-y-1.5 border-t border-border px-3 py-1.5">
          {(file.path ?? file.name) !== menuName(file) && (
            <span className="flex min-w-0 items-center gap-1.5 font-mono text-2xs text-fg-subtle @max-sm:hidden" title="Caminho no projeto">
              <HugeiconsIcon icon={FolderCodeIcon} className="size-3 shrink-0" aria-hidden />
              <span className="sr-only">Caminho no projeto: </span>
              <span className="truncate">{file.path ?? file.name}</span>
            </span>
          )}
          <span className="-ml-1 shrink-0">{copyFile}</span>
          {footer && <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1 @sm:shrink-0 @sm:flex-nowrap">{footer}</div>}
        </div>
      )}
    </div>
  )
}
