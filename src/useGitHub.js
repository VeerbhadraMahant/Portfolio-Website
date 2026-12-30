import { useEffect, useState } from 'react'
import snapshot from './data/github-snapshot.json'

// The profile repository rewrites this file every hour; the bundled snapshot covers a failed fetch.
const LIVE = 'https://raw.githubusercontent.com/VeerbhadraMahant/VeerbhadraMahant/main/assets/github.json'

// A file missing any field would blank the page, so keep the snapshot instead.
const complete = (d) =>
  Object.keys(snapshot).every((k) => typeof d?.[k] === typeof snapshot[k] && Array.isArray(d[k]) === Array.isArray(snapshot[k])) &&
  Number.isFinite(d.streak.current) &&
  d.calendar.length > 0 &&
  d.perDay.length > 0

// Shared, so the sections that show this data fetch it once.
let request
const load = () =>
  (request ??= fetch(LIVE)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
    .then((next) => (complete(next) ? next : snapshot))
    .catch(() => snapshot))

export default function useGitHub() {
  const [data, setData] = useState(snapshot)
  useEffect(() => {
    let mounted = true
    load().then((next) => mounted && setData(next))
    return () => {
      mounted = false
    }
  }, [])
  return data
}
