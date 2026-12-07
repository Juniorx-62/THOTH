/// <reference types="node" />
/**
 * The share images of the pieces (npm run og:pieces): every page that announces an
 * image has the file, every file belongs to a piece that still exists, and the
 * list only names pieces of the catalogue. npm test.
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

// Read from disk: Node only imports JSON with an import attribute, which the app's bundler does not need.
const json = (path: string) => JSON.parse(readFileSync(join(process.cwd(), path), 'utf8'))
const catalogIndex: Record<'components' | 'animations' | 'layouts', { id: string }[]> = json('src/catalog/catalog-index.json')
const kitItems: { id: string }[] = json('src/catalog/kit/items.json')
const ogImages: Record<'components' | 'kit' | 'animations' | 'layouts', string[]> = json('src/features/seo/og-images.json')

const ids: Record<keyof typeof ogImages, Set<string>> = {
  components: new Set(catalogIndex.components.map((c) => c.id)),
  kit: new Set(kitItems.map((k) => k.id)),
  animations: new Set(catalogIndex.animations.map((a) => a.id)),
  layouts: new Set(catalogIndex.layouts.map((l) => l.id)),
}
const dir = (kind: string) => join(process.cwd(), 'public/og', kind)

test('cada peça da lista existe no catálogo e tem o arquivo', () => {
  for (const [kind, list] of Object.entries(ogImages) as [keyof typeof ogImages, string[]][]) {
    for (const id of list) {
      assert.ok(ids[kind].has(id), `${kind}/${id} está na lista, mas não existe no catálogo`)
      assert.ok(existsSync(join(dir(kind), `${id}.jpg`)), `public/og/${kind}/${id}.jpg não existe`)
    }
  }
})

test('nenhuma imagem sobra de peça que saiu do catálogo', () => {
  for (const kind of Object.keys(ogImages) as (keyof typeof ogImages)[]) {
    if (!existsSync(dir(kind))) continue
    const listed = new Set(ogImages[kind])
    const orphans = readdirSync(dir(kind)).filter((f) => f.endsWith('.jpg') && !listed.has(f.slice(0, -4)))
    assert.deepEqual(orphans, [], `imagens sem peça em public/og/${kind}: rode npm run og:pieces`)
  }
})
