import assert from 'node:assert/strict'
import { test } from 'node:test'
import { searchItems } from './search'

const items = [
  { name: 'Dialog', tags: ['modal'] },
  { name: 'Navigation menu', tags: [] },
  { name: 'Password field', tags: ['senha'] },
  { name: 'Heroicons', tags: [] },
  { name: 'Hero section', tags: [] },
  { name: 'Table of contents', tags: [] },
  { name: 'Button', tags: [] },
]
const f = (i: (typeof items)[number]) => [
  { value: i.name, weight: 4 },
  { value: i.tags, weight: 2.5 },
]
const top = (q: string) => searchItems(items, q, f)[0]?.name

test('palavras comuns acham a peça certa', () => {
  assert.equal(top('popup'), 'Dialog')
  assert.equal(top('navbar'), 'Navigation menu')
  assert.equal(top('botao'), 'Button')
})
test('senha não traz resultados por letras salteadas', () => {
  assert.deepEqual(searchItems(items, 'senha', f).map((i) => i.name), ['Password field'])
})
test('hero acha as duas peças com o prefixo', () => {
  assert.deepEqual(searchItems(items, 'hero', f).map((i) => i.name).sort(), ['Hero section', 'Heroicons'])
})

const pieces = [
  { name: 'Botão', tags: ['button', 'ação'] },
  { name: 'Preços', tags: ['planos'] },
  { name: 'Telas de entrada', tags: ['login', 'senha'] },
  { name: 'Campo de senha', tags: ['password'] },
  { name: 'Símbolo desenhado', tags: ['logo'] },
  { name: 'Entrar deslizando', tags: ['deslizar'] },
]
const pick = (q: string) => searchItems(pieces, q, f).map((i) => i.name)

test('palavras vazias e adjetivos de gosto não esvaziam a busca', () => {
  assert.equal(pick('botão bonito')[0], 'Botão')
  assert.equal(pick('quero um botão moderno')[0], 'Botão')
  // Só palavras vazias: a busca usa a frase como veio, em vez de não buscar nada.
  assert.ok(pick('de').length > 0)
})
test('uma palavra que o catálogo não tem não esvazia a lista', () => {
  assert.equal(pick('botão azul')[0], 'Botão')
  assert.equal(pick('card de preço')[0], 'Preços')
})
test('login acha a tela de entrada, não as animações de entrada', () => {
  // Antes, "formulário" sem par no catálogo zerava a busca inteira.
  assert.ok(pick('formulário de login').includes('Telas de entrada'))
  assert.equal(pick('login')[0], 'Telas de entrada')
  assert.ok(!pick('login').includes('Entrar deslizando'))
})
test('senha não acha "desenhado" por estar no meio da palavra', () => {
  assert.ok(!pick('senha').includes('Símbolo desenhado'))
})
