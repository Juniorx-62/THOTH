import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TOKEN_COLORS, chosenValue, resolveLayers, schemeVariables } from './scheme'

test('um tema do THOTH usa os tokens e leva o data-theme dele', () => {
  const [dark] = resolveLayers('dark')
  const [light] = resolveLayers('light')
  assert.equal(dark.theme, 'dark')
  assert.equal(light.theme, 'light')
  assert.deepEqual(dark.colors, TOKEN_COLORS)
  assert.ok(Object.values(TOKEN_COLORS).every((c) => c.startsWith('var(--color-')), 'nenhuma cor fixa nos tokens')
})

test('sem tema informado, a miniatura é do tema escuro, o padrão do THOTH', () => {
  assert.equal(resolveLayers()[0].theme, 'dark')
})

test('“do sistema” são duas cópias, escuro e claro, e não aceita cores por cima', () => {
  const layers = resolveLayers('system', { accent: '#FF0000' })
  assert.deepEqual(layers.map((l) => l.theme), ['dark', 'light'])
  assert.ok(layers.every((l) => l.colors.accent === TOKEN_COLORS.accent))
})

test('um esquema de exemplo troca só as cores informadas', () => {
  const [one] = resolveLayers('dark', { accent: '#3FB8E0', select: '#8EE0C8' })
  assert.equal(one.colors.accent, '#3FB8E0')
  assert.equal(one.colors.select, '#8EE0C8')
  assert.equal(one.colors.background, TOKEN_COLORS.background)
})

test('cor vazia ou só com espaços não apaga o token', () => {
  const [one] = resolveLayers('light', { background: '', text: '   ' })
  assert.equal(one.colors.background, TOKEN_COLORS.background)
  assert.equal(one.colors.text, TOKEN_COLORS.text)
})

test('as variáveis da miniatura cobrem as oito cores, cada uma com o seu nome', () => {
  const vars = schemeVariables({ ...TOKEN_COLORS, accent: '#112233' })
  assert.equal(Object.keys(vars).length, 8)
  assert.ok(Object.keys(vars).every((k) => k.startsWith('--tp-')))
  assert.equal(vars['--tp-accent'], '#112233')
})

test('vale o valor que existe entre as opções; se não existe, a primeira que não está desativada', () => {
  const options = [{ value: 'a', disabled: true }, { value: 'b' }, { value: 'c' }]
  assert.equal(chosenValue(options, 'c'), 'c')
  assert.equal(chosenValue(options, 'z'), 'b')
  assert.equal(chosenValue(options, undefined), 'b')
  assert.equal(chosenValue([], 'a'), undefined)
})

test('uma opção desativada que já estava escolhida continua escolhida', () => {
  assert.equal(chosenValue([{ value: 'a', disabled: true }, { value: 'b' }], 'a'), 'a')
})
