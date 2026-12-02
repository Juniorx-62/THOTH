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
