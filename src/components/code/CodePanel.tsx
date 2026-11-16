import { useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Download01Icon, FileCodeIcon, TextWrapIcon } from '@hugeicons/core-free-icons'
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
    <div className={cn('flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background-subtle', className)}>
      <div className="flex items-center gap-2 border-b border-border bg-surface/60 pr-2 pl-1">
        {files.length > 1 ? (
          <Tabs
            aria-label={ariaLabel}
            size="sm"
            variant="pills"
            className="min-w-0 flex-1 py-1.5"
            value={file.name}
            onValueChange={setActive}
            items={files.map((f) => ({ id: f.name, label: f.label ?? f.name, icon: <HugeiconsIcon icon={FileCodeIcon} aria-hidden /> }))}
          />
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
                'grid size-7 place-items-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring',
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
              className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={Download01Icon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
          <CopyButton
            size="sm"
            value={file.code}
            label={`Copiar ${file.name}`}
            onCopied={(ok) => !ok && toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Selecione o código e copie manualmente.', variant: 'error' })}
          />
        </div>
      </div>
      <CodeBlock code={file.code} language={languageFromFilename(file.name)} wrap={codeWrap} maxHeight={maxHeight} className="min-h-0 flex-1" />
    </div>
  )
}
