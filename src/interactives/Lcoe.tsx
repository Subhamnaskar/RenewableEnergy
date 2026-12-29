import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { lcoe } from '../lib/finance'

interface Plant {
  name: string
  emoji: string
  capex: number // ₹ crore
  opex: number // ₹ crore / year
  fuel: number // ₹ crore / year
  mwh: number // MWh / year
}

/** Illustrative 100 MW plants; teaching numbers only. */
const START: Plant[] = [
  { name: 'Solar park', emoji: '☀️', capex: 450, opex: 6, fuel: 0, mwh: 190000 },
  { name: 'Coal plant', emoji: '🏭', capex: 800, opex: 20, fuel: 150, mwh: 600000 },
]

export default function Lcoe({ level }: InteractiveProps) {
  const [plants, setPlants] = useState(START)
  const [rate, setRate] = useState(0.08)
  const [years] = useState(25)

  const values = plants.map((p) =>
    lcoe({
      capex: p.capex * 1e7,
      opexPerYear: p.opex * 1e7,
      fuelPerYear: p.fuel * 1e7,
      mwhPerYear: p.mwh,
      years,
      rate: level === 'senior' ? rate : 0,
    }) / 1000,
  )
  const cheaper = values[0] < values[1] ? 0 : 1

  const update = (k: number, field: keyof Plant, v: number) => setPlants((ps) => ps.map((p, j) => (j === k ? { ...p, [field]: v } : p)))

  if (level === 'junior') {
    return <JuniorLcoe />
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">LCOE: the cost of each unit</h2>
        <p className="mt-1">Add up <strong>everything</strong> a power plant costs over its whole life, then divide by <strong>all</strong> the electricity it makes. That gives the cost per unit, so we can compare plants fairly.</p>
        <p className="mt-2 rounded-xl bg-black/[0.03] p-3 font-bold">LCOE = lifetime costs ÷ lifetime energy</p>
        {level === 'senior' && (
          <p className="mt-2 text-sm text-muted">Both costs and energy are discounted to present value: LCOE = Σ (Cₜ + Oₜ + Fₜ)/(1+r)ᵗ ÷ Σ Eₜ/(1+r)ᵗ. LCOE ignores grid integration costs such as storage.</p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {plants.map((p, k) => (
          <div key={p.name} className={`card p-5 ${k === cheaper ? 'ring-4 ring-leaf-500' : ''}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{p.emoji} {p.name}</h3>
              {k === cheaper && <span className="chip bg-leaf-100 text-leaf-700">Cheaper per unit</span>}
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <Slider label="Build cost" unit="₹ crore" value={p.capex} min={100} max={1500} step={10} onChange={(v) => update(k, 'capex', v)} />
              <Slider label="Running cost / year" unit="₹ crore" value={p.opex} min={0} max={60} step={1} onChange={(v) => update(k, 'opex', v)} />
              <Slider label="Fuel / year" unit="₹ crore" value={p.fuel} min={0} max={300} step={5} onChange={(v) => update(k, 'fuel', v)} />
              <Slider label="Energy / year" unit="MWh" value={p.mwh} min={50000} max={800000} step={10000} onChange={(v) => update(k, 'mwh', v)} />
            </div>
            <div className="mt-4 rounded-xl bg-black/[0.03] p-3 text-center">
              <div className="text-sm font-bold text-muted">LCOE</div>
              <div className="font-display text-3xl font-extrabold">₹{values[k].toFixed(2)} / unit</div>
            </div>
          </div>
        ))}
      </div>

      {level === 'senior' && (
        <div className="card p-5">
          <Slider label="Discount rate" unit="%" value={Math.round(rate * 100)} min={0} max={15} step={1} onChange={(v) => setRate(v / 100)} />
          <p className="mt-2 text-sm text-muted">A higher discount rate penalises plants that cost a lot up front (like solar) compared with plants that pay mostly for fuel later (like coal). That's why cheap finance matters for renewables.</p>
        </div>
      )}
      <p className="text-xs text-muted">Illustrative numbers for two 100 MW plants over {years} years. Real costs vary by year and site.</p>
    </div>
  )
}

function Slider({ label, unit, value, min, max, step, onChange }: { label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="font-bold">{label}: {value.toLocaleString('en-IN')} {unit}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-leaf-600" />
    </label>
  )
}

function JuniorLcoe() {
  const [cups, setCups] = useState(40)
  const cost = 200
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">🍋 The lemonade stand</h2>
        <p className="mt-1">Your stand costs <strong>₹{cost}</strong> for the jug, lemons and sugar. How much does each cup really cost you?</p>
        <label className="mt-3 block">
          <span className="font-bold">Cups you make: {cups}</span>
          <input type="range" min={10} max={100} step={5} value={cups} onChange={(e) => setCups(Number(e.target.value))} className="w-full accent-sun-500" />
        </label>
        <div className="mt-3 flex flex-wrap gap-1 text-2xl">{'🥤'.repeat(Math.round(cups / 5))}</div>
        <p className="mt-3 rounded-xl bg-sun-100 p-3 text-xl font-bold">₹{cost} ÷ {cups} cups = ₹{(cost / cups).toFixed(1)} per cup</p>
      </div>
      <div className="card p-5">
        <p className="text-lg">Power plants work the same way! Add up everything it costs, and share it over all the electricity it makes. Solar panels cost money to build, but the sunshine is <strong>free forever</strong>, so each unit ends up cheap.</p>
      </div>
    </div>
  )
}
