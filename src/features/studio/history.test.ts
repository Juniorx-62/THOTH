import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canRedo, canUndo, initHistory, push, redo, undo } from './history'

test('desfazer e refazer andam pelos valores', () => {
  let h = initHistory(1)
  h = push(h, 2)
  h = push(h, 3)
  assert.equal(h.present, 3)
  h = undo(h)
  assert.equal(h.present, 2)
  h = undo(h)
  assert.equal(h.present, 1)
  assert.equal(canUndo(h), false)
  assert.equal(undo(h), h)
  h = redo(h)
  assert.equal(h.present, 2)
  assert.equal(canRedo(h), true)
})

test('uma mudança nova depois de desfazer apaga o que seria refeito', () => {
  let h = push(push(initHistory('a'), 'b'), 'c')
  h = undo(h)
  h = push(h, 'd')
  assert.equal(canRedo(h), false)
  assert.deepEqual(h.past, ['a', 'b'])
})

test('mudanças rápidas com a mesma chave viram um passo só', () => {
  let h = initHistory(0)
  h = push(h, 1, 'cor', 1000)
  h = push(h, 2, 'cor', 1200)
  h = push(h, 3, 'cor', 1400)
  assert.deepEqual(h.past, [0])
  assert.equal(h.present, 3)
  h = push(h, 4, 'cor', 5000)
  assert.deepEqual(h.past, [0, 3], 'passou o intervalo: é outro passo')
  h = push(h, 5, 'outra', 5100)
  assert.deepEqual(h.past, [0, 3, 4], 'chave diferente: outro passo')
})

test('o mesmo valor não cria passo e o histórico tem limite', () => {
  const h = initHistory(1)
  assert.equal(push(h, 1), h)
  let big = initHistory(0)
  for (let i = 1; i <= 250; i++) big = push(big, i)
  assert.equal(big.past.length, 100)
})
