import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isReferenceLogo, monogram, resolveLogo, siteIconCandidates, siteName } from './logo'

const files = { 'seed-a': { ext: 'webp', plate: 'dark' }, 'seed-b': { ext: 'svg', plate: 'light' } } as const

test('siteName tira subdomínio e código de país', () => {
  assert.equal(siteName('https://docs.stripe.com/x'), 'Stripe')
  assert.equal(siteName('https://g1.globo.com.br'), 'Globo')
  assert.equal(siteName('http://127.0.0.1:3000'), '127.0.0.1')
})

test('monograma: letra maiúscula e cor estável por site', () => {
  assert.equal(monogram('https://linear.app').letter, 'L')
  assert.equal(monogram('https://www.linear.app').tone, monogram('https://linear.app').tone)
  assert.ok(monogram('https://x.dev').tone < 5)
})

test('resolveLogo: arquivo inicial, escolha da pessoa e monograma', () => {
  assert.deepEqual(resolveLogo({ id: 'seed-a', url: 'https://a.com' }, files), { kind: 'file', src: '/inspiration/logos/seed-a.webp', plate: 'dark' })
  assert.equal(resolveLogo({ id: 'seed-a', url: 'https://a.com', logo: { kind: 'monogram' } }, files).kind, 'monogram')
  assert.equal(resolveLogo({ id: 'ref-1', url: 'https://a.com' }, files).kind, 'monogram')
  assert.deepEqual(resolveLogo({ id: 'ref-1', url: 'https://a.com', logo: { kind: 'url', src: 'https://a.com/i.png' } }, files), { kind: 'url', src: 'https://a.com/i.png' })
})

test('logo guardada inválida (javascript:, sem src) é recusada', () => {
  assert.equal(isReferenceLogo({ kind: 'url', src: 'javascript:alert(1)' }), false)
  assert.equal(isReferenceLogo({ kind: 'url' }), false)
  assert.equal(isReferenceLogo({ kind: 'monogram' }), true)
  assert.equal(resolveLogo({ id: 'ref-2', url: 'https://a.com', logo: { kind: 'url', src: 'data:x' } }, files).kind, 'monogram')
})

test('ícones candidatos vêm da origem do site', () => {
  assert.deepEqual(siteIconCandidates('https://a.com/p/q'), ['https://a.com/apple-touch-icon.png', 'https://a.com/favicon.ico'])
  assert.deepEqual(siteIconCandidates('nada'), [])
})
