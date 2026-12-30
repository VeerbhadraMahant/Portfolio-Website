import { useState } from 'react'

// The koi the profile repository draws from the contribution graph, roaming over the page.
const KOI = 'https://raw.githubusercontent.com/VeerbhadraMahant/VeerbhadraMahant/main/koi/koi.gif'

export default function Koi() {
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const [on, setOn] = useState(() => !calm())
  const [broken, setBroken] = useState(false)
  if (broken) return null
  return (
    <>
      {on && (
        <div className="koi" aria-hidden="true">
          <img src={KOI} width="512" height="512" alt="" onError={() => setBroken(true)} />
        </div>
      )}
      <button type="button" className="koi-toggle" aria-pressed={on} onClick={() => setOn((v) => !v)}>
        {on ? 'Rest the koi' : 'Release the koi'}
      </button>
    </>
  )
}
