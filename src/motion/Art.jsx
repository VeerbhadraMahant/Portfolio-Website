// Hand-drawn SVG drawings. All movement is in motion.css and runs only while on screen.
const range = (n) => Array.from({ length: n }, (_, i) => i)
const later = (s) => ({ animationDelay: `${-s}s` })

const PROJECT = {
  // A voice call: the caller's waveform goes in, the agent answers.
  loanloop: (
    <>
      <circle className="a-ring" cx="44" cy="45" r="22" />
      <circle className="a-ring" cx="44" cy="45" r="22" style={later(1)} />
      <path className="a-solid" d="M34 32c-4 14 8 28 22 26l3-8-9-4-4 4c-4-2-7-6-8-10l5-3-3-9z" />
      {range(22).map((i) => (
        <rect key={i} className="a-wave" x={84 + i * 9} y="20" width="5" height="50" rx="2.5" style={later((i % 7) * 0.17 + i * 0.03)} />
      ))}
      <circle className="a-blip" cx="298" cy="45" r="12" />
    </>
  ),
  // Money drops in and splits three ways.
  'fee-nance': (
    <>
      {range(3).map((i) => (
        <g key={i} className="a-drop" style={later(i * 0.8)}>
          <circle className="a-coin" cx="60" cy="18" r="13" />
          <path className="a-line" d="M55 13h10M55 18h10M57 13c7 0 7 10 0 10l8 6" />
        </g>
      ))}
      <path className="a-flow" d="M60 52C60 70 120 70 170 24H236M60 52C90 66 150 45 236 47M60 52C60 84 160 72 236 72" />
      {[24, 47, 72].map((y, i) => (
        <rect key={y} className="a-grow" x="240" y={y - 8} width="68" height="16" rx="3" style={later(i * 0.6)} />
      ))}
    </>
  ),
  // A heartbeat on a clinic monitor.
  matrusetu: (
    <>
      <path className="a-beat" pathLength="1" d="M8 50H60l10-8 9 8h14l8-34 12 54 10-20h24l12-12 12 12h16l8-34 12 54 10-20h60" />
      <path className="a-heart a-solid" d="M296 66c-22-13-22-33-9-35 5-1 8 2 9 5 1-3 4-6 9-5 13 2 13 22-9 35z" />
    </>
  ),
  // A freighter rolling on the sea under a radar sweep.
  freightsight: (
    <>
      <circle className="a-thin" cx="278" cy="38" r="30" />
      <circle className="a-thin" cx="278" cy="38" r="17" />
      <path className="a-sweep" d="M278 38V8a30 30 0 0 1 26 15z" />
      <g className="a-boat">
        <path className="a-solid" d="M70 52h112l-16 22H84z" />
        {range(4).map((i) => (
          <rect key={i} className={i % 2 ? 'a-coin' : 'a-fill2'} x={90 + i * 20} y="34" width="17" height="17" />
        ))}
        <path className="a-line" d="M176 50V22h-10" />
      </g>
      {[68, 80].map((y, i) => (
        <path key={y} className="a-sea" style={later(i)} d={`M-60 ${y}${' q15 -9 30 0 t30 0'.repeat(8)}`} />
      ))}
    </>
  ),
}

export function ProjectArt({ id }) {
  return (
    <div className="art" data-anim aria-hidden="true">
      <svg viewBox="0 0 320 90">{PROJECT[id]}</svg>
    </div>
  )
}

const MINI = {
  Discern: (
    <>
      <rect className="a-thin" x="4" y="4" width="112" height="52" rx="4" />
      <path className="a-solid" d="M20 20v20l16-10z" />
      <rect className="a-track" x="48" y="14" width="26" height="30" />
    </>
  ),
  'ICU Alarm Check': (
    <>
      <path className="a-beat" pathLength="1" d="M4 34h22l8-22 10 34 8-12h16l8-14 8 14h32" />
      <circle className="a-blip" cx="108" cy="12" r="7" />
    </>
  ),
  'Negotiated Memory': (
    <>
      {range(3).map((i) => (
        <rect key={i} className="a-stack" x="30" y={40 - i * 16} width="60" height="13" rx="3" style={later(i * 0.5)} />
      ))}
    </>
  ),
  'Entity Resolution': (
    <>
      <circle className="a-meet-l a-solid" cx="40" cy="30" r="14" />
      <circle className="a-meet-r a-coin" cx="80" cy="30" r="14" />
    </>
  ),
  'Drone Traffic': (
    <>
      <path className="a-flow" d="M0 42H120" />
      {range(3).map((i) => (
        <rect key={i} className="a-car" x="-22" y="31" width="20" height="10" rx="3" style={later(i)} />
      ))}
      <g className="a-hover">
        <path className="a-line" d="M48 14h24M54 14v6h12v-6" />
        <ellipse className="a-rotor" cx="48" cy="12" rx="9" ry="2" />
        <ellipse className="a-rotor" cx="72" cy="12" rx="9" ry="2" />
      </g>
    </>
  ),
}

