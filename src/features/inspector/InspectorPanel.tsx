import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  AlignHorizontalDistributeCenterIcon,
  AlignHorizontalJustifyCenterIcon,
  AlignHorizontalJustifyEndIcon,
  AlignHorizontalJustifyStartIcon,
  AlignHorizontalSpaceAroundIcon,
  AlignHorizontalSpaceBetweenIcon,
  AlignVerticalJustifyCenterIcon,
  AlignVerticalJustifyEndIcon,
  AlignVerticalJustifyStartIcon,
  ArrowDown02Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  ArrowUpDownIcon,
  BorderFullIcon,
  Cancel01Icon,
  Copy01Icon,
  HistoryIcon,
  PaintBoardIcon,
  PencilEdit01Icon,
  RulerIcon,
  Tag01Icon,
  TextAlignCenterIcon,
  TextAlignJustifyLeftIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextFontIcon,
  TextIcon,
  Undo02Icon,
  UniversalAccessIcon,
} from '@hugeicons/core-free-icons'
import { Badge, Button, Tooltip, useToast } from '~/components/ui'
import { cn, copyText } from '~/lib/utils'
import { BoxModel } from './BoxModel'
import { formatRatio, textContrast } from './color'
import { describeChange, type Inspectable, type InspectorController } from './controller'
import {
  canEditText,
  classHasRules,
  describeRole,
  hasText,
  isFocusable,
  nameOf,
  parseClassInput,
  pathFrom,
  shortLabel,
  tagOf,
  truncate,
} from './describe'
import { bindStyles, ColorField, CssNumberField, NativeSelect, PanelSection, Segmented, type StyleBinding } from './fields'
import { formatSize } from './measure'
import { useInspectorState } from './use-inspector'

const DISPLAY = ['block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'inline-grid', 'contents', 'none'].map((v) => ({ value: v, label: v }))
const POSITION = ['static', 'relative', 'absolute', 'fixed', 'sticky'].map((v) => ({ value: v, label: v }))

const SHADOWS = [
  { value: 'none', label: 'Sem sombra', text: 'Nenhuma' },
  { value: 'var(--shadow-sm)', label: 'Sombra suave (--shadow-sm)', text: 'Suave' },
  { value: 'var(--shadow-md)', label: 'Sombra média (--shadow-md)', text: 'Média' },
  { value: 'var(--shadow-lg)', label: 'Sombra forte (--shadow-lg)', text: 'Forte' },
]

const px = (v: string) => parseFloat(v) || 0

/**
 * Esc anywhere on the page, as on the preview: the first drops the selection, the next turns the inspector off.
 * It belongs to the page that owns the controller (not to the panel), so it keeps working when the "Elemento"
 * panel is not on screen, for instance with the "Ajustes" tab open. The preview handles its own Esc (and
 * prevents it); a field being typed in keeps Esc to cancel its value.
 */
export function useInspectorEscape(controller: InspectorController) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const snap = controller.getSnapshot()
      if (!snap.enabled) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      // Dialogs and menus on top close first.
      if (document.querySelector('[role="dialog"][aria-modal="true"], [role="menu"]')) return
      if (snap.selected) controller.select(null)
      else controller.setEnabled(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [controller])
}

/**
 * The "Elemento" panel: shows and edits the selected element of the preview,
 * DevTools-style, plus the list of changes with Copiar CSS and Desfazer.
 */
export function InspectorPanel({ controller, componentName, compact }: { controller: InspectorController; componentName?: string; compact?: boolean }) {
  const state = useInspectorState(controller)
  const el = state.selected && state.selected.isConnected ? state.selected : null

  return (
    <div className="flex min-w-0 flex-col">
      {compact ? el && <PanelHeader controller={controller} el={el} crumbsOnly /> : <PanelHeader controller={controller} el={el} />}
      {el ? (
        <ElementSections key={elementKey(el)} controller={controller} el={el} compact={compact} />
      ) : (
        <p className="px-4 py-4 text-sm text-fg-muted">
          <span className="hidden pointer-fine:inline">Passe o mouse sobre a prévia para ver as medidas e clique num elemento para editar.</span>
          <span className="pointer-fine:hidden">Toque num elemento da prévia para ver as medidas e editar.</span> Com o teclado: Tab até a prévia e use as setas.
        </p>
      )}
      <ChangesSection controller={controller} componentName={componentName} />
    </div>
  )
}

