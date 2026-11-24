/// <reference types="node" />
/** Validação dos trechos e do rascunho lidos do armazenamento (dados corrompidos). */
import assert from 'node:assert/strict'
import { test } from 'node:test'

Object.assign(globalThis, { window: {} })
const { migrateSnippets } = await import('./snippets')

const files = [
  { name: 'index.html', content: '<p>oi</p>' },
  { name: 'app.js', content: 'console.log(1)' },
]
const draft = { title: 't', mode: 'html', files }

test('dados válidos passam como estão', () => {
  const out = migrateSnippets({ items: [{ id: 'a', title: 'x', mode: 'react', files }], draft })
  assert.equal(out?.items.length, 1)
  assert.deepEqual(out?.draft, draft)
})

test('rascunho sem arquivos é descartado (deixava o editor preso no carregamento)', () => {
  assert.equal(migrateSnippets({ items: [], draft: { ...draft, files: [] } })?.draft, null)
})

test('rascunho com modo desconhecido ou nomes repetidos é descartado', () => {
  assert.equal(migrateSnippets({ items: [], draft: { ...draft, mode: 'banana' } })?.draft, null)
  assert.equal(migrateSnippets({ items: [], draft: { ...draft, files: [files[0], files[0]] } })?.draft, null)
})

test('rascunho sem título de texto ganha "Sem título"', () => {
  assert.equal(migrateSnippets({ items: [], draft: { ...draft, title: 42 } })?.draft?.title, 'Sem título')
  assert.equal(migrateSnippets({ items: [], draft: { mode: 'html', files } })?.draft?.title, 'Sem título')
})

test('rascunho que não é objeto vira nulo', () => {
  for (const bad of ['texto', 5, [1, 2], true]) assert.equal(migrateSnippets({ items: [], draft: bad })?.draft, null)
})

test('trechos inválidos são filtrados e os bons ficam', () => {
  const ok = { id: 'b', title: 'ok', mode: 'html', files }
  const out = migrateSnippets({
    items: [null, 5, 'a', { id: 1 }, { id: 'a', title: 't', mode: 'html', files: [] }, { id: 'c', title: 't', mode: 'x', files }, ok],
    draft: null,
  })
  assert.deepEqual(out?.items, [ok])
})

test('o que não tem a forma esperada é recusado (a store usa o valor inicial)', () => {
  for (const bad of [null, undefined, 'oi', 12, { items: null }, { draft: null }]) assert.equal(migrateSnippets(bad), undefined)
})
