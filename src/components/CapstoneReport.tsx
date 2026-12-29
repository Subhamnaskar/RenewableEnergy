import { APP } from '../data/course'
import type { CapOption, CapstoneData } from '../lib/capstone'
import { inr, paybackTable, suryaGharSubsidy } from '../lib/finance'

export const OPTIONS: { id: CapOption; emoji: string; title: string; junior: string; text: string }[] = [
  { id: 'solar-plan', emoji: '🏠', title: 'Solar plan', junior: 'Plan solar panels for my home or school', text: 'Design a solar plan for a home, school or small business.' },
  { id: 'transition', emoji: '🏘️', title: 'Green transition plan', junior: 'Plan how my village or school can use clean energy', text: 'Build a renewable transition plan for a village or campus.' },
  { id: 'comparison', emoji: '⚖️', title: 'Technology comparison', junior: 'Compare two clean energy sources', text: 'Prepare a technology comparison report for a decision-maker.' },
]

/** Calculations shared by step 3 and the final report. */
export function calcs(d: CapstoneData) {
  const daily = d.monthlyUnits / 30
  const kw = Math.round((daily / 4) * 10) / 10
  const roofNeed = Math.round(kw * 9)
  const pb = paybackTable({ kw, costPerKw: 60000, subsidy: suryaGharSubsidy(kw), tariff: d.tariff, escalation: 0, omPerYear: 2000, degradation: 0, years: 25 })
  return { daily, kw, roofNeed, fits: roofNeed <= d.roofArea, pb, withinBudget: pb.net <= d.budget }
}

/** The finished project, as the student prints it and the teacher marks it. */
export default function CapstoneReport({ d, name, date }: { d: CapstoneData; name: string; date?: number }) {
  const c = calcs(d)
  const opt = OPTIONS.find((o) => o.id === d.option)
  return (
    <article className="card space-y-3 p-6" id="report">
      <div className="text-sm font-bold text-muted">{APP.name} · Capstone project</div>
      <h2 className="text-3xl font-extrabold">{opt ? `${opt.emoji} ${opt.title}` : 'My green project'}{d.site ? `: ${d.site}` : ''}</h2>
      <div className="text-sm">By {name || 'Explorer'} · {new Date(date ?? Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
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
