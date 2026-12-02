import { useSyncExternalStore } from 'react'

/**
 * Fio entre as telas da loja: a sacola da página de produto aparece no pagamento, e o pedido pago aparece
 * no histórico de pedidos. Fica só na memória da página (some ao recarregar), sem armazenar nada.
 * Cada tela funciona sozinha quando a sacola está vazia.
 */
export interface FlowItem {
  key: string
  name: string
  detail: string
  qty: number
  price: number
  /** Foto quadrada pequena. */
  thumb: string
}

export interface FlowOrder {
  id: string
  date: string
  items: FlowItem[]
  /** Texto da forma de pagamento, como aparece no pedido. */
  payment: string
}

let bag: FlowItem[] = []
let orders: FlowOrder[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
const EMPTY: never[] = []

export const shopFlow = {
  getBag: () => bag,
  setBag(items: FlowItem[]) {
    bag = items
    emit()
  },
  /** Fecha o pedido: ele vai para o histórico e a sacola esvazia. */
  placeOrder(order: FlowOrder) {
    orders = [order, ...orders]
    bag = []
    emit()
  },
}

export const useFlowBag = () =>
  useSyncExternalStore(
    subscribe,
    () => bag,
    () => EMPTY as FlowItem[],
  )
export const useFlowOrders = () =>
  useSyncExternalStore(
    subscribe,
    () => orders,
    () => EMPTY as FlowOrder[],
  )
