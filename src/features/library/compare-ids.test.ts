/// <reference types="node" />
/** The ids of /compare: valid ones kept in order, unknown and extra ones named. npm test. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseCompareIds, quotedList, searchIds } from './compare-ids'

const known = new Set(['button', 'card', 'dialog', 'tabs'])
const exists = (id: string) => known.has(id)

test('keeps valid ids in order, without repeats, and names the unknown ones', () => {
  assert.deepEqual(parseCompareIds('button,lixo,button,card', exists, 3), { list: ['button', 'card'], unknown: ['lixo'], extra: [] })
})

test('names the valid ids past the limit', () => {
  assert.deepEqual(parseCompareIds('button,card,dialog,tabs', exists, 3), { list: ['button', 'card', 'dialog'], unknown: [], extra: ['tabs'] })
})

test('an empty or missing param compares nothing', () => {
  assert.deepEqual(parseCompareIds(undefined, exists, 3), { list: [], unknown: [], extra: [] })
  assert.deepEqual(parseCompareIds(',,', exists, 3), { list: [], unknown: [], extra: [] })
})

test('lists names the Brazilian way', () => {
  assert.equal(quotedList(['a']), '“a”')
  assert.equal(quotedList(['a', 'b']), '“a” e “b”')
  assert.equal(quotedList(['a', 'b', 'c']), '“a”, “b” e “c”')
})

test('reads every form of the search value, the repeated key included', () => {
  assert.equal(searchIds('button,card'), 'button,card')
  assert.equal(searchIds(7), '7')
  assert.equal(searchIds(['button', 'card']), 'button,card')
  assert.equal(searchIds(''), undefined)
  assert.equal(searchIds(undefined), undefined)
  assert.equal(searchIds([{}, null]), undefined)
})
