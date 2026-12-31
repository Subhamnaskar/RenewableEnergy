import { useEffect, useRef, useState } from 'react'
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

// Positions are pixels in the original picture (1774 x 887); solar-oven.webp is its middle, from 16,16.
/** Light into the box: one ray bounces off the foil, one goes straight in. Both end on the black paper. */
const LIGHT = ['M335 187 L1215 277 L932 525 L830 690', 'M332 226 L745 430 L960 535 L1180 690']
const HEAT = [570, 690, 810, 930, 1050, 1170, 1290, 1410]

function OvenDiagram() {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])
  const loop = { repeatCount: 'indefinite' }
  return (
    <div className="card overflow-hidden rounded-3xl p-0">
      <svg ref={svg} viewBox="16 16 1742 855" className="block w-full" role="img" aria-label="Solar oven. Light from the sun reflects off the foil flap and goes through the plastic wrap onto the black paper. The paper warms up and the heat stays inside the box.">
        <defs>
          <radialGradient id="oven-sun"><stop offset="0.35" stopColor="#ffe27a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffc02e" stopOpacity="0" /></radialGradient>
          <radialGradient id="oven-glint"><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#fff7c4" stopOpacity="0.7" /><stop offset="1" stopColor="#fff3a0" stopOpacity="0" /></radialGradient>
          <linearGradient id="oven-hot"><stop offset="0" stopColor="#ff5a1f" stopOpacity="0.35" /><stop offset="0.5" stopColor="#ff6a1f" stopOpacity="0.95" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0.35" /></linearGradient>
          <clipPath id="oven-wrap"><path d="M518 512 H1440 L1522 555 H458 Z" /></clipPath>
          <clipPath id="oven-label"><rect x="657" y="429" width="284" height="66" rx="16" /></clipPath>
          <clipPath id="oven-foil"><path d="M1230 140 L1238 232 L1444 508 L1520 540 L1250 150 Z" /></clipPath>
        </defs>
        <image href="/ui/solar-oven.webp" x="16" y="16" width="1742" height="855" />

        <circle cx="222" cy="155" r="170" fill="url(#oven-sun)">
          <animate attributeName="r" values="150;205;150" dur="3.5s" {...loop} />
        </circle>

        {/* shine sliding over the foil and the plastic wrap */}
        <g clipPath="url(#oven-foil)">
          <path d="M1180 60 L1420 -10 L1420 40 L1180 110 Z" fill="#fff" opacity="0.65">
            <animateTransform attributeName="transform" type="translate" values="0 0;160 560;160 560" keyTimes="0;0.6;1" dur="4s" {...loop} />
          </path>
        </g>
        <g clipPath="url(#oven-wrap)">
          <path d="M0 560 H90 L170 505 H80 Z" fill="#fff" opacity="0.7">
            <animateTransform attributeName="transform" type="translate" values="360 0;1560 0;1560 0" keyTimes="0;0.65;1" dur="5s" {...loop} />
          </path>
        </g>

        {/* the black paper warms up */}
        <rect x="500" y="678" width="994" height="66" fill="url(#oven-hot)">
          <animate attributeName="opacity" values="0.25;0.85;0.25" dur="3s" {...loop} />
        </rect>
        {/* heat rises but stays under the plastic wrap */}
        {HEAT.map((x, k) => (
          <path key={x} d={`M${x} 0 q-16 -15 0 -30 t0 -30`} stroke="#e8401c" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0">
            <animateTransform attributeName="transform" type="translate" values="0 672;0 628" dur="2.6s" begin={`${-k * 0.55}s`} {...loop} />
            <animate attributeName="opacity" values="0;0.85;0" dur="2.6s" begin={`${-k * 0.55}s`} {...loop} />
          </path>
        ))}

        {/* light */}
        {LIGHT.map((path, r) =>
          [0, 1, 2, 3, 4].map((k) => (
            <g key={`${r}-${k}`}>
              <circle r="22" fill="#fff2a8" opacity="0.55" />
              <circle r="11" fill="#fff" stroke="#ff9d00" strokeWidth="4" />
              <animateMotion path={path} dur={r ? '3s' : '4.5s'} begin={`${(-k * (r ? 3 : 4.5)) / 5}s`} {...loop} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.9;1" dur={r ? '3s' : '4.5s'} begin={`${(-k * (r ? 3 : 4.5)) / 5}s`} {...loop} />
            </g>
          )),
        )}
        {/* the label again, so the light passes behind its words */}
        <image href="/ui/solar-oven.webp" x="16" y="16" width="1742" height="855" clipPath="url(#oven-label)" />
        <circle cx="1222" cy="262" r="60" fill="url(#oven-glint)">
          <animate attributeName="r" values="45;95;45" dur="0.9s" {...loop} />
        </circle>
      </svg>
      {/* the words in the picture are too small to read on a phone */}
      <ol className="list-decimal space-y-1 py-3 pl-9 pr-4 text-sm text-ink sm:hidden">
        <li><b>Sun</b> sends light rays.</li>
        <li><b>Foil flap</b> bounces light into the box.</li>
        <li><b>Plastic wrap</b> lets light in and keeps warm air inside.</li>
        <li><b>Black paper</b> turns the light into heat.</li>
      </ol>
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
