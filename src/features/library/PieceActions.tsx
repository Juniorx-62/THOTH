import type { ReactNode } from 'react'
import { useRef, useState, useEffect } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AiMagicIcon,
  Alert02Icon,
  ArrowLeftRightIcon,
  CommandLineIcon,
  DashboardSquare01Icon,
  FileScriptIcon,
  LinkSquare02Icon,
  MoreHorizontalIcon,
  SlidersHorizontalIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { Button, buttonClasses, DropdownMenu, Tooltip, useToast, type MenuEntry } from '~/components/ui'
import { addToBench, MAX_ITEMS } from '~/data/stores/bench'
import type { ItemKind } from '~/data/types'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { reportUrl, type PieceKind } from '~/features/feedback/ReportProblem'
import type { ExportState } from '~/features/export/use-export'
import { copyText } from '~/lib/utils'

const TARGET = { react: 'React', html: 'HTML, CSS e JavaScript puro' } as const
const PIECE_PATH: Partial<Record<ItemKind, string>> = { component: 'components', kit: 'kit', animation: 'animations', layout: 'layouts' }
const promptSize = (text: string) => (text.length < 1000 ? `${text.length} caracteres` : `${Math.round(text.length / 1000)} mil caracteres`)

/** Para onde "Testar" leva: outra página (Área de testes, editor) ou uma ação na própria página (ajustes, tela cheia). */
export type TestAction = { hint: string } & ({ to: string; params?: Record<string, string>; search?: Record<string, string> } | { onClick: () => void })

/**
 * A mesma barra de ações em toda página de peça (componente React, Orthos UI, animação e modelo de tela), com os
 * mesmos nomes e na mesma ordem: "Pegar o código" (vai ao painel de código), "Copiar para IA" (o prompt curto),
 * "Testar" (onde dá para mexer na peça), favoritar e o menu "…" (prompt completo, Markdown e, conforme o tipo, shadcn,
 * bancada e comparar, além de reportar).
 * Quem aprende um tipo de peça já sabe usar os outros.
 */
