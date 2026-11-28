/// <reference types="node" />
/**
 * The pose of the THOTH mascot as a function of time (the pure block of
 * interactive/ThothMascot.tsx, between its pose markers): orbit, gathering,
 * dozing, hop and shading. npm test.
 *
 * The component is one self-contained file (it is what people copy), so the
 * block is cut out of it, stripped of its types and loaded as a module.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

const file = readFileSync(new URL('./interactive/ThothMascot.tsx', import.meta.url), 'utf8')
const start = file.indexOf('*/', file.indexOf('pose:start')) + 2
const end = file.indexOf('/* pose:end */')
assert.ok(start > 1 && end > start, 'os marcadores pose:start e pose:end precisam existir')
const code = stripTypeScriptTypes(file.slice(start, end))
const lib = (await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)) as typeof import('./interactive/ThothMascot')

const { MODULES, ORBIT, REST_MOOD, advance, blink, burstOf, euler, gather, initialMood, jump, markActivity, markClick, orbitRadius, orbitSpeed, pose, slabShades } = lib
const calm = { sleepAfter: 15, speed: 1, look: { x: 0, y: 0 } }

/** Runs the mood for `seconds` at 60 frames per second. */
function run(m: ReturnType<typeof initialMood>, seconds: number, drive = calm) {
  for (let i = 0; i < Math.round(seconds * 60); i++) advance(m, 1 / 60, drive)
  return m
}

test('a pose nasce do tempo: o mesmo humor dá sempre a mesma pose', () => {
  const a = run(initialMood(), 5)
  const b = run(initialMood(), 5)
  assert.deepEqual(pose(a), pose(b))
  assert.equal(pose(a).modules.length, MODULES)
  for (const m of pose(a).modules) assert.ok([m.x, m.y, m.z, m.rx, m.ry, m.rz].every(Number.isFinite))
})

test('a órbita gira sem parar e mantém o raio', () => {
  const m = initialMood()
  const first = pose(m).modules[0]
  run(m, 3)
  const later = pose(m).modules[0]
  assert.notDeepEqual(first, later)
  // On the tilted ring a crystal stays near the orbit radius from the core.
  for (const c of pose(m).modules) assert.ok(Math.hypot(c.x, c.y, c.z) < ORBIT * 1.15 && Math.hypot(c.x, c.y, c.z) > ORBIT * 0.6)
})

test('a velocidade da órbita muda o quanto ela anda, sem saltos', () => {
  const slow = run(initialMood(), 4, { ...calm, speed: 0.5 })
  const fast = run(initialMood(), 4, { ...calm, speed: 2 })
  assert.ok(fast.phase > slow.phase * 3.5)
  const m = run(initialMood(), 2)
  const before = pose(m).modules[0]
  advance(m, 1 / 60, { ...calm, speed: 3 })
  const after = pose(m).modules[0]
  assert.ok(Math.hypot(after.x - before.x, after.y - before.y) < 4, 'trocar a velocidade não pode teletransportar o cristal')
})

test('a cada 12 s os cristais se reúnem no alto do aro e depois voltam a girar', () => {
  assert.equal(gather(1, 10, 0), 0)
  assert.equal(gather(9.9, 10, 0), 1)
  assert.equal(gather(12.5, 10, 0), 0)
  assert.equal(gather(12 + 9.9, 10, 0), 1)
  const m = run(initialMood(), 9.9)
  const row = pose(m).modules
  // Gathered: in a row along the top of the orbit (above the core, y < 0), in order from left to right.
  assert.ok(row.every((c) => c.y < -ORBIT * 0.6))
  for (let i = 1; i < row.length; i++) assert.ok(row[i].x < row[i - 1].x, 'em fila, da direita para a esquerda')
  run(m, 3)
  assert.equal(gather(m.clock, m.clock - m.clickAt, m.sleep), 0)
})

test('a reunião não acontece logo depois de um clique nem com ele dormindo', () => {
  assert.equal(gather(9.9, 0.3, 0), 0)
  assert.equal(gather(9.9, 10, 1), 0)
  assert.ok(gather(9.9, 10, 0.25) > 0 && gather(9.9, 10, 0.25) < 1)
})

test('sem mexer por sleepAfter segundos, ele cochila: olhos fecham, órbita encolhe e desacelera', () => {
  const awake = run(initialMood(), 3)
  const awakePose = pose(awake)
  assert.ok(awake.sleep < 0.01)
  const dozing = run(initialMood(), 8, { ...calm, sleepAfter: 3 })
  assert.ok(dozing.sleep > 0.9, `sleep ${dozing.sleep}`)
  assert.ok(pose(dozing).eyes <= 0.2)
  assert.ok(orbitRadius(1, 0) < orbitRadius(0, 0))
  assert.ok(orbitSpeed(1, 0, 1) < orbitSpeed(0, 0, 1) * 0.3)
  assert.ok(pose(dozing).coreRx < awakePose.coreRx, 'a cabeça cai')
})

