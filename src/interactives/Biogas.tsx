import { useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, Steam, reducedMotion, useStillIfAsked } from './motion'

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
  const [food, setFood] = useState('')
  const svg = useStillIfAsked()
  const slide = useRef<SVGAnimateMotionElement>(null)
  const show = useRef<SVGAnimateElement>(null)

  const feed = (f: (typeof FEED)[number]) => {
    if (!f.ok) {
      setMsg({ ok: false, text: `Oh no! Microbes can't eat ${f.name.toLowerCase()}. It doesn't rot, so it makes no gas. Recycle it instead.` })
      return
    }
    setFood(f.emoji)
    if (!reducedMotion()) {
      slide.current?.beginElement()
      show.current?.beginElement()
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

  const burning = gas >= 20
  const level2 = 24 + slurry * 0.2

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
        <svg ref={svg} viewBox="22 472 726 225" className="block w-full rounded-xl" role="img" aria-label="Biogas plant: inlet, digester dome, gas pipe to stove, and slurry outlet">
          <image href="/ui/biogas.webp" x="22" y="472" width="726" height="225" />

          {/* gas filling the dome */}
          <path d="M221 626 V602 Q222 531 352 530 Q483 531 484 602 V626 Q420 632 352 626 Q290 632 221 626 Z" fill="#8ee000" opacity={gas / 150} style={{ transition: 'opacity 0.6s' }} />
          {Array.from({ length: Math.max(2, Math.round(gas / 9)) }).map((_, k) => {
            const x = 240 + ((k * 67) % 225)
            const time = { dur: `${2.4 + (k % 4) * 0.4}s`, begin: `${-k * 0.7}s`, repeatCount: 'indefinite' }
            return (
              <circle key={k} cx={x} r={3 + (k % 3)} fill="#eaffb0" stroke="#7cb518">
                <animate attributeName="cy" values={`670;${552 + Math.abs(x - 352) / 5}`} {...time} />
                <animate attributeName="opacity" values="0;1;1;0" {...time} />
              </circle>
            )
          })}

          {/* the last thing fed slides down the inlet pipe */}
          <text fontSize="24" textAnchor="middle" dominantBaseline="central" opacity="0">
            {food}
            <animateMotion ref={slide} path="M106 535 L112 572 L152 588 L215 632 L262 655" dur="1.5s" begin="indefinite" />
            <animate ref={show} attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" dur="1.5s" begin="indefinite" />
          </text>

          {/* stove on its table, with a pot */}
          <path d="M582 566 V595 M673 566 V595" stroke="#3b3430" strokeWidth="6" />
          {burning && <Dots path="M356 524 V490 H611 V528" n={7} dur={3} r={3.5} fill="#d8ff8a" />}
          {burning && [636, 648, 660].map((x, k) => (
            <path key={x} d={`M${x - 5} 543 Q${x - 6} 533 ${x} 524 Q${x + 6} 533 ${x + 5} 543 Z`} fill="#2fa8ff" stroke="#bfe8ff">
              <animate attributeName="d" values={`M${x - 5} 543 Q${x - 6} 533 ${x} 524 Q${x + 6} 533 ${x + 5} 543 Z;M${x - 5} 543 Q${x - 7} 536 ${x + 1} 529 Q${x + 6} 535 ${x + 5} 543 Z;M${x - 5} 543 Q${x - 6} 533 ${x} 524 Q${x + 6} 533 ${x + 5} 543 Z`} dur="0.5s" begin={`${-k * 0.17}s`} repeatCount="indefinite" />
            </path>
          ))}
          {burning && <Steam x={648} y={496} size={4} rise={18} />}
          <path d="M630 543 V522 M666 543 V522" stroke="#1f2937" strokeWidth="2.5" />
          <path d="M626 503 H670 V516 Q670 524 662 524 H634 Q626 524 626 516 Z" fill="#c9d1da" stroke="#4b5563" strokeWidth="2" />
          <path d="M621 503 H675 M643 499 H653" stroke="#4b5563" strokeWidth="4" strokeLinecap="round" />

          {/* slurry level */}
          <rect x="577" y="604" width="104" height={46 - level2} fill="#eef2dc" opacity="0.92" style={{ transition: 'height 0.6s' }} />

          <g fontWeight="800" fill="#141414" textAnchor="middle">
            <text x="106" y="534" fontSize="17">Inlet</text>
            <text x="352" y="572" fontSize="21">Digester</text>
            <text x="352" y="595" fontSize="15" fontWeight="600">{level === 'junior' ? 'tiny microbes at work' : 'no air: microbes make methane'}</text>
            <text x="713" y="560" fontSize="17">Stove</text>
            <text x="620" y="678" fontSize="17">Slurry = fertiliser</text>
          </g>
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