// Remount the sections per element, so drafts and open states never leak across elements.
const keys = new WeakMap<Element, number>()
let nextKey = 1
function elementKey(el: Element): number {
  let k = keys.get(el)
  if (!k) {
    k = nextKey++
    keys.set(el, k)
  }
  return k
}

/** Element name, size and the path to it (click a step to select it). */
export function PanelHeader({ controller, el, crumbsOnly }: { controller: InspectorController; el: Inspectable | null; crumbsOnly?: boolean }) {
  const path = el && controller.root ? pathFrom(controller.root, el) : []
  const crumbs = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const c = crumbs.current
    if (c) c.scrollLeft = c.scrollWidth
  }, [el])
  const r = el?.getBoundingClientRect()

  if (crumbsOnly && !path.length) return null
  return (
    <div className={cn('flex flex-col gap-2 border-b border-border px-4', crumbsOnly ? 'py-2' : 'py-3')}>
      <div className={cn('flex items-center gap-2', crumbsOnly && 'hidden')}>
        <h2 className="text-sm font-medium text-fg">Elemento</h2>
        {el && r && (
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted" title={shortLabel(el, 99)}>
            <span className="text-primary-emphasis">{tagOf(el)}</span>
            {shortLabel(el, 2).slice(tagOf(el).length)} <span className="text-fg-subtle tabular-nums">· {formatSize(r.width, r.height)}</span>
          </code>
        )}
        {el && (
          <Tooltip content="Desmarcar (Esc)">
            <button
              type="button"
              onClick={() => controller.select(null)}
              aria-label="Desmarcar o elemento"
              className="ml-auto grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
            </button>
          </Tooltip>
        )}
      </div>
      {path.length > 0 && (
        <nav aria-label="Caminho até o elemento">
          <ol ref={crumbs} className="scrollbar-none flex items-center gap-0.5 overflow-x-auto font-mono text-2xs whitespace-nowrap">
            <li className="shrink-0 text-fg-subtle">prévia</li>
            {path.map((node, i) => {
              const current = i === path.length - 1
              return (
                <li key={i} className="flex shrink-0 items-center gap-0.5">
                  <span aria-hidden className="text-fg-subtle">
                    ›
                  </span>
                  <button
                    type="button"
                    aria-current={current ? 'location' : undefined}
                    onClick={() => controller.select(node as Inspectable)}
                    onPointerEnter={() => controller.actions.previewHover?.(node as Inspectable)}
                    onPointerLeave={() => controller.actions.previewHover?.(null)}
                    onFocus={() => controller.actions.previewHover?.(node as Inspectable)}
                    onBlur={() => controller.actions.previewHover?.(null)}
                    className={cn(
                      'rounded-xs px-1 py-0.5 focus-visible:outline-2 focus-visible:outline-ring',
                      current ? 'bg-primary/14 text-primary-emphasis' : 'text-fg-muted hover:bg-muted hover:text-fg',
                    )}
                  >
                    {truncate(shortLabel(node), 22)}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      )}
    </div>
  )
}

/** Re-rendered by the panel on every change and layout tick, so computed values stay current. */
function ElementSections({ controller, el, compact }: { controller: InspectorController; el: Inspectable; compact?: boolean }) {
  const b = bindStyles(controller, el)
  const display = b.computed('display')
  const isFlex = display.includes('flex')
  const isGrid = display.includes('grid')
  const text = hasText(el)
  const rect = el.getBoundingClientRect()

  return (
    <div className="flex flex-col">
      <PanelSection title="Caixa" icon={BorderFullIcon}>
        <BoxModel b={b} />
        <p className="text-xs text-fg-subtle">Arraste os números para os lados ou digite. Na prévia, arraste os pontos verdes.</p>
      </PanelSection>

      <PanelSection title="Tamanho e posição" icon={RulerIcon} defaultOpen={!compact}>
        <div className="grid grid-cols-2 gap-3">
          <CssNumberField b={b} prop="width" label="Largura" min={0} fallback={() => rect.width} />
          <CssNumberField b={b} prop="height" label="Altura" min={0} fallback={() => rect.height} />
          <NativeSelect b={b} prop="display" label="Exibição" options={DISPLAY} />
          <NativeSelect b={b} prop="position" label="Posição" options={POSITION} />
        </div>
        {(isFlex || isGrid) && <LayoutControls b={b} flex={isFlex} />}
      </PanelSection>

      {text && <TextSection b={b} controller={controller} el={el} compact={compact} />}

      <PanelSection title="Aparência" icon={PaintBoardIcon} defaultOpen={!compact}>
        <ColorField b={b} prop="background-color" label="Fundo" />
        <div className="grid grid-cols-2 gap-3">
          <CssNumberField b={b} prop="border-radius" label="Cantos arredondados" min={0} fallback={() => px(b.computed('border-top-left-radius'))} />
          <CssNumberField b={b} prop="opacity" label="Opacidade" unit="" scale={100} suffix="%" min={0} max={100} step={1} />
        </div>
        <Segmented
          label="Sombra"
          value={SHADOWS.find((s) => s.value === b.get('box-shadow').trim())?.value ?? (b.computed('box-shadow') === 'none' ? 'none' : '')}
          options={SHADOWS}
          onChange={(v) => b.set('box-shadow', v)}
          changed={b.changed('box-shadow')}
          onReset={() => b.reset('box-shadow')}
        />
        {['top', 'right', 'bottom', 'left'].some((s) => px(b.computed(`border-${s}-width`)) > 0) && <ColorField b={b} prop="border-color" label="Cor da borda" />}
      </PanelSection>

      <ClassesSection controller={controller} el={el} compact={compact} />
      <A11ySection el={el} compact={compact} />
    </div>
  )
}

function LayoutControls({ b, flex }: { b: StyleBinding; flex: boolean }) {
  const dir = b.computed('flex-direction')
  const column = flex && dir.startsWith('column')
  const rotate = column ? 'rotate-90' : undefined
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-background-subtle/60 p-3">
      <p className="text-xs text-fg-subtle">{flex ? 'Este elemento organiza os filhos em linha ou coluna (flex).' : 'Este elemento organiza os filhos numa grade (grid).'}</p>
      {flex && (
        <>
          <Segmented
            label="Direção dos itens"
            value={dir}
            options={[
              { value: 'row', label: 'Em linha (row)', icon: ArrowRight02Icon },
              { value: 'column', label: 'Em coluna (column)', icon: ArrowDown02Icon },
              { value: 'row-reverse', label: 'Em linha, invertida (row-reverse)', icon: ArrowLeft02Icon },
              { value: 'column-reverse', label: 'Em coluna, invertida (column-reverse)', icon: ArrowUp02Icon },
            ]}
            onChange={(v) => b.set('flex-direction', v)}
            changed={b.changed('flex-direction')}
            onReset={() => b.reset('flex-direction')}
          />
          <Segmented
            label="Quebra de linha"
            value={b.computed('flex-wrap')}
            options={[
              { value: 'nowrap', label: 'Tudo numa linha (nowrap)', text: 'Uma linha' },
              { value: 'wrap', label: 'Quebra quando falta espaço (wrap)', text: 'Quebra' },
            ]}
            onChange={(v) => b.set('flex-wrap', v)}
            changed={b.changed('flex-wrap')}
            onReset={() => b.reset('flex-wrap')}
          />
        </>
      )}
      {flex ? (
        <Segmented
          label="Distribuição (justify-content)"
          value={b.computed('justify-content').replace(/^(normal)$/, 'flex-start').replace(/^start$/, 'flex-start').replace(/^end$/, 'flex-end')}
          iconClassName={rotate}
          options={[
            { value: 'flex-start', label: 'No início', icon: AlignHorizontalJustifyStartIcon },
            { value: 'center', label: 'No centro', icon: AlignHorizontalJustifyCenterIcon },
            { value: 'flex-end', label: 'No fim', icon: AlignHorizontalJustifyEndIcon },
            { value: 'space-between', label: 'Espaço entre os itens', icon: AlignHorizontalSpaceBetweenIcon },
            { value: 'space-around', label: 'Espaço ao redor dos itens', icon: AlignHorizontalSpaceAroundIcon },
            { value: 'space-evenly', label: 'Espaços iguais', icon: AlignHorizontalDistributeCenterIcon },
          ]}
          onChange={(v) => b.set('justify-content', v)}
          changed={b.changed('justify-content')}
          onReset={() => b.reset('justify-content')}
        />
      ) : (
        <CssText b={b} prop="grid-template-columns" label="Colunas (grid-template-columns)" />
      )}
      <Segmented
        label="Alinhamento (align-items)"
        value={b.computed('align-items').replace(/^(normal)$/, 'stretch').replace(/^start$/, 'flex-start').replace(/^end$/, 'flex-end')}
        iconClassName={rotate}
        options={[
          { value: 'stretch', label: 'Esticar', icon: ArrowUpDownIcon },
          { value: 'flex-start', label: 'No início', icon: AlignVerticalJustifyStartIcon },
          { value: 'center', label: 'No centro', icon: AlignVerticalJustifyCenterIcon },
          { value: 'flex-end', label: 'No fim', icon: AlignVerticalJustifyEndIcon },
          { value: 'baseline', label: 'Pela linha de base do texto', icon: TextIcon },
        ]}
        onChange={(v) => b.set('align-items', v)}
        changed={b.changed('align-items')}
        onReset={() => b.reset('align-items')}
      />
      <CssNumberField b={b} prop="gap" label="Espaço entre os itens (gap)" min={0} fallback={() => 0} />
    </div>
  )
}

/** Free CSS text (grid templates and other values without a number). */
function CssText({ b, prop, label }: { b: StyleBinding; prop: string; label: string }) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  const value = b.get(prop).trim()
  const commit = (t: string) => {
    setDraft(null)
    if (t.trim() === value) return
    if (!b.set(prop, t)) {
      setInvalid(true)
      setTimeout(() => setInvalid(false), 1400)
    }
  }
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs text-fg-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        spellCheck={false}
        autoComplete="off"
        value={draft ?? value}
        aria-invalid={invalid || undefined}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== null && commit(draft)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(draft ?? value)
          if (e.key === 'Escape') setDraft(null)
        }}
        className={cn(
          'h-control-sm min-w-0 rounded-md border bg-surface px-2 font-mono text-xs text-fg outline-none focus:border-ring',
          invalid ? 'border-error' : b.changed(prop) ? 'border-primary/60' : 'border-border hover:border-border-strong',
        )}
      />
    </div>
  )
}