export function MiniArt({ name }) {
  return (
    <div className="art art-mini" data-anim aria-hidden="true">
      <svg viewBox="0 0 120 60">{MINI[name]}</svg>
    </div>
  )
}

// A branch leaves main, gets commits, and merges back.
export function MergeArt({ delay = 0 }) {
  return (
    <div className="art art-merge" data-anim aria-hidden="true">
      <svg viewBox="0 0 240 50">
        <path className="a-line" d="M8 38H232" />
        <path className="a-branch" pathLength="1" style={later(delay)} d="M40 38C62 38 60 12 86 12H150C176 12 174 38 196 38" />
        {[8, 40, 196, 232].map((x) => (
          <circle key={x} className="a-coin" cx={x} cy="38" r="6" />
        ))}
        <circle className="a-blip" cx="100" cy="12" r="6" />
        <circle className="a-blip" cx="136" cy="12" r="6" style={later(0.6)} />
      </svg>
    </div>
  )
}

// Full-width moving bands that stitch one section to the next.
export function Seam({ kind }) {
  return (
    <div className={`seam seam-${kind}`} data-anim aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="xMidYMid slice">
        {kind === 'circuit' &&
          range(9).map((i) => {
            const x = i * 170 - 40
            const d = `M${x} 14h60l30 30h50l24 32h70`
            return (
              <g key={i}>
                <path className="a-thin" d={d} />
                <path className="a-pulse" pathLength="1" d={d} style={later(i * 0.37)} />
                <circle className="a-coin" cx={x} cy="14" r="5" />
                <rect className="a-fill2" x={x + 228} y="70" width="12" height="12" />
              </g>
            )
          })}
        {kind === 'belt' && (
          <>
            <g className="a-belt">
              {range(32).map((i) => {
                const x = i * 90 - 1440
                return i % 3 === 0 ? (
                  <rect key={i} className="a-solid a-turn" x={x} y="26" width="32" height="32" />
                ) : i % 3 === 1 ? (
                  <circle key={i} className="a-coin" cx={x + 16} cy="42" r="17" />
                ) : (
                  <path key={i} className="a-fill2" d={`M${x} 58l17-32 17 32z`} />
                )
              })}
            </g>
            <path className="a-thin" d="M0 66H1440" />
            {range(25).map((i) => (
              <g key={i} className="a-turn">
                <circle className="a-thin" cx={i * 60 + 10} cy="76" r="9" />
                <path className="a-thin" d={`M${i * 60 + 1} 76h18M${i * 60 + 10} 67v18`} />
              </g>
            ))}
          </>
        )}
        {kind === 'wave' &&
          range(3).map((i) => (
            <path key={i} className={`a-signal s${i}`} d={`M-480 45${` q60 ${-52 + i * 14} 120 0 t120 0`.repeat(9)}`} />
          ))}
        {kind === 'bits' &&
          range(3).map((row) => (
            <text key={row} className={`a-bits r${row}`} x="-700" y={22 + row * 28} xmlSpace="preserve">
              {'plan() -> tool.call() ; 0110 1001 ; assert ok ; loss 0.042 ; git push ; '.repeat(5)}
            </text>
          ))}
      </svg>
    </div>
  )
}

// The stack circling the portrait.
export function Orbit({ words }) {
  return (
    <div className="orbit" data-anim aria-hidden="true">
      {words.map((w, i) => (
        <span key={w} className="orbit-arm" style={later((i / words.length) * 24)}>
          <span className="orbit-chip">{w}</span>
        </span>
      ))}
    </div>
  )
}