test('um toque o acorda aos poucos, sem salto', () => {
  const m = run(initialMood(), 8, { ...calm, sleepAfter: 3 })
  const asleep = m.sleep
  markActivity(m)
  advance(m, 1 / 60, { ...calm, sleepAfter: 3 })
  assert.ok(m.sleep < asleep && m.sleep > asleep - 0.1)
  run(m, 2, { ...calm, sleepAfter: 3 })
  assert.ok(m.sleep < 0.1, `sleep ${m.sleep}`)
})

test('o clique faz pular, arregala os olhos e acelera a órbita; passa em 1,2 s', () => {
  assert.equal(jump(-1).lift, 0)
  assert.equal(jump(0).lift, 0)
  assert.ok(Math.abs(jump(0.25).lift - 36) < 1e-9)
  assert.equal(jump(0.6).lift, 0)
  assert.equal(jump(1).lift, 0)
  assert.equal(burstOf(0), 1)
  assert.equal(burstOf(1.2), 0)
  const m = run(initialMood(), 2)
  const quiet = pose(m)
  markClick(m)
  advance(m, 0.25, calm)
  const hop = pose(m)
  assert.ok(hop.lift > quiet.lift + 20)
  assert.ok(hop.eyes > 1.05)
  assert.ok(hop.shadow < 1)
  assert.ok(orbitSpeed(0, 1, 1) > orbitSpeed(0, 0, 1) * 3)
  assert.ok(orbitRadius(0, 1) > orbitRadius(0, 0))
  run(m, 2)
  assert.ok(pose(m).eyes <= 1.001)
})

test('os olhos piscam a cada 4,2 s', () => {
  assert.equal(blink(0), 1)
  assert.ok(blink(0.07) < 0.01)
  assert.equal(blink(1), 1)
  assert.ok(blink(4.2 + 0.07) < 0.01)
})

test('o rosto segue o cursor: para a direita vira à direita, para baixo inclina para baixo', () => {
  const right = run(initialMood(), 2, { ...calm, look: { x: 1, y: 0 } })
  const left = run(initialMood(), 2, { ...calm, look: { x: -1, y: 0 } })
  assert.ok(pose(right).coreRy > 0.3 && pose(left).coreRy < -0.3)
  const down = run(initialMood(), 2, { ...calm, look: { x: 0, y: 1 } })
  assert.ok(pose(down).coreRx < -0.2)
  // The body turns too, less than the core: the layers slide over each other.
  assert.ok(pose(right).rootRy > 0 && pose(right).rootRy < pose(right).coreRy)
})

test('o amortecimento do olhar não depende da taxa de quadros', () => {
  const a = initialMood()
  for (let i = 0; i < 60; i++) advance(a, 1 / 60, { ...calm, look: { x: 1, y: 0 } })
  const b = initialMood()
  for (let i = 0; i < 20; i++) advance(b, 1 / 20, { ...calm, look: { x: 1, y: 0 } })
  assert.ok(Math.abs(a.gazeX - b.gazeX) < 1e-9)
})

test('a luz sombreia as faces: a da frente é mais clara que a de baixo', () => {
  const front = slabShades(euler(0, 0, 0))
  assert.ok(front.every((v) => v >= 0 && v <= 0.62))
  assert.ok(front[0] < 0.2, 'a face da frente fica clara')
  // Tipped to look down, the bottom face (index 5) turns away from the light more than the front.
  const tipped = slabShades(euler(0.4, 0, 0))
  assert.notDeepEqual(front, tipped)
  const lit = Math.min(...front)
  const dark = Math.max(...front)
  assert.ok(dark - lit > 0.25, 'tons bem diferentes entre as faces')
})

test('com movimento reduzido, a pose de descanso é fixa e bonita: de três quartos e de olhos abertos', () => {
  const rest = pose(REST_MOOD)
  assert.deepEqual(rest, pose(REST_MOOD))
  assert.ok(rest.coreRy > 0.25 && Math.abs(rest.coreRx) > 0.1)
  assert.equal(rest.lift < 6, true)
  assert.ok(rest.eyes > 0.9)
  assert.equal(rest.sleep, 0)
  assert.equal(rest.modules.length, MODULES)
})
