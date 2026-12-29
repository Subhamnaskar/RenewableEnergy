import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const HOURS = 8760

export default function CapacityFactor({ level }: InteractiveProps) {
  return level === 'junior' ? <WindyDays /> : <Worksheet senior={level === 'senior'} />
}

/** Junior version: count the windy days at two sites. */
function WindyDays() {
  const siteA = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1]
  const siteB = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1]
  const [countA, setCountA] = useState('')
  const [countB, setCountB] = useState('')
  const [pick, setPick] = useState<'A' | 'B' | null>(null)
  const okA = Number(countA) === siteA.filter(Boolean).length
  const okB = Number(countB) === siteB.filter(Boolean).length

  const Row = ({ days, label }: { days: number[]; label: string }) => (
    <div>
      <div className="font-display text-lg font-bold">Site {label}</div>
      <div className="mt-1 grid grid-cols-5 gap-2 sm:grid-cols-10">
        {days.map((d, k) => (
          <div key={k} className={`grid aspect-square place-items-center rounded-xl text-2xl ${d ? 'bg-sky-100' : 'bg-black/[0.04]'}`} title={d ? 'Windy' : 'Calm'}>
            {d ? '🌬️' : '😴'}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">🗓️ Count the windy days</h2>
        <p className="text-muted">Turbines only make electricity when it's windy. Here are 10 days at two places.</p>
        <div className="mt-4 space-y-4">
          <Row days={siteA} label="A" />
          <Row days={siteB} label="B" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label>
            <span className="font-bold">Windy days at Site A:</span>
            <input className="input mt-1" type="number" value={countA} onChange={(e) => setCountA(e.target.value)} />
            {countA && <span className="text-sm font-bold">{okA ? '✅ Correct!' : '🤔 Count again'}</span>}
          </label>
          <label>
            <span className="font-bold">Windy days at Site B:</span>
            <input className="input mt-1" type="number" value={countB} onChange={(e) => setCountB(e.target.value)} />
            {countB && <span className="text-sm font-bold">{okB ? '✅ Correct!' : '🤔 Count again'}</span>}
          </label>
        </div>
      </div>
      {okA && okB && (
        <div className="card pop p-5">
          <h2 className="text-xl font-bold">Where should we build the turbine?</h2>
          <div className="mt-3 flex gap-2">
            {(['A', 'B'] as const).map((s) => (
              <button key={s} onClick={() => setPick(s)} className={`btn border-2 ${pick === s ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>Site {s}</button>
            ))}
          </div>
          {pick && (
            <p className={`pop mt-3 rounded-xl p-3 font-bold ${pick === 'A' ? 'bg-leaf-100' : 'bg-sun-100'}`}>
              {pick === 'A' ? '🎉 Yes! Site A has more windy days, so its turbine makes more electricity.' : 'Hmm, Site B has fewer windy days. Which one would make more electricity?'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function Worksheet({ senior }: { senior: boolean }) {
  const [answers, setAnswers] = useState({ max: '', a: '', b: '' })
  const [rated, setRated] = useState(2)
  const [output, setOutput] = useState(5256)
  const maxOutput = rated * HOURS
  const cf = maxOutput ? output / maxOutput : 0

  const check = (key: keyof typeof answers, correct: number, tol: number) => {
    const v = Number(answers[key].replace(/,/g, ''))
    if (!answers[key]) return null
    return Math.abs(v - correct) <= tol
  }
  const results = { max: check('max', 17520, 1), a: check('a', 30, 0.6), b: check('b', 25, 0.6) }

  const field = (key: keyof typeof answers, label: string, suffix: string) => (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input className="input" inputMode="decimal" value={answers[key]} onChange={(e) => setAnswers((s) => ({ ...s, [key]: e.target.value }))} />
        <span className="font-bold">{suffix}</span>
        <span className="w-6 text-xl">{results[key] === null ? '' : results[key] ? '✅' : '❌'}</span>
      </div>
    </label>
  )

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">What is capacity factor?</h2>
        <p className="mt-1">A turbine doesn't run at full power all year, because the wind changes. Capacity factor compares what it <em>really</em> makes with the most it <em>could</em> make.</p>
        <p className="mt-2 rounded-xl bg-black/[0.03] p-3 font-bold">Capacity factor = actual yearly output ÷ (rated power × 8,760 hours)</p>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">📝 Worksheet: compare two sites</h2>
        <p className="text-sm text-muted">A 2 MW turbine. One year has 365 × 24 = 8,760 hours.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[360px] text-left">
            <thead className="text-sm text-muted"><tr><th className="p-2">Site</th><th className="p-2">Actual output in a year</th></tr></thead>
            <tbody>
              <tr className="border-t border-black/5"><td className="p-2 font-bold">Site A</td><td className="p-2">5,256 MWh</td></tr>
              <tr className="border-t border-black/5"><td className="p-2 font-bold">Site B</td><td className="p-2">4,380 MWh</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {field('max', '1. Most it could make (2 × 8,760)', 'MWh')}
          {field('a', '2. Capacity factor of Site A', '%')}
          {field('b', '3. Capacity factor of Site B', '%')}
        </div>
        {results.max === false && <p className="mt-2 text-sm">Hint: multiply 2 MW by 8,760 hours.</p>}
        {(results.a === false || results.b === false) && <p className="mt-2 text-sm">Hint: divide the site's output by 17,520, then multiply by 100.</p>}
        {results.max && results.a && results.b && (
          <p className="pop mt-3 rounded-xl bg-leaf-100 p-3 font-bold">🎉 All correct! Site A (30%) beats Site B (25%) on wind.</p>
        )}
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🧮 Capacity-factor calculator</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-sm font-bold">Rated power: {rated} MW</span>
            <input type="range" min={0.5} max={15} step={0.5} value={rated} onChange={(e) => setRated(Number(e.target.value))} className="w-full accent-leaf-600" />
          </label>
          <label>
            <span className="text-sm font-bold">Actual output: {output.toLocaleString('en-IN')} MWh/year</span>
            <input type="range" min={0} max={Math.round(maxOutput)} step={10} value={Math.min(output, maxOutput)} onChange={(e) => setOutput(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="h-6 flex-1 overflow-hidden rounded-full bg-black/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-leaf-500 transition-all" style={{ width: `${Math.min(100, cf * 100)}%` }} />
          </div>
          <div className="font-display text-3xl font-extrabold">{(Math.min(1, cf) * 100).toFixed(0)}%</div>
        </div>
        {senior && (
          <p className="mt-2 text-sm text-muted">
            That equals about {Math.round(Math.min(1, cf) * HOURS).toLocaleString('en-IN')} "full-power hours" a year. Typical values: solar 17–22%, onshore wind 25–35%, offshore wind 40–50%.
          </p>
        )}
      </div>

      <div className="card bg-sky-100 p-5">
        <h2 className="text-lg font-bold">💬 Discuss</h2>
        <p>Capacity factor isn't everything. What else could change which site you choose? Think about land cost, distance to the grid, and whether local people support the project.</p>
      </div>
    </div>
  )
}
