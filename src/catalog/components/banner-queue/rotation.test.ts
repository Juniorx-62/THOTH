import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MAX_READING_MS,
  MIN_READING_MS,
  clampIndex,
  indexAfterChange,
  nodeText,
  readingTime,
  remainingAfterPause,
  shouldRotate,
  sortByUrgency,
  stepIndex,
  type RotationState,
} from './rotation'

const words = (n: number) => Array.from({ length: n }, () => 'palavra').join(' ')

test('o tempo de leitura nunca é menor que o mínimo, nem para um aviso curto ou vazio', () => {
  assert.equal(readingTime(''), MIN_READING_MS)
  assert.equal(readingTime('Oi'), MIN_READING_MS)
  assert.equal(readingTime(words(10)), MIN_READING_MS)
})

test('o tempo de leitura cresce com o texto: 2 s para achar o aviso e 300 ms por palavra', () => {
  assert.equal(readingTime(words(20)), 2000 + 20 * 300)
  assert.ok(readingTime(words(30)) > readingTime(words(20)))
  assert.equal(readingTime(`  ${words(20)}  \n`), 2000 + 20 * 300)
})

test('o tempo de leitura para no máximo, por mais longo que seja o texto', () => {
  assert.equal(readingTime(words(500)), MAX_READING_MS)
})

test('o mínimo e o máximo podem ser trocados; um máximo abaixo do mínimo sobe até ele', () => {
  assert.equal(readingTime('Oi', 3000), 3000)
  assert.equal(readingTime(words(500), 3000, 10000), 10000)
  assert.equal(readingTime(words(500), 12000, 8000), 12000)
})

test('o texto do aviso sai de strings, números, listas e elementos', () => {
  assert.equal(nodeText('Olá'), 'Olá')
  assert.equal(nodeText(['Você tem ', 3, ' avisos']), 'Você tem 3 avisos')
  assert.equal(nodeText({ props: { children: ['Pague até ', { props: { children: '28/11' } }, '.'] } }), 'Pague até 28/11.')
  assert.equal(nodeText(null), '')
  assert.equal(nodeText(false), '')
  assert.equal(nodeText(undefined), '')
})

test('a ordem é a da urgência e, entre iguais, a de quem chama', () => {
  const urgency = { critical: 0, warning: 1, maintenance: 2, info: 3 }
  const input = [
    { id: 'i1', tone: 'info' },
    { id: 'w1', tone: 'warning' },
    { id: 'c1', tone: 'critical' },
    { id: 'i2', tone: 'info' },
    { id: 'w2', tone: 'warning' },
  ]
  assert.deepEqual(sortByUrgency(input, urgency).map((b) => b.id), ['c1', 'w1', 'w2', 'i1', 'i2'])
  assert.deepEqual(input.map((b) => b.id), ['i1', 'w1', 'c1', 'i2', 'w2'], 'não mexe na lista original')
})

test('um tipo que a tabela não conhece vai para o fim', () => {
  assert.deepEqual(sortByUrgency([{ tone: 'x' }, { tone: 'critical' }], { critical: 0 }).map((b) => b.tone), ['critical', 'x'])
})

test('avançar e voltar dão a volta na fila', () => {
  assert.equal(stepIndex(0, 4, 1), 1)
  assert.equal(stepIndex(3, 4, 1), 0)
  assert.equal(stepIndex(0, 4, -1), 3)
  assert.equal(stepIndex(2, 4, -1), 1)
  assert.equal(stepIndex(0, 1, 1), 0)
  assert.equal(stepIndex(0, 0, 1), 0)
})

test('o índice fica dentro da fila', () => {
  assert.equal(clampIndex(5, 3), 2)
  assert.equal(clampIndex(-1, 3), 0)
  assert.equal(clampIndex(1, 3), 1)
  assert.equal(clampIndex(4, 0), 0)
})

test('quando um aviso chega, volta ao primeiro, que é o mais urgente', () => {
  assert.equal(indexAfterChange(['a', 'b', 'c'], 2, ['z', 'a', 'b', 'c']), 0)
})

test('quando um aviso sai, quem está na tela continua na tela', () => {
  assert.equal(indexAfterChange(['a', 'b', 'c'], 2, ['b', 'c']), 1)
  assert.equal(indexAfterChange(['a', 'b', 'c'], 0, ['a', 'c']), 0)
})

test('quando sai o aviso que estava na tela, entra o que ocupa o lugar dele, sem passar do fim', () => {
  assert.equal(indexAfterChange(['a', 'b', 'c'], 1, ['a', 'c']), 1)
  assert.equal(indexAfterChange(['a', 'b', 'c'], 2, ['a', 'b']), 1)
  assert.equal(indexAfterChange(['a'], 0, []), 0)
})

const running: RotationState = { count: 3, auto: true, reducedMotion: false, hovering: false, focusWithin: false, touched: false, tabHidden: false, paused: false }

test('a troca anda quando está ligada e nada a segura', () => {
  assert.equal(shouldRotate(running), true)
})

test('a troca espera com o mouse em cima, com o foco dentro, depois do toque, com a aba escondida e no botão de pausar', () => {
  for (const key of ['hovering', 'focusWithin', 'touched', 'tabHidden', 'paused'] as const) {
    assert.equal(shouldRotate({ ...running, [key]: true }), false, key)
  }
})

test('a troca não anda desligada, com um aviso só ou com movimento reduzido', () => {
  assert.equal(shouldRotate({ ...running, auto: false }), false)
  assert.equal(shouldRotate({ ...running, count: 1 }), false)
  assert.equal(shouldRotate({ ...running, count: 0 }), false)
  assert.equal(shouldRotate({ ...running, reducedMotion: true }), false)
})

test('depois de uma pausa sobra só o tempo que faltava, nunca menos que zero', () => {
  assert.equal(remainingAfterPause(8000, 1000, 3500), 5500)
  assert.equal(remainingAfterPause(8000, 1000, 20000), 0)
  assert.equal(remainingAfterPause(8000, 5000, 4000), 8000, 'relógio que anda para trás não devolve tempo')
})
