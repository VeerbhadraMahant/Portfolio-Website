import { useEffect, useRef } from 'react'

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const REVEAL = '.title, .intro, .sub-title, .card, .tile, .row, .win, .group, .edu, .gh-stats li, .gh-panel, .scene, .plate'
const TILT = '.card, .tile, .scene'
const GLYPHS = '<>/{}[]#$&*+=;01'
const STOPS = ['top', 'craft', 'work', 'open-source', 'github', 'experience', 'recognition', 'skills', 'contact']

// Sections slide up as they arrive, headings decode, cards lean toward the pointer.
function useSiteMotion() {
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (calm) return undefined
    const undo = []

    // Entrances: each animation is held paused at its start until the element is on screen.
    const waiting = new Map()
    const enter = new IntersectionObserver((entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const anim = waiting.get(e.target)
          anim.effect.updateTiming({ delay: i * 70 })
          anim.play()
          enter.unobserve(e.target)
          if (e.target.matches('.title, .contact h2')) undo.push(decode(e.target))
        })
    })
    document.querySelectorAll(`${REVEAL}, .contact h2`).forEach((el) => {
      const side = el.matches('.row, .win') ? 'translate(-48px, 0)' : 'translate(0, 44px) rotate(-1.5deg)'
      const anim = el.animate([{ opacity: 0, transform: side }, { opacity: 1, transform: 'none' }], {
        duration: 700,
        easing: EASE,
        fill: 'backwards',
      })
      anim.pause()
      waiting.set(el, anim)
      enter.observe(el)
    })
    // Paper never scrolls, so show everything before printing.
    const showAll = () => waiting.forEach((anim) => anim.cancel())
    addEventListener('beforeprint', showAll)
    undo.push(() => {
      removeEventListener('beforeprint', showAll)
      enter.disconnect()
      showAll()
    })

    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let held = null
      const lean = (e) => {
        const el = e.target.closest?.(TILT) ?? null
        if (held && held !== el) held.style.transform = ''
        held = el
        if (!el) return
        const r = el.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        el.style.transition = 'transform 160ms ease-out, translate 200ms ease-out, box-shadow 200ms ease-out'
        el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`
        el.style.setProperty('--px', `${(x + 0.5) * 100}%`)
        el.style.setProperty('--py', `${(y + 0.5) * 100}%`)
      }
      addEventListener('pointermove', lean, { passive: true })
      undo.push(() => {
        removeEventListener('pointermove', lean)
        if (held) held.style.transform = ''
      })
    }
    return () => undo.forEach((f) => f?.())
  }, [])

  // Drawings only move while they are on screen.
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const art = document.querySelectorAll('[data-anim]')
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const on = e.isIntersecting && !calm
        e.target.classList.toggle('playing', on)
        e.target.querySelectorAll('svg').forEach((svg) => (on ? svg.unpauseAnimations() : svg.pauseAnimations()))
      }
    })
    art.forEach((el) => {
      el.querySelectorAll('svg').forEach((svg) => svg.pauseAnimations())
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])
}

// Scrambles a heading into code symbols and resolves it left to right.
function decode(el) {
  const node = el.firstChild
  const word = node.nodeValue
  el.setAttribute('aria-label', word)
  const start = performance.now()
  let raf = 0
  const step = (now) => {
    const done = Math.floor((now - start) / 45)
    node.nodeValue = [...word]
      .map((c, i) => (i < done || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
      .join('')
    if (done < word.length) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
  return () => {
    cancelAnimationFrame(raf)
    node.nodeValue = word
  }
}

// A trace down the left edge: an agent walks it as you scroll and each section lights up.
function Rail() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const stops = [...el.querySelectorAll('.rail-stop')]
    let raf = 0
    const draw = () => {
      raf = 0
      const room = document.documentElement.scrollHeight - innerHeight
      const at = room > 0 ? scrollY / room : 0
      el.style.setProperty('--at', at)
      STOPS.forEach((id, i) => {
        const s = document.getElementById(id)
        const passed = !!s && s.getBoundingClientRect().top < innerHeight / 2
        stops[i].classList.toggle('lit', passed)
      })
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    draw()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div ref={ref} className="rail" aria-hidden="true">
      <span className="rail-line" />
      {STOPS.map((id, i) => (
        <span key={id} className="rail-stop" style={{ top: `${(i / (STOPS.length - 1)) * 100}%` }} />
      ))}
      <svg className="rail-bot" viewBox="0 0 24 24">
        <rect x="3" y="6" width="18" height="15" rx="4" />
        <circle cx="9" cy="13" r="2.4" />
        <circle cx="15" cy="13" r="2.4" />
        <path d="M12 6V2" />
      </svg>
    </div>
  )
}

export default function SiteMotion() {
  useSiteMotion()
  return <Rail />
}
