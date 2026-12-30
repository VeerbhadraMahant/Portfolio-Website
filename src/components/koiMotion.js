// The koi's movement: a head that steers toward a target and a spine that trails after it.
export const NODES = 16
export const GAP = 3
const MAX_BEND = 0.18
const MAX_TURN = 2.4 // radians a second

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function makeKoi(x, y) {
  return { heading: 0, speed: 20, phase: 0, spine: Array.from({ length: NODES }, (_, i) => ({ x: x - i * GAP, y })) }
}

// Whether a point is on the koi's body, with a few pixels to spare for the fins.
export const touches = (koi, point) =>
  !!point && koi.spine.some((n, i) => Math.hypot(point.x - n.x, point.y - n.y) < (i < 12 ? 8 : 5))

export function swim(koi, target, dt) {
  const head = koi.spine[0]
  const dx = target.x - head.x
  const dy = target.y - head.y
  const far = Math.hypot(dx, dy)
  // Close to the target it cannot turn tightly enough to stop on it, so it circles, like a fish begging for food.
  const turn = wrap(Math.atan2(dy, dx) - koi.heading)
  // Like a fish with something behind it: brake, snap round, then dart.
  const limit = (MAX_TURN + 2 * Math.max(0, -Math.cos(turn))) * dt
  koi.heading = wrap(koi.heading + Math.max(-limit, Math.min(limit, turn)))
  const cruise = Math.max(38, Math.min(120, far * 1.1))
  const want = 38 + (cruise - 38) * Math.max(0, Math.cos(turn))
  koi.speed += (want - koi.speed) * Math.min(1, dt * (want < koi.speed ? 7 : 2))
  koi.phase += dt * (4 + koi.speed * 0.08)
  head.x += Math.cos(koi.heading) * koi.speed * dt
  head.y += Math.sin(koi.heading) * koi.speed * dt

  let ahead = koi.heading + Math.PI // direction from one joint back to the next
  for (let i = 1; i < NODES; i++) {
    const prev = koi.spine[i - 1]
    const node = koi.spine[i]
    const own = Math.atan2(node.y - prev.y, node.x - prev.x)
    ahead += Math.max(-MAX_BEND, Math.min(MAX_BEND, wrap(own - ahead)))
    node.x = prev.x + Math.cos(ahead) * GAP
    node.y = prev.y + Math.sin(ahead) * GAP
  }
  return koi
}
