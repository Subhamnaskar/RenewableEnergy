import { useRef, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { Dots, reducedMotion, Steam, useStillIfAsked } from './motion'

const FEED = [
  { name: 'Cow dung', emoji: '🐄', ok: true, gas: 22 },
  { name: 'Vegetable peels', emoji: '🥕', ok: true, gas: 15 },
  { name: 'Leftover food', emoji: '🍛', ok: true, gas: 18 },
  { name: 'Crop waste', emoji: '🌾', ok: true, gas: 12 },
  { name: 'Plastic bag', emoji: '🛍️', ok: false, gas: 0 },
  { name: 'Glass bottle', emoji: '🍾', ok: false, gas: 0 },
  { name: 'Metal can', emoji: '🥫', ok: false, gas: 0 },
]

/** Name tag drawn over the one in the picture, so the words stay sharp; larger on phones. */
function Tag({ x, y, w, text, big }: { x: number; y: number; w: number; text: string; big: boolean }) {
  const h = big ? 88 : 60
  const width = big ? w * 1.75 : w
  const cx = Math.min(x, 1764 - width / 2)
  return (
    <g>
      <rect x={cx - width / 2} y={y - h / 2} width={width} height={h} rx="17" fill="#04245c" stroke="#25d8ff" strokeWidth="4" />
      <text x={cx} y={y} fontSize={big ? 56 : 33} fontWeight="800" fill="#fff" textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  )
}

/** The way the gas takes: out of the dome, along the green pipe, to the burner. */
const PIPE = 'M848 270 V240 Q850 214 890 214 H1392 Q1430 214 1430 250 V312 Q1432 342 1488 342'

export default function Biogas({ level }: InteractiveProps) {
  const [gas, setGas] = useState(10)
  const [slurry, setSlurry] = useState(0)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [meals, setMeals] = useState(0)
  const [food, setFood] = useState('')
  const [big] = useState(() => window.innerWidth < 640)
  const svg = useStillIfAsked()
  const slide = useRef<SVGAnimateMotionElement>(null)
  const show = useRef<SVGAnimateElement>(null)
  const out = useRef<SVGAnimateElement>(null)

  const feed = (f: (typeof FEED)[number]) => {
    if (!f.ok) {
      setMsg({ ok: false, text: `Oh no! Microbes can't eat ${f.name.toLowerCase()}. It doesn't rot, so it makes no gas. Recycle it instead.` })
      return
    }
    setFood(f.emoji)
    if (!reducedMotion()) {
      slide.current?.beginElement()
      show.current?.beginElement()
      out.current?.beginElement()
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
  // the tank starts almost empty and fills as the plant is fed
  const slurryTop = 672 - slurry * 0.72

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
        <svg ref={svg} viewBox="0 62 1774 818" className="block w-full rounded-xl" role="img" aria-label="Biogas plant: food waste goes in at the inlet, the digester makes gas for the stove, and slurry comes out as fertiliser">
          <defs>
            <clipPath id="bio-window"><path d="M540 700 V520 Q546 448 574 428 Q840 420 1106 428 Q1128 448 1134 520 V700 Q840 722 540 700 Z" /></clipPath>
            <radialGradient id="bio-bubble" cx="0.35" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" />
              <stop offset="0.35" stopColor="#ffe48a" stopOpacity="0.35" />
              <stop offset="0.8" stopColor="#e2a92c" stopOpacity="0.25" />
              <stop offset="1" stopColor="#fff3b8" stopOpacity="0.95" />
            </radialGradient>
            <linearGradient id="bio-flame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#1557ff" />
              <stop offset="0.6" stopColor="#2fb4ff" />
              <stop offset="1" stopColor="#d6f6ff" />
            </linearGradient>
            <linearGradient id="bio-slurry" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a5ad12" />
              <stop offset="1" stopColor="#7f880a" />
            </linearGradient>
          </defs>
          <image href="/ui/biogas-plant.webp" x="0" y="62" width="1774" height="818" />

          {/* old farm windmill, turning */}
          <g transform="translate(475 203)">
            <path d="M-6 6 L-48 9 V-3 L-6 0 Z" fill="#3f5061" />
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite" />
              {Array.from({ length: 12 }, (_, k) => (
                <path key={k} transform={`rotate(${k * 30})`} d="M-2 -7 L-6 -28 H5 L2 -7 Z" fill={k % 2 ? '#41556a' : '#5b7086'} />
              ))}
              <circle r="5" fill="#2b3947" />
            </g>
          </g>

          <g clipPath="url(#bio-window)">
            {/* gas filling the dome */}
            <rect x="530" y="415" width="620" height="125" fill="#a6f000" opacity={gas / 210} style={{ transition: 'opacity 0.6s' }} />
            {/* the surface rocks to and fro */}
            <image href="/ui/biogas-surface.webp" x="520" y="494" width="632" height="72" preserveAspectRatio="none">
              <animateTransform attributeName="transform" type="translate" values="-9 -2;9 3;-9 -2" dur="4.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" repeatCount="indefinite" />
            </image>
            {/* the more gas, the more bubbles */}
            {Array.from({ length: 7 + Math.round(gas / 7) }, (_, k) => {
              const x = 566 + ((k * 197) % 540)
              const size = 7 + ((k * 5) % 10)
              const time = { dur: `${3 + (k % 5) * 0.55}s`, begin: `${-k * 0.83}s`, repeatCount: 'indefinite' }
              return (
                <circle key={k} r={size} fill="url(#bio-bubble)" stroke="#ffeaa6" strokeWidth="1.5">
                  <animate attributeName="cy" values="705;532;470" keyTimes="0;0.72;1" {...time} />
                  <animate attributeName="cx" values={`${x};${x + 9};${x - 5};${x + 4}`} {...time} />
                  <animate attributeName="r" values={`${size * 0.6};${size};${size * 1.35}`} keyTimes="0;0.72;1" {...time} />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" {...time} />
                </circle>
              )
            })}
          </g>

          {burning && (
            <>
              <Dots path={PIPE} n={11} dur={4} r={7} fill="#e9ffb0" stroke="#5d9c12" />
              {Array.from({ length: 9 }, (_, k) => {
                const x = 1512 + k * 10
                const flame = (h: number, lean: number) => `M${x - 6} 387 Q${x - 7} ${387 - h * 0.5} ${x + lean} ${387 - h} Q${x + 7} ${387 - h * 0.5} ${x + 6} 387 Z`
                return (
                  <path key={k} d={flame(20, 0)} fill="url(#bio-flame)">
                    <animate attributeName="d" values={`${flame(20, 0)};${flame(14, 2)};${flame(23, -2)};${flame(20, 0)}`} dur="0.6s" begin={`${-k * 0.13}s`} repeatCount="indefinite" />
                  </path>
                )
              })}
              <Steam x={1484} y={272} size={10} rise={62} />
              <Steam x={1622} y={272} size={10} rise={62} />
            </>
          )}

          {/* slurry tank */}
          <path d="M1184 612 H1352" stroke="#99a20f" strokeWidth="26" strokeLinecap="round" opacity="0">
            <animate ref={out} attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.2;0.75;1" dur="2.4s" begin="indefinite" />
          </path>
          <g style={{ transform: `translateY(${slurryTop - 600}px)`, transition: 'transform 0.9s' }}>
            <clipPath id="bio-tank"><path d="M1360 560 H1581 V690 Q1581 699 1570 699 H1372 Q1360 699 1360 690 Z" style={{ transform: `translateY(${600 - slurryTop}px)`, transition: 'transform 0.9s' }} /></clipPath>
            <g clipPath="url(#bio-tank)">
              <rect x="1358" y="600" width="226" height="110" fill="url(#bio-slurry)" />
              <path d="M1340 600 Q1370 594 1400 600 T1460 600 T1520 600 T1580 600 T1640 600" stroke="#dbe04a" strokeWidth="5" fill="none">
                <animateTransform attributeName="transform" type="translate" values="-18 0;0 0;-18 0" dur="3.4s" repeatCount="indefinite" />
              </path>
            </g>
          </g>
          <path d="M1374 575 V684" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.45" />

          {/* the last thing fed drops on the heap and slides down the inlet pipe */}
          <text fontSize="64" textAnchor="middle" dominantBaseline="central" opacity="0">
            {food}
            <animateMotion ref={slide} path="M235 300 L238 415 L330 452 L490 570 L600 640" dur="1.9s" begin="indefinite" />
            <animate ref={show} attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" dur="1.9s" begin="indefinite" />
          </text>

          <Tag x={235} y={337} w={126} text="Inlet" big={big} />
          <Tag x={832} y={big ? 372 : 386} w={188} text="Digester" big={big} />
          <Tag x={1150} y={138} w={164} text="Biogas" big={big} />
          <Tag x={1549} y={big ? 176 : 192} w={140} text="Stove" big={big} />
          <Tag x={1468} y={big ? 776 : 762} w={big ? 340 : 302} text="Slurry = fertiliser" big={big} />
          <text x="838" y={big ? 468 : 460} fontSize={big ? 36 : 27} fontWeight="700" fill="#fffbe8" stroke="#2c230a" strokeWidth="6" paintOrder="stroke" textAnchor="middle" dominantBaseline="central">
            {level === 'junior' ? 'tiny microbes at work' : 'no air: microbes make methane'}
          </text>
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
