import { useEffect, useRef, useState } from 'react'
import { CRAFT, G0, gravity, type Body, type Craft } from './data'

const fresh = (b: Body, c: Craft) => ({
  x: 0, y: b.r * 1000, vx: 0, vy: 0, t: 0, stage: 0, fuel: c.stages[0].fuel,
  status: 'On the pad', trail: [] as [number, number][],
})

const mass = (c: Craft, stage: number, fuel: number) =>
  c.payload + fuel + c.stages[stage].dry + c.stages.slice(stage + 1).reduce((m, s) => m + s.dry + s.fuel, 0)

const deltaV = (c: Craft) =>
  c.stages.reduce((dv, s, i) => {
    const m0 = mass(c, i, s.fuel)
    return dv + s.isp * G0 * Math.log(m0 / (m0 - s.fuel))
  }, 0)

const km = (m: number) => (m / 1000).toLocaleString('en', { maximumFractionDigits: 1 }) + ' km'

export default function Flight({ body }: { body: Body }) {
  const [name, setName] = useState('Saturn V')
  const [custom, setCustom] = useState({ dry: 5, fuel: 50, thrust: 900, isp: 340, payload: 2 })
  const craft: Craft = CRAFT.find(c => c.name === name)
    ?? { name: 'My ship', payload: custom.payload, cda: 5, stages: [custom] }
  const [running, setRunning] = useState(false)
  const [throttle, setThrottle] = useState(100)
  const [pitch, setPitch] = useState(0)
  const [hold, setHold] = useState('manual')
  const [warp, setWarp] = useState(1)
  const [, redraw] = useState(0)
  const sim = useRef(fresh(body, craft))
  const canvas = useRef<HTMLCanvasElement>(null)
  const R = body.r * 1000

  const reset = () => { sim.current = fresh(body, craft); setRunning(false); redraw(n => n + 1) }
  useEffect(reset, [body, name, custom])

  function step(dt: number) {
    const s = sim.current
    const st = craft.stages[s.stage]
    const r = Math.hypot(s.x, s.y)
    const ux = s.x / r, uy = s.y / r
    const v = Math.hypot(s.vx, s.vy)
    const m = mass(craft, s.stage, s.fuel) * 1000
    const F = s.fuel > 0 ? st.thrust * 1000 * throttle / 100 : 0
    // pitch is measured from straight up, tilting east
    const a = pitch * Math.PI / 180
    let dx = ux * Math.cos(a) + uy * Math.sin(a)
    let dy = uy * Math.cos(a) - ux * Math.sin(a)
    if (hold !== 'manual' && v > 1) {
      const sign = hold === 'prograde' ? 1 : -1
      dx = sign * s.vx / v; dy = sign * s.vy / v
    }
    const rho = body.rho ? body.rho * Math.exp(-(r - R) / (body.hs! * 1000)) : 0
    const drag = 0.5 * rho * v * craft.cda / m
    const g = body.gm / (r * r)
    s.vx += ((F / m) * dx - g * ux - drag * s.vx) * dt
    s.vy += ((F / m) * dy - g * uy - drag * s.vy) * dt
    s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt
    s.fuel = Math.max(0, s.fuel - F / (st.isp * G0) / 1000 * dt)

    const nr = Math.hypot(s.x, s.y)
    if (nr <= R) {
      const speed = Math.hypot(s.vx, s.vy)
      if (speed > 10) s.status = body.noSurface ? 'Lost deep in the atmosphere' : 'Crashed'
      else if (s.status === 'Flying') s.status = 'Landed'
      s.x *= R / nr; s.y *= R / nr; s.vx = 0; s.vy = 0
    } else if (nr - R > 2) s.status = 'Flying'
  }

  function draw() {
    const c = canvas.current, g = c?.getContext('2d')
    if (!c || !g) return
    const s = sim.current
    const alt = Math.hypot(s.x, s.y) - R
    const far = alt > R * 0.15
    g.clearRect(0, 0, c.width, c.height)
    // near the ground follow the ship; far away show the whole world
    const scale = far ? c.height / 2.3 / Math.max(R + alt, R * 1.3) : c.height / Math.max(alt * 2.5, 2000)
    const ang = Math.atan2(s.x, s.y)
    const project = (x: number, y: number): [number, number] => {
      if (far) return [c.width / 2 + x * scale, c.height / 2 - y * scale]
      const h = Math.hypot(x, y) - R
      return [c.width / 2 + (Math.atan2(x, y) - ang) * R * scale, c.height * 0.85 - h * scale]
    }
    g.fillStyle = body.color
    if (far) { g.beginPath(); g.arc(c.width / 2, c.height / 2, R * scale, 0, 7); g.fill() }
    else g.fillRect(0, c.height * 0.85, c.width, c.height)
    g.strokeStyle = '#7ee0c3'; g.beginPath()
    s.trail.forEach(([x, y], i) => { const p = project(x, y); if (i) g.lineTo(...p); else g.moveTo(...p) })
    g.stroke()
    const [px, py] = project(s.x, s.y)
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill()
  }

  useEffect(() => {
    draw()
    if (!running) return
    const id = setInterval(() => {
      const s = sim.current
      for (let i = 0; i < warp; i++) {
        if (s.status.startsWith('Crash') || s.status.startsWith('Lost')) break
        step(0.05)
      }
      s.trail.push([s.x, s.y])
      if (s.trail.length > 3000) s.trail.shift()
      redraw(n => n + 1)
    }, 50)
    return () => clearInterval(id)
  })

  const s = sim.current
  const r = Math.hypot(s.x, s.y), v = Math.hypot(s.vx, s.vy)
  const m = mass(craft, s.stage, s.fuel)
  const E = v * v / 2 - body.gm / r
  const h = s.x * s.vy - s.y * s.vx
  const e = Math.sqrt(Math.max(0, 1 + 2 * E * h * h / body.gm ** 2))
  const sma = -body.gm / (2 * E)
  const twr = craft.stages[s.stage].thrust / (m * gravity(body, r - R))

  const stats = [
    ['Status', s.status], ['Time', s.t.toFixed(0) + ' s'], ['Altitude', km(r - R)],
    ['Speed', v.toFixed(0) + ' m/s'], ['Circular orbit speed', Math.sqrt(body.gm / r).toFixed(0) + ' m/s'],
    ['Apoapsis', E < 0 ? km(sma * (1 + e) - R) : 'Escaping'],
    ['Periapsis', E < 0 ? km(sma * (1 - e) - R) : 'Escaping'],
    ['Stage', `${s.stage + 1} of ${craft.stages.length}`], ['Fuel', s.fuel.toFixed(1) + ' t'],
    ['Thrust ÷ weight', twr.toFixed(2)], ['Total Δv (vacuum)', deltaV(craft).toFixed(0) + ' m/s'],
  ]

  return (
    <section className="space-y-3">
      <h2 className="text-2xl">Spaceflight from {body.name}</h2>
      <div className="flex flex-wrap gap-3 items-center">
        <select value={name} onChange={ev => setName(ev.target.value)}>
          {[...CRAFT.map(c => c.name), 'My ship'].map(n => <option key={n}>{n}</option>)}
        </select>
        {name === 'My ship' && Object.entries(custom).map(([k, val]) => (
          <label key={k}>{k} <input type="number" min={k === 'payload' ? 0 : 1} value={val} className="w-20"
            onChange={ev => setCustom({ ...custom, [k]: Math.max(k === 'payload' ? 0 : 1, +ev.target.value) })} /></label>
        ))}
      </div>
      {body.noSurface && <p>{body.name} has no solid surface. This launch starts from an imaginary platform and ignores drag.</p>}
      <canvas ref={canvas} width={900} height={450} className="w-full bg-black rounded" />
      <div className="flex flex-wrap gap-4 items-center">
        <button onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Launch'}</button>
        <button onClick={reset}>Reset</button>
        <button disabled={s.stage >= craft.stages.length - 1}
          onClick={() => { s.stage++; s.fuel = craft.stages[s.stage].fuel; redraw(n => n + 1) }}>Separate stage</button>
        <label>Throttle {throttle}% <input type="range" max={100} value={throttle} onChange={ev => setThrottle(+ev.target.value)} /></label>
        <label>Pitch {pitch}° <input type="range" min={-90} max={120} value={pitch} onChange={ev => setPitch(+ev.target.value)} /></label>
        <label>Steering <select value={hold} onChange={ev => setHold(ev.target.value)}>
          <option value="manual">manual</option><option value="prograde">prograde</option><option value="retrograde">retrograde</option>
        </select></label>
        <label>Time <select value={warp} onChange={ev => setWarp(+ev.target.value)}>
          {[1, 10, 50, 200].map(w => <option key={w} value={w}>{w}×</option>)}
        </select></label>
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stats.map(([k, val]) => <div key={k}><dt className="opacity-60">{k}</dt><dd className="text-lg">{val}</dd></div>)}
      </dl>
    </section>
  )
}