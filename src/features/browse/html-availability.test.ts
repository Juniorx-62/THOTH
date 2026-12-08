/// <reference types="node" />
/**
 * The "Versão em HTML" filter of the galleries: how each relation is grouped, and the generated map
 * (src/catalog/html-relations.json) generated from the export report. npm test.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { availabilityOf, htmlFacet, htmlOptions } from './html-availability'

// Read from disk: Node only imports JSON with an import attribute, which the app's bundler does not need.
const json = (path: string) => JSON.parse(readFileSync(join(process.cwd(), path), 'utf8'))

test('native, generated and counterpart are complete HTML; static stays apart; the rest is React only', () => {
  assert.equal(availabilityOf('native'), 'full')
  assert.equal(availabilityOf('generated'), 'full')
  assert.equal(availabilityOf('counterpart'), 'full')
  assert.equal(availabilityOf('static'), 'static')
  assert.equal(availabilityOf('wrapper'), 'none')
  assert.equal(availabilityOf(undefined), 'none')
})

test('the facet offers the three groups in the URL param "html"', () => {
  const facet = htmlFacet<string>(() => 'none')
  assert.equal(facet.param, 'html')
  assert.deepEqual(
    htmlOptions.map((o) => o.id),
    ['full', 'static', 'none'],
  )
  for (const o of htmlOptions) assert.ok(o.description && o.description.length > 20, `${o.id} sem descrição`)
})

test('with the items, the facet offers only the groups they have', () => {
  const facet = htmlFacet<'full' | 'none'>((x) => x, ['full', 'none', 'full'])
  assert.deepEqual(
    facet.options.map((o) => o.id),
    ['full', 'none'],
  )
})

// Not compared with report.json line by line: the GitHub workflow rewrites the report after a push, and the
// map follows at the next `npm run catalog:index` (check:catalog warns meanwhile).
test('the generated map holds the four kinds and only relations of the HTML format', () => {
  const map: Record<string, Record<string, string>> = json('src/catalog/html-relations.json')
  assert.deepEqual(Object.keys(map).sort(), ['animation', 'component', 'kit', 'layout'])
  const known = new Set(['native', 'generated', 'counterpart', 'static', 'wrapper'])
  for (const [kind, entries] of Object.entries(map)) for (const [id, relation] of Object.entries(entries)) assert.ok(known.has(relation), `${kind}:${id}: ${relation}`)
  // Every Orthos UI item is HTML by birth.
  const kit: { id: string }[] = json('src/catalog/kit/items.json')
  for (const { id } of kit) assert.equal(availabilityOf(map.kit[id]), 'full', `kit:${id}`)
})
