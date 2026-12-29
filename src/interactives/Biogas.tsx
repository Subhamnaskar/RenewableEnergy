import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const FEED = [
  { name: 'Cow dung', emoji: '🐄', ok: true, gas: 22 },
  { name: 'Vegetable peels', emoji: '🥕', ok: true, gas: 15 },
  { name: 'Leftover food', emoji: '🍛', ok: true, gas: 18 },
  { name: 'Crop waste', emoji: '🌾', ok: true, gas: 12 },
  { name: 'Plastic bag', emoji: '🛍️', ok: false, gas: 0 },
  { name: 'Glass bottle', emoji: '🍾', ok: false, gas: 0 },
  { name: 'Metal can', emoji: '🥫', ok: false, gas: 0 },
]

export default function Biogas({ level }: InteractiveProps) {
  const [gas, setGas] = useState(10)
  const [slurry, setSlurry] = useState(0)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [meals, setMeals] = useState(0)

  const feed = (f: (typeof FEED)[number]) => {
    if (!f.ok) {
      setMsg({ ok: false, text: `Oh no! Microbes can't eat ${f.name.toLowerCase()}. It doesn't rot, so it makes no gas. Recycle it instead.` })
      return
    }
    setGas((g) => Math.min(100, g + f.gas))
    setSlurry((s) => Math.min(100, s + 8))
    setMsg({ ok: true, text: `Yum! Microbes are breaking down the ${f.name.toLowerCase()} and making biogas.` })
  }

  const cook = () => {
    if (gas < 20) return
    setGas((g) => g - 20)
    setMeals((m) => m + 1)
    setMsg({ ok: true, text: '🍳 A meal cooked on clean biogas, with no smoky wood fire!' })
  }

  const flame = gas >= 20 ? 0.6 + gas / 120 : 0

  return (
    <div className="space-y-4">
      <p className="font-bold text-muted">Feed the biogas plant! Tap the things that can rot.</p>
      <div className="flex flex-wrap gap-2">
        {FEED.map((f) => (
          <button key={f.name} onClick={() => feed(f)} className="card flex w-24 flex-col items-center p-2 transition hover:-translate-y-0.5">
            <span className="text-3xl">{f.emoji}</span>
            <span className="text-center text-xs font-bold">{f.name}</span>
          </button>
        ))}
      </div>
      {msg && <div className={`pop rounded-xl p-3 font-bold ${msg.ok ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`} role="status">{msg.text}</div>}

      <div className="card p-4">
        <svg viewBox="0 0 560 250" className="w-full" role="img" aria-label="Biogas plant: inlet, digester dome, gas pipe to stove, and slurry outlet">
          <rect y="150" width="560" height="100" fill="#a16207" opacity="0.25" />
          {/* inlet */}
          <rect x="30" y="110" width="60" height="45" fill="#d6b98a" stroke="#8a5a3b" strokeWidth="2" />
          <text x="60" y="102" textAnchor="middle" fontSize="12" fontWeight="800">Inlet</text>
          <path d="M90 140 L150 190" stroke="#8a5a3b" strokeWidth="10" />
          {/* digester */}
          <path d="M140 230 L140 170 Q140 90 240 90 Q340 90 340 170 L340 230 Z" fill="#e7e5e4" stroke="#57534e" strokeWidth="3" />
          <rect x="143" y={230 - 55} width="194" height="55" fill="#78716c" />
          {/* gas space fill */}
          <path d="M143 172 L143 170 Q143 93 240 93 Q337 93 337 170 L337 172 Z" fill="#a3e635" opacity={gas / 140} />
          {Array.from({ length: Math.round(gas / 12) }).map((_, k) => (
            <circle key={k} cx={165 + ((k * 37) % 160)} cy={205 - ((k * 23) % 40)} r="4" fill="#d9f99d">
              <animate attributeName="cy" from={205 - ((k * 23) % 40)} to="120" dur={`${2 + (k % 3)}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <text x="240" y="145" textAnchor="middle" fontSize="13" fontWeight="800">Digester</text>
          <text x="240" y="162" textAnchor="middle" fontSize="11">{level === 'junior' ? 'tiny microbes at work' : 'no air: microbes make methane'}</text>
          {/* gas pipe to stove */}
          <path d="M240 90 L240 40 L460 40 L460 110" stroke="#16a34a" strokeWidth="6" fill="none" />
          <rect x="420" y="110" width="80" height="18" rx="4" fill="#334155" />
          {flame > 0 && (
            <g transform={`translate(460 108) scale(${flame})`}>
              <path d="M-14 0 Q-10 -30 0 -40 Q10 -30 14 0 Z" fill="#38bdf8">
                <animate attributeName="d" values="M-14 0 Q-10 -30 0 -40 Q10 -30 14 0 Z;M-14 0 Q-12 -26 0 -34 Q12 -26 14 0 Z;M-14 0 Q-10 -30 0 -40 Q10 -30 14 0 Z" dur="0.6s" repeatCount="indefinite" />
              </path>
            </g>
          )}
          <text x="460" y="145" textAnchor="middle" fontSize="12" fontWeight="800">Stove</text>
          {/* outlet */}
          <path d="M340 200 L400 170" stroke="#57534e" strokeWidth="10" />
          <rect x="395" y="160" width="80" height="40" fill="#65a30d" opacity={0.3 + slurry / 150} stroke="#3f6212" strokeWidth="2" />
          <text x="435" y="218" textAnchor="middle" fontSize="12" fontWeight="800">Slurry = fertiliser</text>
        </svg>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-lime-100 p-3">
            <div className="text-sm font-bold text-muted">Biogas stored</div>
            <div className="font-display text-2xl font-extrabold">{gas}%</div>
          </div>
          <div className="rounded-xl bg-black/[0.03] p-3">
            <div className="text-sm font-bold text-muted">Meals cooked</div>
            <div className="font-display text-2xl font-extrabold">{meals} 🍲</div>
          </div>
          <button className="btn-sun h-full" onClick={cook} disabled={gas < 20}>🔥 Cook a meal</button>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">{level === 'junior' ? 'Why is this clever?' : 'Bioenergy in a nutshell'}</h2>
        <ul className="mt-2 space-y-1">
          <li>♻️ Waste becomes fuel instead of rotting in a heap.</li>
          <li>🌬️ Clean cooking: no smoky wood or dung-cake fires inside the home.</li>
          <li>🌱 The leftover slurry is a rich fertiliser for fields.</li>
          {level !== 'junior' && <li>🏭 Bigger plants burn or digest farm and city waste to make electricity ("waste-to-energy").</li>}
          {level === 'senior' && <li>⚖️ Biogas is roughly 50–70% methane. Bioenergy is only sustainable if the waste or crops are sourced without clearing forests or competing with food.</li>}
        </ul>
      </div>
    </div>
  )
}
