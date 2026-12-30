import { useEffect, useRef } from 'react'
import { makeKoi, swim, touches, NODES } from './koiMotion.js'

// A pixel koi in the colours of the one on the GitHub profile (drawn there by git-koi), swimming after the cursor.
const INK = '#181425'
const WHITE = '#FFFFFF'
const SHADE = '#C0CBDC'
const BLUE = '#085097'
const SKY = '#00A1F0'
const GOLD = '#FEAE34'
const YELLOW = '#FEE761'
const RED = '#E43B44'
const WIDTH = [3.6, 4.8, 5.4, 5.8, 6, 5.8, 5.4, 4.8, 4.2, 3.6, 3, 2.4, 1.9, 1.5, 1.2, 1]

// Discs built from pixel rows, so edges stay hard instead of being smoothed.
function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour
  for (let dy = -Math.floor(r); dy <= r; dy++) {
    const half = Math.sqrt(r * r - dy * dy)
    ctx.fillRect(Math.round(x - half), Math.round(y + dy), Math.max(1, Math.round(half * 2)), 1)
  }
}

function draw(ctx, koi) {
  // The tail wave only bends what is drawn, so it never disturbs the steering.
  const body = koi.spine.map((n, i) => {
    const near = koi.spine[Math.max(0, i - 1)]
    const next = koi.spine[Math.min(NODES - 1, i + 1)]
    const angle = Math.atan2(near.y - next.y, near.x - next.x)
    const sway = Math.sin(koi.phase - i * 0.45) * 3.2 * (i / NODES) ** 1.6
    return { x: n.x - Math.sin(angle) * sway, y: n.y + Math.cos(angle) * sway, angle }
  })
  const at = (i, side, along = 0) => {
    const { x, y, angle } = body[i]
    return [x + Math.cos(angle) * along - Math.sin(angle) * side, y + Math.sin(angle) * along + Math.cos(angle) * side]
  }
  // Each fin is a tapering run of discs from its root to its tip.
  const fins = []
  const fin = (i, side, back, length, root) => {
    for (let s = 0; s <= 1; s += 0.1) {
      const [x, y] = at(i, side * (WIDTH[i] - 1 + s * length), -s * back)
      fins.push([x, y, root * (1 - s * 0.6), s > 0.5 ? GOLD : s > 0.3 ? YELLOW : WHITE])
    }
  }
  const flap = Math.sin(koi.phase * 0.7) * 2
  for (const side of [-1, 1]) {
    fin(4, side, 5 + flap, 8, 3)
    fin(9, side, 4, 4, 2)
    for (let s = 0; s <= 1; s += 0.08) {
      const [x, y] = at(NODES - 1, side * s * 7, -s * 11)
      fins.push([x, y, 1.2 + Math.sin(s * Math.PI) * 2.2, s > 0.55 ? GOLD : s > 0.3 ? YELLOW : WHITE])
    }
  }
  const trunk = []
  for (let i = 0; i < NODES - 1; i++) {
    for (let s = 0; s < 1; s += 0.34) {
      const a = body[i]
      const b = body[i + 1]
      trunk.push([a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s, WIDTH[i] + (WIDTH[i + 1] - WIDTH[i]) * s])
    }
  }

  for (const [x, y, r] of fins) disc(ctx, x, y, r + 1, INK)
  for (const [x, y, r, c] of fins) disc(ctx, x, y, r, c)
  for (const [x, y, r] of trunk) disc(ctx, x, y, r + 1, INK)
  for (const [x, y, r] of trunk) disc(ctx, x, y, r, SHADE)
  for (const [x, y, r] of trunk) disc(ctx, x, y, r - 1, WHITE)
  const mark = (i, side, r, colour, along) => disc(ctx, ...at(i, side, along), r, colour)
  mark(1, 0, 2.2, YELLOW)
  mark(3, 2.4, 3, BLUE)
  mark(4, 1.6, 3.6, BLUE)
  mark(5, 2.4, 3.2, BLUE)
  mark(6, 3, 2.2, SKY)
  mark(4, 0, 1.4, SKY)
  mark(3, -3, 1.6, GOLD)
  mark(7, -1.6, 2, RED)
  mark(10, 1, 1.6, RED)
  mark(11, -0.6, 1.4, BLUE)
  for (const side of [-1, 1]) {
    mark(0, side * 2.4, 1, INK, 0.5) // eyes
    mark(0, side * 3, 0.6, INK, 4) // whiskers
    mark(0, side * 4, 0.6, INK, 5)
  }
}

export default function Koi() {
  const ref = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const PX = innerWidth < 700 ? 2 : 3 // screen pixels per koi pixel
    const koi = makeKoi(-20, innerHeight / PX / 2)
    const target = { x: innerWidth / PX / 2, y: innerHeight / PX / 2 }
    let seen = -Infinity // when the pointer last moved
    let roam = 0
    let pointer = null // where the cursor is now, in koi pixels
    let last = performance.now()
    let raf = 0
    let scrolled = scrollY
    const size = () => {
      canvas.width = Math.ceil(innerWidth / PX)
      canvas.height = Math.ceil(innerHeight / PX)
      // Sized from the bitmap, not vh, so a phone's address bar cannot stretch it away from the finger.
      canvas.style.width = `${canvas.width * PX}px`
      canvas.style.height = `${canvas.height * PX}px`
    }
    const chase = (e) => {
      target.x = e.clientX / PX
      target.y = e.clientY / PX
      pointer = { x: target.x, y: target.y }
      seen = performance.now()
    }
    // A lifted finger or a cursor that left the window is no longer on the koi.
    const leave = (e) => {
      if (e.type === 'pointerleave' || e.pointerType !== 'mouse') pointer = null
    }
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // With the pointer away or idle, it wanders from one random spot to another.
      if (now - seen > 6000 && now > roam) {
        target.x = (0.1 + Math.random() * 0.8) * canvas.width
        target.y = (0.1 + Math.random() * 0.8) * canvas.height
        roam = now + 4000
      }
      // The koi is in the page's water: scrolling carries it along, and it swims back to the cursor.
      const drag = (scrollY - scrolled) / PX
      scrolled = scrollY
      // A long jump leaves it just past the edge, not screens away.
      const head = koi.spine[0].y - drag
      const shift = Math.max(-40, Math.min(canvas.height + 40, head)) - koi.spine[0].y
      for (const node of koi.spine) node.y += shift
      swim(koi, target, dt)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      draw(ctx, koi)
      canvas.style.filter = touches(koi, pointer) ? 'invert(1)' : ''
      raf = requestAnimationFrame(frame)
    }
    size()
    addEventListener('resize', size)
    addEventListener('pointermove', chase, { passive: true })
    addEventListener('pointerdown', chase, { passive: true })
    addEventListener('pointerup', leave, { passive: true })
    addEventListener('pointercancel', leave, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(frame)
    return () => {
      removeEventListener('resize', size)
      removeEventListener('pointermove', chase)
      removeEventListener('pointerdown', chase)
      removeEventListener('pointerup', leave)
      removeEventListener('pointercancel', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="koi" aria-hidden="true" />
}
