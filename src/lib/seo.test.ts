import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NOT_FOUND_TITLE, isNotFoundPage, rootTitle } from './not-found-title'

test('F2-05: o título da aba no 404 tem nome próprio, com o nome do site', () => {
  assert.equal(NOT_FOUND_TITLE, 'Página não encontrada · THOTH')
  assert.ok(NOT_FOUND_TITLE.length <= 62)
})

test('F2-05: reconhece a página não encontrada na raiz ou em qualquer rota', () => {
  assert.equal(isNotFoundPage({ match: { status: 'notFound' } }), true)
  assert.equal(isNotFoundPage({ match: { status: 'success' }, matches: [{ status: 'success' }, { status: 'notFound' }] }), true)
  assert.equal(isNotFoundPage({ match: { status: 'success' }, matches: [{ status: 'success' }] }), false)
  // URL desconhecida: a raiz fica com status 'success' e a marca interna _notFound (medido no servidor)
  assert.equal(isNotFoundPage({ match: { status: 'success', _notFound: true }, matches: [{ status: 'success', _notFound: true }] }), true)
  assert.equal(isNotFoundPage({}), false)
})

test('F2-05: páginas normais mantêm o título do site', () => {
  assert.equal(rootTitle({ match: { status: 'success' } }, 'THOTH · X'), 'THOTH · X')
  assert.equal(rootTitle({ match: { status: 'notFound' } }, 'THOTH · X'), NOT_FOUND_TITLE)
})
