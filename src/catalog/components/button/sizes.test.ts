import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { BUTTON_SIZE_OPTIONS, isIconSize } from './sizes'

const source = readFileSync(new URL('./Button.tsx', import.meta.url), 'utf8')
const declared = [...(source.match(/export type ButtonSize = ([^\n]+)/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1])

test('F2-07: o painel do botão oferece os 5 tamanhos que o código aceita', () => {
  assert.equal(declared.length, 5)
  assert.deepEqual(BUTTON_SIZE_OPTIONS.map((o) => o.value).sort(), [...declared].sort())
  assert.ok(BUTTON_SIZE_OPTIONS.every((o) => o.label.trim()))
})

test('F2-07: os dois tamanhos só de ícone escondem o rótulo', () => {
  assert.deepEqual(declared.filter((s) => isIconSize(s as never)), ['icon', 'icon-sm'])
})
