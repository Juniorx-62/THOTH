import { useEffect, useState } from 'react'
import { Copy01Icon, ThumbsDownIcon, ThumbsUpIcon } from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { BubbleAction, ChatBubble, ChatThread, groupPositions, type BubbleReaction, type BubbleSide, type ChatBubbleVariant } from './ChatBubble'

type DemoVariant = ChatBubbleVariant | 'auto'

interface ChatBubbleDemoProps {
  side: BubbleSide
  variant: DemoVariant
  text: string
  grouped: boolean
  time: boolean
  reactions: boolean
  actions: boolean
}

const reactionList: BubbleReaction[] = [
  { emoji: '👍', name: 'Joinha', count: 2 },
  { emoji: '❤️', name: 'Coração' },
]

/**
 * A short conversation. Two messages come before and one after the bubble you
 * adjust, so the panel shows how the corners and the spacing change when
 * messages from the same person follow each other.
 */
function ChatBubbleDemo({ side, variant, text, grouped, time, reactions, actions }: ChatBubbleDemoProps) {
  const [copied, setCopied] = useState(false)
  const [liked, setLiked] = useState<'up' | 'down' | null>(null)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(id)
  }, [copied])

  const who = side === 'end' ? 'Você' : 'Rafael Lima'
  const items: Array<{ side: BubbleSide; author: string; text: string }> = [
    { side: 'start', author: 'Rafael Lima', text: 'Oi! Meu pedido ainda não chegou.' },
    { side: 'start', author: 'Rafael Lima', text: 'Pode me dizer onde ele está?' },
    { side, author: who, text },
    { side, author: who, text: side === 'end' ? 'Qualquer novidade eu aviso por aqui.' : 'Fico no aguardo, obrigado!' },
  ]
  const positions = grouped ? groupPositions(items) : items.map(() => 'single' as const)

  return (
    <div className="w-[min(400px,100%)] rounded-xl border border-border bg-surface p-4">
      <ChatThread label="Conversa com Rafael Lima">
        {items.map((m, i) => {
          const mine = i === 2
          return (
            <ChatBubble
              key={i}
              side={m.side}
              author={m.author}
              position={positions[i]}
              variant={mine && variant !== 'auto' ? variant : undefined}
              time={mine && time ? '09:46' : undefined}
              dateTime={mine && time ? '2026-11-26T09:46' : undefined}
              reactions={mine && reactions ? reactionList : undefined}
              actions={
                mine && actions ? (
                  <>
                    <BubbleAction
                      label={copied ? 'Copiado' : 'Copiar'}
                      icon={Copy01Icon}
                      onClick={() => {
                        navigator.clipboard?.writeText(text)?.catch(() => undefined)
                        setCopied(true)
                      }}
                    />
                    <BubbleAction label="Gostei" icon={ThumbsUpIcon} pressed={liked === 'up'} onClick={() => setLiked(liked === 'up' ? null : 'up')} />
                    <BubbleAction label="Não gostei" icon={ThumbsDownIcon} pressed={liked === 'down'} onClick={() => setLiked(liked === 'down' ? null : 'down')} />
                  </>
                ) : undefined
              }
            >
              {m.text}
            </ChatBubble>
          )
        })}
      </ChatThread>
    </div>
  )
}

const variantOrder: DemoVariant[] = ['auto', 'sent', 'received', 'soft', 'outline', 'ghost', 'error']
const variantLabel: Record<DemoVariant, string> = {
  auto: 'Automático',
  sent: 'Enviada',
  received: 'Recebida',
  soft: 'Suave',
  outline: 'Contorno',
  ghost: 'Fantasma',
  error: 'Erro',
}

