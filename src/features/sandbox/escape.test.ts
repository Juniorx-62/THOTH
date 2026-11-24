import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escapeScript, escapeStyle, jsonForScript } from './escape'

test('escapeScript: fecha-tag dentro de uma string JS não encerra o script', () => {
  const out = escapeScript(`const s = '</script><b>x</b>'; const t = "</SCRIPT >"`)
  assert.ok(!/<\/script/i.test(out))
  // Dentro da string, `<\/script` vale `</script`: o valor em tempo de execução é o mesmo.
  assert.equal(eval(`'${out.match(/'(.*?)'/)![1]}'`), '</script><b>x</b>')
})

test('escapeScript: não mexe em código sem fecha-tag', () => {
  const code = 'const a = 1 < 2 && /<\\/b>/.test(x)\n'
  assert.equal(escapeScript(code), code)
})

test('escapeStyle: </style> numa string CSS não encerra o estilo', () => {
  assert.equal(escapeStyle('a::after{content:"</style><script>x</script>"}'), 'a::after{content:"<\\/style><script>x</script>"}')
  assert.equal(escapeStyle('p{color:red}'), 'p{color:red}')
})

test('jsonForScript: o JSON continua válido e sem fecha-tag', () => {
  const value = { 'App.tsx': 'export default () => <pre>{"</script>"}</pre>' }
  const out = jsonForScript(value)
  assert.ok(!/<\/script/i.test(out))
  assert.deepEqual(JSON.parse(out), value)
})
