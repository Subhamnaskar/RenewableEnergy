import { useEffect, useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import HomeStreet, { daylight } from '../three/HomeStreet'
import Scene3D, { Anchor } from '../three/Scene3D'
import SolarHouse from '../three/SolarHouse'
import { formatHour, homeDemand, solarOutput } from '../lib/solarDay'

const STEP = 0.125
const PRICE = 7
const TIPS = {
  solar: 'The panels turn sunlight into electricity. The inverter on the wall makes it ready for the home.',
  home: 'Lights, fan, fridge and TV use this much right now. The home uses most in the evening.',
  meter: 'The net meter counts both ways: power going out to the grid, and power coming in.',
  street: 'Extra power from the roof goes along the wires, and homes nearby use it.',
}

export default function NetMeter3D({ level }: InteractiveProps) {
  const [hour, setHour] = useState(6)
  const [playing, setPlaying] = useState(false)
  const [imported, setImported] = useState(0)
  const [exported, setExported] = useState(0)
  const hourRef = useRef(hour)
  hourRef.current = hour

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      const h = hourRef.current
      if (h >= 24) {
        setPlaying(false)
        return
      }
      const net = solarOutput(h, false) - homeDemand(h)
      if (net > 0) setExported((e) => e + net * STEP)
      else setImported((i) => i - net * STEP)
      setHour(h + STEP)
    }, 80)
    return () => clearInterval(id)
  }, [playing])

  const reset = () => {
    setPlaying(false)
    setHour(0)
    setImported(0)
    setExported(0)
  }

  const h = hour % 24
  const { night, glow, lamp } = daylight(h)
  const solar = solarOutput(h, false)
  const home = homeDemand(h)
  const net = imported - exported
  const now = solar - home
  const sending = now > 0
  const [tip, setTip] = useState<keyof typeof TIPS | null>(null)

  return (
    <div className="space-y-4">
      <Scene3D
        sun={null}
        camera={window.innerWidth < 640 ? [18.5, 8.6, 16] : [15.5, 6.6, 12.5]}
        target={[2.8, 2.5, -0.8]}
        minDistance={7}
        maxDistance={32}
        labels={[
          { id: 'n-solar', text: `☀️ ${solar.toFixed(1)} kW`, title: `Solar panels make ${solar.toFixed(1)} kilowatts`, pill: true, active: tip === 'solar', onClick: () => setTip('solar') },
          { id: 'n-home', text: `🏠 ${home.toFixed(1)} kW`, title: `Home uses ${home.toFixed(1)} kilowatts`, pill: true, active: tip === 'home', onClick: () => setTip('home') },
          { id: 'n-meter', text: `${sending ? '⬆️' : '⬇️'} ${Math.abs(now).toFixed(1)} kW`, title: `Net meter: ${Math.abs(now).toFixed(1)} kilowatts ${sending ? 'out to' : 'in from'} the grid`, pill: true, active: tip === 'meter', onClick: () => setTip('meter') },
          { id: 'n-street', text: '🏘️', title: 'Neighbours', pill: true, active: tip === 'street', onClick: () => setTip('street') },
        ]}
      >
        <HomeStreet hour={h} />
        <SolarHouse solarKw={solar} homeKw={home} lamp={lamp} />
        <Anchor id="n-solar" position={[-0.4, 5.6, 1]} />
        <Anchor id="n-home" position={[1.2, 0.9, 3.6]} />
        <Anchor id="n-meter" position={[3.9, 0.2, -1.7]} />
        <Anchor id="n-street" position={[2.6, 5.3, -19.5]} />
      </Scene3D>

      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-display text-2xl font-bold">{night ? '🌙' : glow > 0.4 ? '🌅' : '☀️'} {formatHour(h)}</div>
          <button className="btn-sun" onClick={() => setPlaying(!playing)} disabled={hour >= 24}>{playing ? '⏸ Pause' : '▶ Run the day'}</button>
          <button className="btn-ghost" onClick={reset}>↺ Start at midnight</button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold">
          {[['#ffb020', 'Power from the panels'], ['#22e07a', 'Extra power going out'], ['#38bdf8', 'Power coming in']].map(([c, text]) => (
            <li key={c} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: c }} /> {text}
            </li>
          ))}
        </ul>
        <p className="mt-2 min-h-12 text-sm sm:min-h-6" role="status">{tip ? TIPS[tip] : '👆 Tap a label in the picture to learn what it is.'}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-sky-100 p-4">
            <div className="text-sm font-bold text-muted">⬇️ Units taken from grid</div>
            <div className="font-mono text-3xl font-extrabold">{imported.toFixed(1)}</div>
          </div>
          <div className="rounded-xl bg-leaf-100 p-4">
            <div className="text-sm font-bold text-muted">⬆️ Units sent to grid</div>
            <div className="font-mono text-3xl font-extrabold">{exported.toFixed(1)}</div>
          </div>
          <div className={`rounded-xl p-4 ${net > 0 ? 'bg-sun-100' : 'bg-leaf-50'}`}>
            <div className="text-sm font-bold text-muted">🧾 Today's net</div>
            <div className="font-mono text-3xl font-extrabold">{net.toFixed(1)} units</div>
            <div className="text-sm font-bold">{net > 0 ? `You pay about ₹${Math.round(net * PRICE)}` : `₹${Math.round(-net * PRICE)} credit!`}</div>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {level === 'junior'
            ? 'The meter counts electricity going OUT in the day and coming IN at night. You only pay for the difference!'
            : `Net metering: a bi-directional meter records import and export, and the bill reflects the net. Illustrative price ₹${PRICE}/unit; real rules vary by state.`}
        </p>
      </div>

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">From meter to smart grid</h2>
          <ul className="mt-2 space-y-1">
            <li>📟 <strong>Smart meters</strong> send readings automatically, every 15–30 minutes.</li>
            <li>💸 <strong>Time-of-day prices</strong> make power cheaper when solar is plentiful.</li>
            <li>🤖 <strong>Smart grids</strong> use this data to balance supply and demand, and to spot faults quickly.</li>
          </ul>
        </div>
      )}
    </div>
  )
}
