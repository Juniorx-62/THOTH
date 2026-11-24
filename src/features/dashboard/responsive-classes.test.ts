import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

// Regressão F10-01 e F10-02 (auditoria integral, Playwright): ver docs/audits/auditoria-integral/frentes/F10-F11-thoth-telas.md
const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

describe('classes de responsividade e alvo de toque', () => {
  it('Como funciona: a grade tem coluna única com minmax(0,1fr) no celular (sem estourar 360 px)', () => {
    assert.ok(read('./HowItWorks.tsx').includes('grid grid-cols-1 gap-4 lg:grid-cols-3'))
  })
  it('Inspirações: a etiqueta clicável tem pelo menos 24 px de altura (WCAG 2.5.8)', () => {
    const src = read('../inspiration/ReferenceCard.tsx')
    assert.ok(src.includes('inline-flex h-6 max-w-40'))
    assert.ok(!src.includes('inline-flex h-5 max-w-40'))
  })
})
