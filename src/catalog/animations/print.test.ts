/// <reference types="node" />
/**
 * Values written as code (print.ts), and the transition the animations print: npm test.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { printTransition, printValue, raw } from './print'

test('valores viram literais de JavaScript', () => {
  assert.equal(printValue({ opacity: 0, y: 12, filter: 'blur(4px)' }), "{ opacity: 0, y: 12, filter: 'blur(4px)' }")
  assert.equal(printValue([0.16, 1, 0.3, 1]), '[0.16, 1, 0.3, 1]')
  assert.equal(printValue({ 'data-x': "it's", skip: undefined }), "{ 'data-x': 'it\\'s' }")
  assert.equal(printValue(raw('stagger(0.05)')), 'stagger(0.05)')
  assert.equal(printValue(0.1 + 0.2), '0.3')
  assert.equal(printValue(Infinity), 'Infinity')
})

test('transição como o código sempre mostrou', () => {
  assert.equal(printTransition({ duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0 }), '{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }')
  assert.equal(printTransition({ duration: 0.2, ease: 'linear', delay: 0.1 }), "{ duration: 0.2, ease: 'linear', delay: 0.1 }")
  assert.equal(printTransition({ type: 'spring', duration: 0.3, bounce: 0.3, delay: 0 }, 'repeat: Infinity'), "{ type: 'spring', duration: 0.3, bounce: 0.3, repeat: Infinity }")
})
