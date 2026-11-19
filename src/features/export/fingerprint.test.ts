/// <reference types="node" />
/**
 * The export fingerprint (fingerprint.ts) on Node: npm test.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LOADING_CODE } from '../../catalog/animations/definitions/code-defaults'
import { exportFingerprint } from './fingerprint'
import type { ExportFile, ExportImplementation } from './types'

const impl = (files: ExportFile[], extra: Partial<ExportImplementation> = {}): ExportImplementation => ({
  format: 'react',
  stack: 'React',
  relation: 'native',
  files,
  assets: [],
  dependencies: [],
  steps: [],
  portability: 'portable-deps',
  notes: [],
  slug: 'component-x',
  ...extra,
})

const source = (path: string, code: string, zip?: boolean): ExportFile => ({ path, code, role: 'source', ...(zip === false ? { zip } : {}) })

test('igual com CRLF e LF, e na ordem que for', () => {
  const lf = impl([source('src/a.tsx', 'export const a = 1\nexport const b = 2\n'), source('src/b.tsx', 'b\n')])
  const crlf = impl([source('src/b.tsx', 'b\r\n'), source('src/a.tsx', 'export const a = 1\r\nexport const b = 2\r\n')])
  assert.equal(exportFingerprint(lf), exportFingerprint(crlf))
})

test('muda quando o código, a portabilidade ou as mídias mudam', () => {
  const base = impl([source('src/a.tsx', 'a')])
  const fp = exportFingerprint(base)
  assert.notEqual(exportFingerprint(impl([source('src/a.tsx', 'b')])), fp)
  assert.notEqual(exportFingerprint(impl([source('src/a.tsx', 'a')], { portability: 'adaptable' })), fp)
  assert.notEqual(exportFingerprint(impl([source('src/a.tsx', 'a')], { assets: [{ path: 'public/x.webp', url: '/x.webp' }] })), fp)
})

test('ignora o que fica fora do projeto validado e os textos de ajuda', () => {
  const base = impl([source('src/a.tsx', 'a')])
  const withUsage = impl([source('src/usage.tsx', '<A outra="prop" />', false), source('src/a.tsx', 'a')], { notes: ['outra nota'], steps: ['outro passo'] })
  assert.equal(exportFingerprint(withUsage), exportFingerprint(base))
})

test('desconhecida enquanto o código ainda carrega', () => {
  assert.equal(exportFingerprint(impl([source('src/a.tsx', LOADING_CODE)])), null)
})
