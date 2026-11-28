/// <reference types="node" />
/**
 * ADR 0023: the old "families" are gone; their links lead to the list of a category.
 * An id that is a piece again, or a category that does not exist, would break that.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { animationCategories } from '../../catalog/categories'
import { retiredFamilyCategory } from './retired-ids'

const index = JSON.parse(readFileSync(join(process.cwd(), 'src/catalog/catalog-index.json'), 'utf8')) as { animations: { id: string }[] }
const RETIRED = ['entrance-exit', 'hover-effects', 'click-effects', 'menu-effects', 'loading-transition', 'text-effects', 'scroll-effects', 'depth-effects', 'ambient-effects']

test('every retired family leads to an existing category', () => {
  for (const id of RETIRED) {
    const category = retiredFamilyCategory(id)
    assert.ok(category && animationCategories.some((c) => c.id === category), `${id} -> ${category}`)
  }
})

test('no retired id is a piece of the catalogue again', () => {
  for (const id of RETIRED) assert.ok(!index.animations.some((a) => a.id === id), id)
})

test('ids that were never families do not redirect', () => {
  for (const id of ['fade-up', 'nope', 'constructor', 'toString']) assert.equal(retiredFamilyCategory(id), undefined, id)
})
