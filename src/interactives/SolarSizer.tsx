import { useState } from 'react'

/** Senior corner: how big a rooftop system does a home need? Rounded teaching numbers from the course. */
export default function SolarSizer() {
  const [units, setUnits] = useState(12)
  const [perKw, setPerKw] = useState(4)
  const kw = units / perKw
  const roofLow = Math.round(kw * 8)
  const roofHigh = Math.round(kw * 10)

  return (
    <section className="card p-5">
      <div className="flex items-center gap-2">
        <span className="chip bg-leaf-100 text-leaf-700">🌳 Senior corner</span>
      </div>
      <h2 className="mt-2 text-xl font-bold">How big a system?</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label>
          <span className="text-sm font-bold">Home uses <strong>{units}</strong> units a day</span>
          <input type="range" min={2} max={40} value={units} onChange={(e) => setUnits(Number(e.target.value))} className="w-full accent-leaf-600" />
        </label>
        <label>
          <span className="text-sm font-bold">1 kW of panels makes <strong>{perKw}</strong> units a day</span>
          <input type="range" min={3} max={5.5} step={0.5} value={perKw} onChange={(e) => setPerKw(Number(e.target.value))} className="w-full accent-sun-500" />
        </label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-leaf-50 p-4">
          <div className="text-sm font-bold text-muted">System size</div>
          <div className="font-display text-3xl font-extrabold">{kw.toFixed(1)} kW</div>
          <div className="text-sm">{units} ÷ {perKw} = {kw.toFixed(1)}</div>
        </div>
        <div className="rounded-xl bg-sun-100 p-4">
          <div className="text-sm font-bold text-muted">Roof area needed</div>
          <div className="font-display text-3xl font-extrabold">{roofLow}–{roofHigh} m²</div>
          <div className="text-sm">about 8–10 m² per kW</div>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">These are rounded teaching numbers. Real systems depend on shade, tilt and location.</p>
    </section>
  )
}
