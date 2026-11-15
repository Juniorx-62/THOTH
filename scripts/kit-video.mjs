/**
 * Gera a versão leve do vídeo da demo do player do Kit HTML.
 *
 *   node scripts/kit-video.mjs <pasta do orthos-ui> [segundos=20]
 *   node scripts/kit-video.mjs --fix      (só corrige a duração do arquivo já gravado)
 *
 * O original tem ≈ 80 MB. Aqui ele é tocado num Chrome sem janela, redesenhado
 * em 960×540 e regravado (MediaRecorder) nos primeiros segundos, para caber no
 * repositório. Grava public/kit/assets/video/praia-tropical.mp4. Com o
 * computador ocupado, gravações longas podem não acompanhar o tempo real:
 * prefira os 20 segundos padrão.
 */
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// `--fix` only rewrites the total duration of an already recorded file (see fixDuration).
if (process.argv[2] === '--fix') {
  const recorded = join(root, 'public/kit/assets/video/praia-tropical.mp4')
  writeFileSync(recorded, fixDuration(readFileSync(recorded)))
  process.exit(0)
}
const src = resolve(process.argv[2] ?? '')
const seconds = Number(process.argv[3] ?? 20)
const file = join(src, 'assets/video/praia-tropical.mp4')
if (!existsSync(file)) {
  console.error('Uso: node scripts/kit-video.mjs <pasta do orthos-ui> [segundos]')
  process.exit(1)
}

// Serves the video (with range requests) and a blank page on the same origin.
const size = statSync(file).size
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/video.mp4')) {
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '')
    const start = range ? Number(range[1]) : 0
    const end = range && range[2] ? Number(range[2]) : size - 1
    res.writeHead(range ? 206 : 200, {
      'content-type': 'video/mp4',
      'accept-ranges': 'bytes',
      'content-length': end - start + 1,
      ...(range ? { 'content-range': `bytes ${start}-${end}/${size}` } : {}),
    })
    createReadStream(file, { start, end }).pipe(res)
  } else {
    res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>v</title>')
  }
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const origin = `http://127.0.0.1:${server.address().port}`

/**
 * MediaRecorder writes a fragmented MP4 without a total duration, so players
 * show the wrong length. Sum the sample durations of every fragment and write
 * the total into mvhd, tkhd and mdhd (same size, no boxes move).
 */
function fixDuration(b) {
  const boxes = (start, end) => {
    const out = []
    for (let off = start; off + 8 <= end; ) {
      let size = b.readUInt32BE(off)
      const type = b.toString('latin1', off + 4, off + 8)
      let head = 8
      if (size === 1) {
        size = Number(b.readBigUInt64BE(off + 8))
        head = 16
      } else if (size === 0) size = end - off
      out.push({ type, off, size, body: off + head, end: off + size })
      off += size
    }
    return out
  }
  const find = (list, type) => list.find((x) => x.type === type)
  const top = boxes(0, b.length)
  const moov = find(top, 'moov')
  const trak = find(boxes(moov.body, moov.end), 'trak')
  const mdia = find(boxes(trak.body, trak.end), 'mdia')
  const mdhd = find(boxes(mdia.body, mdia.end), 'mdhd')
  const mvex = find(boxes(moov.body, moov.end), 'mvex')
  const trex = mvex && find(boxes(mvex.body, mvex.end), 'trex')
  const trexDefault = trex ? b.readUInt32BE(trex.body + 12) : 0
  let ticks = 0
  for (const moof of top.filter((x) => x.type === 'moof')) {
    for (const traf of boxes(moof.body, moof.end).filter((x) => x.type === 'traf')) {
      const kids = boxes(traf.body, traf.end)
      const tfhd = find(kids, 'tfhd')
      const tfFlags = b.readUInt32BE(tfhd.body) & 0xffffff
      let p = tfhd.body + 8
      if (tfFlags & 0x01) p += 8
      if (tfFlags & 0x02) p += 4
      const defDur = tfFlags & 0x08 ? b.readUInt32BE(p) : trexDefault
      for (const trun of kids.filter((x) => x.type === 'trun')) {
        const flags = b.readUInt32BE(trun.body) & 0xffffff
        const count = b.readUInt32BE(trun.body + 4)
        let q = trun.body + 8
        if (flags & 0x01) q += 4
        if (flags & 0x04) q += 4
        const per = [0x100, 0x200, 0x400, 0x800].filter((f) => flags & f).length * 4
        for (let i = 0; i < count; i++) {
          ticks += flags & 0x100 ? b.readUInt32BE(q) : defDur
          q += per
        }
      }
    }
  }
  const mdhdV = b[mdhd.body]
  const mediaScale = mdhdV ? b.readUInt32BE(mdhd.body + 20) : b.readUInt32BE(mdhd.body + 12)
  const seconds = ticks / mediaScale
  const put = (box, offV1, offV0, scale) => {
    const v = b[box.body]
    const value = Math.round(seconds * scale)
    if (v) b.writeBigUInt64BE(BigInt(value), box.body + offV1)
    else b.writeUInt32BE(value, box.body + offV0)
  }
  const mvhd = find(boxes(moov.body, moov.end), 'mvhd')
  const movieScale = b[mvhd.body] ? b.readUInt32BE(mvhd.body + 20) : b.readUInt32BE(mvhd.body + 12)
  put(mvhd, 24, 16, movieScale)
  put(find(boxes(trak.body, trak.end), 'tkhd'), 28, 20, movieScale)
  put(mdhd, 24, 16, mediaScale)
  console.log('Duração gravada:', seconds.toFixed(2), 's')
  return b
}

const chrome = await launch()
try {
  const page = await chrome.newPage()
  await page.goto(origin + '/')
  const out = await page.eval(
    `(async () => {
      const types = ['video/mp4;codecs=avc1.4d002a', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
      const type = types.find(t => MediaRecorder.isTypeSupported(t));
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.src = '/video.mp4';
      await new Promise((ok, fail) => { v.onloadedmetadata = ok; v.onerror = () => fail(new Error('não abriu o vídeo')); });
      const info = { width: v.videoWidth, height: v.videoHeight, duration: v.duration, type };
      const c = document.createElement('canvas'); c.width = 960; c.height = 540;
      const g = c.getContext('2d');
      const stream = c.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 1800000 });
      const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const done = new Promise(ok => rec.onstop = ok);
      await v.play();
      rec.start(1000);
      const end = Math.min(${seconds}, v.duration);
      await new Promise(ok => { (function draw() { g.drawImage(v, 0, 0, c.width, c.height); if (v.currentTime >= end || v.ended) ok(); else requestAnimationFrame(draw); })(); });
      rec.stop(); v.pause(); await done;
      const blob = new Blob(chunks, { type });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return { ...info, data: btoa(bin) };
    })()`,
    { timeout: (seconds * 4 + 60) * 1000 },
  )
  const dest = join(root, 'public/kit/assets/video/praia-tropical.mp4')
  mkdirSync(dirname(dest), { recursive: true })
  const buf = fixDuration(Buffer.from(out.data, 'base64'))
  writeFileSync(dest, buf)
  console.log(`Original ${out.width}×${out.height}, ${out.duration.toFixed(1)} s · gravado ${out.type} · ${(buf.length / 1e6).toFixed(1)} MB`)
} finally {
  await chrome.close()
  server.close()
}
