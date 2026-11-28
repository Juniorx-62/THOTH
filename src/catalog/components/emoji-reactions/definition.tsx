import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { EmojiReactions, type Reaction } from './EmojiReactions'

const palette = [
  { emoji: '👍', name: 'Joinha' },
  { emoji: '❤️', name: 'Coração' },
  { emoji: '🎉', name: 'Festa' },
  { emoji: '😂', name: 'Risada' },
  { emoji: '👀', name: 'Olhos' },
]

const initial: Reaction[] = [
  { emoji: '👍', name: 'Joinha', count: 12, mine: true },
  { emoji: '🎉', name: 'Festa', count: 4 },
]

interface EmojiReactionsDemoProps {
  showCounts: boolean
  allowAdd: boolean
  size: 'sm' | 'md'
  disabled: boolean
}

function EmojiReactionsDemo({ showCounts, allowAdd, size, disabled }: EmojiReactionsDemoProps) {
  const [reactions, setReactions] = useState<Reaction[]>(initial)
  const toggle = (emoji: string) =>
    setReactions((list) => {
      const found = list.find((r) => r.emoji === emoji)
      if (!found) return [...list, { emoji, name: palette.find((p) => p.emoji === emoji)?.name ?? emoji, count: 1, mine: true }]
      return list.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine } : r))
    })
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <p className="text-sm text-fg">A nova versão do painel já está no ar. Conta pra gente o que achou.</p>
      <EmojiReactions reactions={reactions} onToggle={toggle} palette={allowAdd ? palette : []} showCounts={showCounts} size={size} disabled={disabled} />
    </div>
  )
}

export const emojiReactionsDefinition = defineComponent<EmojiReactionsDemoProps>({
  id: 'emoji-reactions',
  name: 'Reações',
  term: 'Emoji reactions',
  description: 'Fileira de reações com contador: cada pessoa reage ou desfaz a sua, e o botão de mais abre uma lista curta de emojis. Serve para comentários, avisos e publicações.',
  category: 'messaging',
  tags: ['reações', 'emoji', 'curtir', 'joinha', 'comentário', 'reactions', 'like'],
  addedAt: '2026-11-26T11:00:00Z',
  files: [{ name: 'EmojiReactions.tsx', path: 'components/emoji-reactions/EmojiReactions.tsx' }],
  reference: { label: 'WAI-ARIA APG: botão de alternância', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  defaultProps: { showCounts: true, allowAdd: true, size: 'md', disabled: false },
  controls: {
    showCounts: { type: 'boolean', label: 'Mostrar contadores' },
    allowAdd: { type: 'boolean', label: 'Botão de adicionar', description: 'Abre a lista de emojis que ainda não foram usados' },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md') },
    disabled: { type: 'boolean', label: 'Desativado' },
  },
  variants: [
    { name: 'Com contadores', props: {} },
    { name: 'Compacto', description: 'Sem números, para espaços curtos', props: { size: 'sm', showCounts: false } },
  ],
  states: [
    { name: 'Somente as existentes', props: { allowAdd: false } },
    { name: 'Desativado', props: { disabled: true } },
  ],
  layout: 'center',
  Preview: (props) => <EmojiReactionsDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { EmojiReactions, type Reaction } from './EmojiReactions'\n\nconst [reacoes, setReacoes] = useState<Reaction[]>([\n  { emoji: '👍', name: 'Joinha', count: 12, mine: true },\n])\n\n` +
    jsx(
      'EmojiReactions',
      { reactions: raw('reacoes'), onToggle: raw('(emoji) => console.log(emoji)'), palette: p.allowAdd ? raw("[{ emoji: '🎉', name: 'Festa' }]") : undefined, showCounts: p.showCounts, size: p.size, disabled: p.disabled },
      { defaults: { showCounts: true, size: 'md', disabled: false } },
    ),
  a11y: [
    'Cada reação é um botão de alternância: o Tab passa por todos e Enter ou Espaço reagem ou desfazem.',
    'O leitor de tela anuncia o nome do emoji, quantas pessoas reagiram e se uma delas é você; o estado ligado vem como "pressionado".',
    'O botão de mais abre a lista; Esc fecha e devolve o foco a ele.',
  ],
})
