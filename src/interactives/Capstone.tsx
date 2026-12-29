import { useEffect, useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import CapstoneReport, { calcs, OPTIONS } from '../components/CapstoneReport'
import { useAccount } from '../lib/account'
import { api, errorText } from '../lib/api'
import { useProgress } from '../lib/progress'
import { capstoneUnsaved, EMPTY_CAPSTONE, loadCapstone, pushCapstone, RUBRIC, rubricScore, saveCapstone, type CapstoneData, type CapstoneRecord } from '../lib/capstone'
import { inr } from '../lib/finance'

const PEER_CHECKS = ['The goal is clear in the first paragraph', 'Every number has a unit (kW, units, ₹, m²)', 'Assumptions are written down', 'At least one risk or limit is mentioned', 'The conclusion answers the goal']

export default function Capstone({ level, lesson }: InteractiveProps) {
  const step = Number(lesson.id.split('.')[1])
  const { name } = useProgress()
  const [d, setD] = useState<CapstoneData>(loadCapstone)
  const { user, setCapstone } = useAccount()
  const student = user?.role === 'student'
  const edited = useRef(false)
  const set = <K extends keyof CapstoneData>(k: K, v: CapstoneData[K]) => {
    edited.current = true
    setD((x) => ({ ...x, [k]: v }))
  }
  useEffect(() => {
    if (edited.current) saveCapstone(d)
  }, [d])
  // Pick up changes made on another device, unless this one has newer work.
  useEffect(() => {
    if (!student) return
    let live = true
    api<{ capstone: CapstoneRecord | null }>('GET', 'capstone')
      .then(({ capstone }) => {
        if (!live || !capstone) return
        setCapstone(capstone)
        if (!edited.current && !capstoneUnsaved()) setD({ ...EMPTY_CAPSTONE, ...capstone.data })
      })
      .catch(() => {
        /* offline: carry on with this device's copy */
      })
    return () => {
      live = false
    }
  }, [student, setCapstone])
  const c = calcs(d)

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

          <CapstoneReport d={d} name={name} />

          <div className="flex flex-wrap gap-2 print:hidden">
            <button className="btn-primary" onClick={() => window.print()}>🖨️ Print or save as PDF</button>
          </div>
          {student && <HandIn ready={!!d.option && !!d.proposal.trim() && !!d.conclusion.trim()} />}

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
            <h2 className="text-xl font-bold">🎯 {student ? 'Check yourself with the rubric' : 'Grade yourself with the rubric'}</h2>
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
            <p className="mt-3 font-bold">Self-assessed score: {Math.round(rubricScore(d) * 100)}% <span className="text-sm font-normal text-muted">{student ? '(only a guide: your teacher gives the real mark)' : '(preview: students get their teacher\'s mark)'}</span></p>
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

/** Class students hand their project in, then see the teacher's mark here. */
function HandIn({ ready }: { ready: boolean }) {
  const { capstone, setCapstone } = useAccount()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const handIn = async () => {
    setBusy(true)
    setError('')
    try {
      setCapstone(await pushCapstone(true))
    } catch (e) {
      setError(errorText(e))
    }
    setBusy(false)
  }
  const grade = capstone?.grade
  const when = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
  return (
    <div className="card space-y-3 border-leaf-500 p-5 print:hidden">
      <h2 className="text-xl font-bold">📨 Hand in to your teacher</h2>
      {capstone?.submittedAt ? <p>✅ Handed in on {when(capstone.submittedAt)}. {!grade && 'Your teacher has not marked it yet.'}</p> : <p>When your report is ready, send it to your teacher for a mark.</p>}
      {grade && (
        <div className="rounded-xl bg-leaf-50 p-4">
          <div className="font-display text-2xl font-extrabold">Teacher's mark: {Math.round(rubricScore(grade) * 100)}%</div>
          <ul className="mt-1 text-sm">{RUBRIC.map((r) => <li key={r.id}>{r.name}: {grade.rubric[r.id]}/4</li>)}</ul>
          {grade.feedback && <p className="mt-2 whitespace-pre-wrap">💬 {grade.feedback}</p>}
        </div>
      )}
      {!ready && <p className="text-sm text-muted">First choose a project, and write your proposal and conclusion.</p>}
      {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
      <button className="btn-primary" disabled={!ready || busy} onClick={() => void handIn()}>{capstone?.submittedAt ? 'Hand in again' : 'Hand in my project'}</button>
    </div>
  )
}
