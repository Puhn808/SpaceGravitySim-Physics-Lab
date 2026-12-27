import { useEffect, useState } from 'react'
import { BODIES, gravity, type Body } from './data'
import Flight from './Flight'

function Drop({ body }: { body: Body }) {
  const [height, setHeight] = useState(100)
  const [kg, setKg] = useState(70)
  const [start, setStart] = useState(0)
  const [t, setT] = useState(0)
  const g = gravity(body)
  const fall = Math.sqrt(2 * height / g)
  const R = body.r * 1000

  useEffect(() => { setStart(0); setT(0) }, [body, height])
  useEffect(() => {
    if (!start) return
    const id = setInterval(() => {
      const now = Math.min((performance.now() - start) / 1000, fall)
      setT(now)
      if (now >= fall) clearInterval(id)
    }, 16)
    return () => clearInterval(id)
  }, [start, fall])

  return (
    <section className="space-y-3">
      <h2 className="text-2xl">Drop test on {body.name}</h2>
      <p>No air resistance. {body.noSurface && 'This world has no solid ground, so g is at its visible edge.'}</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="relative h-72 rounded bg-black overflow-hidden">
          <div className="absolute left-1/2 size-6 rounded-full bg-white"
            style={{ top: `${Math.min(1, 0.5 * g * t * t / height) * 232}px` }} />
          <div className="absolute bottom-0 h-8 w-full" style={{ background: body.color }} />
        </div>
        <div className="space-y-2">
          <label className="block">Height {height} m <input type="range" min={1} max={1000} value={height} onChange={e => setHeight(+e.target.value)} /></label>
          <label className="block">Mass <input type="number" min={1} value={kg} className="w-24" onChange={e => setKg(+e.target.value)} /> kg</label>
          <button onClick={() => { setT(0); setStart(performance.now()) }}>Drop</button>
          <p>g = GM / r² = {body.gm.toExponential(4)} / ({R.toExponential(4)})² = <b>{g.toFixed(3)} m/s²</b> ({(g / 9.80665).toFixed(2)} of Earth’s)</p>
          <p>Weight = m × g = {kg} × {g.toFixed(3)} = <b>{(kg * g).toFixed(1)} N</b></p>
          <p>Fall time = √(2h / g) = <b>{fall.toFixed(2)} s</b></p>
          <p>Impact speed = √(2gh) = <b>{Math.sqrt(2 * g * height).toFixed(1)} m/s</b></p>
          <p>Escape velocity = √(2GM / r) = <b>{(Math.sqrt(2 * body.gm / R) / 1000).toFixed(2)} km/s</b></p>
          <p>Low orbit speed = √(GM / r) = <b>{(Math.sqrt(body.gm / R) / 1000).toFixed(2)} km/s</b></p>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [body, setBody] = useState(BODIES[3])
  return (
    <main className="max-w-5xl mx-auto p-4 space-y-8">
      <h1 className="text-4xl">Gravity sandbox</h1>
      <nav className="flex flex-wrap gap-2">
        {BODIES.map(b => (
          <button key={b.name} onClick={() => setBody(b)} aria-pressed={b === body}
            style={{ borderBottom: `4px solid ${b.color}` }}>
            {b.name} <small>{gravity(b).toFixed(2)}</small>
          </button>
        ))}
      </nav>
      <Drop body={body} />
      <Flight body={body} />
    </main>
  )
}