import { createContext, useContext, useEffect, useRef, useState } from 'react'

// Hand-drawn animated scenes. CSS and SVG animations run only while a scene is on screen,
// and not at all for people who prefer reduced motion.
const Still = createContext(false)

function Scene({ title, text, label, viewBox = '0 0 360 260', wide, children }) {
  const ref = useRef(null)
  const still = useContext(Still)
  useEffect(() => {
    const el = ref.current
    const svg = el.querySelector('svg')
    svg.pauseAnimations()
    el.classList.remove('playing')
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle('playing', e.isIntersecting)
      if (e.isIntersecting) svg.unpauseAnimations()
      else svg.pauseAnimations()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [still])
  return (
    // The wide scene scrolls sideways on phones, so it has to be reachable by keyboard.
    <figure ref={ref} className={`scene${wide ? ' scene-wide' : ''}`} tabIndex={wide ? 0 : undefined}>
      <svg viewBox={viewBox} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>
        <h3>{title}</h3>
        <p>{text}</p>
      </figcaption>
    </figure>
  )
}

// A dot that rides along a path, over and over.
const Packet = ({ d, dur, begin = 0, r = 5, fill = 'var(--ochre)', square }) => (
  <g>
    {square ? <rect x={-r} y={-r} width={r * 2} height={r * 2} fill={fill} /> : <circle r={r} fill={fill} />}
    {/* A negative start means no dot waits in the corner for its turn. */}
    <animateMotion path={d} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />
  </g>
)

const TOOLS = [
  ['search', 62, 52],
  ['code', 298, 52],
  ['db', 62, 208],
  ['browser', 298, 208],
]

function Agent() {
  return (
    <Scene
      title="Agentic engineering"
      text="Plan, call a tool, check the answer, go again."
      label="A robot at the centre of an agent loop, sending work to search, code, database and browser tools."
    >
      <circle className="sv-spin" cx="180" cy="130" r="74" fill="none" stroke="var(--teal)" strokeWidth="10" strokeDasharray="70 46" />
      {TOOLS.map(([name, x, y], i) => {
        const d = `M180 130L${x} ${y}`
        return (
          <g key={name}>
            <path className="sv-flow" d={d} stroke="var(--cream)" strokeWidth="2" opacity=".45" />
            <Packet d={d} dur={2.4} begin={i * 0.6} />
            <Packet d={`M${x} ${y}L180 130`} dur={2.4} begin={i * 0.6 + 1.2} fill="var(--grass)" square r={4} />
            <g className="sv-blink" style={{ animationDelay: `${i * 0.6 + 0.9}s` }}>
              <rect x={x - 38} y={y - 18} width="76" height="36" rx="4" fill="var(--sand)" stroke="var(--ink)" strokeWidth="3" />
              <text x={x} y={y + 5} textAnchor="middle">
                {name}
              </text>
            </g>
          </g>
        )
      })}
      <g className="sv-bob">
        <path d="M180 80V92" stroke="var(--cream)" strokeWidth="4" />
        <circle className="sv-blink" cx="180" cy="78" r="6" fill="var(--orange)" />
        <rect x="140" y="92" width="80" height="70" rx="14" fill="var(--terracotta)" stroke="var(--ink)" strokeWidth="4" />
        <g className="sv-eyes">
          <circle cx="164" cy="122" r="9" fill="var(--cream)" />
          <circle cx="196" cy="122" r="9" fill="var(--cream)" />
          <circle className="sv-look" cx="164" cy="122" r="4" fill="var(--ink)" />
          <circle className="sv-look" cx="196" cy="122" r="4" fill="var(--ink)" />
        </g>
        <path d="M162 146Q180 156 198 146" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" />
      </g>
    </Scene>
  )
}

const WORKERS = [56, 130, 204]

function System() {
  return (
    <Scene
      title="Software engineering"
      text="Services that stay quick under load, and tests that say so."
      label="Requests flow from clients through a gateway to three services and into a database."
    >
      {[50, 130, 210].map((y, i) => (
        <g key={y}>
          <circle cx="26" cy={y} r="13" fill="var(--orange)" />
          <path className="sv-flow" d={`M40 ${y}L96 130`} stroke="var(--cream)" strokeWidth="2" opacity=".45" />
          <Packet d={`M40 ${y}L96 130`} dur={1.1} begin={i * 0.35} />
        </g>
      ))}
      <path d="M96 96L148 130L96 164Z" fill="var(--ochre)" stroke="var(--ink)" strokeWidth="3" />
      {WORKERS.map((y, i) => (
        <g key={y}>
          <path className="sv-flow" d={`M148 130C175 130 170 ${y} 196 ${y}`} fill="none" stroke="var(--cream)" strokeWidth="2" opacity=".45" />
          <Packet d={`M148 130C175 130 170 ${y} 196 ${y}`} dur={1.2} begin={i * 0.4} square r={4} />
          <rect x="196" y={y - 24} width="66" height="48" rx="4" fill="var(--sand)" stroke="var(--ink)" strokeWidth="3" />
          {[0, 1, 2].map((led) => (
            <circle
              key={led}
              className="sv-blink"
              style={{ animationDelay: `${(i + led) * 0.23}s` }}
              cx={210 + led * 12}
              cy={y - 10}
              r="3.5"
              fill="var(--teal)"
            />
          ))}
          <rect className="sv-load" style={{ animationDelay: `${i * -0.7}s` }} x="206" y={y + 4} width="46" height="9" fill="var(--terracotta)" />
          <path d={`M262 ${y}C285 ${y} 280 130 300 130`} fill="none" stroke="var(--cream)" strokeWidth="2" opacity=".45" />
          <Packet d={`M262 ${y}C285 ${y} 280 130 300 130`} dur={1.4} begin={0.6 + i * 0.4} fill="var(--grass)" r={4} />
        </g>
      ))}
      <g stroke="var(--ink)" strokeWidth="3" fill="var(--grass)">
        <path d="M300 108v46c0 6 11 11 24 11s24-5 24-11v-46" />
        <ellipse cx="324" cy="108" rx="24" ry="11" />
        <path d="M300 124c0 6 11 11 24 11s24-5 24-11M300 140c0 6 11 11 24 11s24-5 24-11" fill="none" />
      </g>
      <path className="sv-draw" d="M20 248L60 246 90 247 120 238 140 249 180 246 210 247 232 232 250 246 300 245 340 247" fill="none" stroke="var(--ochre)" strokeWidth="3" pathLength="1" />
      <text className="sv-light" x="340" y="230" textAnchor="end">
        latency
      </text>
    </Scene>
  )
}

const LAYERS = [3, 5, 5, 3]
const neuron = (l, i) => [34 + l * 66, 92 + (i - (LAYERS[l] - 1) / 2) * 34]

function Model() {
  return (
    <Scene
      title="AI and ML engineering"
      text="Train it, measure it honestly, shrink it until it ships."
      label="Signals pulsing through a neural network, beside output scores and a falling loss curve."
    >
      {LAYERS.slice(0, -1).map((n, l) =>
        Array.from({ length: n }, (_, a) =>
          Array.from({ length: LAYERS[l + 1] }, (_, b) => {
            const [x1, y1] = neuron(l, a)
            const [x2, y2] = neuron(l + 1, b)
            return (
              <path
                key={`${l}-${a}-${b}`}
                className="sv-synapse"
                style={{ animationDelay: `${l * 0.5 + ((a * 3 + b) % 7) * 0.17}s` }}
                d={`M${x1} ${y1}L${x2} ${y2}`}
                pathLength="1"
              />
            )
          }),
        ),
      )}
      {LAYERS.map((n, l) =>
        Array.from({ length: n }, (_, i) => {
          const [x, y] = neuron(l, i)
          return (
            <circle
              key={`${l}-${i}`}
              className="sv-fire"
              style={{ animationDelay: `${l * 0.5 + i * 0.07}s` }}
              cx={x}
              cy={y}
              r="10"
              stroke="var(--cream)"
              strokeWidth="2.5"
            />
          )
        }),
      )}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="252" y={48 + i * 34} width="92" height="18" fill="none" stroke="var(--cream)" strokeWidth="2" />
          <rect className="sv-score" style={{ animationDelay: `${i * -1.3}s` }} x="254" y={50 + i * 34} width="88" height="14" fill={['var(--ochre)', 'var(--orange)', 'var(--grass)'][i]} />
        </g>
      ))}
      <path d="M34 178V244H344" fill="none" stroke="var(--cream)" strokeWidth="2" />
      <path className="sv-draw" d="M40 182C60 214 78 222 100 224S130 214 148 230 200 234 230 236 290 240 340 241" fill="none" stroke="var(--ochre)" strokeWidth="4" pathLength="1" />
      <text className="sv-light" x="340" y="200" textAnchor="end">
        loss
      </text>
    </Scene>
  )
}

