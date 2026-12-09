/// <reference types="node" />
/**
 * Indentação do HTML estático (format-html.ts): npm test.
 * Confere um caso pequeno e, em todas as capturas de static/, que nada além de espaço em branco
 * junto das tags muda (o formatador só o põe ou tira em blocos e contêineres flex ou grid, onde não aparece) (fora os escapes dos atributos, que voltam a ser > e &).
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { formatHtml } from './format-html'

test('indenta blocos e mantém juntos os elementos em linha', () => {
  const html = '<div class="p-4"><p>Olá, <strong>Ana</strong>!</p><div class="flex gap-2"><button type="button">Um</button><button type="button">Dois</button></div><span>a</span> <span>b</span></div>'
  const long = formatHtml(html.replace('p-4', 'p-4 '.repeat(30).trim()))
  assert.equal(
    long.split('\n').slice(1).join('\n'),
    ['  <p>Olá, <strong>Ana</strong>!</p>', '  <div class="flex gap-2"><button type="button">Um</button><button type="button">Dois</button></div>', '  <span>a</span> <span>b</span>', '</div>'].join('\n'),
  )
  assert.equal(formatHtml('<div class="[&amp;&gt;*]:m-0 a&amp;b">x</div>'), '<div class="[&>*]:m-0 a&b">x</div>')
  assert.equal(formatHtml('<p title="&amp;amp;">x</p>'), '<p title="&amp;amp;">x</p>')
})

const squash = (s: string) => s.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;(?!#?\w+;)/g, '&').replace(/\s*([<>])\s*/g, '$1').replace(/\s+/g, ' ')

test('as capturas estáticas só ganham espaço entre tags', () => {
  const dir = join(import.meta.dirname, 'static')
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
  assert.ok(files.length > 10)
  for (const f of files) {
    const { html } = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { html: string }
    const out = formatHtml(html)
    assert.equal(squash(out), squash(html), f)
    assert.ok(out.split('\n').length > 1 || html.length < 100, `${f}: continuou numa linha só`)
  }
})
