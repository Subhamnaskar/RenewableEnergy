import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'

const MATERIALS = ['🍕 Empty pizza box', '🪙 Aluminium foil', '🎞️ Clear plastic wrap', '⬛ Black paper', '📏 Ruler and stick', '✂️ Scissors (adult helps)', '🧴 Tape or glue']

const STEPS = [
  'Ask an adult to cut a flap in the pizza-box lid, leaving one side attached.',
  'Line the inside of the flap with foil, shiny side out.',
  'Cover the opening in the lid with clear plastic wrap and tape it tight.',
  'Line the bottom of the box with black paper.',
  'Set the box in direct sunlight on a clear day. Prop the flap open with a stick so it reflects sunlight inside.',
]

const TIMES = [0, 10, 20, 30, 40, 50, 60]

export default function SolarOven({ level }: InteractiveProps) {
  const [checked, setChecked] = useState<Set<number>>(new Set())

  return (
    <div className="space-y-4">
      <div className="card flex gap-3 border-red-200 bg-red-50 p-4">
        <span className="text-2xl">🦺</span>
        <p><strong>Safety:</strong> an adult helps with cutting and with anything hot. The inside of the oven can get hot enough to burn, so use an oven glove.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-[240px_1fr]">
        <div className="card p-5">
          <h2 className="text-lg font-bold">You need</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {MATERIALS.map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-bold">Build it</h2>
          <ol className="mt-2 space-y-2">
            {STEPS.map((s, k) => (
              <li key={k}>
                <label className="flex cursor-pointer gap-3 rounded-xl p-2 hover:bg-black/[0.03]">
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-leaf-600"
                    checked={checked.has(k)}
                    onChange={() => setChecked((c) => { const n = new Set(c); if (n.has(k)) n.delete(k); else n.add(k); return n })}
                  />
                  <span className={checked.has(k) ? 'text-muted line-through' : ''}><strong>{k + 1}.</strong> {s}</span>
                </label>
              </li>
            ))}
          </ol>
          {checked.size === STEPS.length && <p className="pop mt-2 font-bold text-leaf-700">🎉 Your solar oven is ready!</p>}
        </div>
      </div>

      <OvenDiagram />

      {level === 'junior' && <JuniorTask />}
      {level === 'middle' && <TempLogger series={['Inside the oven']} />}
      {level === 'senior' && <FairTest />}

      <div className="card p-5">
        <h2 className="text-lg font-bold">Why does it get hot?</h2>
        <ul className="mt-2 space-y-1">
          <li>🪞 The <strong>foil</strong> reflects extra sunlight into the box.</li>
          <li>⬛ The <strong>black paper</strong> soaks up the light and turns it into heat.</li>
          <li>🎞️ The <strong>plastic wrap</strong> lets sunlight in but stops warm air escaping, like a car parked in the sun.</li>
        </ul>
      </div>
    </div>
  )
}

function OvenDiagram() {
  return (
    <div className="card p-4">
      <svg viewBox="0 0 400 180" className="mx-auto w-full max-w-lg" role="img" aria-label="Solar oven: sunlight reflects off the foil flap through plastic wrap onto black paper">
        <circle cx="40" cy="30" r="18" fill="#fbbf24" />
        <path d="M60 40 L230 40 L200 120" stroke="#f59e0b" strokeWidth="3" fill="none" className="flow-line" />
        <path d="M70 60 L190 120" stroke="#f59e0b" strokeWidth="3" fill="none" className="flow-line" />
        <rect x="120" y="120" width="200" height="45" fill="#d6a76a" stroke="#8a5a3b" strokeWidth="2" />
        <rect x="128" y="150" width="184" height="10" fill="#1c1917" />
        <line x1="120" y1="120" x2="320" y2="120" stroke="#7dd3fc" strokeWidth="4" />
        <line x1="320" y1="120" x2="250" y2="30" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
        <line x1="316" y1="116" x2="248" y2="30" stroke="#e2e8f0" strokeWidth="3" />
        <text x="275" y="62" fontSize="11" fontWeight="800" fill="#334155">foil flap</text>
        <text x="150" y="113" fontSize="11" fontWeight="800" fill="#0369a1">plastic wrap</text>
        <text x="190" y="178" fontSize="11" fontWeight="800" fill="#1c2a24">black paper</text>
      </svg>
    </div>
  )
}

function JuniorTask() {
  const [guess, setGuess] = useState<string | null>(null)
  return (
    <div className="card p-5">
      <h2 className="text-xl font-bold">🍫 The chocolate test</h2>
      <p>Put a piece of chocolate inside and wait. What do you think will happen?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {['It will melt 🫠', 'It will stay the same 🍫', 'It will freeze 🧊'].map((g) => (
          <button key={g} onClick={() => setGuess(g)} className={`btn border-2 ${guess === g ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>{g}</button>
        ))}
      </div>
      {guess && (
        <p className="pop mt-3 rounded-xl bg-sky-100 p-3">
          Your guess: <strong>{guess}</strong>. Now try it with an adult and see! Then draw your oven and say why it gets warm.
        </p>
      )}
    </div>
  )
}

function TempLogger({ series }: { series: string[] }) {
  const [data, setData] = useState<Record<string, (number | '')[]>>(() => Object.fromEntries(series.map((s) => [s, TIMES.map(() => '' as const)])))
  const colors = ['#f59e0b', '#2f8fe0']
  const chart = TIMES.map((t, k) => ({ t, ...Object.fromEntries(series.map((s) => [s, data[s][k] === '' ? null : data[s][k]])) }))
  const anyData = series.some((s) => data[s].some((v) => v !== ''))

  return (
    <div className="card p-5">
      <h2 className="text-xl font-bold">🌡️ Temperature log</h2>
      <p className="text-sm text-muted">Measure the temperature inside every 10 minutes and type it in. Your line graph draws itself.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] table-fixed text-sm">
          <thead>
            <tr>
              <th className="w-28 p-1 text-left">Minutes</th>
              {TIMES.map((t) => <th key={t} className="p-1">{t}</th>)}
            </tr>
          </thead>
          <tbody>
            {series.map((s) => (
              <tr key={s}>
                <td className="p-1 font-bold">{s} (°C)</td>
                {TIMES.map((_, k) => (
                  <td key={k} className="p-1">
                    <input
                      type="number"
                      className="input px-1 py-1 text-center"
                      value={data[s][k]}
                      aria-label={`${s} at ${TIMES[k]} minutes`}
                      onChange={(e) => {
                        const v = e.target.value === '' ? '' : Number(e.target.value)
                        setData((d) => ({ ...d, [s]: d[s].map((x, j) => (j === k ? v : x)) }))
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!anyData && (
        <button
          className="btn-ghost mt-3 text-sm"
          onClick={() =>
            setData(Object.fromEntries(series.map((s, i) => [s, TIMES.map((t) => Math.round(30 + (i ? 22 : 35) * (1 - Math.exp(-t / 22))))])))
          }
        >
          No sun today? Fill in sample data
        </button>
      )}
      <div className="mt-4 h-64">
        <ResponsiveContainer>
          <LineChart data={chart} margin={{ right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
            <XAxis dataKey="t" label={{ value: 'minutes', position: 'insideBottomRight', offset: -4 }} />
            <YAxis unit="°C" domain={['auto', 'auto']} />
            <Tooltip />
            {series.length > 1 && <Legend />}
            {series.map((s, i) => (
              <Line key={s} type="monotone" dataKey={s} stroke={colors[i]} strokeWidth={3} dot={{ r: 4 }} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function FairTest() {
  const [change, setChange] = useState('Flap angle')
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-xl font-bold">⚖️ Run a fair test</h2>
        <p>Build two ovens. Change <strong>one thing only</strong> and keep everything else the same.</p>
        <label className="mt-3 block max-w-xs">
          <span className="text-sm font-bold">What will you change?</span>
          <select className="input mt-1" value={change} onChange={(e) => setChange(e.target.value)}>
            <option>Flap angle</option>
            <option>With or without foil</option>
            <option>With or without black paper</option>
          </select>
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-sun-100 p-3"><strong>Change:</strong> {change}</div>
          <div className="rounded-xl bg-leaf-50 p-3">
            <strong>Keep the same:</strong> box size, {['Flap angle', 'With or without foil', 'With or without black paper'].filter((c) => c !== change).map((c) => c.replace('With or without ', '').toLowerCase()).join(', ')}, place, start time and thermometer
          </div>
        </div>
      </div>
      <TempLogger series={['Oven A', 'Oven B']} />
    </div>
  )
}
