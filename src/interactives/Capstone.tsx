import { useEffect, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { useProgress } from '../lib/progress'
import { loadCapstone, RUBRIC, rubricScore, saveCapstone, type CapOption, type CapstoneData } from '../lib/capstone'
import { inr, paybackTable, suryaGharSubsidy } from '../lib/finance'

const OPTIONS: { id: CapOption; emoji: string; title: string; junior: string; text: string }[] = [
  { id: 'solar-plan', emoji: '🏠', title: 'Solar plan', junior: 'Plan solar panels for my home or school', text: 'Design a solar plan for a home, school or small business.' },
  { id: 'transition', emoji: '🏘️', title: 'Green transition plan', junior: 'Plan how my village or school can use clean energy', text: 'Build a renewable transition plan for a village or campus.' },
  { id: 'comparison', emoji: '⚖️', title: 'Technology comparison', junior: 'Compare two clean energy sources', text: 'Prepare a technology comparison report for a decision-maker.' },
]

const PEER_CHECKS = ['The goal is clear in the first paragraph', 'Every number has a unit (kW, units, ₹, m²)', 'Assumptions are written down', 'At least one risk or limit is mentioned', 'The conclusion answers the goal']

/** Calculations shared by step 3 and the final report. */
function calcs(d: CapstoneData) {
  const daily = d.monthlyUnits / 30
  const kw = Math.round((daily / 4) * 10) / 10
  const roofNeed = Math.round(kw * 9)
  const pb = paybackTable({ kw, costPerKw: 60000, subsidy: suryaGharSubsidy(kw), tariff: d.tariff, escalation: 0, omPerYear: 2000, degradation: 0, years: 25 })
  return { daily, kw, roofNeed, fits: roofNeed <= d.roofArea, pb, withinBudget: pb.net <= d.budget }
}

export default function Capstone({ level, lesson }: InteractiveProps) {
  const step = Number(lesson.id.split('.')[1])
  const { name } = useProgress()
  const [d, setD] = useState<CapstoneData>(loadCapstone)
  useEffect(() => saveCapstone(d), [d])
  const set = <K extends keyof CapstoneData>(k: K, v: CapstoneData[K]) => setD((x) => ({ ...x, [k]: v }))
  const c = calcs(d)
  const opt = OPTIONS.find((o) => o.id === d.option)

  return (
    <div className="space-y-4">
      <ol className="flex flex-wrap gap-2 text-sm font-bold print:hidden">
        {['Proposal', 'Data sheet', 'Calculations', 'Write-up'].map((s, k) => (
          <li key={s} className={`chip py-1 ${k + 1 === step ? 'bg-leaf-600 text-white' : k + 1 < step ? 'bg-leaf-100 text-leaf-700' : 'bg-black/5'}`}>Week {k + 1}: {s}</li>
        ))}
      </ol>

      {step === 1 && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            {OPTIONS.map((o) => (
              <button key={o.id} onClick={() => set('option', o.id)} className={`card p-5 text-left transition ${d.option === o.id ? 'ring-4 ring-leaf-500' : 'hover:-translate-y-0.5'}`}>
                <div className="text-4xl">{o.emoji}</div>
                <div className="font-display text-xl font-bold">{o.title}</div>
                <p className="text-sm">{level === 'junior' ? o.junior : o.text}</p>
              </button>
            ))}
          </div>
          <div className="card space-y-3 p-5">
            <label className="block">
              <span className="font-bold">Which place is your project for?</span>
              <input className="input mt-1" value={d.site} maxLength={120} placeholder="e.g. My school in Pune" onChange={(e) => set('site', e.target.value)} />
            </label>
            <label className="block">
              <span className="font-bold">{level === 'junior' ? 'What do you want to do? (2–3 sentences)' : 'One-paragraph proposal: the goal, the site, and what you will deliver'}</span>
              <textarea className="input mt-1 min-h-32" value={d.proposal} maxLength={1500} onChange={(e) => set('proposal', e.target.value)} />
            </label>
            <p className="text-sm text-muted">Show this to your teacher to confirm the scope before moving on.</p>
          </div>
        </>
      )}

      {step === 2 && (
        <div className="card space-y-4 p-5">
          <h2 className="text-xl font-bold">📋 Data sheet{d.site ? `: ${d.site}` : ''}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Num label="Electricity used per month (units, from the bill)" value={d.monthlyUnits} onChange={(v) => set('monthlyUnits', v)} />
            <Num label="Free roof or land area (m²)" value={d.roofArea} onChange={(v) => set('roofArea', v)} />
            <Num label="Electricity price (₹ per unit)" value={d.tariff} step={0.5} onChange={(v) => set('tariff', v)} />
            <Num label="Budget (₹)" value={d.budget} step={10000} onChange={(v) => set('budget', v)} />
          </div>
          <label className="block">
            <span className="font-bold">Location and local resource (sunny? windy? rivers? cattle?)</span>
            <textarea className="input mt-1 min-h-20" value={d.location} maxLength={800} onChange={(e) => set('location', e.target.value)} />
          </label>
          <p className="text-sm text-muted">Tip: ask an adult for an electricity bill. Measure the roof with a measuring tape, with an adult and never near the edge.</p>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-xl font-bold">🧮 Calculator pack</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Box label="Units per day" value={`${c.daily.toFixed(1)}`} sub={`${d.monthlyUnits} ÷ 30`} />
              <Box label="Solar size needed" value={`${c.kw} kW`} sub={`${c.daily.toFixed(1)} ÷ 4 units per kW`} />
              <Box label="Roof needed" value={`${c.roofNeed} m²`} sub={c.fits ? `✅ fits in ${d.roofArea} m²` : `⚠️ only ${d.roofArea} m² available`} warn={!c.fits} />
              <Box label="Cost after subsidy" value={inr(c.pb.net)} sub={c.withinBudget ? '✅ within budget' : `⚠️ budget ${inr(d.budget)}`} warn={!c.withinBudget} />
              <Box label="Saving per year" value={inr(c.pb.firstYearSaving)} sub={`at ₹${d.tariff}/unit, minus upkeep`} />
              <Box label="Simple payback" value={`${c.pb.simplePayback.toFixed(1)} years`} sub="net cost ÷ yearly saving" />
              <Box label="Gain over 25 years" value={inr(c.pb.lifetimeGain)} sub="after paying it back" />
              <Box label="CO₂ avoided per year" value={`${Math.round(d.monthlyUnits * 12 * 0.7)} kg`} sub="units × 0.7 kg" />
            </div>
          </div>
          <div className="card p-5">
            <label className="block">
              <span className="font-bold">Write down your assumptions</span>
              <textarea className="input mt-1 min-h-24" placeholder="e.g. 1 kW makes 4 units a day; ₹60,000 per kW; no shade on the roof…" value={d.assumptions} maxLength={1500} onChange={(e) => set('assumptions', e.target.value)} />
            </label>
            {level !== 'junior' && <p className="mt-2 text-sm text-muted">Need more tools? The capacity-factor calculator is in lesson 3.6 and the full payback calculator in lesson 6.5.</p>}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="card p-5 print:hidden">
            <label className="block">
              <span className="font-bold">Conclusion and recommendation</span>
              <textarea className="input mt-1 min-h-28" value={d.conclusion} maxLength={2000} onChange={(e) => set('conclusion', e.target.value)} />
            </label>
          </div>

          <article className="card space-y-3 p-6" id="report">
            <div className="text-sm font-bold text-muted">Renewable Energy for Young Explorers · Capstone project</div>
            <h2 className="text-3xl font-extrabold">{opt ? `${opt.emoji} ${opt.title}` : 'My green project'}{d.site ? `: ${d.site}` : ''}</h2>
            <div className="text-sm">By {name || 'Explorer'} · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            <Section title="1. Proposal" text={d.proposal} />
            <section>
              <h3 className="text-xl font-bold">2. Data</h3>
              <ul className="list-disc pl-5">
                <li>Electricity use: {d.monthlyUnits} units a month</li>
                <li>Available area: {d.roofArea} m²</li>
                <li>Electricity price: ₹{d.tariff} per unit</li>
                <li>Budget: {inr(d.budget)}</li>
              </ul>
              {d.location && <p className="mt-1">{d.location}</p>}
            </section>
            <section>
              <h3 className="text-xl font-bold">3. Calculations</h3>
              <ul className="list-disc pl-5">
                <li>Solar size: {c.daily.toFixed(1)} units/day ÷ 4 = <strong>{c.kw} kW</strong></li>
                <li>Roof area needed: {c.kw} × 9 m² ≈ <strong>{c.roofNeed} m²</strong> ({c.fits ? 'fits' : 'does not fit'})</li>
                <li>Cost after subsidy: <strong>{inr(c.pb.net)}</strong></li>
                <li>Saving per year: <strong>{inr(c.pb.firstYearSaving)}</strong>; simple payback ≈ <strong>{c.pb.simplePayback.toFixed(1)} years</strong></li>
                <li>CO₂ avoided: about <strong>{Math.round(d.monthlyUnits * 12 * 0.7)} kg a year</strong></li>
              </ul>
              {d.assumptions && <p className="mt-1"><strong>Assumptions:</strong> {d.assumptions}</p>}
            </section>
            <Section title="4. Conclusion" text={d.conclusion} />
          </article>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button className="btn-primary" onClick={() => window.print()}>🖨️ Print or save as PDF</button>
          </div>

          <div className="card p-5 print:hidden">
            <h2 className="text-xl font-bold">👥 Peer review checklist</h2>
            <p className="text-sm text-muted">Swap reports with a classmate and tick what they did well.</p>
            <div className="mt-2 space-y-1">
              {PEER_CHECKS.map((p) => (
                <label key={p} className="flex items-center gap-3">
                  <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={d.peerChecked.includes(p)} onChange={(e) => set('peerChecked', e.target.checked ? [...d.peerChecked, p] : d.peerChecked.filter((x) => x !== p))} />
                  {p}
                </label>
              ))}
            </div>
          </div>

          <div className="card p-5 print:hidden">
            <h2 className="text-xl font-bold">🎯 Grade yourself with the rubric</h2>
            <div className="mt-3 space-y-3">
              {RUBRIC.map((r) => (
                <div key={r.id}>
                  <div className="font-bold">{r.name} <span className="text-sm text-muted">({r.weight}%): {r.strong}</span></div>
                  <div className="mt-1 flex gap-1">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <button key={n} onClick={() => set('rubric', { ...d.rubric, [r.id]: n })} className={`h-9 w-9 rounded-lg border-2 font-bold ${d.rubric[r.id] === n ? 'border-leaf-600 bg-leaf-100' : 'border-black/10 bg-white'}`}>{n}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 font-bold">Self-assessed score: {Math.round(rubricScore(d) * 100)}% <span className="text-sm font-normal text-muted">(your teacher's grade replaces this)</span></p>
          </div>
        </div>
      )}
    </div>
  )
}

function Num({ label, value, step = 1, onChange }: { label: string; value: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <input type="number" className="input mt-1" min={0} step={step} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value)))} />
    </label>
  )
}

function Box({ label, value, sub, warn }: { label: string; value: string; sub: string; warn?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${warn ? 'bg-sun-100' : 'bg-black/[0.03]'}`}>
      <div className="text-sm font-bold text-muted">{label}</div>
      <div className="font-display text-xl font-extrabold">{value}</div>
      <div className="text-xs">{sub}</div>
    </div>
  )
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="whitespace-pre-wrap">{text || <span className="text-muted">(not written yet)</span>}</p>
    </section>
  )
}
