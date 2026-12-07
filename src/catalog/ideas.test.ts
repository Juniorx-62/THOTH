/// <reference types="node" />
/**
 * "Ideias para…" (ideas.ts) on Node: every piece it cites exists in the catalogue, with the right kind.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ideaTopics } from './ideas'

const index = JSON.parse(readFileSync(new URL('./catalog-index.json', import.meta.url), 'utf8'))
const kit = JSON.parse(readFileSync(new URL('./kit/items.json', import.meta.url), 'utf8'))
const ids: Record<string, Set<string>> = {
  component: new Set(index.components.map((c: { id: string }) => c.id)),
  animation: new Set(index.animations.map((c: { id: string }) => c.id)),
  layout: new Set(index.layouts.map((c: { id: string }) => c.id)),
  kit: new Set(kit.map((k: { id: string }) => k.id)),
}

test('toda peça citada em "Ideias para…" existe no catálogo, com o tipo certo', () => {
  const missing = ideaTopics.flatMap((t) => t.variations.filter((v) => !ids[v.kind].has(v.id)).map((v) => `${t.id}: ${v.kind}:${v.id}`))
  assert.deepEqual(missing, [])
})

test('tópicos com id único, pelo menos 4 variações e sem travessão', () => {
  assert.equal(new Set(ideaTopics.map((t) => t.id)).size, ideaTopics.length)
  for (const t of ideaTopics) {
    assert.ok(t.variations.length >= 4, t.id)
    assert.doesNotMatch(JSON.stringify(t), /—/, t.id)
  }
})
