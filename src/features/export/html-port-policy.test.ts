/// <reference types="node" />
/**
 * HTML nativo dos componentes (html-port-policy.ts, html-ports.ts e os portes em
 * src/catalog/components/<id>/html.ts): npm test.
 * Confere a descoberta (o mesmo padrão que o import.meta.glob usa, lido do próprio arquivo),
 * a ordem dos caminhos, a fila derivada dos portes e o contrato de cada porte: devolve marcação
 * com atributo data-, CSS só com os tokens de cor do THOTH e movimento reduzido, e JS que compila.
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { test } from 'node:test'
import { COMPONENT_TIMING, htmlPlan, nativeQueue, portIdFromPath, portIdsFromPaths } from './html-port-policy'
import { componentStaticPolicy } from './static-policy'
import { componentToKit } from './counterparts'
import type { VanillaPort } from '~/catalog/types'

const root = process.cwd()
const componentsDir = join(root, 'src/catalog/components')
/** O que o import.meta.glob acha: as pastas de components/ com um html.ts. */
const portPaths = readdirSync(componentsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(componentsDir, d.name, 'html.ts')))
  .map((d) => `../../catalog/components/${d.name}/html.ts`)
const ported = portIdsFromPaths(portPaths)
const index = JSON.parse(readFileSync(join(root, 'src/catalog/catalog-index.json'), 'utf8')) as { components: Array<{ id: string }> }
const componentIds = new Set(index.components.map((c) => c.id))

test('o glob de html-ports.ts usa o padrão components/<id>/html.ts', () => {
  const source = readFileSync(join(root, 'src/features/export/html-ports.ts'), 'utf8')
  assert.match(source, /import\.meta\.glob<[^>]+>\('\.\.\/\.\.\/catalog\/components\/\*\/html\.ts'\)/)
})

test('portIdFromPath tira o id da pasta, com barras de qualquer sistema', () => {
  assert.equal(portIdFromPath('../../catalog/components/copy-button/html.ts'), 'copy-button')
  assert.equal(portIdFromPath('C:\\THOTH\\src\\catalog\\components\\rating\\html.ts'), 'rating')
  assert.equal(portIdFromPath('../../catalog/components/rating/Rating.tsx'), undefined)
  assert.equal(portIdFromPath('../../catalog/components/rating/html.test.ts'), undefined)
})

test('cada porte tem o nome de um componente do catálogo', () => {
  assert.ok(ported.size > 0, 'nenhum porte encontrado')
  for (const id of ported) assert.ok(componentIds.has(id), `components/${id}/html.ts não corresponde a nenhum componente (o nome da pasta é o id)`)
})

test('htmlPlan: porte > equivalente > estático > fila > nada', () => {
  const policy = { a: { mode: 'native', reason: '' }, b: { mode: 'static', reason: '' }, c: { mode: 'native', reason: '' } } as const
  const input = { ported: new Set(['a', 'k']), counterparts: { k: { kit: 'x' } }, policy }
  assert.equal(htmlPlan('a', input), 'port')
  assert.equal(htmlPlan('k', input), 'port')
  assert.equal(htmlPlan('b', input), 'static')
  assert.equal(htmlPlan('c', input), 'queue')
  assert.equal(htmlPlan('z', input), 'none')
  assert.equal(htmlPlan('k', { ...input, ported: new Set() }), 'counterpart')
})

test('a fila de HTML nativo deixa de listar quem ganhou porte, sem editar static-policy.ts', () => {
  const queue = nativeQueue(componentStaticPolicy, ported)
  for (const id of ported) {
    assert.ok(!queue.includes(id), `${id} tem porte e continua na fila`)
    assert.equal(htmlPlan(id, { ported, counterparts: componentToKit, policy: componentStaticPolicy }), 'port')
  }
  const native = Object.values(componentStaticPolicy).filter((p) => p.mode === 'native').length
  const portedNative = [...ported].filter((id) => componentStaticPolicy[id]?.mode === 'native').length
  assert.equal(queue.length, native - portedNative)
})

for (const id of [...ported].sort()) {
  test(`porte ${id}: marcação, CSS com tokens e movimento reduzido, JS que compila`, async () => {
    const mod = (await import(pathToFileURL(join(componentsDir, id, 'html.ts')).href)) as { default: VanillaPort }
    assert.equal(typeof mod.default, 'function', 'html.ts precisa de export default com a função do porte')
    const out = mod.default({ ...COMPONENT_TIMING }, COMPONENT_TIMING)
    assert.match(out.html, /\sdata-[a-z-]+/, 'a marcação precisa de um atributo data- para o script achar a peça')
    assert.doesNotMatch(out.html, /<script|style="[^"]*#[0-9a-f]{3}/i)
    const css = out.css.replace(/\/\*[\s\S]*?\*\//g, '')
    assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, 'cores só pelos tokens --color-* (sem hexadecimal)')
    assert.doesNotMatch(css, /\brgba?\(/, 'cores só pelos tokens --color-* (sem rgb())')
    assert.match(css, /var\(--color-/, 'o CSS usa os tokens de cor do THOTH')
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, 'o CSS respeita prefers-reduced-motion')
    assert.doesNotThrow(() => new Function(out.js), 'o JavaScript precisa compilar')
    assert.match(out.js, /^\/\/ .+\n\(\(\) => \{/, 'o JavaScript começa com um comentário e fica num escopo próprio (vários portes na mesma página)')
    assert.match(out.js, /querySelectorAll\('\[data-/, 'o JavaScript liga cada exemplar pelo atributo data-')
  })
}
