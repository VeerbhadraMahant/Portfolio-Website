import { useEffect, useRef, useState } from 'react'
import snapshot from '../data/github-snapshot.json'

// The profile repository rewrites this file every hour; the bundled snapshot covers a failed fetch.
const LIVE = 'https://raw.githubusercontent.com/VeerbhadraMahant/VeerbhadraMahant/main/assets/github.json'
const DAY = 'en-GB'
const nice = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(DAY, { day: 'numeric', month: 'short', timeZone: 'UTC' })
const count = (n) => n.toLocaleString('en-US')

// A file missing any field would blank the page, so keep the snapshot instead.
const complete = (d) =>
  Object.keys(snapshot).every((k) => typeof d?.[k] === typeof snapshot[k] && Array.isArray(d[k]) === Array.isArray(snapshot[k])) &&
  Number.isFinite(d.streak.current) &&
  d.calendar.length > 0 &&
  d.perDay.length > 0

function useGitHub() {
  const [data, setData] = useState(snapshot)
  useEffect(() => {
    const stop = new AbortController()
    fetch(LIVE, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then((next) => complete(next) && setData(next))
      .catch(() => {})
    return () => stop.abort()
  }, [])
  return data
}

function Calendar({ days, total }) {
  // Pad the first week so Sunday sits on top, as on GitHub.
  const lead = new Date(`${days[0][0]}T00:00:00Z`).getUTCDay()
  // On a narrow screen, open at the newest weeks.
  const scroller = useRef(null)
  useEffect(() => {
    scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [days])
  return (
    <div ref={scroller} className="gh-scroll" tabIndex={0} role="region" aria-label="Contribution map, scrolls sideways">
      <div className="gh-map gh-wave" data-anim role="img" aria-label={`Contribution map: ${count(total)} contributions in the last year.`}>
        {days.map(([date, n, level], i) => (
          <span
            key={date}
            className={`gh-day gh-l${level}`}
            style={{ '--col': Math.floor((i + lead) / 7), gridRowStart: i === 0 ? lead + 1 : undefined }}
            title={`${n} on ${nice(date)}`}
          />
        ))}
      </div>
    </div>
  )
}

// Drawn to the same measurements as the card on the GitHub profile (build.py, commits).
function Line({ series }) {
  const values = series.map(([, n]) => n)
  const top = Math.max(1, ...values)
  const total = values.reduce((sum, n) => sum + n, 0)
  const base = 200
  const step = 824 / series.length
  const points = values.map((n, i) => [28 + (i + 0.5) * step, base - (170 * n) / top])
  const path = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
  const scroller = useRef(null)
  useEffect(() => {
    scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [series])
  return (
    <figure className="gh-panel gh-wide" data-anim>
      <figcaption>
        <h3>Commits, day by day</h3>
        <span>
          {count(total)} in the last {series.length} days
        </span>
      </figcaption>
      <div ref={scroller} className="gh-scroll" tabIndex={0} role="region" aria-label="Commits graph, scrolls sideways">
        <svg viewBox="0 0 880 242" role="img" aria-label={`Commits per day for ${series.length} days, ${count(total)} in total, most ${top} in a day.`}>
          <path className="gh-area" d={`${path}L${points.at(-1)[0]} ${base}L${points[0][0]} ${base}Z`} />
          <path className="gh-line" d={path} pathLength="1" />
          {series.map(([iso, n], i) => {
            const [x, y] = points[i]
            const day = new Date(`${iso}T00:00:00Z`)
            // Only peaks get a number, so numbers never sit on each other or the line.
            const peak = n > Math.max(0, ...values.slice(Math.max(i - 3, 0), i)) && n >= Math.max(0, ...values.slice(i + 1, i + 4))
            // The first month is skipped when the next one starts right beside it.
            const month = day.getUTCDate() === 1 || (i === 0 && new Date(+day + 2 * 864e5).getUTCMonth() === day.getUTCMonth())
            return (
              <g key={iso}>
                {(series.length - 1 - i) % 5 === 0 && (
                  <text className="gh-tick" x={x} y={base + 18} textAnchor="middle">
                    {day.getUTCDate()}
                  </text>
                )}
                {month && (
                  <text className="gh-month" x={x - step / 2 + 3} y={base + 36}>
                    {day.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}
                  </text>
                )}
                {n > 0 && (
                  <circle className={`gh-dot${n === top ? ' gh-top' : ''}`} cx={x} cy={y} r="3">
                    <title>{`${n} on ${nice(iso)}`}</title>
                  </circle>
                )}
                {peak && (
                  <text className="gh-peak" x={x} y={y - 10} textAnchor="middle">
                    {n}
                  </text>
                )}
              </g>
            )
          })}
          <rect x="28" y={base} width="824" height="3" fill="var(--ink)" />
        </svg>
      </div>
    </figure>
  )
}

// Counts up from zero the first time it is seen.
function Count({ to }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const step = (now) => {
        const t = Math.min(1, (now - start) / 1400)
        el.firstChild.nodeValue = count(Math.round(to * (1 - (1 - t) ** 3)))
        if (t < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to])
  return <strong ref={ref}>{count(to)}</strong>
}

export default function GitHub() {
  const data = useGitHub()
  const stats = [
    ['contributions in a year', data.total],
    ['commits', data.commits],
    ['pull requests', data.pullRequests],
    ['merged in others’ repos', data.mergedElsewhere],
    ['public repositories', data.repos],
    ['day streak', data.streak.current],
  ]
  return (
    <section className="section github" id="github" aria-labelledby="gh-h">
      <div className="wrap">
        <h2 id="gh-h" className="title">
          GitHub
        </h2>
        <ul className="gh-stats">
          {stats.map(([label, value]) => (
            <li key={label}>
              <Count to={value} />
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <div className="gh-panel">
          <Calendar days={data.calendar} total={data.total} />
        </div>
        <Line series={data.perDay} />
        <div className="gh-two">
          <div className="gh-panel">
            <h3>What I write</h3>
            <ul className="gh-langs" data-anim>
              {data.languages.map(([name, share]) => (
                <li key={name}>
                  <span>{name}</span>
                  <span>{share}%</span>
                  <span className="gh-bar" style={{ width: `${share}%` }} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
          <div className="gh-panel">
            <h3>Latest merged</h3>
            <ul className="gh-merged">
              {data.merged.map((m) => (
                <li key={m.url}>
                  <a href={m.url} target="_blank" rel="noreferrer">
                    {m.repo} #{m.number}
                  </a>
                  <span>{m.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
