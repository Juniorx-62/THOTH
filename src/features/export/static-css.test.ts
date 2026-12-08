/// <reference types="node" />
/**
 * O CSS estático repartido (static-css.ts) e a política dos componentes (static-policy.ts): npm test.
 * Confere que todo JSON de static/ monta um CSS completo com a _base.css atual e que só os
 * componentes liberados pela política têm JSON.
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { assembleCss, baseRefs, cssBlocks, splitCss } from './static-css'
import { componentStaticPolicy } from './static-policy'

const dir = join(process.cwd(), 'src/features/export/static')
const base = readFileSync(join(dir, '_base.css'), 'utf8')
const snapshots = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ file: f, snap: JSON.parse(readFileSync(join(dir, f), 'utf8')) as { kind: string; id: string; css: string } }))
const sorted = (css: string) => css.split('\n').sort().join('\n')

test('repartir e montar devolve o mesmo CSS (as variáveis da camada theme podem mudar de ordem)', () => {
  const sample = `/*! cabeçalho */\n@layer theme, base;\n@layer theme {\n  :root, :host {\n    --a: 1;\n    --b: 2;\n  }\n}\n@layer base {\n  * { margin: 0; }\n}\n`
  const full = `/*! cabeçalho */\n@layer theme, base;\n@layer theme {\n  :root, :host {\n    --a: 1;\n    --x: 9;\n    --b: 2;\n  }\n}\n@layer base {\n  * { margin: 0; }\n}\n@layer utilities {\n  .content-\\[\\'\\{\\'\\] { content: '{'; }\n}\n`
  const own = splitCss(full, sample)
  assert.ok(own.length < full.length)
  assert.ok(!own.includes('margin: 0'))
  assert.equal(sorted(assembleCss(own, sample)), sorted(full))
  assert.equal(cssBlocks(full).length, 5)
})

test('uma marca que a base não tem mais falha com mensagem, em vez de entregar CSS pela metade', () => {
  assert.throws(() => assembleCss('/*@base:deadbeef*/', base), /capture|Gere a peça de novo/)
})

test('todo JSON estático monta com a _base.css atual', () => {
  assert.ok(snapshots.length > 0)
  for (const { file, snap } of snapshots) {
    const css = assembleCss(snap.css, base)
    assert.ok(!css.includes('/*@base'), `${file}: sobrou marca`)
    assert.ok(css.includes('@layer base') && css.includes("[data-theme='light']"), `${file}: o CSS montado não tem a base e os tokens`)
    assert.ok(baseRefs(snap.css).length > 0, `${file}: o CSS não foi repartido (rode npm run export:static -- --rebase)`)
  }
})

test('só os componentes liberados pela política têm estático', () => {
  for (const { file, snap } of snapshots.filter((s) => s.snap.kind === 'component')) {
    assert.equal(componentStaticPolicy[snap.id]?.mode, 'static', `${file}: a política não libera o estático deste componente`)
  }
})
