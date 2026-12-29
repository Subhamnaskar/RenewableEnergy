import { useEffect, useRef, useState } from 'react'
import { Sky, Stars } from '@react-three/drei'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Ground, Tree } from '../three/Scene3D'
import SolarHouse from '../three/SolarHouse'
import { formatHour, homeDemand, solarOutput, sunHeight, sunPosition } from '../lib/solarDay'

const STEP = 0.25
const PRICE = 7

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
    }, 120)
    return () => clearInterval(id)
  }, [playing])

  const reset = () => {
    setPlaying(false)
    setHour(0)
    setImported(0)
    setExported(0)
  }

  const h = hour % 24
  const night = sunHeight(h) <= 0.02
  const solar = solarOutput(h, false)
  const home = homeDemand(h)
  const net = imported - exported

  return (
    <div className="space-y-4">
      <Scene3D sun={null} camera={[13, 8, 15]} target={[2.5, 2.2, 0]} background={night ? '#0f172a' : undefined}>
        {night ? <Stars radius={80} depth={30} count={1200} factor={3} fade /> : <Sky sunPosition={sunPosition(h)} />}
        <hemisphereLight args={[night ? '#334155' : '#dff1ff', '#3f6b4a', night ? 0.35 : 0.9]} />
        <directionalLight position={sunPosition(h)} intensity={night ? 0 : 2.4 * sunHeight(h) + 0.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
        <Ground size={70} color={night ? '#1f4d33' : '#7fd09a'} />
        <SolarHouse solarKw={solar} homeKw={home} night={night} />
        <Tree position={[-5, 0, -3]} scale={1.3} />
        <Tree position={[6, 0, -4]} />
      </Scene3D>

      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-display text-2xl font-bold">{night ? '🌙' : '☀️'} {formatHour(h)}</div>
          <button className="btn-sun" onClick={() => setPlaying(!playing)} disabled={hour >= 24}>{playing ? '⏸ Pause' : '▶ Run the day'}</button>
          <button className="btn-ghost" onClick={reset}>↺ Start at midnight</button>
        </div>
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
