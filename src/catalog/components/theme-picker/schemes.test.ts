import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contrastRatio } from '~/lib/color'
import { schemes } from './schemes'

test('os esquemas de exemplo passam no contraste AA', () => {
  for (const s of schemes) {
    const c = s.colors as Record<string, string>
    for (const [a, b, min] of [['text', 'background', 4.5], ['text', 'card', 4.5], ['muted', 'background', 4.5], ['muted', 'card', 4.5], ['accent', 'card', 3], ['select', 'sidebar', 3]] as const) {
      const ratio = contrastRatio(c[a]!, c[b]!)
      assert.ok(ratio >= min, `${s.label}: ${a} sobre ${b} = ${ratio.toFixed(2)} < ${min}`)
    }
  }
})

test('os esquemas têm valores únicos e cobrem os dois temas', () => {
  assert.equal(new Set(schemes.map((s) => s.value)).size, schemes.length)
  assert.ok(schemes.some((s) => s.theme === 'dark') && schemes.some((s) => s.theme === 'light'))
})
