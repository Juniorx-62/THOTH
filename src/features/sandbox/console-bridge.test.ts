import assert from 'node:assert/strict'
import { test } from 'node:test'
import { consoleBridge } from './console-bridge'

type Msg = { __thoth: boolean; level: string; text: string }

/** Roda a ponte num "iframe" falso e devolve o que ela mandaria ao app. */
function run() {
  const sent: Msg[] = []
  const parent = { postMessage: (m: Msg) => sent.push(m) }
  const native = { calls: 0 }
  const noop = (..._args: unknown[]) => {}
  const fakeConsole = { log: (..._args: unknown[]) => void native.calls++, info: noop, warn: noop, error: noop, debug: noop }
  const timers: Array<() => void> = []
  const g = {
    parent,
    console: fakeConsole,
    window: {} as Record<string, unknown>,
    addEventListener() {},
    setTimeout: (fn: () => void) => (timers.push(fn), timers.length),
    Element: class {},
    document: {},
    requestAnimationFrame() {},
  }
  new Function(...Object.keys(g), consoleBridge)(...Object.values(g))
  return { sent, console: fakeConsole, timers, native }
}

test('mensagens normais passam todas, com o texto formatado', () => {
  const { sent, console: c } = run()
  c.log('oi', { a: 1 })
  c.error('falhou')
  assert.deepEqual(
    sent.map((m) => [m.level, m.text]),
    [['log', 'oi {\n  "a": 1\n}'], ['error', 'falhou']],
  )
})

test('inundação: sai no máximo o limite por janela, com resumo e as últimas omitidas', () => {
  const { sent, console: c, timers, native } = run()
  for (let i = 0; i < 100_000; i++) c.log('linha ' + i)
  assert.equal(native.calls, 200, 'as omitidas também não chegam ao console do navegador')
  assert.equal(sent.length, 200, 'só o limite da janela é enviado enquanto a inundação dura')
  assert.equal(timers.length, 1, 'um único timer agenda o resumo')
  timers[0]()
  const tail = sent.slice(200)
  assert.match(tail[0].text, /^99\.?800 mensagens foram omitidas|^99800 mensagens foram omitidas/)
  assert.equal(tail[0].level, 'system')
  assert.deepEqual(tail.slice(1).map((m) => m.text), ['linha 99995', 'linha 99996', 'linha 99997', 'linha 99998', 'linha 99999'])
})
