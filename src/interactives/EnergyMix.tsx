import { useState } from 'react'
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'

/**
 * Rounded teaching figures for India, around 2025.
 * Capacity = size of power plants; generation = electricity actually produced in a year.
 * Check CEA / MNRE dashboards for current numbers before using them in class.
 */
const MIX = [
  { name: 'Coal', emoji: '🪨', capacity: 45, generation: 73, color: '#57534e', renewable: false, about: 'Still the biggest source. Coal plants run day and night, so they make far more electricity than their size share suggests.' },
  { name: 'Solar', emoji: '☀️', capacity: 24, generation: 8, color: '#f59e0b', renewable: true, about: 'The fastest-growing source in India. Solar plants only make power when the sun shines.' },
  { name: 'Wind', emoji: '🌬️', capacity: 11, generation: 5, color: '#2f8fe0', renewable: true, about: 'Mostly in windy states like Tamil Nadu, Gujarat and Karnataka. Strongest in the monsoon months.' },
  { name: 'Large hydro', emoji: '💧', capacity: 10, generation: 8, color: '#0ea5a4', renewable: true, about: 'Dams in the hills, especially in the Himalayas and the north-east.' },
  { name: 'Gas', emoji: '🔥', capacity: 5, generation: 2, color: '#a8a29e', renewable: false, about: 'Gas plants can start quickly, but gas is costly and much of it is imported.' },
  { name: 'Bio and small hydro', emoji: '🌾', capacity: 3, generation: 1, color: '#65a30d', renewable: true, about: 'Power from farm waste, sugarcane leftovers and small river plants.' },
  { name: 'Nuclear', emoji: '⚛️', capacity: 2, generation: 3, color: '#8b5cf6', renewable: false, about: 'Low-carbon but not renewable: it uses uranium fuel.' },
]

export default function EnergyMix({ level }: InteractiveProps) {
  const [active, setActive] = useState(0)
  const a = MIX[active]
  const renewableShare = MIX.filter((m) => m.renewable).reduce((s, m) => s + m.capacity, 0)

  return (
    <div className="space-y-4">
      <div className="card grid gap-4 p-4 md:grid-cols-[1fr_280px]">
        <div className="h-72">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={MIX}
                dataKey="capacity"
                nameKey="name"
                innerRadius="45%"
                outerRadius="85%"
                paddingAngle={2}
                onClick={(_, i) => setActive(i)}
                isAnimationActive
              >
                {MIX.map((m, i) => (
                  <Cell key={m.name} fill={m.color} stroke={i === active ? '#1c2a24' : '#fff'} strokeWidth={i === active ? 3 : 2} className="cursor-pointer" />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col justify-center">
          <div className="text-5xl">{a.emoji}</div>
          <div className="font-display text-2xl font-bold">{a.name}</div>
          <div className="text-3xl font-extrabold" style={{ color: a.color }}>{a.capacity}%</div>
          <div className="text-sm text-muted">of power-plant capacity</div>
          <span className={`chip mt-2 w-fit ${a.renewable ? 'bg-leaf-100 text-leaf-700' : 'bg-stone-200'}`}>
            {a.renewable ? '♻️ Renewable' : 'Not renewable'}
          </span>
          <p className="mt-2 text-sm">{a.about}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {MIX.map((m, i) => (
          <button
            key={m.name}
            onClick={() => setActive(i)}
            className={`chip border-2 py-1 text-sm ${i === active ? 'border-ink' : 'border-transparent bg-black/5'}`}
          >
            <span className="h-3 w-3 rounded-full" style={{ background: m.color }} /> {m.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <div className="text-sm font-bold text-muted">Clean sources today</div>
          <div className="font-display text-4xl font-extrabold text-leaf-600">About {renewableShare}%</div>
          <p className="text-sm">of India's power-plant capacity is renewable. Add nuclear and it is about half: India reached 50% non-fossil capacity in 2025.</p>
        </div>
        <div className="card p-5">
          <div className="text-sm font-bold text-muted">India's targets 🎯</div>
          <ul className="mt-1 space-y-1">
            <li><strong>2030:</strong> 500 GW of power plants that don't burn fossil fuels</li>
            <li><strong>2070:</strong> net zero, adding no extra greenhouse gases overall</li>
          </ul>
        </div>
      </div>

      {level === 'senior' && (
        <div className="card p-5">
          <h2 className="text-xl font-bold">Capacity vs. generation</h2>
          <p className="text-sm text-muted">
            Solar is about a quarter of capacity but under a tenth of the electricity generated. Why? A solar plant only runs in daylight, while coal runs around the clock. This idea, the <em>capacity factor</em>, returns in Module 3.
          </p>
          <div className="mt-3 h-72">
            <ResponsiveContainer>
              <BarChart data={MIX} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" unit="%" />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend />
                <Bar dataKey="capacity" name="Share of capacity" fill="#22a55a" radius={[0, 4, 4, 0]} />
                <Bar dataKey="generation" name="Share of generation" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <p className="text-xs text-muted">Rounded teaching figures for about 2025. Check the CEA and MNRE websites for the latest numbers.</p>
    </div>
  )
}
