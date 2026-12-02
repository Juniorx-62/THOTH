/** Módulo leve: as páginas que só precisam dos vizinhos não baixam o catálogo inteiro. */
/** Where an item sits in a list: its neighbours and its 0-based position (-1 when absent). */
export function neighbours<T extends { id: string }>(list: readonly T[], id: string) {
  const index = list.findIndex((x) => x.id === id)
  return {
    index,
    prev: index > 0 ? list[index - 1] : undefined,
    next: index >= 0 ? list[index + 1] : undefined,
  }
}