function TextSection({ b, controller, el, compact }: { b: StyleBinding; controller: InspectorController; el: Inspectable; compact?: boolean }) {
  const contrast = textContrast(el)
  const editable = canEditText(el)
  const fontSize = px(b.computed('font-size'))
  return (
    <PanelSection title="Texto" icon={TextFontIcon} defaultOpen>
      <div className="grid grid-cols-2 gap-3">
        <CssNumberField b={b} prop="font-size" label="Tamanho da fonte" min={1} />
        <CssNumberField b={b} prop="font-weight" label="Peso" unit="" step={100} min={100} max={900} sensitivity={6} />
        <CssNumberField b={b} prop="line-height" label="Altura da linha" unit="px" min={0} fallback={() => Math.round(fontSize * 1.2)} />
        <CssNumberField b={b} prop="letter-spacing" label="Espaço entre letras" step={0.1} sensitivity={4} fallback={() => 0} />
      </div>
      <Segmented
        label="Alinhamento do texto"
        value={b.computed('text-align').replace(/^start$/, 'left').replace(/^end$/, 'right')}
        options={[
          { value: 'left', label: 'À esquerda', icon: TextAlignLeftIcon },
          { value: 'center', label: 'Centralizado', icon: TextAlignCenterIcon },
          { value: 'right', label: 'À direita', icon: TextAlignRightIcon },
          { value: 'justify', label: 'Justificado', icon: TextAlignJustifyLeftIcon },
        ]}
        onChange={(v) => b.set('text-align', v)}
        changed={b.changed('text-align')}
        onReset={() => b.reset('text-align')}
      />
      <ColorField b={b} prop="color" label="Cor do texto" />
      {contrast && (
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-fg-muted">
          Contraste com o fundo: <span className="font-mono text-fg">{formatRatio(contrast.ratio)}:1</span>
          <ContrastBadge level={contrast.level} />
          {contrast.approximate && <span className="text-fg-subtle">(aproximado: há imagem ou degradê no fundo)</span>}
        </p>
      )}
      {editable && (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />}
          onClick={() => controller.actions.editText?.(el as HTMLElement)}
          className="self-start"
        >
          Editar o texto na prévia
        </Button>
      )}
      {!compact && editable && <p className="text-xs text-fg-subtle">Ou dê dois cliques no texto da prévia. Enter conclui, Esc cancela.</p>}
    </PanelSection>
  )
}

