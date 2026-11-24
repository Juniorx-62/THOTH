/**
 * Fila das mensagens do console da prévia. O código do usuário pode imprimir
 * milhares de linhas por segundo (um `console.log` dentro de um laço ou de um
 * setInterval): cada mensagem virando uma atualização de estado trava o app.
 * Aqui as mensagens se acumulam e o editor as consome em lotes; o que passa
 * do limite entre dois lotes é descartado e contado.
 */
export interface LogBuffer<T> {
  push: (item: T) => void
  /** Entrega o que se acumulou (no máximo `max` itens, os mais recentes) e quantos foram descartados. */
  take: () => { items: T[]; dropped: number }
  clear: () => void
  readonly size: number
}

export function createLogBuffer<T>(max = 500): LogBuffer<T> {
  let items: T[] = []
  let dropped = 0
  return {
    push(item) {
      items.push(item)
      // Descarta em blocos (e não um a um) para o custo continuar baixo sob inundação.
      if (items.length > max * 2) {
        dropped += items.length - max
        items = items.slice(-max)
      }
    },
    take() {
      if (items.length > max) {
        dropped += items.length - max
        items = items.slice(-max)
      }
      const out = { items, dropped }
      items = []
      dropped = 0
      return out
    },
    clear() {
      items = []
      dropped = 0
    },
    get size() {
      return items.length
    },
  }
}
