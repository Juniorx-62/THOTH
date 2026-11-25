import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { FORMATS, buildFiles, buildSvg, buildTailwind, escapeTemplate, formatsFor, type ExportFormat } from './export'
import { GLSL_EXAMPLES } from './glsl'
import { DEFAULT_STATE, KINDS, type BgKind, type StudioState } from './model'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..', '..', '..')
const sources = { flow: readFileSync(join(HERE, 'FlowShader.tsx'), 'utf8'), glsl: readFileSync(join(HERE, 'GlslShader.tsx'), 'utf8') }
const with_ = (kind: BgKind, extra: Partial<StudioState> = {}): StudioState => ({ ...DEFAULT_STATE, kind, motion: 'flow', ...extra })

test('cada tipo oferece só os formatos que existem para ele', () => {
  assert.deepEqual(formatsFor('glsl'), ['react'])
  assert.deepEqual(formatsFor('shader'), ['react'])
  assert.ok(!formatsFor('conic').includes('svg'))
  assert.ok(formatsFor('mesh').includes('svg') && formatsFor('linear').includes('tailwind'))
  assert.equal(buildSvg(with_('conic')), null)
  assert.equal(buildSvg(with_('glsl')), null)
})

test('o SVG tem as cores, o granulado opcional e as marcas balanceadas', () => {
  for (const kind of ['linear', 'radial', 'mesh'] as const) {
    const svg = buildSvg(with_(kind, { grain: 0.1 }))!
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1600 900"/)
    for (const st of DEFAULT_STATE.stops) assert.ok(svg.includes(st.color), `${kind} ${st.color}`)
    assert.match(svg, /feTurbulence/)
    const open = (svg.match(/<(?!\/|\?|!)[a-zA-Z]+(?:\s[^>]*[^/])?>/g) ?? []).length
    const close = (svg.match(/<\/[a-zA-Z]+>/g) ?? []).length
    assert.equal(open, close, `${kind}: marcas abertas e fechadas`)
    assert.ok(!buildSvg(with_(kind, { grain: 0 }))!.includes('feTurbulence'))
  }
})

test('o Tailwind troca espaços por sublinhado e leva o movimento para o CSS complementar', () => {
  const files = buildTailwind(with_('linear', { motion: 'rotate', angle: 45, grain: 0.1 }))
  const tsx = files[0]!.code
  assert.doesNotMatch(tsx.match(/bg-\[image:[^\]]*\]/)![0], /\s/)
  assert.match(tsx, /linear-gradient\(var\(--ang\),/)
  assert.match(tsx, /motion-safe:\[animation:fundo-giro_/)
  const css = files.find((f) => f.name === 'fundo.css')!.code
  assert.match(css, /@property --ang/)
  assert.match(css, /@keyframes fundo-giro/)
  assert.match(css, /\.fundo-grao::after/)
  assert.equal(buildTailwind(with_('mesh', { motion: 'none', grain: 0 })).length, 1, 'parado e sem grão: só o componente')
})

test('o CSS e o React levam o mesmo fundo do estúdio', () => {
  const s = with_('radial', { x: 20, y: 80 })
  const css = buildFiles(s, 'css', sources)[0]!.code
  const react = buildFiles(s, 'react', sources)[0]!.code
  assert.match(css, /radial-gradient\(circle at 20% 80%/)
  assert.ok(react.includes('radial-gradient(circle at 20% 80%'))
  assert.equal(buildFiles(with_('glsl'), 'css', sources)[0]!.name, 'GlslShader.tsx', 'um shader cai no React')
})

test('o código do shader é escapado e entra no componente', () => {
  const custom = 'void main() { gl_FragColor = vec4(1.0); } // `crase` ${cifrão} \\n'
  const code = buildFiles(with_('glsl', { glsl: custom }), 'react', sources)[0]!.code
  assert.ok(code.includes(escapeTemplate(custom)))
  assert.ok(code.includes('u_mouse'), 'o componente exportado traz o uniforme do mouse')
})

/**
 * "Projeto limpo": cada arquivo gerado, de cada tipo e formato, vai para uma
 * pasta sem nada do THOTH e é compilado com o tsc em modo estrito, só com
 * react e o DOM. Se o código exportado não compilar, este teste falha.
 */
test('o código exportado compila e as predefinições de código também', { timeout: 180_000 }, () => {
  const dir = join(ROOT, 'node_modules', '.cache', 'thoth-studio-export-test')
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const written: string[] = []
  try {
    const cases: Array<[string, StudioState, ExportFormat]> = []
    for (const k of KINDS) {
      for (const motion of ['none', 'flow', 'rotate', 'hue'] as const) {
        for (const f of FORMATS.map((x) => x.id)) {
          if (formatsFor(k.id).includes(f) && (f === 'react' || f === 'tailwind')) cases.push([`${k.id}-${motion}-${f}`, with_(k.id, { motion, grain: 0.1 }), f])
        }
      }
    }
    GLSL_EXAMPLES.forEach((ex, i) => cases.push([`glsl-exemplo-${i}`, with_('glsl', { glsl: ex.source }), 'react']))
    for (const [id, state, format] of cases) {
      mkdirSync(join(dir, id), { recursive: true })
      for (const file of buildFiles(state, format, sources)) {
        if (!/\.tsx$/.test(file.name)) continue
        const path = join(dir, id, file.name)
        writeFileSync(path, file.code)
        written.push(path)
      }
    }
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, types: [], noUnusedLocals: true }, include: ['**/*.tsx'] }),
    )
    const tsc = join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    const run = spawnSync(process.execPath, [tsc, '-p', join(dir, 'tsconfig.json')], { encoding: 'utf8' })
    assert.equal(run.status, 0, `tsc recusou o código exportado:\n${run.stdout}${run.stderr}`)
    assert.ok(written.length > 20, `compilou ${written.length} arquivos`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
