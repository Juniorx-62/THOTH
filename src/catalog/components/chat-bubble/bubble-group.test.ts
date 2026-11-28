import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bubbleCorners, bubbleSpacing, groupPositions, reactionsLabel, type GroupItem } from './bubble-group'

const start = (author = 'Rafael'): GroupItem => ({ side: 'start', author })
const end = (author = 'Você'): GroupItem => ({ side: 'end', author })

test('uma mensagem sozinha é single e uma lista vazia não quebra', () => {
  assert.deepEqual(groupPositions([]), [])
  assert.deepEqual(groupPositions([start()]), ['single'])
})

test('mensagens seguidas do mesmo lado formam first, middle e last', () => {
  assert.deepEqual(groupPositions([start(), start(), start(), start()]), ['first', 'middle', 'middle', 'last'])
  assert.deepEqual(groupPositions([end(), end()]), ['first', 'last'])
})

test('trocar de lado começa um novo grupo', () => {
  assert.deepEqual(groupPositions([start(), start(), end(), end(), start()]), ['first', 'last', 'first', 'last', 'single'])
})

test('autores diferentes do mesmo lado não se juntam (conversa em grupo)', () => {
  assert.deepEqual(groupPositions([start('Rafael'), start('Beatriz'), start('Beatriz')]), ['single', 'first', 'last'])
})

test('breakBefore separa mesmo quando o lado e o autor são os mesmos', () => {
  assert.deepEqual(groupPositions([start(), start(), { ...start(), breakBefore: true }, start()]), ['first', 'last', 'first', 'last'])
})

test('o canto de quem fala é sempre menor e o de cima só diminui quando há balão acima', () => {
  assert.equal(bubbleCorners('end', 'single'), 'rounded-xl rounded-ee-sm')
  assert.equal(bubbleCorners('end', 'first'), 'rounded-xl rounded-ee-sm')
  assert.equal(bubbleCorners('end', 'middle'), 'rounded-xl rounded-ee-sm rounded-se-sm')
  assert.equal(bubbleCorners('end', 'last'), 'rounded-xl rounded-ee-sm rounded-se-sm')
  assert.equal(bubbleCorners('start', 'single'), 'rounded-xl rounded-es-sm')
  assert.equal(bubbleCorners('start', 'last'), 'rounded-xl rounded-es-sm rounded-ss-sm')
})

test('o espaço acima é pequeno dentro do grupo e maior entre grupos', () => {
  assert.equal(bubbleSpacing('first'), 'mt-3')
  assert.equal(bubbleSpacing('single'), 'mt-3')
  assert.equal(bubbleSpacing('middle'), 'mt-0.5')
  assert.equal(bubbleSpacing('last'), 'mt-0.5')
})

test('o texto das reações diz o nome e só mostra o número quando passa de 1', () => {
  assert.equal(reactionsLabel([{ emoji: '👍', name: 'Joinha', count: 3 }, { emoji: '❤️', name: 'Coração' }]), 'Reações: Joinha (3), Coração')
  assert.equal(reactionsLabel([{ emoji: '👍', name: 'Joinha', count: 1 }]), 'Reações: Joinha')
})
