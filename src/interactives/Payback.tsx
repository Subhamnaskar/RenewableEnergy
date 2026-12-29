import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import { inr, paybackTable, suryaGharSubsidy, UNITS_PER_KW_MONTH } from '../lib/finance'

/** Used by lesson 6.2 (concepts) and 6.5 (full calculator with download). */
export default function Payback({ level, lesson }: InteractiveProps) {
  const full = lesson.id === '6.5'
  const [kw, setKw] = useState(3)
  const [costPerKw, setCostPerKw] = useState(60000)
  const [useSubsidy, setUseSubsidy] = useState(true)
  const [tariff, setTariff] = useState(7)
  const [escalation, setEscalation] = useState(0.03)
  const [om, setOm] = useState(2000)

  const subsidy = useSubsidy ? suryaGharSubsidy(kw) : 0
  const r = paybackTable({
    kw,
    costPerKw,
    subsidy,
    tariff,
    escalation: level === 'senior' ? escalation : 0,
    omPerYear: level === 'junior' ? 0 : om,
    degradation: level === 'senior' ? 0.005 : 0,
    years: 25,
  })
  const monthly = kw * UNITS_PER_KW_MONTH * tariff

  const download = () => {
    const lines = [
      'Year,Saving (INR),Cumulative (INR)',
      ...r.rows.map((x) => `${x.year},${x.saving},${x.cumulative}`),
      '',
      `System size (kW),${kw}`,
      `Cost per kW,${costPerKw}`,
      `Subsidy,${subsidy}`,
      `Net cost,${r.net}`,
      `Tariff (INR/unit),${tariff}`,
      `Simple payback (years),${r.simplePayback.toFixed(1)}`,
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'solar-payback.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-4">
      {!full && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Four money words</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Term emoji="🏗️" name="CAPEX" text="The up-front cost: panels, inverter, wiring, installation and approvals." />
            <Term emoji="🧽" name="OPEX" text="Running costs every year: cleaning, maintenance, insurance, and replacing the inverter later." />
            <Term emoji="⏳" name="Payback period" text="How long until the savings add up to what you paid. Net cost ÷ yearly saving." />
            <Term emoji="📈" name="ROI" text="Return on investment: how much you gain over the system's life compared with what you spent." />
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-xl font-bold">{full ? '🧮 Payback calculator' : '🏠 Worked example: a 3 kW home system'}</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Range label={`System size: ${kw} kW`} value={kw} min={1} max={10} step={0.5} onChange={setKw} />
          <Range label={`Cost: ${inr(costPerKw)} per kW`} value={costPerKw} min={40000} max={90000} step={1000} onChange={setCostPerKw} />
          <Range label={`Electricity price: ₹${tariff} per unit`} value={tariff} min={3} max={12} step={0.5} onChange={setTariff} />
          {level !== 'junior' && <Range label={`Upkeep: ${inr(om)} per year`} value={om} min={0} max={10000} step={500} onChange={setOm} />}
          {level === 'senior' && <Range label={`Price rise: ${Math.round(escalation * 100)}% a year`} value={escalation} min={0} max={0.08} step={0.01} onChange={setEscalation} />}
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={useSubsidy} onChange={(e) => setUseSubsidy(e.target.checked)} />
            <span className="font-bold">Apply PM Surya Ghar subsidy ({inr(suryaGharSubsidy(kw))})</span>
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Stat label="Net cost" value={inr(r.net)} />
          <Stat label="Saving per month" value={inr(monthly)} />
          <Stat label="Simple payback" value={`${r.simplePayback.toFixed(1)} years`} highlight />
          <Stat label="Gain over 25 years" value={inr(r.lifetimeGain)} />
        </div>

        {level !== 'junior' && (
          <p className="mt-3 rounded-xl bg-black/[0.03] p-3 text-sm">
            <strong>Workings:</strong> {kw} kW × {UNITS_PER_KW_MONTH} units × ₹{tariff} = {inr(monthly)}/month → {inr(monthly * 12)}/year
            {om ? ` − ${inr(om)} upkeep` : ''}. Payback = {inr(r.net)} ÷ {inr(r.firstYearSaving)} ≈ {r.simplePayback.toFixed(1)} years.
            {level === 'senior' && ` ROI over 25 years ≈ ${Math.round(r.roi * 100)}%.`}
          </p>
        )}

        <div className="mt-4 h-64">
          <ResponsiveContainer>
            <BarChart data={r.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} width={48} />
              <Tooltip formatter={(v) => inr(Number(v))} labelFormatter={(y) => `Year ${y}`} />
              <ReferenceLine y={0} stroke="#cfe3ff" />
              <Bar dataKey="cumulative" name="Money back so far">
                {r.rows.map((x) => <Cell key={x.year} fill={x.cumulative >= 0 ? '#22a55a' : '#f59e0b'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-sm text-muted">Orange bars: still paying back. Green bars: the system has paid for itself and is making money.</p>
        {full && <button className="btn-primary mt-3" onClick={download}>⬇️ Download my calculation (CSV)</button>}
      </div>
      <p className="text-xs text-muted">Teaching numbers. Replace them with your own electricity tariff and installer quote. 1 kW ≈ {UNITS_PER_KW_MONTH} units a month in a sunny place.</p>
    </div>
  )
}

function Term({ emoji, name, text }: { emoji: string; name: string; text: string }) {
  return (
    <div className="rounded-xl bg-black/[0.03] p-3">
      <div className="font-bold">{emoji} {name}</div>
      <div className="text-sm">{text}</div>
    </div>
  )
}

function Range({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-leaf-600" />
    </label>
  )
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${highlight ? 'bg-leaf-100' : 'bg-black/[0.03]'}`}>
      <div className="text-sm font-bold text-muted">{label}</div>
      <div className="font-display text-xl font-extrabold">{value}</div>
    </div>
  )
}
