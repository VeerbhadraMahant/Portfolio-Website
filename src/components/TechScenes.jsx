// Hand-drawn animated scenes. SiteMotion runs them only while they are on screen.
function Scene({ title, text, label, viewBox = '0 0 360 260', wide, children }) {
  // The wide scene scrolls sideways on phones, so it has to be reachable by keyboard.
  return (
    <figure data-anim className={`scene${wide ? ' scene-wide' : ''}`} tabIndex={wide ? 0 : undefined}>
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

// One agent run as a trace: [span, start, length, depth, colour], positions in drawing units.
const SPANS = [
  ['agent.run', 0, 224, 0, 'var(--cream)'],
  ['llm.plan', 4, 40, 1, 'var(--ochre)'],
  ['retrieve', 46, 30, 1, 'var(--teal)'],
  ['tool.search', 78, 26, 2, 'var(--grass)'],
  ['tool.tests', 106, 50, 2, 'var(--terracotta)'],
  ['llm.fix', 158, 30, 1, 'var(--ochre)'],
  ['tool.tests', 190, 34, 2, 'var(--grass)'],
]

function Agent() {
  return (
    <Scene
      title="Agentic engineering"
      text="Every plan, tool call and retry, traced."
      label="A trace of one agent run: planning, retrieval, tool calls, a fix and a second test run."
    >
      <clipPath id="trace-reveal">
        <rect className="sv-reveal" x="112" y="0" width="232" height="260" />
      </clipPath>
      {[112, 168, 224, 280, 336].map((x) => (
        <path key={x} d={`M${x} 22V244`} stroke="var(--cream)" opacity=".15" />
      ))}
      {SPANS.map(([name, start, length, depth, fill], i) => {
        const y = 30 + i * 31
        return (
          <g key={i}>
            <text className="sv-mono" x={10 + depth * 9} y={y + 11}>
              {name}
            </text>
            <rect x={112 + start} y={y} width={length} height="15" rx="2" fill={fill} clipPath="url(#trace-reveal)" />
          </g>
        )
      })}
      <path className="sv-head" d="M112 18V248" stroke="var(--orange)" strokeWidth="2" />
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

const STAGES = ['commit', 'tests', 'evals', 'build', 'canary', 'prod']
const stageX = (i) => 60 + i * 120

// One change travelling from commit to production, lighting each gate as it passes.
function Pipeline() {
  return (
    <Scene
      wide
      viewBox="0 0 720 190"
      title="From commit to production"
      text="Tests, evals and a canary stand between a change and its users."
      label={`A release pipeline: ${STAGES.join(', then ')}.`}
    >
      <path className="sv-flow" d={`M${stageX(0)} 62H${stageX(5)}`} stroke="var(--cream)" strokeWidth="2" opacity=".45" />
      {STAGES.map((name, i) => (
        <g key={name}>
          <rect
            className="sv-stage"
            style={{ animationDelay: `${i * 1.4 - 7}s` }}
            x={stageX(i) - 24}
            y="38"
            width="48"
            height="48"
            rx="6"
            stroke="var(--cream)"
            strokeWidth="2.5"
          />
          <text className="sv-light" x={stageX(i)} y="112" textAnchor="middle">
            {name}
          </text>
          {Array.from({ length: 12 }, (_, c) => (
            <rect
              key={c}
              className="sv-cell"
              style={{ animationDelay: `${i * 1.4 + c * 0.07 - 7}s` }}
              x={stageX(i) - 22 + (c % 4) * 12}
              y={130 + Math.floor(c / 4) * 12}
              width="8"
              height="8"
              fill="var(--grass)"
            />
          ))}
        </g>
      ))}
      <Packet d={`M${stageX(0)} 62H${stageX(5)}`} dur={7} r={8} square />
    </Scene>
  )
}

export default function TechScenes() {
  return (
    <section className="section craft" id="craft" aria-labelledby="craft-h">
      <div className="wrap">
        <h2 id="craft-h" className="title">
          What I build
        </h2>
        <div className="scenes">
          <Agent />
          <System />
          <Model />
          <Pipeline />
        </div>
      </div>
    </section>
  )
}
