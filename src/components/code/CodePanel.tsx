import { useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Download01Icon, FileCodeIcon, FolderCodeIcon, TextWrapIcon } from '@hugeicons/core-free-icons'
import { CopyButton, Tabs, Tooltip, useToast } from '~/components/ui'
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
}

/** Tabbed code viewer with copy, download and wrap toggle. Long lines wrap by default. */
export function CodePanel({ files, className, maxHeight = '520px', actions, ariaLabel = 'Arquivos de código' }: CodePanelProps) {
  const [active, setActive] = useState(files[0]?.name ?? '')
  const codeWrap = useSetting('codeWrap')
  const { toast } = useToast()
  const file = files.find((f) => f.name === active) ?? files[0]
  if (!file) return null

  return (
    <div className={cn('@container flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background-subtle', className)}>
      <div className="flex items-center gap-2 border-b border-border bg-surface/60 pr-2 pl-1">
        {files.length > 1 ? (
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
        <div className="flex shrink-0 items-center gap-0.5">
          {actions}
          <Tooltip content={codeWrap ? 'Rolar para o lado em vez de quebrar as linhas' : 'Quebrar as linhas longas'}>
            <button
              type="button"
              aria-pressed={codeWrap}
              aria-label="Quebrar linhas longas"
              onClick={() => updateSettings({ codeWrap: !codeWrap })}
              className={cn(
                'grid size-7 pointer-coarse:size-11 place-items-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring',
                codeWrap ? 'text-fg' : 'text-fg-subtle',
              )}
            >
              <HugeiconsIcon icon={TextWrapIcon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
          <Tooltip content={`Baixar ${file.name}`}>
            <button
              type="button"
              aria-label={`Baixar ${file.name}`}
              onClick={() => downloadFile(file.name, file.code)}
              className="grid size-7 pointer-coarse:size-11 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={Download01Icon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
          <CopyButton
            size="sm"
            value={file.code}
            label={/^usage\./.test(file.name) ? 'Copiar só o exemplo de uso (sem o componente)' : `Copiar ${file.name}`}
            onCopied={(ok) => !ok && toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Selecione o código e copie manualmente.', variant: 'error' })}
          />
        </div>
      </div>
      {file.path && file.path !== file.name && (
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-1 font-mono text-2xs text-fg-subtle" title="Caminho no projeto">
          <HugeiconsIcon icon={FolderCodeIcon} className="size-3 shrink-0" aria-hidden />
          <span className="sr-only">Caminho no projeto: </span>
          <span className="truncate">{file.path}</span>
        </div>
      )}
      <CodeBlock code={file.code} language={languageFromFilename(file.name)} wrap={codeWrap} maxHeight={maxHeight} label={`Código de ${file.name}`} className="min-h-0 flex-1" />
    </div>
  )
}
