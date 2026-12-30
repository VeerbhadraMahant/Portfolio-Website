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

function Line({ series }) {
  const W = 860
  const H = 200
  const top = Math.max(1, ...series.map(([, n]) => n))
  const step = W / series.length
  const points = series.map(([, n], i) => [(i + 0.5) * step, H - 28 - ((H - 56) * n) / top])
  const path = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
  const total = series.reduce((sum, [, n]) => sum + n, 0)
  const peak = series.findIndex(([, n]) => n === top)
  return (
    <figure className="gh-panel gh-wide" data-anim>
      <figcaption>
        <h3>Commits, day by day</h3>
        <span>
          {count(total)} in the last {series.length} days
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Commits per day for ${series.length} days, ${count(total)} in total, most ${top} on ${nice(series[peak][0])}.`}>
        <path className="gh-area" d={`${path}L${points.at(-1)[0]} ${H - 28}L${points[0][0]} ${H - 28}Z`} />
        <path className="gh-line" d={path} pathLength="1" />
        {points.map(([x, y], i) => (
          <circle key={series[i][0]} className="gh-dot" cx={x} cy={y} r="3">
            <title>{`${series[i][1]} on ${nice(series[i][0])}`}</title>
          </circle>
        ))}
        <text x={points[peak][0]} y={points[peak][1] - 10} textAnchor="middle">
          {top}
        </text>
        <text x="0" y={H - 6}>
          {nice(series[0][0])}
        </text>
        <text x={W} y={H - 6} textAnchor="end">
          {nice(series.at(-1)[0])}
        </text>
      </svg>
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
