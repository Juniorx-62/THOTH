import assert from 'node:assert/strict'
import { test } from 'node:test'
import { JUMP_THRESHOLD, badgeText, defaultNewLabel, distanceFromEnd, isAwayFromEnd, jumpName } from './jump'

const view = (scrollTop: number) => ({ scrollHeight: 1000, scrollTop, clientHeight: 300 })

test('a distância do fim conta o que falta rolar e nunca é negativa', () => {
  assert.equal(distanceFromEnd(view(0)), 700)
  assert.equal(distanceFromEnd(view(700)), 0)
  assert.equal(distanceFromEnd(view(760)), 0)
})

test('o botão só aparece quando o fim está além do limite', () => {
  assert.equal(JUMP_THRESHOLD, 120)
  assert.equal(isAwayFromEnd(view(700)), false)
  assert.equal(isAwayFromEnd(view(580)), false)
  assert.equal(isAwayFromEnd(view(579)), true)
  assert.equal(isAwayFromEnd(view(0)), true)
})

test('o limite pode ser trocado', () => {
  assert.equal(isAwayFromEnd(view(650), 40), true)
  assert.equal(isAwayFromEnd(view(650), 60), false)
})

test('sem nada rolável, o botão não aparece', () => {
  assert.equal(isAwayFromEnd({ scrollHeight: 200, scrollTop: 0, clientHeight: 300 }), false)
})

test('o nome do botão soma as novidades só quando há alguma', () => {
  assert.equal(jumpName('Ir para o fim', 0), 'Ir para o fim')
  assert.equal(jumpName('Ir para o fim', 1), 'Ir para o fim, 1 novo item')
  assert.equal(jumpName('Ir para o fim', 3), 'Ir para o fim, 3 novos itens')
  assert.equal(jumpName('Ir para a mensagem mais nova', 2, (n) => `${n} mensagens novas`), 'Ir para a mensagem mais nova, 2 mensagens novas')
})

test('o texto padrão das novidades respeita singular e plural', () => {
  assert.equal(defaultNewLabel(1), '1 novo item')
  assert.equal(defaultNewLabel(2), '2 novos itens')
})

test('o número do selo vira 99+ quando não cabe', () => {
  assert.equal(badgeText(7), '7')
  assert.equal(badgeText(99), '99')
  assert.equal(badgeText(100), '99+')
  assert.equal(badgeText(12, 9), '9+')
})
