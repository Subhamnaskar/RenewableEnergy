import { useEffect, useMemo, useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Sky, Stars } from '@react-three/drei'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D from '../three/Scene3D'
import Village from '../three/Village'
import { formatHour, sunHeight, sunPosition } from '../lib/solarDay'

const STEP = 0.25

/** Simulate one day for a village: solar (kW), demand (kW) and battery charge (kWh). */
function simulate(solarKw: number, batteryKwh: number, connected: boolean) {
  const rows: { h: number; solar: number; demand: number; soc: number; grid: number; blackout: boolean }[] = []
  let soc = batteryKwh * 0.5
  for (let h = 0; h <= 24; h += STEP) {
    const solar = solarKw * sunHeight(h) ** 1.2
    const demand = 3 + 2 * Math.exp(-((h - 7) ** 2) / 3) + 7 * Math.exp(-((h - 20) ** 2) / 4)
    let net = solar - demand
    let grid = 0
    let blackout = false
    if (net > 0) {
      const room = batteryKwh - soc
      const charge = Math.min(room, net * STEP)
      soc += charge
      net -= charge / STEP
      if (connected) grid = -net
    } else {
      const need = -net * STEP
      const give = Math.min(soc, need)
      soc -= give
      const short = (need - give) / STEP
      if (short > 0.01) {
        if (connected) grid = short
        else blackout = true
      }
    }
    rows.push({ h, solar: +solar.toFixed(2), demand: +demand.toFixed(2), soc: batteryKwh ? soc / batteryKwh : 0, grid, blackout })
  }
  return rows
}

export default function Microgrid3D({ level }: InteractiveProps) {
  const [solarKw, setSolarKw] = useState(20)
  const [battery, setBattery] = useState(30)
  const [connected, setConnected] = useState(false)
  const [hour, setHour] = useState(12)
  const [playing, setPlaying] = useState(false)

  const sim = useMemo(() => simulate(solarKw, battery, connected), [solarKw, battery, connected])
  const now = sim[Math.min(sim.length - 1, Math.round(hour / STEP))]
  const blackoutHours = sim.filter((r) => r.blackout).length * STEP
  const night = sunHeight(hour) <= 0.02

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setHour((h) => (h + STEP >= 24 ? 0 : h + STEP)), 150)
    return () => clearInterval(id)
  }, [playing])

  const chart = sim.filter((_, k) => k % 2 === 0).map((r) => ({ ...r, socPct: Math.round(r.soc * 100), label: `${Math.floor(r.h)}:00` }))

  return (
    <div className="space-y-4">
      <Scene3D
        sun={null}
        camera={[18, 14, 20]}
        target={[0, 1, 0]}
        maxDistance={50}
        background={night ? '#0f172a' : undefined}
        labels={[
          { id: 'v-solar', text: '☀️ Solar', pill: true },
          { id: 'v-battery', text: `🔋 ${Math.round(now.soc * 100)}%`, pill: true },
          { id: 'v-homes', text: now.blackout ? '🌑 Blackout!' : '💡 Homes', pill: true },
          { id: 'v-grid', text: connected ? '🔌 Main grid' : '✂️ Disconnected', pill: true },
        ]}
      >
        {night ? <Stars radius={80} depth={30} count={1200} factor={3} fade /> : <Sky sunPosition={sunPosition(hour)} />}
        <hemisphereLight args={[night ? '#334155' : '#dff1ff', '#3f6b4a', night ? 0.35 : 0.9]} />
        <directionalLight position={sunPosition(hour)} intensity={night ? 0 : 2.2 * sunHeight(hour) + 0.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
        <Village soc={now.soc} solarRows={Math.max(1, Math.round(solarKw / 10))} connected={connected} powered={!now.blackout} night={night} />
      </Scene3D>

      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="min-w-60 flex-1">
            <span className="font-bold">{night ? '🌙' : '☀️'} {formatHour(hour)}</span>
            <input type="range" min={0} max={23.75} step={STEP} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <button className="btn-sun" onClick={() => setPlaying(!playing)}>{playing ? '⏸ Pause' : '▶ Play the day'}</button>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <label>
            <span className="text-sm font-bold">Solar panels: {solarKw} kW</span>
            <input type="range" min={10} max={40} step={5} value={solarKw} onChange={(e) => setSolarKw(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <label>
            <span className="text-sm font-bold">Battery size: {battery} kWh</span>
            <input type="range" min={0} max={80} step={5} value={battery} onChange={(e) => setBattery(Number(e.target.value))} className="w-full accent-leaf-600" />
          </label>
          <button className={connected ? 'btn-primary' : 'btn-ghost'} onClick={() => setConnected(!connected)}>
            {connected ? '🔌 Connected to main grid' : '🏝️ Island mode (no main grid)'}
          </button>
        </div>
        <p className={`mt-3 rounded-xl p-3 font-bold ${blackoutHours > 0 ? 'bg-red-50 text-red-700' : 'bg-leaf-50 text-leaf-700'}`}>
          {blackoutHours > 0
            ? `⚠️ ${blackoutHours} hours of blackout today. Try more panels, a bigger battery, or connect to the grid.`
            : '✅ The lights stay on all day and night!'}
        </p>
      </div>

      {level !== 'junior' && (
        <div className="card p-4">
          <h2 className="text-lg font-bold">The village's day</h2>
          <div className="mt-2 h-64">
            <ResponsiveContainer>
              <ComposedChart data={chart} margin={{ right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
                <XAxis interval="equidistantPreserveStart" minTickGap={14} dataKey="label" />
                <YAxis yAxisId="kw" unit=" kW" width={68} />
                <YAxis yAxisId="pct" orientation="right" unit="%" domain={[0, 100]} width={44} />
                <Tooltip />
                <Area yAxisId="kw" dataKey="solar" name="Solar (kW)" stroke="#f59e0b" fill="#f59e0b44" />
                <Line yAxisId="kw" dataKey="demand" name="Demand (kW)" stroke="#cfe3ff" strokeWidth={2} dot={false} />
                <Line yAxisId="pct" dataKey="socPct" name="Battery (%)" stroke="#22c55e" strokeWidth={3} dot={false} />
                <ReferenceLine yAxisId="kw" x={chart[Math.round(hour / (STEP * 2))]?.label} stroke="#2f8fe0" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-xl font-bold">What is a microgrid?</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'A small power system just for one village: its own solar panels, a big battery, and wires to every home. It can work even with no big power lines!'
            : 'A local grid with its own generation and storage. It can run connected to the main grid or on its own ("island mode"), which helps remote villages and keeps hospitals running in outages.'}
        </p>
      </div>
    </div>
  )
}
