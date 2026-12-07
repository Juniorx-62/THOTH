import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isSegmentSet, segmentTokenSets } from './segment-themes'
import { contrastRatio } from '~/lib/color'

/**
 * Os mesmos pares que scripts/check-contrast.mjs confere na identidade, mais a borda de campo
 * (border-strong) e o texto discreto sobre o cartão elevado: toda marca da prévia passa em AA.
 */
const pairs: Array<[string, string, number]> = [
  ['fg', 'background', 4.5], ['fg', 'surface', 4.5], ['fg-muted', 'surface', 4.5], ['fg-muted', 'background', 4.5],
  ['fg-subtle', 'surface', 4.5], ['fg-subtle', 'background', 4.5], ['fg-subtle', 'surface-elevated', 4.5],
  ['primary-fg', 'primary', 4.5], ['primary-fg', 'primary-hover', 4.5],
  ['primary-emphasis', 'background', 4.5], ['primary-emphasis', 'surface', 4.5], ['accent-fg', 'accent', 4.5],
  ['ring', 'background', 3], ['border-strong', 'background', 3],
  ['success', 'surface', 3], ['warning', 'surface', 3], ['error', 'surface', 3], ['info', 'surface', 3],
]
const accentText = { light: [['accent', 'background', 4.5], ['accent', 'surface', 4.5]], dark: [['accent', 'background', 4.5]] } as const

test('toda marca por segmento passa no contraste AA nos dois temas', () => {
  const sets = segmentTokenSets()
  assert.ok(sets.length >= 6)
  for (const set of sets) {
    for (const theme of ['dark', 'light'] as const) {
      const c = set.colors[theme] as Record<string, string>
      for (const [a, b, min] of [...pairs, ...accentText[theme]]) {
        const ratio = contrastRatio(c[a]!, c[b]!)
        assert.ok(ratio >= min, `${set.name} (${theme}): ${a} sobre ${b} = ${ratio.toFixed(2)} < ${min}`)
      }
    }
  }
})

test('as marcas por segmento têm id, nome e descrição próprios', () => {
  const sets = segmentTokenSets()
  assert.equal(new Set(sets.map((s) => s.id)).size, sets.length)
  for (const s of sets) {
    assert.ok(s.id.startsWith('segmento-') && isSegmentSet(s.id), s.id)
    assert.ok(s.name && s.description, s.id)
  }
  assert.equal(isSegmentSet('thoth'), false)
})
