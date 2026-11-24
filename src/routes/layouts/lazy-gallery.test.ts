import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

// Regressão F14-03 (auditoria integral, Lighthouse): a galeria montava as 56 telas ao vivo de uma vez
// (TBT de 4,0 s no celular, build de produção). Ver docs/audits/auditoria-integral/frentes/F14-desempenho.md
const src = readFileSync(new URL('./index.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n')

describe('galeria de Modelos de tela', () => {
  it('monta cada tela perto da viewport (LazyMount) e só as primeiras de imediato', () => {
    assert.ok(src.includes("import { LazyMount } from '~/components/preview/LazyMount'"))
    assert.match(src, /<LazyMount eager=\{i < EAGER_CARDS\}/)
    assert.match(src, /const EAGER_CARDS = [1-9]\b/)
  })
  it('a caixa reserva o tamanho da moldura (sem salto de layout) e a moldura fica dentro do LazyMount', () => {
    const box = src.indexOf('<LazyMount')
    const frame = src.indexOf('<LayoutFrame')
    const close = src.indexOf('</LazyMount>')
    assert.ok(box > 0 && box < frame && frame < close)
    assert.ok(src.slice(box, frame).includes('aspect-[375/480] max-h-[480px] w-full sm:aspect-[2/1] sm:max-h-[640px]'))
  })
})