const TRACE = [
  ['var(--ochre)', '> agent run "fix the failing checkout test"'],
  ['var(--cream)', 'plan    read the test, find the handler, reproduce'],
  ['var(--grass)', 'tool    search_repo("checkout")   4 files'],
  ['var(--grass)', 'tool    run_tests()              1 failed'],
  ['var(--cream)', 'think   the total is rounded before tax'],
  ['var(--grass)', 'tool    edit_file("cart.py")     +3 -1'],
  ['var(--grass)', 'tool    run_tests()              all passed'],
  ['var(--ochre)', 'done    opened a pull request for review'],
]

function Terminal() {
  return (
    <Scene
      wide
      viewBox="0 0 720 270"
      title="A day in the loop"
      text="An illustrative agent run."
      label={`Illustrative agent run: ${TRACE.map(([, line]) => line).join('. ')}`}
    >
      <rect x="2" y="2" width="716" height="266" rx="8" fill="var(--night)" stroke="var(--cream)" strokeWidth="3" />
      <circle cx="24" cy="22" r="7" fill="var(--terracotta)" />
      <circle cx="46" cy="22" r="7" fill="var(--ochre)" />
      <circle cx="68" cy="22" r="7" fill="var(--grass)" />
      <path d="M2 42H718" stroke="var(--cream)" strokeWidth="2" opacity=".4" />
      {TRACE.map(([fill, line], i) => (
        <text key={line} className="sv-type" style={{ animationDelay: `${i * 1.1}s`, fill }} x="22" y={70 + i * 26} xmlSpace="preserve">
          {line}
        </text>
      ))}
      <rect className="sv-caret" x="22" y="255" width="10" height="3" fill="var(--cream)" />
    </Scene>
  )
}

export default function TechScenes() {
  const [still, setStill] = useState(false)
  return (
    <section className="section craft" id="craft" aria-labelledby="craft-h">
      <div className="wrap">
        <h2 id="craft-h" className="title">
          What I build
        </h2>
        <button type="button" className="btn btn-light scene-pause" onClick={() => setStill((v) => !v)}>
          {still ? 'Play animations' : 'Pause animations'}
        </button>
        <Still value={still}>
          <div className="scenes">
            <Agent />
            <System />
            <Model />
            <Terminal />
          </div>
        </Still>
      </div>
    </section>
  )
}
