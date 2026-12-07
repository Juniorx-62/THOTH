import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEFAULT_GLSL, DEFAULT_STATE, KINDS, PRESETS, buildCss, decodeState, defaultSpot, encodeState, exportConfig, gradientValue, parseConfig, randomStops, sanitizeState, verdict, worstContrast, type StudioState } from './model'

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

test('sanitizeState descarta o que não é válido e limita os números', () => {
  const s = sanitizeState({ kind: 'nada', stops: [{ color: 'vermelho', at: 5 }, { color: '#FF0000', at: 500 }, { color: '#00ff00', at: -4, x: 120, y: 10 }], grain: 9, duration: 'x', site: 'hack', extra: 1 })
  assert.equal(s.kind, DEFAULT_STATE.kind)
  assert.deepEqual(s.stops, [{ color: '#ff0000', at: 100 }, { color: '#00ff00', at: 0, x: 100, y: 10 }])
  assert.equal(s.grain, 0.3)
  assert.equal(s.duration, DEFAULT_STATE.duration)
  assert.equal(s.site, 'vazio')
  assert.ok(!('extra' in s))
  assert.deepEqual(sanitizeState(null).stops, DEFAULT_STATE.stops)
  assert.equal(sanitizeState({ kind: 'shader', stops: Array.from({ length: 6 }, () => ({ color: '#000000', at: 0 })) }).stops.length, 4)
})

test('a configuração em JSON vai e volta, e arquivos ruins são recusados com a razão', () => {
  const s: StudioState = { ...DEFAULT_STATE, kind: 'conic', angle: 77, motion: 'rotate' }
  const back = parseConfig(exportConfig(s))
  assert.ok(back.ok && back.state.angle === 77 && back.state.kind === 'conic')
  assert.ok(parseConfig(JSON.stringify(s)).ok, 'aceita o estado sem o envelope')
  const bad = parseConfig('{')
  assert.ok(!bad.ok && /JSON/.test(bad.error))
  const nope = parseConfig('{"a":1}')
  assert.ok(!nope.ok && /configuração/.test(nope.error))
})

test('a paleta aleatória tem o número de cores pedido, em hexadecimal e em ordem', () => {
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const stops = randomStops(4, rand)
  assert.equal(stops.length, 4)
  assert.ok(stops.every((st) => /^#[0-9a-f]{6}$/.test(st.color)))
  assert.deepEqual(stops.map((st) => st.at), [0, 33, 67, 100])
})

test('as predefinições são válidas: sanitizar não muda nada e cada tipo aparece', () => {
  for (const p of PRESETS) {
    const full = { ...DEFAULT_STATE, ...p.state }
    assert.deepEqual(sanitizeState(full).stops.map((x) => x.color), full.stops.map((x) => x.color), p.name)
  }
  for (const k of KINDS) assert.ok(PRESETS.some((p) => p.state.kind === k.id), k.id)
  assert.ok(PRESETS.length >= 16)
})

test('o padrão e as predefinições revisadas em 12/2026 passam em AA com o texto escolhido', () => {
  const revised = ['Duna', 'Opala', 'Floresta', 'Plasma']
  assert.ok(worstContrast(DEFAULT_STATE) >= 4.5, 'padrão')
  for (const name of revised) {
    const p = PRESETS.find((x) => x.name === name)
    assert.ok(p, name)
    assert.ok(worstContrast({ ...DEFAULT_STATE, ...p.state }) >= 4.5, name)
  }
  assert.ok(!PRESETS.some((p) => p.name === 'Neon' || p.name === 'Prisma'), 'Neon e Prisma saíram')
})
