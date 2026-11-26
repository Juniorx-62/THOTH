/// <reference types="node" />
/**
 * ADR 0019: o menu, a trilha de navegação e o rótulo acima do título de cada página usam o mesmo nome de
 * grupo. Mover um item de grupo sem mudar os três lugares reprova aqui.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { allNavItems, navGroups, settingsNav } from './navigation'

const ROUTES = join(process.cwd(), 'src/routes')
const groupNames = navGroups.map((g) => g.label)

/** Where the page of a menu item lives: /bench -> bench.tsx, /components -> components/index.tsx. */
function routeSource(to: string): string | null {
  const name = to.replace(/^\//, '')
  for (const f of [`${name}.tsx`, `${name}/index.tsx`]) {
    const p = join(ROUTES, f)
    if (existsSync(p)) return readFileSync(p, 'utf8')
  }
  return null
}

test('todo item do menu tem id, caminho e atalho únicos', () => {
  const ids = allNavItems.map((i) => i.id)
  const paths = allNavItems.map((i) => i.to)
  const keys = allNavItems.map((i) => i.shortcut)
  assert.equal(new Set(ids).size, ids.length, 'id repetido')
  assert.equal(new Set(paths).size, paths.length, 'caminho repetido')
  assert.equal(new Set(keys).size, keys.length, 'atalho repetido')
})

test('a trilha e o rótulo de cada página dizem o grupo em que o menu a colocou', () => {
  let checked = 0
  for (const g of navGroups) {
    for (const item of g.items) {
      const src = routeSource(item.to)
      if (!src) continue
      const trail = src.match(/trail:\s*\[\{\s*label:\s*'([^']+)'\s*\}\]/)
      if (trail) {
        assert.equal(trail[1], g.label, `${item.to}: a trilha diz "${trail[1]}", o menu diz "${g.label}"`)
        checked++
      }
      for (const m of src.matchAll(/eyebrow="([^"]+)"/g)) {
        if (groupNames.includes(m[1]!)) assert.equal(m[1], g.label, `${item.to}: o rótulo diz "${m[1]}", o menu diz "${g.label}"`)
      }
    }
  }
  assert.ok(checked >= 12, `só ${checked} páginas conferidas: o teste não está achando as rotas`)
})

test('o menu tem os quatro grupos por intenção e as Configurações ficam à parte', () => {
  assert.deepEqual(groupNames, ['Geral', 'Biblioteca', 'Ferramentas', 'Referência'])
  assert.ok(!allNavItems.slice(0, -1).some((i) => i.id === settingsNav.id))
})
