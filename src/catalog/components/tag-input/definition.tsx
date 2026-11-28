import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Cancel01Icon,
  File02Icon,
  Link02Icon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TagInput } from './TagInput'
import { Dropzone, type RejectedFile } from '../dropzone/Dropzone'
import { ToggleGroup, Toolbar, ToolbarSeparator } from '../toggle-group/ToggleGroup'
import { Avatar } from '../avatar/Avatar'
import { Progress } from '../progress/Progress'

const ADDED = '2026-11-15T19:00:00Z'

/* ---------------------------------------------------------------------- */

interface TagDemoProps {
  kind: 'people' | 'tags'
  max: number
  allowCustom: boolean
}

/* Photos from public/fotos/pessoas; the Avatar falls back to initials if one fails to load. */
const people = [
  ['Ana Souza', '/fotos/pessoas/ana.webp'],
  ['Bruno Lima', '/fotos/pessoas/bruno.webp'],
  ['Camila Rocha', '/fotos/pessoas/camila.webp'],
  ['Diego Martins', '/fotos/pessoas/diego.webp'],
  ['Eduarda Alves', '/fotos/pessoas/eduarda.webp'],
  ['Felipe Costa', '/fotos/pessoas/felipe.webp'],
  ['Gabriela Nunes', '/fotos/pessoas/gabriela.webp'],
].map(([name, photo]) => ({
  value: name.toLowerCase().replace(/\s+/g, '.'),
  label: name,
  description: `${name.split(' ')[0].toLowerCase()}@estudio.com.br`,
  media: <Avatar name={name} src={photo} size="xs" />,
}))
const topics = ['sistema-de-design', 'acessibilidade', 'movimento', 'desempenho', 'pesquisa', 'tokens'].map((t) => ({ value: t, label: t }))

