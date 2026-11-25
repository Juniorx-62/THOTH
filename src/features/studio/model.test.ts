import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEFAULT_GLSL, DEFAULT_STATE, buildCss, decodeState, defaultSpot, encodeState, gradientValue, verdict, worstContrast, type StudioState } from './model'

const mesh = (stops: StudioState['stops']): StudioState => ({ ...DEFAULT_STATE, kind: 'mesh', stops })

test('a malha usa o ponto arrastado de cada cor e o ponto padrão das que não foram movidas', () => {
  const css = gradientValue(
    mesh([
      { color: '#000000', at: 0 },
      { color: '#ff0000', at: 50, x: 10, y: 90 },
      { color: '#00ff00', at: 100 },
    ]),
  )
  assert.match(css, /radial-gradient\(at 10% 90%, #ff0000 0, transparent 58%\)/)
  const [dx, dy] = defaultSpot(1)
  assert.match(css, new RegExp(`radial-gradient\\(at ${dx}% ${dy}%, #00ff00 0, transparent 58%\\)`))
  assert.ok(css.trimEnd().endsWith('#000000'), 'a primeira cor é a base')
})

test('a malha não reordena as cores pela posição', () => {
  const css = gradientValue(
    mesh([
      { color: '#111111', at: 90 },
      { color: '#222222', at: 10 },
      { color: '#333333', at: 50 },
    ]),
  )
  assert.ok(css.trimEnd().endsWith('#111111'))
  assert.ok(css.indexOf('#222222') < css.indexOf('#333333'))
})

test('o CSS gerado para a malha inclui o granulado e o movimento escolhidos', () => {
  const css = buildCss({ ...DEFAULT_STATE, kind: 'mesh', motion: 'flow', duration: 20, grain: 0.1 })
  assert.match(css, /animation: fundo-fluxo 20s/)
  assert.match(css, /opacity: 0\.10/)
  assert.match(css, /prefers-reduced-motion/)
})

test('o estado vai e volta pelo endereço; o shader só viaja quando é o tipo escolhido', () => {
  const custom = 'void main() { gl_FragColor = vec4(1.0); } // `crase` e ${cifrão}'
  const glslState: StudioState = { ...DEFAULT_STATE, kind: 'glsl', glsl: custom }
  assert.equal(decodeState(encodeState(glslState)).glsl, custom)
  const plain = encodeState({ ...DEFAULT_STATE, kind: 'mesh', glsl: custom })
  assert.equal(decodeState(plain).glsl, DEFAULT_GLSL, 'sem o tipo glsl, o código não vai no endereço')
  assert.ok(plain.length < encodeState(glslState).length)
})

test('um endereço inválido volta ao estado padrão', () => {
  assert.deepEqual(decodeState('isto não é base64 de nada!!'), DEFAULT_STATE)
  assert.deepEqual(decodeState(undefined), DEFAULT_STATE)
})

test('o shader de exemplo usa só o que o estúdio fornece', () => {
  for (const name of ['u_res', 'u_time', 'u_grain', 'u_c0', 'u_c3']) assert.ok(DEFAULT_GLSL.includes(name), name)
  assert.ok(/void main\s*\(\s*\)/.test(DEFAULT_GLSL))
  assert.ok(/gl_FragColor/.test(DEFAULT_GLSL))
})

test('o contraste reprova texto branco sobre cor clara e aprova sobre cor escura', () => {
  const claro: StudioState = { ...DEFAULT_STATE, text: 'light', stops: [{ color: '#ffffff', at: 0 }, { color: '#eeeeee', at: 100 }] }
  const escuro: StudioState = { ...DEFAULT_STATE, text: 'light', stops: [{ color: '#000000', at: 0 }, { color: '#111111', at: 100 }] }
  assert.equal(verdict(worstContrast(claro)), 'Reprovado')
  assert.equal(verdict(worstContrast(escuro)), 'AAA')
})
