import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GAP, makeKoi, swim, touches } from './koiMotion.js'

const run = (koi, target, seconds) => {
  let closest = Infinity
  for (let t = 0; t < seconds; t += 1 / 60) {
    swim(koi, target, 1 / 60)
    closest = Math.min(closest, Math.hypot(target.x - koi.spine[0].x, target.y - koi.spine[0].y))
  }
  return closest
}

test('the koi reaches a target, even one behind it, and stays near', () => {
  for (const target of [{ x: 300, y: 200 }, { x: -200, y: 0 }]) {
    const koi = makeKoi(0, 0)
    assert.ok(run(koi, target, 10) < 20)
    assert.ok(Math.hypot(target.x - koi.spine[0].x, target.y - koi.spine[0].y) < 60)
  }
})

test('the spine never stretches or breaks', () => {
  const koi = makeKoi(0, 0)
  run(koi, { x: -50, y: 80 }, 3)
  koi.spine.slice(1).forEach((n, i) => assert.ok(Math.abs(Math.hypot(n.x - koi.spine[i].x, n.y - koi.spine[i].y) - GAP) < 1e-6))
})

test('a point counts as touching only on the body', () => {
  const koi = makeKoi(100, 100)
  assert.ok(touches(koi, { x: 100, y: 104 }))
  assert.ok(!touches(koi, { x: 100, y: 130 }))
  assert.ok(!touches(koi, null))
})

test('getting behind a fast koi makes it turn tightly, not loop wide', () => {
  const koi = makeKoi(0, 0)
  koi.speed = 110
  let widest = 0
  for (let t = 0; t < 1.5; t += 1 / 60) {
    swim(koi, { x: -100, y: 1 }, 1 / 60)
    widest = Math.max(widest, Math.abs(koi.spine[0].y))
  }
  assert.ok(widest < 40, `swung ${widest.toFixed(0)} wide`)
  assert.ok(Math.cos(koi.heading) < -0.9)
})