export function PieceActions({
  kind,
  favoriteKind,
  id,
  name,
  exp,
  what,
  test,
  bench = false,
  compare = false,
  menu = [],
}: {
  kind: PieceKind
  favoriteKind: ItemKind
  id: string
  name: string
  exp: ExportState
  /** O que o prompt descreve, na dica do botão ("este componente", "esta tela"…). */
  what: string
  test?: TestAction
  /** "Adicionar à bancada" no menu (só componentes React). */
  bench?: boolean
  /** "Comparar com outras peças" no menu (só componentes React). */
  compare?: boolean
  /** Itens próprios do tipo de peça, antes de "Reportar problema". */
  menu?: MenuEntry[]
}) {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const target = exp.tech

  const copyPrompt = async (size: 'short' | 'full') => {
    try {
      const text = await exp.markdown(undefined, size)
      await copyText(text)
      if (size === 'short') {
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 2000)
      }
      toast({
        title: size === 'short' ? 'Prompt para IA copiado' : 'Prompt completo copiado',
        description:
          size === 'short'
            ? `Resumo para implementar em ${TARGET[target]} (${promptSize(text)}). Para mandar o código junto, use "…" › "Copiar prompt completo".`
            : `Com o código de referência (${promptSize(text)}). Cole numa IA (Claude, ChatGPT…) para implementar em ${TARGET[target]}.`,
        variant: 'success',
      })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Abra a aba "Prompt para IA" do painel de código e copie o texto de lá.', variant: 'error' })
    }
  }

  const items: MenuEntry[] = [
    { label: 'Copiar prompt completo (com o código)', icon: <HugeiconsIcon icon={FileScriptIcon} aria-hidden />, onSelect: () => void copyPrompt('full') },
    // The same specification as a page of its own (React target; HTML for the Orthos UI), for linking or reading.
    { label: 'Abrir como Markdown', icon: <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden />, onSelect: () => window.open(`/${PIECE_PATH[favoriteKind]}/${id}.md`, '_blank', 'noopener,noreferrer') },
    // React components also install through the shadcn CLI (/r/<id>.json, built from the same export).
    ...(favoriteKind === 'component'
      ? [
          {
            label: 'Copiar comando do shadcn',
            icon: <HugeiconsIcon icon={CommandLineIcon} aria-hidden />,
            onSelect: () =>
              void copyText(`npx shadcn@latest add ${window.location.origin}/r/${id}.json`).then(
                () => toast({ title: 'Comando copiado', description: 'Rode na raiz do projeto: o CLI do shadcn copia os arquivos para components/thoth/ e instala os pacotes.', variant: 'success' }),
                () => toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência.', variant: 'error' }),
              ),
          },
        ]
      : []),
    ...(bench
      ? [
          {
            label: 'Adicionar à bancada',
            icon: <HugeiconsIcon icon={DashboardSquare01Icon} aria-hidden />,
            onSelect: () =>
              toast(addToBench(id) ? { title: 'Na bancada', description: `${name} foi para a bancada.`, variant: 'success' } : { title: 'Bancada cheia', description: `A bancada aceita até ${MAX_ITEMS} peças.`, variant: 'error' }),
          },
        ]
      : []),
    ...(compare ? [{ label: 'Comparar com outras peças', icon: <HugeiconsIcon icon={ArrowLeftRightIcon} aria-hidden />, onSelect: () => void navigate({ to: '/compare', search: { ids: id } }) }] : []),
    ...menu,
    { type: 'separator' as const },
    { label: 'Reportar problema', icon: <HugeiconsIcon icon={Alert02Icon} aria-hidden />, onSelect: () => window.open(reportUrl(kind, id, name), '_blank', 'noopener,noreferrer') },
  ]

  // The "…" tooltip names what is really in the menu (bench and compare only exist for React components).
  const menuTitle = `Mais ações: ${items
    .flatMap((e) => (e.type !== 'separator' && e.type !== 'label' ? [e.label.charAt(0).toLowerCase() + e.label.slice(1)] : []))
    .join(', ')}`

  const testContent: ReactNode = (
    <>
      <HugeiconsIcon icon={SlidersHorizontalIcon} className="size-4" aria-hidden />
      Testar
    </>
  )

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href="#codigo" className={buttonClasses('primary', 'md')}>
        <HugeiconsIcon icon={CommandLineIcon} className="size-4" aria-hidden />
        Pegar o código
      </a>
      <Tooltip content={`Copia um resumo de ${what} (objetivo, estrutura, comportamento e dependências) para colar numa IA e implementar em ${TARGET[target]}. O prompt completo, com o código, fica no menu "…".`}>
        <Button variant="secondary" leftIcon={<HugeiconsIcon icon={copied ? Tick02Icon : AiMagicIcon} aria-hidden />} onClick={() => void copyPrompt('short')}>
          {copied ? 'Copiado' : 'Copiar para IA'}
          <span role="status" className="sr-only">
            {copied ? 'Prompt para IA copiado para a área de transferência' : ''}
          </span>
        </Button>
      </Tooltip>
      {test &&
        ('to' in test ? (
          <Tooltip content={test.hint}>
            <Link to={test.to as never} params={test.params as never} search={test.search as never} className={buttonClasses('secondary', 'md')}>
              {testContent}
            </Link>
          </Tooltip>
        ) : (
          <Tooltip content={test.hint}>
            <button type="button" onClick={test.onClick} className={buttonClasses('secondary', 'md')}>
              {testContent}
            </button>
          </Tooltip>
        ))}
      <FavoriteButton kind={favoriteKind} id={id} name={name} hotkey />
      <DropdownMenu align="end" items={items}>
        <Button variant="ghost" size="icon" aria-label={`Mais ações para ${name}`} title={menuTitle}>
          <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
        </Button>
      </DropdownMenu>
    </div>
  )
}
