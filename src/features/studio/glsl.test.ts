import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GLSL_EXAMPLES, errorLines, glslTokens, parseGlslErrors } from './glsl'

test('lê o log do compilador (ANGLE) em linhas e mensagens', () => {
  const log = "ERROR: 0:12: 'foo' : undeclared identifier\nERROR: 0:14: 'x' : syntax error\nERROR: 2 compilation errors.  No code generated.\n"
  assert.deepEqual(parseGlslErrors(log), [
    { line: 12, message: "'foo' : undeclared identifier" },
    { line: 14, message: "'x' : syntax error" },
  ])
})

test('lê o log no formato do Mesa e guarda mensagens sem linha', () => {
  assert.deepEqual(parseGlslErrors('0:7(3): error: `y\' undeclared'), [{ line: 7, message: "`y' undeclared" }])
  assert.deepEqual(parseGlslErrors('Erro qualquer'), [{ line: 0, message: 'Erro qualquer' }])
  assert.deepEqual(parseGlslErrors(''), [])
})

test('só marca linhas que existem no código', () => {
  const errs = [{ line: 2, message: 'a' }, { line: 2, message: 'b' }, { line: 99, message: 'c' }, { line: 0, message: 'd' }]
  assert.deepEqual(errorLines(errs, 'a\nb\nc'), [2])
})

test('o realce separa comentário, tipo, função, palavra-chave, número e uniforme', () => {
  const src = 'uniform float u_time; // tempo\nvoid main() { float a = sin(1.5) + u_time; }'
  const found = new Map(glslTokens(src).map((t) => [src.slice(t.from, t.to), t.cls]))
  assert.equal(found.get('uniform'), 'tok-keyword')
  assert.equal(found.get('float'), 'tok-type')
  assert.equal(found.get('// tempo'), 'tok-comment')
  assert.equal(found.get('sin'), 'tok-function')
  assert.equal(found.get('1.5'), 'tok-number')
  assert.equal(found.get('u_time'), 'tok-variable')
  assert.equal(found.get('main'), undefined)
})

test('o realce não marca palavras dentro de comentários', () => {
  const src = '// float uniform\nint x;'
  const tokens = glslTokens(src)
  assert.equal(tokens.filter((t) => t.from < 16).length, 1)
})

test('os exemplos têm main, cores e o uniforme do mouse declarado', () => {
  for (const ex of GLSL_EXAMPLES) {
    assert.match(ex.source, /void main\s*\(\s*\)/, ex.name)
    assert.match(ex.source, /gl_FragColor/, ex.name)
    assert.match(ex.source, /u_c0/, ex.name)
  }
  assert.ok(GLSL_EXAMPLES.some((e) => /u_mouse/.test(e.source.replace(/uniform[^;]*;/, ''))), 'um exemplo usa o mouse')
})