function ContrastBadge({ level }: { level: 'AAA' | 'AA' | 'baixo' }) {
  return (
    <Tooltip
      content={
        level === 'baixo'
          ? 'Abaixo do mínimo da WCAG: difícil de ler para muita gente.'
          : level === 'AA'
            ? 'Passa no mínimo recomendado pela WCAG (AA).'
            : 'Passa no nível mais alto da WCAG (AAA).'
      }
    >
      <span tabIndex={0} className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
        <Badge tone={level === 'baixo' ? 'error' : 'success'} mono>
          {level === 'baixo' ? 'baixo' : level}
        </Badge>
      </span>
    </Tooltip>
  )
}

function ClassesSection({ controller, el, compact }: { controller: InspectorController; el: Inspectable; compact?: boolean }) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const all = controller.knownClasses(el)
  const add = () => {
    const list = parseClassInput(draft)
    for (const c of list) controller.setClass(el, c, true)
    setDraft('')
  }
  return (
    <PanelSection title={`Classes${all.length ? ` (${all.length})` : ''}`} icon={Tag01Icon} defaultOpen={!compact}>
      {all.length > 0 ? (
        <ul className="flex flex-wrap gap-1" aria-label="Classes do elemento">
          {all.map((c) => {
            const on = el.classList.contains(c)
            const missing = !classHasRules(c)
            return (
              <li key={c} className="max-w-full min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => controller.setClass(el, c, !on)}
                  title={missing ? 'Esta classe não existe no CSS do THOTH, então não muda nada.' : on ? 'Clique para desligar esta classe' : 'Clique para ligar esta classe'}
                  className={cn(
                    'inline-flex h-6 max-w-full items-center gap-1 rounded-md border px-1.5 font-mono text-2xs transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                    on ? 'border-border-strong bg-surface text-fg hover:border-fg-subtle' : 'border-dashed border-border text-fg-subtle line-through hover:text-fg-muted',
                  )}
                >
                  <span className={cn('size-1.5 shrink-0 rounded-full', on ? (missing ? 'bg-warning' : 'bg-success') : 'bg-fg-disabled')} aria-hidden />
                  <span className="truncate">{c}</span>
                  {missing && <span className="sr-only">(sem efeito)</span>}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-xs text-fg-subtle">Este elemento não tem classes.</p>
      )}
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <label htmlFor={id} className="sr-only">
          Adicionar classe
        </label>
        <span className="flex h-control-sm min-w-0 flex-1 items-center rounded-md border border-border bg-surface focus-within:border-ring hover:border-border-strong">
          <span className="pl-2 font-mono text-xs text-fg-subtle" aria-hidden>
            .
          </span>
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="nova-classe"
            spellCheck={false}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent px-1 font-mono text-xs text-fg outline-none placeholder:text-fg-subtle"
          />
        </span>
        <Button type="submit" variant="secondary" size="sm" leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />} disabled={!parseClassInput(draft).length}>
          Adicionar
        </Button>
      </form>
      <p className="text-xs text-fg-subtle">
        Desligue uma classe para ver o que ela faz. As classes do Tailwind só funcionam se já existirem no CSS do THOTH: uma classe que nenhum componente usa não muda nada
        (aparece com o ponto laranja).
      </p>
    </PanelSection>
  )
}

function A11ySection({ el, compact }: { el: Inspectable; compact?: boolean }) {
  const name = nameOf(el)
  const focusable = isFocusable(el)
  const contrast = hasText(el) ? textContrast(el) : null
  const rows: [string, ReactNode][] = [
    ['Função', describeRole(el)],
    ['Nome acessível', name ? `“${truncate(name, 60)}”` : <span className="text-fg-subtle">sem nome</span>],
    ['Recebe foco pelo teclado', focusable ? 'sim' : 'não'],
  ]
  if (contrast)
    rows.push([
      'Contraste do texto',
      <span key="c" className="inline-flex items-center gap-1.5">
        <span className="font-mono">{formatRatio(contrast.ratio)}:1</span>
        <ContrastBadge level={contrast.level} />
      </span>,
    ])
  return (
    <PanelSection title="Acessibilidade" icon={UniversalAccessIcon} defaultOpen={!compact}>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-fg-subtle">{k}</dt>
            <dd className="min-w-0 break-words text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-fg-subtle">É o que um leitor de tela anuncia sobre este elemento.</p>
    </PanelSection>
  )
}

/** Like the DevTools "Changes" tab: what changed, Copiar CSS, Desfazer. */
function ChangesSection({ controller, componentName }: { controller: InspectorController; componentName?: string }) {
  const { changes } = useInspectorState(controller)
  const { toast } = useToast()
  const headingId = useId()
  const copy = async () => {
    const css = controller.cssText(componentName)
    try {
      await copyText(css)
      toast({ title: 'CSS copiado', description: 'Cole no seu arquivo de estilos ou passe os valores para as classes do componente.', variant: 'success' })
    } catch {
      toast({ title: 'Não foi possível copiar', description: 'O navegador bloqueou a área de transferência. Tente de novo.', variant: 'error' })
    }
  }
  return (
    <section aria-labelledby={headingId} className="border-t border-border">
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <HugeiconsIcon icon={HistoryIcon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
        <h3 id={headingId} className="text-sm font-medium text-fg">
          Alterações
        </h3>
        {changes.length > 0 && <Badge tone="primary">{changes.length}</Badge>}
      </div>
      <div className="flex flex-col gap-2 px-4 pb-4">
        {changes.length === 0 ? (
          <p className="text-xs text-fg-subtle">Nada mudou ainda. Cada valor que você mudar aparece aqui.</p>
        ) : (
          <ol className="flex max-h-48 flex-col gap-0.5 overflow-y-auto rounded-lg border border-border bg-background-subtle p-1">
            {changes.map((c) => {
              const d = describeChange(c)
              return (
                <li
                  key={c.id}
                  className="flex min-w-0 items-baseline gap-2 rounded-md px-1.5 py-1 font-mono text-2xs hover:bg-muted"
                  onPointerEnter={() => controller.actions.previewHover?.(c.el)}
                  onPointerLeave={() => controller.actions.previewHover?.(null)}
                >
                  <span className="shrink-0 text-primary-emphasis">{truncate(d.target, 18)}</span>
                  <span className="min-w-0 break-words text-fg-muted">{d.text}</span>
                </li>
              )
            })}
          </ol>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={copy} disabled={!changes.length}>
            Copiar CSS
          </Button>
          <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Undo02Icon} aria-hidden />} onClick={() => controller.undo()} disabled={!changes.length}>
            Desfazer
          </Button>
          <Button size="sm" variant="ghost" onClick={() => controller.undoAll()} disabled={!changes.length}>
            Desfazer tudo
          </Button>
        </div>
        <p className="text-xs text-fg-subtle">
          As alterações valem só nesta prévia. Elas somem quando você muda as propriedades ou troca de componente: use Copiar CSS para levar o resultado.
        </p>
      </div>
    </section>
  )
}
