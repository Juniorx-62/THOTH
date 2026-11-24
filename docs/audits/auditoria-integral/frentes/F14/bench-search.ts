import fs from 'node:fs'
import { createSearcher } from 'file:///C:/Users/4Selet/www/GLYPHOS/src/catalog/search/engine.ts'
const idx = JSON.parse(fs.readFileSync('C:/Users/4Selet/www/GLYPHOS/src/catalog/registry/generated/search-index.json', 'utf8'))
const s = createSearcher(idx)
console.log('icons', idx.slugs.length)
for (const q of ['c','ca','car','carr','carrinho','carrinho de compras','calendar','lixeira','excluir','github','a','zzzz','carinho']) {
  const t = performance.now(); let r; for (let i = 0; i < 20; i++) r = s.search(q, {}); const ms = (performance.now() - t) / 20
  console.log(q.padEnd(20), ms.toFixed(2) + ' ms', r.hits.length, 'hits')
}
