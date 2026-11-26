/// <reference types="node" />
/** Central de Prompts: os modelos são coerentes e as versões salvas resistem a dados quebrados. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fillPrompt, promptCategories, promptTemplates, undeclaredKeys } from './templates'

Object.assign(globalThis, { window: {} })
const { migratePromptVersions, MAX_VERSIONS } = await import('../../data/stores/prompt-versions')

test('todo modelo usa só variáveis declaradas, tem categoria conhecida e id único', () => {
  const ids = new Set<string>()
  for (const t of promptTemplates) {
    assert.deepEqual(undeclaredKeys(t), [], `${t.id} usa variável não declarada`)
    assert.ok((promptCategories as readonly string[]).includes(t.category), `${t.id}: categoria ${t.category}`)
    assert.ok(!ids.has(t.id), `id repetido: ${t.id}`)
    ids.add(t.id)
    assert.ok(t.variables.every((v) => t.body.includes(`{{${v.key}}}`)), `${t.id} declara variável que o texto não usa`)
  }
})

test('nenhum modelo se diz testado ou validado sem evidência (todos começam cadastrados)', () => {
  assert.ok(promptTemplates.every((t) => t.level === 'cadastrado'))
})

test('o texto troca as variáveis e deixa o que falta visível, sem sumir', () => {
  const t = promptTemplates.find((x) => x.id === 'revisar-contraste')!
  const out = fillPrompt(t, { texto: '#111', fundo: '#fff', uso: 'botão' })
  assert.ok(out.includes('#111') && out.includes('#fff') && out.includes('botão') && !out.includes('{{'))
  assert.ok(fillPrompt(t, {}).includes('[Cor do texto]'))
})

test('versões salvas: forma inválida é recusada; entradas quebradas saem; o limite vale', () => {
  assert.equal(migratePromptVersions(null), undefined)
  assert.equal(migratePromptVersions({ byTemplate: [] }), undefined)
  const v = { id: 'a', name: 'x', savedAt: '2026-11-26T10:00:00Z', values: { k: 'v', n: 3 } }
  const out = migratePromptVersions({ byTemplate: { t: [v, { id: 'b' }, null], u: 'nada' } })
  assert.deepEqual(Object.keys(out!.byTemplate), ['t'])
  assert.deepEqual(out!.byTemplate.t![0]!.values, { k: 'v' })
  const many = Array.from({ length: MAX_VERSIONS + 5 }, (_, i) => ({ ...v, id: `i${i}` }))
  assert.equal(migratePromptVersions({ byTemplate: { t: many } })!.byTemplate.t!.length, MAX_VERSIONS)
})
