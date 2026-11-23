/// <reference types="node" />
/**
 * O .zip do painel de exportação (zip.ts) em Node: npm test. Lê o arquivo como um
 * descompactador faria (diretório central → cabeçalho local → dados) e confere nomes
 * UTF-8, conteúdo, tamanhos e CRC-32 de texto e de binário.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crc32 } from 'node:zlib'
import { createZip } from './zip'

function readZip(buf: Buffer) {
  const end = buf.length - 22
  assert.equal(buf.readUInt32LE(end), 0x06054b50, 'fim do diretório central')
  const count = buf.readUInt16LE(end + 10)
  let p = buf.readUInt32LE(end + 16)
  assert.equal(p + buf.readUInt32LE(end + 12), end, 'tamanho e posição do diretório central')
  const out: Array<{ name: string; data: Buffer; crc: number; flags: number }> = []
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(p), 0x02014b50, 'entrada do diretório central')
    const flags = buf.readUInt16LE(p + 8)
    const crc = buf.readUInt32LE(p + 16)
    const size = buf.readUInt32LE(p + 20)
    const nameLen = buf.readUInt16LE(p + 28)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8')
    assert.equal(buf.readUInt32LE(local), 0x04034b50, `cabeçalho local de ${name}`)
    assert.equal(buf.readUInt16LE(local + 8), 0, 'sem compressão')
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    out.push({ name, data: buf.subarray(start, start + size), crc, flags })
    p += 46 + nameLen
  }
  return out
}

test('arquivos de texto e binários voltam iguais, com CRC-32 e nomes UTF-8', async () => {
  const photo = new Uint8Array(70_000).map((_, i) => (i * 31) % 256)
  const entries = [
    { path: 'component-x/package.json', data: '{ "name": "component-x" }\n' },
    { path: 'component-x/src/Ação.tsx', data: 'export const título = "Configurações"\n' },
    { path: 'component-x/public/fotos/pessoas/ana.webp', data: photo },
  ]
  const files = readZip(Buffer.from(await createZip(entries).arrayBuffer()))
  assert.deepEqual(files.map((f) => f.name), entries.map((e) => e.path))
  for (const [i, f] of files.entries()) {
    const expected = typeof entries[i].data === 'string' ? Buffer.from(entries[i].data as string, 'utf8') : Buffer.from(entries[i].data as Uint8Array)
    assert.ok(f.data.equals(expected), `conteúdo de ${f.name}`)
    assert.equal(f.crc, crc32(expected), `CRC-32 de ${f.name}`)
    assert.equal(f.flags & 0x0800, 0x0800, 'nome marcado como UTF-8')
  }
})
