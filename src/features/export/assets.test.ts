/// <reference types="node" />
/**
 * Detecção das fotos de exemplo no código exportado (graph.ts) em Node: npm test.
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { assetUrls } from './assets'

test('caminho literal', () => {
  assert.deepEqual(assetUrls(`const a = '/fotos/pessoas/ana.webp'`), ['/fotos/pessoas/ana.webp'])
})

test('nome da foto vindo de um campo de uma lista de dados', () => {
  const code = "const q = [{ photo: 'juliana' }, { photo: 'gabriel' }]\nconst src = `/fotos/pessoas/${q.photo}.webp`"
  assert.deepEqual(assetUrls(code).sort(), ['/fotos/pessoas/gabriel.webp', '/fotos/pessoas/juliana.webp'])
})

test('sem campo correspondente não inventa caminhos', () => {
  assert.deepEqual(assetUrls('const src = `/fotos/pessoas/${q.photo}.webp`'), [])
})

test('toda foto detectada nos modelos de tela existe em public/', () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : /\.tsx?$/.test(n) ? [join(dir, n)] : []))
  const missing: string[] = []
  for (const file of walk(join(process.cwd(), 'src', 'catalog', 'layouts')))
    for (const url of assetUrls(readFileSync(file, 'utf8'))) if (!existsSync(join(process.cwd(), 'public', ...url.split('/').filter(Boolean)))) missing.push(`${file} → ${url}`)
  assert.deepEqual(missing, [])
})

// "Como usar" e o Markdown para IA copiam o trecho de uso tal como está: uma foto citada ali também precisa existir.
test('toda foto citada nos componentes e nas animações (prévias, exemplos e trechos de uso) existe em public/', () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : /\.tsx?$/.test(n) ? [join(dir, n)] : []))
  const missing: string[] = []
  for (const area of ['components', 'animations'])
    for (const file of walk(join(process.cwd(), 'src', 'catalog', area)))
      for (const url of assetUrls(readFileSync(file, 'utf8'))) if (!existsSync(join(process.cwd(), 'public', ...url.split('/').filter(Boolean)))) missing.push(`${file} → ${url}`)
  assert.deepEqual(missing, [])
})
