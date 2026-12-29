import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const THINGS = [
  { name: 'Ceiling fan', emoji: '🌀', electric: true },
  { name: 'Book', emoji: '📕', electric: false },
  { name: 'TV', emoji: '📺', electric: true },
  { name: 'Bicycle', emoji: '🚲', electric: false },
  { name: 'Fridge', emoji: '🧊', electric: true },
  { name: 'Candle', emoji: '🕯️', electric: false },
  { name: 'Light bulb', emoji: '💡', electric: true },
  { name: 'Football', emoji: '⚽', electric: false },
  { name: 'Phone charger', emoji: '🔌', electric: true },
  { name: 'Pencil', emoji: '✏️', electric: false },
]

const APPLIANCES = [
  { name: 'LED bulb', emoji: '💡', watts: 9, hours: 6 },
  { name: 'Ceiling fan', emoji: '🌀', watts: 60, hours: 10 },
  { name: 'Fridge', emoji: '🧊', watts: 150, hours: 10 },
  { name: 'TV', emoji: '📺', watts: 80, hours: 4 },
  { name: 'Air conditioner', emoji: '❄️', watts: 1500, hours: 0 },
  { name: 'Water heater (geyser)', emoji: '🚿', watts: 2000, hours: 0.5 },
  { name: 'Washing machine', emoji: '🧺', watts: 500, hours: 0.5 },
  { name: 'Phone charger', emoji: '📱', watts: 10, hours: 2 },
]

const CO2_PER_UNIT = 0.7

export default function EnergyDetective({ level }: InteractiveProps) {
  return level === 'junior' ? <JuniorDetective /> : <ApplianceCounter senior={level === 'senior'} />
}

