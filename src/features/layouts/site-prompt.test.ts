/// <reference types="node" />
/**
 * Prompt de modelo de site: seções, página indicada, imagens e nenhum resto de modelo (npm test).
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildSitePrompt, type PromptSite } from './site-prompt-build'

const base: PromptSite = {
  id: 'x',
  name: 'Casa · loja',
  segment: 'Comércio',
  description: 'Loja de objetos para casa.',
  direction: 'Papel claro e um acento terracota.',
  pages: ['Início'],
  sections: ['hero'],
  checklist: ['Preço à vista'],
  prompt: 'Construa a loja. Fundo #f3eee4 e acento #c2512b.',
  authored: true,
}
const section = () => ({ name: 'Abertura', description: 'Faixa de abertura.', grid: '12 colunas', structure: [{ name: 'Título', detail: 'h1 grande' }] })

test('site de uma página: seções do modelo, página indicada, cores, imagens e checklist', () => {
  const code = "const p = [{ foto: 'mar' }]\nconst src = `/fotos/lugares/${p.foto}.webp`\n<img src=\"/fotos/pessoas/ana.webp\" />"
  const t = buildSitePrompt(base, { code, section })
  for (const h of ['# Replicar o site', '## Objetivo', '## Páginas', '## Direção visual e de texto', '## Estrutura, textos e comportamento', '## Imagens usadas', '## Requisitos técnicos', '## Dependências', '## Antes de terminar']) assert.ok(t.includes(h), h)
  assert.ok(t.includes('Página tratada neste prompt: **Início**'))
  assert.ok(t.includes('`#f3eee4`') && t.includes('`#c2512b`'))
  assert.ok(t.includes('`/fotos/pessoas/ana.webp`'), 'caminho exato')
  assert.ok(t.includes('`/fotos/lugares/`') && t.includes('`mar.webp`'), 'pasta e nome de lista de dados')
  assert.ok(t.includes('- [ ] Preço à vista'))
})

test('site com várias páginas: só a aberta é detalhada e vem marcada', () => {
  const site = { ...base, authored: false, prompt: undefined, pages: ['Início', 'Preços'], sections: ['hero'] }
  const t = buildSitePrompt(site, { page: 'Preços', pageIds: ['hero', 'hero'], code: '', section })
  assert.ok(t.includes('Página tratada neste prompt: **Preços**'))
  assert.ok(t.includes('- Preços ← página deste prompt') && t.includes('- Início\n'))
  assert.ok(t.includes('## Seções, de cima para baixo') && t.includes('2. **Abertura**'))
  assert.ok(!t.includes('## Imagens usadas'))
})

test('sem placeholders, caminhos locais nem restos de modelo', () => {
  const t = buildSitePrompt(base, { code: '', section })
  assert.doesNotMatch(t, /undefined|\[object|NaN|TODO|XXX|\{\{|<seu|lorem ipsum(?!")/i)
  assert.doesNotMatch(t, /[A-Za-z]:\|\/Users\/|\/home\/|C:\/|\.claude/)
})
