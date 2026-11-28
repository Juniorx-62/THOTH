import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_LAYOUT,
  MIN_PX,
  buildGrid,
  effectiveLayout,
  paneLimits,
  sanitizeLayout,
  withArrangement,
  type GridInput,
  type LayoutState,
} from './layout'

const desktop = { w: 1280, h: 700 }
const input = (layout: Partial<LayoutState>, rest: Partial<GridInput> = {}): GridInput => ({
  layout: { ...DEFAULT_LAYOUT, ...layout },
  wide: true,
  maximized: null,
  mobilePane: 'code',
  ...rest,
})

test('o padrão é o arranjo de antes: editor à esquerda, prévia em cima e console embaixo', () => {
  const g = buildGrid(input({}))
  assert.equal(g.areas, '"editor sepA preview" "editor sepA sepB" "editor sepA console"')
  assert.equal(g.columns, '50% 1px minmax(0,1fr)')
  assert.equal(g.rows, 'minmax(0,1fr) 1px 32%')
})

test('editor à direita espelha as colunas', () => {
  const g = buildGrid(input({ arrangement: 'editor-right', restoreTo: 'editor-right' }))
  assert.equal(g.areas, '"preview sepA editor" "sepB sepA editor" "console sepA editor"')
  assert.equal(g.columns, 'minmax(0,1fr) 1px 50%')
})

test('empilhado: editor em cima, e o console embaixo ou ao lado da prévia', () => {
  const bottom = buildGrid(input({ arrangement: 'stacked', restoreTo: 'stacked' }))
  assert.equal(bottom.areas, '"editor" "sepA" "preview" "sepB" "console"')
  assert.equal(bottom.rows, '50% 1px minmax(0,1fr) 1px 32%')
  const side = buildGrid(input({ arrangement: 'stacked', restoreTo: 'stacked', consolePlacement: 'side', consoleSize: 40 }))
  assert.equal(side.areas, '"editor editor editor" "sepA sepA sepA" "preview sepB console"')
  assert.equal(side.columns, 'minmax(0,1fr) 1px 40%')
})

test('console ao lado, e console escondido tira o console e o divisor', () => {
  const side = buildGrid(input({ consolePlacement: 'side' }))
  assert.equal(side.areas, '"editor sepA preview sepB console"')
  const closed = buildGrid(input({ consoleOpen: false }))
  assert.equal(closed.areas, '"editor sepA preview"')
  assert.ok(!closed.visible.has('console') && !closed.visible.has('sepB'))
})

test('prévia em foco: o editor vira uma faixa e o divisor some', () => {
  const g = buildGrid(input({ arrangement: 'preview-focus' }))
  assert.equal(g.columns, '2.25rem 0px minmax(0,1fr)')
  assert.ok(g.visible.has('rail') && !g.visible.has('editor') && !g.visible.has('sepA'))
})

test('maximizar mostra só aquele painel, em qualquer arranjo', () => {
  for (const pane of ['editor', 'preview', 'console'] as const) {
    const g = buildGrid(input({}, { maximized: pane }))
    assert.equal(g.areas, `"${pane}"`)
    assert.deepEqual([...g.visible], [pane])
  }
})

test('celular: uma aba de cada vez, console com altura ajustável embaixo da prévia', () => {
  const code = buildGrid(input({}, { wide: false, mobilePane: 'code' }))
  assert.deepEqual([...code.visible], ['editor'])
  const preview = buildGrid(input({ consoleSize: 30 }, { wide: false, mobilePane: 'preview' }))
  assert.equal(preview.areas, '"preview" "sepB" "console"')
  assert.equal(preview.rows, 'minmax(0,1fr) 1px 30%')
  const closed = buildGrid(input({ consoleOpen: false }, { wide: false, mobilePane: 'preview' }))
  assert.deepEqual([...closed.visible], ['preview'])
})

test('os limites impedem que um painel suma e preservam o mínimo da prévia', () => {
  const l = DEFAULT_LAYOUT
  const e = paneLimits('editor', l, desktop, true)
  assert.ok(Math.abs(e.min - (MIN_PX.editor.x / desktop.w) * 100) < 0.01)
  assert.ok(e.max <= 100 - (MIN_PX.preview.x / desktop.w) * 100)
  const c = paneLimits('console', l, desktop, true)
  assert.ok(c.min * (desktop.h / 100) >= MIN_PX.console.y - 0.5)
  assert.ok(c.max <= 100 - (MIN_PX.preview.y / desktop.h) * 100)
})

test('empilhado com console embaixo: editor e console dividem a altura sem esmagar a prévia', () => {
  const l: LayoutState = { ...DEFAULT_LAYOUT, arrangement: 'stacked', restoreTo: 'stacked', editorSize: 60, consoleSize: 30 }
  const e = paneLimits('editor', l, desktop, true)
  assert.ok(e.max <= 100 - 30 - (MIN_PX.preview.y / desktop.h) * 100 + 0.001)
})

test('janela pequena: tamanhos guardados são puxados para dentro dos limites', () => {
  const l: LayoutState = { ...DEFAULT_LAYOUT, editorSize: 90, consoleSize: 5 }
  const e = effectiveLayout(l, { w: 800, h: 600 }, true)
  assert.ok(e.editorSize < 90)
  assert.ok(e.consoleSize >= (MIN_PX.console.y / 600) * 100 - 0.01)
  // Sem medida ainda, nada muda.
  assert.deepEqual(effectiveLayout(l, { w: 0, h: 0 }, true), l)
})

test('a prévia em foco lembra de onde o editor veio', () => {
  const a = withArrangement(DEFAULT_LAYOUT, 'stacked')
  const b = withArrangement(a, 'preview-focus')
  assert.equal(b.restoreTo, 'stacked')
  assert.equal(withArrangement(b, 'editor-right').restoreTo, 'editor-right')
})

test('sanitizeLayout aceita o que é válido e troca o resto pelo padrão', () => {
  assert.deepEqual(sanitizeLayout(null), DEFAULT_LAYOUT)
  assert.deepEqual(sanitizeLayout('x'), DEFAULT_LAYOUT)
  const ok = sanitizeLayout({ arrangement: 'stacked', restoreTo: 'stacked', consoleOpen: false, consolePlacement: 'side', editorSize: 35, consoleSize: 40 })
  assert.deepEqual(ok, { arrangement: 'stacked', restoreTo: 'stacked', consoleOpen: false, consolePlacement: 'side', editorSize: 35, consoleSize: 40 })
  const bad = sanitizeLayout({ arrangement: 'diagonal', restoreTo: 'preview-focus', consoleOpen: 'sim', consolePlacement: 'topo', editorSize: NaN, consoleSize: 9999 })
  assert.equal(bad.arrangement, 'editor-left')
  assert.equal(bad.restoreTo, 'editor-left')
  assert.equal(bad.consoleOpen, true)
  assert.equal(bad.consolePlacement, 'bottom')
  assert.equal(bad.editorSize, 50)
  assert.equal(bad.consoleSize, 90)
})
