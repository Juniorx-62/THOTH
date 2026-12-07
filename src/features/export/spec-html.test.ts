/// <reference types="node" />
/**
 * fromSpec → CSS (spec-html.ts) on Node: npm test.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cssTiming, frameCss, keyframesCss, specToCss } from './spec-html'

test('curva de Bézier e atraso viram tempo em CSS', () => {
  assert.deepEqual(cssTiming({ duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.1 }), { duration: 420, delay: 100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
  assert.equal(cssTiming({ duration: 0.2, ease: 'linear' }).easing, 'linear')
  assert.equal(cssTiming({ duration: 0.2, ease: 'easeOut' }).easing, 'ease-out')
})

test('mola vira linear() calculada pelo Motion, que passa de 1 e volta', () => {
  const t = cssTiming({ type: 'spring', duration: 0.42, bounce: 0.2 })
  assert.match(t.easing, /^linear\(0, .*, 1\)$/)
  const points = t.easing.slice(7, -1).split(', ').map(Number)
  assert.ok(points.length > 20, 'amostras a cada 10 ms')
  assert.ok(Math.max(...points) > 1, 'a mola com elasticidade passa do destino')
  assert.ok(t.duration >= 400 && t.duration <= 700, `duração plausível (${t.duration} ms)`)
  // Sem elasticidade, a curva não passa do destino.
  const flat = cssTiming({ type: 'spring', duration: 0.3, bounce: 0 }).easing.slice(7, -1).split(', ').map(Number)
  assert.ok(Math.max(...flat) <= 1.0001)
})

test('valores do Motion viram declarações CSS, com os transforms juntos', () => {
  assert.deepEqual(frameCss({ opacity: 0, y: 12 }), ['transform: translateY(12px);', 'opacity: 0;'])
  assert.deepEqual(frameCss({ scale: 0.94, x: -8, filter: 'blur(4px)' }), ['transform: translateX(-8px) scale(0.94);', 'filter: blur(4px);'])
  assert.deepEqual(frameCss({ rotate: 90 }), ['transform: rotate(90deg);'])
})

test('quadros-chave de dois e de três pontos', () => {
  assert.equal(keyframesCss('a', { opacity: [0, 1], y: [12, 0] }), '@keyframes a {\n  0% { transform: translateY(12px); opacity: 0; }\n  100% { transform: translateY(0px); opacity: 1; }\n}')
  const three = keyframesCss('b', { scale: [1, 1.2, 1] })
  assert.match(three, /50% \{ transform: scale\(1\.2\); \}/)
  assert.match(keyframesCss('c', { scale: [1, 1.2, 1] }, [0, 0.3, 1]), /30% \{/)
})

test('entrada, passar o mouse, pressionar e o bloco de movimento reduzido', () => {
  const entrance = specToCss({ keyframes: { opacity: [0, 1], y: [12, 0] }, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0 } }, 'fade-up')
  assert.match(entrance, /@keyframes fade-up-entrada/)
  assert.match(entrance, /animation: fade-up-entrada 420ms cubic-bezier\(0\.16, 1, 0\.3, 1\) 0ms both;/)
  assert.match(entrance, /@media \(prefers-reduced-motion: reduce\) \{\n {2}\.fade-up \{\n {4}animation: none;\n {4}transition: none;/)

  const hover = specToCss({ whileHover: { y: -4, scale: 1.01 }, transition: { type: 'spring', duration: 0.3, bounce: 0.3 } }, 'lift', { hoverShadow: true })
  assert.match(hover, /\.lift:hover,\n\.lift:focus-visible \{\n {2}transform: translateY\(-4px\) scale\(1\.01\);/)
  assert.match(hover, /transition: transform \d+ms linear\(.*\), box-shadow \d+ms linear\(/)
  assert.doesNotMatch(hover, /@keyframes/)

  const press = specToCss({ tag: 'button', whileTap: { scale: 0.96 }, transition: { duration: 0.15, ease: 'easeOut' } }, 'press')
  assert.match(press, /\.press:active \{\n {2}transform: scale\(0\.96\);/)
  assert.match(press, /transition: transform 150ms ease-out;/)
})