export const tagInputDefinition = defineComponent<TagDemoProps>({
  id: 'tag-input',
  name: 'Campo de etiquetas',
  term: 'Tag input',
  description: 'Junta vários itens num campo, cada um numa etiqueta, com sugestões: digite para filtrar, use ↑/↓ e Enter para escolher, vírgula para criar uma etiqueta livre e Backspace para apagar a última. Pode ter um limite.',
  category: 'selects',
  tags: ['etiquetas', 'seleção múltipla', 'menções', 'responsáveis', 'chips', 'tags'],
  addedAt: ADDED,
  files: [{ name: 'TagInput.tsx', path: 'components/tag-input/TagInput.tsx' }],
  reference: { label: 'WAI-ARIA APG: combobox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/' },
  defaultProps: { kind: 'people', max: 4, allowCustom: false },
  controls: {
    kind: { type: 'segmented', label: 'Conteúdo', options: options('people', 'tags') },
    max: { type: 'number', label: 'Limite', min: 0, max: 10, description: '0 = sem limite' },
    allowCustom: { type: 'boolean', label: 'Etiquetas livres' },
  },
  variants: [
    { name: 'Responsáveis', props: {} },
    { name: 'Etiquetas livres', props: { kind: 'tags', allowCustom: true, max: 0 } },
  ],
  layout: 'top',
  Preview: ({ kind, max, allowCustom }) => {
    const [v, setV] = useSyncedState<string[]>(kind === 'people' ? ['ana.souza'] : ['movimento'])
    return (
      <div className="w-[min(380px,100%)] pt-6 pb-48">
        <TagInput
          label={kind === 'people' ? 'Responsáveis' : 'Assuntos'}
          value={v}
          onValueChange={setV}
          options={kind === 'people' ? people : topics}
          allowCustom={allowCustom}
          max={max || undefined}
          placeholder={kind === 'people' ? 'Adicionar pessoas…' : 'Adicionar um assunto…'}
          hint={allowCustom ? 'Pressione Enter ou vírgula para criar uma etiqueta' : undefined}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { TagInput } from './TagInput'\n\n` +
    jsx('TagInput', { label: 'Responsáveis', value: raw('assignees'), onValueChange: raw('setAssignees'), options: raw('members'), allowCustom: p.allowCustom, max: p.max || undefined }, { defaults: { allowCustom: true }, multiline: true }),
  a11y: [
    'O campo é um combobox com uma lista de sugestões (listbox) e usa aria-activedescendant para indicar a sugestão destacada.',
    'Cada etiqueta tem um botão de remover com rótulo (“Remover Ana Souza”); a lista informa quantos itens estão selecionados.',
    'Quando o limite é atingido, o campo avisa, em vez de ignorar o que é digitado sem explicação.',
  ],
})

/* ---------------------------------------------------------------------- */

interface DropDemoProps {
  accept: string
  maxMb: number
  multiple: boolean
}

interface Upload {
  id: string
  name: string
  size: number
  progress: number
  error?: string
}

function DropDemo({ accept, maxMb, multiple }: DropDemoProps) {
  const [uploads, setUploads] = useState<Upload[]>([])
  const onFiles = (accepted: File[], rejected: RejectedFile[]) => {
    const next: Upload[] = [
      ...accepted.map((f) => ({ id: `${f.name}-${Math.random()}`, name: f.name, size: f.size, progress: 0 })),
      ...rejected.map((r) => ({ id: `${r.file.name}-${Math.random()}`, name: r.file.name, size: r.file.size, progress: 0, error: r.reason })),
    ]
    setUploads((u) => [...next, ...u].slice(0, 6))
    // Simulated upload progress for the accepted files.
    next
      .filter((u) => !u.error)
      .forEach((u) => {
        const t = setInterval(() => {
          setUploads((all) => all.map((x) => (x.id === u.id ? { ...x, progress: Math.min(100, x.progress + 12) } : x)))
        }, 180)
        setTimeout(() => clearInterval(t), 180 * 10)
      })
  }
  return (
    <div className="flex w-[min(420px,100%)] flex-col gap-3">
      <Dropzone
        onFiles={onFiles}
        accept={accept || undefined}
        maxSize={maxMb * 1e6}
        multiple={multiple}
        hint={`${accept || 'Qualquer arquivo'} · até ${maxMb} MB${multiple ? ' cada' : ''}`}
      />
      {uploads.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Envios">
          {uploads.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2">
              <HugeiconsIcon icon={File02Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-sm text-fg">{u.name}</span>
                {u.error ? (
                  <span className="text-xs text-error">{u.error}</span>
                ) : (
                  <Progress value={u.progress} size="sm" tone={u.progress >= 100 ? 'success' : 'primary'} label={u.progress >= 100 ? 'Enviado' : undefined} />
                )}
              </div>
              <button
                type="button"
                aria-label={`Remover ${u.name}`}
                onClick={() => setUploads((all) => all.filter((x) => x.id !== u.id))}
                className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export const dropzoneDefinition = defineComponent<DropDemoProps>({
  id: 'dropzone',
  name: 'Área de envio',
  term: 'Dropzone',
  description: 'Área para enviar arquivos clicando, pelo teclado ou arrastando. Confere o tipo e o tamanho e explica por que cada arquivo foi recusado.',
  category: 'inputs',
  tags: ['envio', 'arrastar e soltar', 'arquivos', 'anexos', 'upload', 'dropzone'],
  addedAt: ADDED,
  files: [{ name: 'Dropzone.tsx', path: 'components/dropzone/Dropzone.tsx' }],
  reference: { label: 'MDN: arrastar e soltar arquivos (HTML Drag and Drop API)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop' },
  defaultProps: { accept: 'image/*,.pdf', maxMb: 5, multiple: true },
  controls: {
    accept: { type: 'text', label: 'Tipos aceitos', placeholder: 'image/*,.pdf' },
    maxMb: { type: 'number', label: 'Tamanho máximo', min: 1, max: 50, unit: 'MB' },
    multiple: { type: 'boolean', label: 'Vários arquivos' },
  },
  variants: [
    { name: 'Imagens e PDFs', props: {} },
    { name: 'Um único CSV', props: { accept: '.csv', maxMb: 10, multiple: false } },
  ],
  Preview: (p) => <DropDemo {...p} />,
  usage: (p) =>
    `import { Dropzone } from './Dropzone'\n\n` +
    jsx('Dropzone', { onFiles: raw('(accepted, rejected) => upload(accepted, rejected)'), accept: p.accept || undefined, maxSize: p.maxMb * 1e6, multiple: p.multiple }, { defaults: { multiple: true }, multiline: true }),
  a11y: [
    'A área inteira é o rótulo de um campo de arquivo de verdade: recebe foco, e Enter ou Espaço abrem a janela para escolher arquivos.',
    'Ao arrastar um arquivo, o texto muda (e não só a cor) para avisar que basta soltar.',
    'Cada recusa traz um motivo que a página pode mostrar ao lado do arquivo.',
  ],
})

/* ---------------------------------------------------------------------- */

interface ToolbarDemoProps {
  size: 'sm' | 'md'
  iconOnly: boolean
}

export const toggleGroupDefinition = defineComponent<ToolbarDemoProps>({
  id: 'toggle-group',
  name: 'Alternador',
  term: 'Toggle group',
  description: 'Botões que ficam ligados ou desligados: um por vez (e dá para desmarcar) ou vários juntos, como caixas de seleção. Ficam numa barra de ferramentas em que o Tab entra uma vez e as setas andam entre os botões.',
  category: 'radio-groups',
  tags: ['barra de ferramentas', 'formatação', 'editor', 'alternar', 'toolbar', 'aria-pressed'],
  addedAt: ADDED,
  files: [{ name: 'ToggleGroup.tsx', path: 'components/toggle-group/ToggleGroup.tsx' }],
  reference: { label: 'WAI-ARIA APG: barra de ferramentas', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/' },
  defaultProps: { size: 'md', iconOnly: true },
  controls: {
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    iconOnly: { type: 'boolean', label: 'Só ícones' },
  },
  variants: [
    { name: 'Barra de formatação', props: {} },
    { name: 'Com texto', props: { iconOnly: false, size: 'sm' } },
  ],
  Preview: ({ size, iconOnly }) => {
    const [marks, setMarks] = useState<string[]>(['bold'])
    const [align, setAlign] = useState<string | null>('left')
    return (
      <div className="flex flex-col items-center gap-3">
        <Toolbar label="Formatação do texto">
          <ToggleGroup
            type="multiple"
            label="Estilo"
            size={size}
            iconOnly={iconOnly}
            value={marks}
            onValueChange={setMarks}
            items={[
              { value: 'bold', label: 'Negrito', icon: <HugeiconsIcon icon={TextBoldIcon} aria-hidden /> },
              { value: 'italic', label: 'Itálico', icon: <HugeiconsIcon icon={TextItalicIcon} aria-hidden /> },
              { value: 'underline', label: 'Sublinhado', icon: <HugeiconsIcon icon={TextUnderlineIcon} aria-hidden /> },
            ]}
          />
          <ToolbarSeparator />
          <ToggleGroup
            type="single"
            label="Alinhamento"
            size={size}
            iconOnly={iconOnly}
            value={align}
            onValueChange={setAlign}
            items={[
              { value: 'left', label: 'Alinhar à esquerda', icon: <HugeiconsIcon icon={TextAlignLeftIcon} aria-hidden /> },
              { value: 'center', label: 'Centralizar', icon: <HugeiconsIcon icon={TextAlignCenterIcon} aria-hidden /> },
              { value: 'right', label: 'Alinhar à direita', icon: <HugeiconsIcon icon={TextAlignRightIcon} aria-hidden /> },
            ]}
          />
          <ToolbarSeparator />
          <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-fg-muted hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
            <HugeiconsIcon icon={Link02Icon} className="size-4" aria-hidden /> Link
          </button>
        </Toolbar>
        <p
          className="max-w-xs text-sm text-fg-muted"
          style={{
            fontWeight: marks.includes('bold') ? 600 : undefined,
            fontStyle: marks.includes('italic') ? 'italic' : undefined,
            textDecoration: marks.includes('underline') ? 'underline' : undefined,
            textAlign: (align ?? 'left') as 'left',
          }}
        >
          A lua mede o tempo; o losango marca a amostra.
        </p>
      </div>
    )
  },
  usage: (p) => {
    // The two settings of the panel ("Tamanho" and "Só ícones"), as the preview uses them.
    const extra = `${p.size !== 'md' ? ` size="${p.size}"` : ''}${p.iconOnly ? ' iconOnly' : ''}`
    return `import { Toolbar, ToolbarSeparator, ToggleGroup } from './ToggleGroup'\n\n<Toolbar label="Formatação do texto">\n  <ToggleGroup type="multiple" label="Estilo" value={marks} onValueChange={setMarks} items={styleItems}${extra} />\n  <ToolbarSeparator />\n  <ToggleGroup type="single" label="Alinhamento" value={align} onValueChange={setAlign} items={alignItems}${extra} />\n</Toolbar>`
  },
  a11y: [
    'Cada botão usa aria-pressed; os que mostram só o ícone mantêm o texto como nome acessível.',
    'Com role="toolbar", a barra é uma só parada do Tab: ←/→ andam entre todos os controles, e Home/End vão às pontas.',
    'Os grupos da barra têm rótulo (“Estilo”, “Alinhamento”), e os separadores são anunciados como separadores.',
  ],
})
