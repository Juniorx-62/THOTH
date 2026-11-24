import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLogBuffer } from './log-buffer'

test('entrega tudo, em ordem, quando está dentro do limite', () => {
  const b = createLogBuffer<number>(5)
  for (const n of [1, 2, 3]) b.push(n)
  assert.deepEqual(b.take(), { items: [1, 2, 3], dropped: 0 })
  assert.deepEqual(b.take(), { items: [], dropped: 0 })
})

test('inundação: guarda só os mais recentes e conta os descartados', () => {
  const b = createLogBuffer<number>(5)
  for (let i = 1; i <= 100_000; i++) b.push(i)
  assert.ok(b.size <= 10, 'a fila não cresce sem limite')
  const { items, dropped } = b.take()
  assert.deepEqual(items, [99_996, 99_997, 99_998, 99_999, 100_000])
  assert.equal(dropped, 100_000 - 5)
})

test('clear zera a fila e a contagem', () => {
  const b = createLogBuffer<number>(3)
  for (let i = 0; i < 50; i++) b.push(i)
  b.clear()
  assert.deepEqual(b.take(), { items: [], dropped: 0 })
})
