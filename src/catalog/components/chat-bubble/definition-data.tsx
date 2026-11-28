import type { BubbleSide } from './bubble-group'

/**
 * Example conversation shared by the chat bubble and the scroll area demos.
 * Not part of the component: this file is never copied or exported.
 */
export interface DemoMessage {
  id: string
  side: BubbleSide
  author: string
  text: string
  /** 24-hour clock, as shown under the bubble. */
  time: string
}

const customer = 'Rafael Lima'
const me = 'Você'

const m = (id: number, side: BubbleSide, text: string, time: string): DemoMessage => ({
  id: `m${id}`,
  side,
  author: side === 'end' ? me : customer,
  text,
  time,
})

export const conversation: DemoMessage[] = [
  m(1, 'start', 'Oi! Fiz um pedido na semana passada e ele ainda não chegou.', '09:41'),
  m(2, 'start', 'O número é 48213.', '09:41'),
  m(3, 'end', 'Oi, Rafael! Já estou olhando o seu pedido.', '09:43'),
  m(4, 'end', 'Ele saiu para entrega hoje cedo.', '09:43'),
  m(5, 'start', 'Que ótimo! Até que horas ele chega?', '09:44'),
  m(6, 'end', 'A previsão é até as 18h. Posso te avisar quando o entregador estiver perto.', '09:46'),
  m(7, 'start', 'Pode sim, obrigado!', '09:47'),
  m(8, 'start', 'Moro no segundo andar e o interfone está quebrado.', '09:47'),
  m(9, 'end', 'Anotado! Vou pedir para ele ligar antes de subir.', '09:49'),
  m(10, 'start', 'Perfeito. Se eu não atender, pode deixar com o porteiro.', '09:50'),
  m(11, 'end', 'Combinado. Deixo tudo registrado no pedido.', '09:52'),
  m(12, 'start', 'Obrigado pela ajuda, Ana!', '09:53'),
  m(13, 'end', 'Por nada! Qualquer novidade eu aviso por aqui.', '09:54'),
]

/** Messages the demo "receives", one per click, in a loop. */
export const arrivals: Array<Omit<DemoMessage, 'id'>> = [
  { side: 'start', author: customer, text: 'Oi de novo! O entregador acabou de ligar.', time: '17:12' },
  { side: 'start', author: customer, text: 'Ele já está subindo.', time: '17:12' },
  { side: 'start', author: customer, text: 'Recebi tudo certinho, muito obrigado!', time: '17:15' },
  { side: 'start', author: customer, text: 'A caixa veio bem protegida, parabéns.', time: '17:16' },
  { side: 'start', author: customer, text: 'Vou indicar a loja para os meus amigos.', time: '17:18' },
]