export const chatBubbleDefinition = defineComponent<ChatBubbleDemoProps>({
  id: 'chat-bubble',
  name: 'Balão de conversa',
  term: 'Chat bubble',
  description:
    'Balões de mensagem que colam quando a mesma pessoa escreve em sequência, com hora ao tocar, reações presas à borda, ações como copiar e estilo de erro.',
  category: 'messaging',
  tags: ['conversa', 'chat', 'mensagem', 'balão', 'bolha', 'mensageiro', 'whatsapp', 'reação', 'hora', 'chat bubble', 'message bubble', 'messenger'],
  addedAt: '2026-11-28T09:00:00Z',
  files: [
    { name: 'ChatBubble.tsx', path: 'components/chat-bubble/ChatBubble.tsx' },
    { name: 'bubble-group.ts', path: 'components/chat-bubble/bubble-group.ts' },
    { name: 'Tooltip.tsx', path: 'components/tooltip/Tooltip.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
    // Only the example App.tsx uses these two (the scrolling conversation with the "go to the end" button).
    { name: 'ScrollArea.tsx', path: 'components/scroll-area/ScrollArea.tsx' },
    { name: 'jump.ts', path: 'components/scroll-area/jump.ts' },
  ],
  reference: { label: 'WAI-ARIA: papel log', url: 'https://www.w3.org/TR/wai-aria-1.2/#log' },
  defaultProps: {
    side: 'end',
    variant: 'auto',
    text: 'Oi, Rafael! Já estou olhando o seu pedido.',
    grouped: true,
    time: false,
    reactions: false,
    actions: false,
  },
  controls: {
    side: {
      type: 'segmented',
      label: 'Quem escreveu',
      options: [
        { value: 'start', label: 'Outra pessoa' },
        { value: 'end', label: 'Você' },
      ],
      description: 'O balão encosta no lado de quem escreveu',
    },
    variant: {
      type: 'select',
      label: 'Estilo',
      options: variantOrder.map((value) => ({ value, label: variantLabel[value] })),
      description: 'Automático usa o limão para o que você enviou e o cinza para o que recebeu',
    },
    text: { type: 'text', label: 'Texto da mensagem' },
    grouped: { type: 'boolean', label: 'Agrupar mensagens seguidas', description: 'Mensagens seguidas da mesma pessoa ficam coladas, com o canto de dentro menor' },
    time: { type: 'boolean', label: 'Hora ao tocar', description: 'Toque, clique ou use Enter no balão para ver a hora' },
    reactions: { type: 'boolean', label: 'Reações' },
    actions: { type: 'boolean', label: 'Ações da mensagem', description: 'Copiar e avaliar, logo abaixo do balão' },
  },
  variants: [
    { name: 'Conversa agrupada', props: {} },
    { name: 'Sem agrupar', description: 'Cada balão com os cantos inteiros e espaço entre eles', props: { grouped: false } },
    { name: 'Hora ao tocar', props: { time: true } },
    { name: 'Com reações', props: { reactions: true } },
    { name: 'Com ações', props: { actions: true, side: 'start', text: 'Seu pedido sai da loja às 14h e chega até as 18h.' } },
    { name: 'Suave', props: { variant: 'soft' } },
    { name: 'Contorno', props: { variant: 'outline' } },
    { name: 'Fantasma', description: 'Sem balão, para respostas longas de um assistente', props: { variant: 'ghost', side: 'start', text: 'Posso trocar o endereço de entrega até o pedido sair da loja. Depois disso, é preciso falar com a transportadora.' } },
  ],
  states: [
    { name: 'Não enviada', description: 'Erro com ícone e texto, nunca só a cor', props: { variant: 'error', actions: true, text: 'Não consegui enviar a mensagem.' } },
    { name: 'Texto longo', props: { text: 'Veja o rastreio completo em https://exemplo.com.br/rastreio/pedido-48213-entrega-expressa-2026 e me diga se algo estiver diferente.' } },
  ],
  layout: 'center',
  Preview: (props) => <ChatBubbleDemo {...props} />,
  usage: (p) => {
    const who = p.side === 'end' ? 'Você' : 'Rafael Lima'
    const reactions = p.reactions ? [{ emoji: '👍', name: 'Joinha', count: 2 }, { emoji: '❤️', name: 'Coração' }] : undefined
    const imports = p.actions ? `import { BubbleAction, ChatBubble, ChatThread } from './ChatBubble'\nimport { Copy01Icon } from '@hugeicons/core-free-icons'` : `import { ChatBubble, ChatThread } from './ChatBubble'`
    const bubble = jsx(
      'ChatBubble',
      {
        side: p.side,
        variant: p.variant === 'auto' ? undefined : p.variant,
        author: who,
        time: p.time ? '09:46' : undefined,
        reactions,
        actions: p.actions ? raw('<BubbleAction label="Copiar" icon={Copy01Icon} onClick={copiar} />') : undefined,
      },
      { defaults: { side: 'start' }, children: p.text, multiline: true, indent: '  ' },
    )
    return (
      `${imports}\n\n` +
      `// Para mensagens em sequência, groupPositions(mensagens) devolve a position de cada balão\n` +
      `<ChatThread label="Conversa com Rafael Lima">\n  ${bubble}\n</ChatThread>`
    )
  },
  a11y: [
    'A conversa é uma região de registro (role="log"): o leitor de tela lê cada mensagem nova uma única vez, sem repetir as que já estavam lá.',
    'Cada balão pode dizer quem escreveu: o leitor de tela fala "Rafael Lima: texto". Como as mensagens colam umas nas outras, o nome é falado em todas.',
    'Com hora, o balão vira um botão: clique, toque, Enter e Espaço mostram e escondem a hora. Ao chegar nele pelo Tab, a hora abre sozinha e fecha quando o foco sai. Fechada, a hora fica fora da leitura. Não ponha links nem botões dentro de um balão com hora.',
    'As reações têm nome falado ("Reações: Joinha (2), Coração") e o balão de erro diz "Não enviada." antes do texto. A cor nunca é o único sinal.',
    'Os botões de ação têm nome e dica. No celular, ficam com 40 px de lado.',
    'Com movimento reduzido, a hora aparece e some sem deslizar.',
  ],
})