function JuniorDetective() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [switchOff, setSwitchOff] = useState<Set<string>>(new Set())
  const found = THINGS.filter((t) => answers[t.name] === t.electric).length

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">🔍 Does it use electricity?</h2>
        <p className="text-muted">For each thing, tap ⚡ if it needs electricity, or 🚫 if it doesn't.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {THINGS.map((t) => {
            const a = answers[t.name]
            const right = a !== undefined && a === t.electric
            const wrong = a !== undefined && a !== t.electric
            return (
              <div key={t.name} className={`rounded-xl border-2 p-3 text-center ${right ? 'border-leaf-500 bg-leaf-50' : wrong ? 'border-sun-500 bg-sun-100' : 'border-black/10'}`}>
                <div className="text-4xl">{t.emoji}</div>
                <div className="text-sm font-bold">{t.name}</div>
                <div className="mt-2 flex justify-center gap-1">
                  <button className="btn-ghost px-2 py-1" aria-label={`${t.name} uses electricity`} onClick={() => setAnswers((s) => ({ ...s, [t.name]: true }))}>⚡</button>
                  <button className="btn-ghost px-2 py-1" aria-label={`${t.name} does not use electricity`} onClick={() => setAnswers((s) => ({ ...s, [t.name]: false }))}>🚫</button>
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 font-bold">{found} of {THINGS.length} correct {found === THINGS.length && '🎉 Super detective!'}</p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🌙 What do you switch off when you leave a room?</h2>
        <p className="text-muted">Tap to colour them in. Each one saves energy!</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {THINGS.filter((t) => t.electric).map((t) => {
            const on = switchOff.has(t.name)
            return (
              <button
                key={t.name}
                onClick={() =>
                  setSwitchOff((s) => {
                    const c = new Set(s)
                    if (c.has(t.name)) c.delete(t.name)
                    else c.add(t.name)
                    return c
                  })
                }
                className={`rounded-xl border-2 px-4 py-2 text-lg font-bold transition ${on ? 'border-leaf-500 bg-leaf-100' : 'border-black/10 grayscale'}`}
              >
                {t.emoji} {t.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card bg-sky-100 p-5">
        <strong>✏️ At home:</strong> draw five things that use electricity and five that do not. Colour the ones you switch off when you leave a room.
      </div>
    </div>
  )
}

function ApplianceCounter({ senior }: { senior: boolean }) {
  const [rows, setRows] = useState(APPLIANCES)
  const [billUnits, setBillUnits] = useState(250)

  const daily = rows.map((r) => ({ ...r, units: (r.watts * r.hours) / 1000 }))
  const totalDay = daily.reduce((s, r) => s + r.units, 0)
  const top3 = [...daily].sort((a, b) => b.units - a.units).filter((r) => r.units > 0).slice(0, 3)
  const max = Math.max(...daily.map((r) => r.units), 0.01)

  const update = (i: number, field: 'watts' | 'hours', v: number) =>
    setRows((rs) => rs.map((r, k) => (k === i ? { ...r, [field]: Math.max(0, v) } : r)))

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">What is a "unit"?</h2>
        <p className="mt-1">
          One unit on your electricity bill is <strong>1 kilowatt-hour (kWh)</strong>: a 1 kW (1,000 watt) heater switched on for one hour.
        </p>
        <p className="mt-2 rounded-xl bg-black/[0.03] p-3 font-bold">units = watts × hours ÷ 1,000</p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🔍 My home's energy users</h2>
        <p className="text-sm text-muted">Change the hours to match your home. Watts are typical values; check the label on your appliances.</p>
        <div className="mt-3 space-y-2">
          {daily.map((r, i) => (
            <div key={r.name} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 sm:grid-cols-[180px_90px_90px_1fr]">
              <div className="font-bold">{r.emoji} {r.name}</div>
              <label className="text-xs text-muted">
                watts
                <input type="number" className="input px-2 py-1" value={r.watts} min={0} onChange={(e) => update(i, 'watts', Number(e.target.value))} />
              </label>
              <label className="text-xs text-muted">
                hours/day
                <input type="number" className="input px-2 py-1" value={r.hours} min={0} max={24} step={0.5} onChange={(e) => update(i, 'hours', Number(e.target.value))} />
              </label>
              <div className="col-span-3 flex items-center gap-2 sm:col-span-1">
                <div className="h-4 flex-1 overflow-hidden rounded-full bg-black/5">
                  <div className="h-full rounded-full bg-sun-400 transition-all" style={{ width: `${(r.units / max) * 100}%` }} />
                </div>
                <span className="w-20 text-right text-sm font-bold">{r.units.toFixed(2)} units</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-leaf-50 p-4">
            <div className="text-sm font-bold text-muted">Per day</div>
            <div className="font-display text-3xl font-extrabold">{totalDay.toFixed(1)} units</div>
            <div className="text-sm">About {Math.round(totalDay * 30)} units a month</div>
          </div>
          <div className="rounded-xl bg-sun-100 p-4">
            <div className="text-sm font-bold text-muted">Three biggest energy users</div>
            <ol className="mt-1 list-decimal pl-5 font-bold">
              {top3.map((r) => <li key={r.name}>{r.emoji} {r.name}</li>)}
            </ol>
          </div>
        </div>
      </div>

      {senior && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">🌍 From your bill to CO₂</h2>
          <p className="text-sm text-muted">Find "units consumed" on your family's monthly bill. We multiply by about {CO2_PER_UNIT} kg of CO₂ per unit (an illustrative figure for the grid).</p>
          <label className="mt-3 block max-w-xs">
            <span className="text-sm font-bold">Units this month: {billUnits}</span>
            <input type="range" min={0} max={1000} step={10} value={billUnits} onChange={(e) => setBillUnits(Number(e.target.value))} className="w-full accent-leaf-600" />
          </label>
          <p className="mt-2 rounded-xl bg-black/[0.03] p-3 text-lg">
            {billUnits} units × {CO2_PER_UNIT} kg = <strong>{Math.round(billUnits * CO2_PER_UNIT)} kg of CO₂</strong> a month
            <span className="block text-sm text-muted">That is about {Math.round((billUnits * CO2_PER_UNIT * 12) / 1000 * 10) / 10} tonnes a year.</span>
          </p>
        </div>
      )}
    </div>
  )
}
