import { memo, useEffect, useMemo, useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D from '../three/Scene3D'
import { daylight } from '../three/HomeStreet'
import Village from '../three/Village'
import { powerShare } from '../three/WindTurbine'
import { formatHour, sunHeight } from '../lib/solarDay'

const STEP = 0.25

const TURBINE_KW = 5
/** Wind in m/s: a little stronger at night, as in many open places. */
const windAt = (h: number) => 7 + 1.5 * Math.cos(((h - 2) / 12) * Math.PI)

/** Simulate one day for a village: solar, wind and demand (kW) and battery charge (kWh). */
function simulate(solarKw: number, batteryKwh: number, turbine: boolean, connected: boolean) {
  const rows: { h: number; solar: number; wind: number; demand: number; soc: number; battery: number; grid: number; blackout: boolean }[] = []
  let soc = batteryKwh * 0.5
  for (let h = 0; h <= 24; h += STEP) {
    const solar = solarKw * sunHeight(h) ** 1.2
    const demand = 3 + 2 * Math.exp(-((h - 7) ** 2) / 3) + 7 * Math.exp(-((h - 20) ** 2) / 4)
    const wind = turbine ? TURBINE_KW * powerShare(windAt(h)) : 0
    let net = solar + wind - demand
    let flow = 0
    let grid = 0
    let blackout = false
    if (net > 0) {
      const room = batteryKwh - soc
      const charge = Math.min(room, net * STEP)
      soc += charge
      flow = charge / STEP
      net -= charge / STEP
      if (connected) grid = -net
    } else {
      const need = -net * STEP
      const give = Math.min(soc, need)
      soc -= give
      flow = -give / STEP
      const short = (need - give) / STEP
      if (short > 0.01) {
        if (connected) grid = short
        else blackout = true
      }
    }
    rows.push({ h, solar: +solar.toFixed(2), wind: +wind.toFixed(2), demand: +demand.toFixed(2), soc: batteryKwh ? soc / batteryKwh : 0, battery: flow, grid, blackout })
  }
  return rows
}

const TIPS = {
  solar: 'The solar panels make the most power at noon, and none at night.',
  wind: 'The wind turbine makes less than the panels at noon, but it also works at night.',
  battery: 'The battery fills up when there is extra power, and gives it back after sunset.',
  homes: 'Homes, the school and the street lamps share the power. They need the most at about 8 in the evening.',
  grid: 'This switch joins the village to the main grid, or cuts it off so that the village runs on its own.',
}
type Tip = keyof typeof TIPS

type Row = ReturnType<typeof simulate>[number] & { socPct: number; label: string }
/** Kept apart so that it isn't drawn again at every step of the day. */
const DayChart = memo(function DayChart({ rows, label }: { rows: Row[]; label?: string }) {
  return (
    <ResponsiveContainer>
      <ComposedChart data={rows} margin={{ right: 12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
        <XAxis interval="equidistantPreserveStart" minTickGap={14} dataKey="label" />
        <YAxis yAxisId="kw" unit=" kW" width={68} />
        <YAxis yAxisId="pct" orientation="right" unit="%" domain={[0, 100]} width={44} />
        <Tooltip />
        <Area yAxisId="kw" dataKey="solar" name="Solar (kW)" stroke="#f59e0b" fill="#f59e0b44" />
        <Line yAxisId="kw" dataKey="wind" name="Wind (kW)" stroke="#c792ff" strokeWidth={2} dot={false} />
        <Line yAxisId="kw" dataKey="demand" name="Demand (kW)" stroke="#cfe3ff" strokeWidth={2} dot={false} />
        <Line yAxisId="pct" dataKey="socPct" name="Battery (%)" stroke="#22c55e" strokeWidth={3} dot={false} />
        <ReferenceLine yAxisId="kw" x={label} stroke="#2f8fe0" />
      </ComposedChart>
    </ResponsiveContainer>
  )
})

export default function Microgrid3D({ level }: InteractiveProps) {
  const [solarKw, setSolarKw] = useState(20)
  const [battery, setBattery] = useState(30)
  const [turbine, setTurbine] = useState(true)
  const [tip, setTip] = useState<Tip | null>(null)
  const [connected, setConnected] = useState(false)
  const [hour, setHour] = useState(12)
  const [playing, setPlaying] = useState(false)

  const sim = useMemo(() => simulate(solarKw, battery, turbine, connected), [solarKw, battery, turbine, connected])
  const now = sim[Math.min(sim.length - 1, Math.round(hour / STEP))]
  const blackoutHours = sim.filter((r) => r.blackout).length * STEP
  const { night, glow } = daylight(hour)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setHour((h) => (h + STEP / 2 >= 24 ? 0 : h + STEP / 2)), 75)
    return () => clearInterval(id)
  }, [playing])

  const chart = useMemo(
    () => sim.filter((_, k) => k % 2 === 0).map((r) => ({ ...r, socPct: Math.round(r.soc * 100), label: `${Math.floor(r.h)}:${r.h % 1 ? '30' : '00'}` })),
    [sim],
  )
  const pill = (id: Tip, text: string) => ({ id: `v-${id}`, text, pill: true, active: tip === id, onClick: () => setTip(id) })

  return (
    <div className="space-y-4">
      <Scene3D
        sun={null}
        camera={window.innerWidth < 640 ? [8, 23, 56] : [6, 14.5, 32]}
        target={[1.5, 3.6, -3]}
        minDistance={12}
        maxDistance={75}
        labels={[
          pill('solar', `☀️ ${now.solar.toFixed(0)} kW`),
          ...(turbine ? [pill('wind', `💨 ${now.wind.toFixed(1)} kW`)] : []),
          pill('battery', battery ? `🔋 ${Math.round(now.soc * 100)}%` : '🪫 No battery'),
          pill('homes', now.blackout ? '🌑 Blackout!' : `🏠 ${now.demand.toFixed(0)} kW`),
          pill('grid', connected ? '🔌 Main grid' : '✂️ Cut off'),
        ]}
      >
        <Village hour={hour} solarKw={solarKw} batteryKwh={battery} soc={now.soc} turbine={turbine} windSpeed={windAt(hour)} connected={connected} powered={!now.blackout} power={now} />
      </Scene3D>

      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="min-w-60 flex-1">
            <span className="font-bold">{night ? '🌙' : glow > 0.4 ? '🌅' : '☀️'} {formatHour(hour)}</span>
            <input type="range" min={0} max={23.75} step={STEP} value={hour} onChange={(e) => setHour(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <button className="btn-sun" onClick={() => setPlaying(!playing)}>{playing ? '⏸ Pause' : '▶ Play the day'}</button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold">
          {[['#ffb020', 'Solar'], ['#c792ff', 'Wind'], ['#2ee67d', 'Battery'], ['#fff6b0', 'To the homes'], ['#38bdf8', 'Main grid']].map(([c, text]) => (
            <li key={c} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: c }} /> {text}
            </li>
          ))}
        </ul>
        <p className="mt-2 min-h-12 text-sm sm:min-h-6" role="status">{tip ? TIPS[tip] : '👆 Tap a label in the picture to learn what it is.'}</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-sm font-bold">Solar panels: {solarKw} kW</span>
            <input type="range" min={10} max={40} step={5} value={solarKw} onChange={(e) => setSolarKw(Number(e.target.value))} className="w-full accent-sun-500" />
          </label>
          <label>
            <span className="text-sm font-bold">Battery size: {battery} kWh</span>
            <input type="range" min={0} max={80} step={5} value={battery} onChange={(e) => setBattery(Number(e.target.value))} className="w-full accent-leaf-600" />
          </label>
          <button className={turbine ? 'btn-primary' : 'btn-ghost'} aria-pressed={turbine} onClick={() => setTurbine(!turbine)}>
            {turbine ? `💨 Wind turbine is on (${TURBINE_KW} kW)` : '💨 Add a wind turbine'}
          </button>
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
            <DayChart rows={chart} label={chart[Math.round(hour / (STEP * 2))]?.label} />
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-xl font-bold">What is a microgrid?</h2>
        <p className="mt-1">
          {level === 'junior'
            ? 'A small power system just for one village: its own solar panels, a wind turbine, a big battery, and wires to every home. It can work even with no big power lines!'
            : 'A local grid with its own generation and storage. It can run connected to the main grid or on its own ("island mode"), which helps remote villages and keeps hospitals running in outages.'}
        </p>
      </div>
    </div>
  )
}
