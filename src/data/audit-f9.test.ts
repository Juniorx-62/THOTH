/// <reference types="node" />
/**
 * Regressões da F9: dados guardados ou restaurados que vêm de fora (corrompidos,
 * à mão ou de um arquivo de backup) não podem chegar à tela como estão.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'

Object.assign(globalThis, { window: {} })
const { referencesStore } = await import('./stores/references')
const { settingsStore, defaultSettings } = await import('./stores/settings')
const { createLocalStorageDriver } = await import('./persistence/fallbacks')
const { createBrandTokenSet, isTokenSet, tokenSetToCss, tokenSetToJson } = await import('./models/token-set')
const { contrastRatio, contrastGrade } = await import('../lib/color')

const ref = (over: Record<string, unknown>) => ({ id: 'r1', title: 'T', url: 'https://example.com', tags: [], category: 'c', description: '', notes: '', createdAt: '', updatedAt: '', ...over })

test('referência com endereço que não é http(s) é descartada ao ler dados de fora', () => {
  const out = referencesStore.accept({ items: [ref({}), ref({ id: 'r2', url: 'javascript:alert(1)' }), ref({ id: 'r3', url: 'data:text/html,x' })] }, 4)
  assert.deepEqual(out?.items.map((r) => r.id), ['r1'])
})

test('imagem por endereço só vale se for http(s); data: e javascript: são removidos', () => {
  const out = referencesStore.accept({ items: [ref({ image: { kind: 'url', src: 'javascript:alert(1)' } }), ref({ id: 'r2', image: { kind: 'url', src: 'https://a.com/x.png' } })] }, 4)
  assert.equal(out?.items[0].image, undefined)
  assert.deepEqual(out?.items[1].image, { kind: 'url', src: 'https://a.com/x.png' })
})

test('lista salva numa versão antiga recebe só as referências que ainda não viu, uma vez', () => {
  const ids = (v: number) => referencesStore.accept({ items: [ref({ id: 'minha' })] }, v)?.items.map((r) => r.id) ?? []
  const v1 = ids(1)
  const v3 = ids(3)
  assert.ok(v1.includes('minha') && v1.includes('seed-three-examples') && v1.includes('seed-lucide') && v1.includes('seed-open-design'), 'da versão 1 vêm todas as levas')
  assert.ok(v3.includes('seed-open-design') && !v3.includes('seed-lucide'), 'da versão 3 vem só a quarta leva')
  assert.equal(new Set(v1).size, v1.length, 'sem repetição')
  assert.deepEqual(ids(4), ['minha'], 'na versão atual nada é acrescentado')
})

test('configurações com valores inválidos voltam ao padrão, campo a campo', () => {
  const out = settingsStore.accept({ theme: 'banana', motion: 3, codeWrap: 'sim', previewBackground: 'grid', sidebarCollapsed: true, inspirationView: {} }, 2)
  assert.equal(out?.theme, defaultSettings.theme)
  assert.equal(out?.motion, defaultSettings.motion)
  assert.equal(out?.codeWrap, defaultSettings.codeWrap)
  assert.equal(out?.inspirationView, defaultSettings.inspirationView)
  assert.equal(out?.sidebarCollapsed, true)
  // Saved before the setting existed: explanations stay on (the default for whoever is starting).
  assert.equal(out?.explanations, true)
  assert.equal(settingsStore.accept({ explanations: false }, 2)?.explanations, false)
  assert.equal(settingsStore.accept([], 2), undefined)
})

test('driver localStorage: JSON corrompido vale como "sem dado", não como erro', async () => {
  const mem = new Map<string, string>([['thoth:x', '{"v":1,']])
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), get length() { return mem.size } } as unknown as Storage
  const d = createLocalStorageDriver(storage)
  assert.equal(await d.get('x'), undefined)
})

test('conjunto de tokens da marca: valida, exporta CSS e JSON coerentes', () => {
  const set = createBrandTokenSet()
  assert.ok(isTokenSet(set))
  const css = tokenSetToCss(set)
  assert.match(css, /--color-/)
  assert.match(css, /\[data-theme='light'\]/)
  const json = JSON.parse(tokenSetToJson(set))
  assert.ok(isTokenSet(json))
  assert.ok(!('id' in json))
  const bad = structuredClone(set)
  bad.colors.dark.fg = 'red'
  assert.ok(!isTokenSet(bad as unknown))
  bad.colors.dark.fg = set.colors.dark.fg
  bad.radius.md = -1
  assert.ok(!isTokenSet(bad as unknown))
})

test('contraste WCAG: valores de referência', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF').toFixed(2), '21.00')
  assert.equal(contrastGrade(4.5), 'AA')
  assert.equal(contrastGrade(4.49), 'AA Large')
  assert.equal(contrastGrade(2.99), 'Fail')
  // 777 sobre branco: 4,48:1, o clássico que falha por pouco.
  assert.ok(contrastRatio('#777777', '#FFFFFF') < 4.5)
  assert.ok(contrastRatio('#767676', '#FFFFFF') >= 4.5)
})
