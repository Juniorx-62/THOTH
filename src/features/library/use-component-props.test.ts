import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_URL_TEXT, changedProps, sanitizeProps } from './use-component-props'

// Só os campos que as funções leem.
const def = { defaultProps: { label: 'Criar', size: 'md', disabled: false, count: 3 }, controls: {} } as unknown as Parameters<typeof changedProps>[0]

test('changedProps: só o que difere do padrão, e só primitivos', () => {
  assert.equal(changedProps(def, { label: 'Criar', size: 'md', disabled: false, count: 3 }), undefined)
  assert.deepEqual(changedProps(def, { label: 'Oi', size: 'md', disabled: true, icon: { x: 1 } }), { label: 'Oi', disabled: true })
})

test('changedProps: texto longo demais não vai para a URL (daria 431 ao recarregar)', () => {
  assert.deepEqual(changedProps(def, { label: 'x'.repeat(MAX_URL_TEXT) }), { label: 'x'.repeat(MAX_URL_TEXT) })
  assert.equal(changedProps(def, { label: 'x'.repeat(MAX_URL_TEXT + 1) }), undefined)
})

test('sanitizeProps: ignora chaves herdadas e tipos trocados (a URL não é confiável)', () => {
  const out = sanitizeProps(def, JSON.parse('{"constructor":"z","toString":"a","__proto__":"p","naoExiste":"x","size":5,"label":"ok","disabled":"sim"}'))
  assert.deepEqual(out, { label: 'ok' })
})
