import { useState } from 'react'
import { Area, ComposedChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import { sunHeight } from '../lib/solarDay'

/** A town powered by solar + wind, in MW. Teaching numbers. */
function day(cloudy: boolean, calm: boolean) {
  return Array.from({ length: 25 }, (_, h) => {
    const solar = 60 * sunHeight(h) ** 1.2 * (cloudy ? 0.3 : 1)
    const wind = (calm ? 4 : 22) + (calm ? 0 : 8 * Math.sin((h + 3) / 3.5))
    const demand = 45 + 18 * Math.exp(-((h - 9) ** 2) / 6) + 35 * Math.exp(-((h - 20) ** 2) / 5)
    return { h: `${h}:00`, solar: Math.round(solar), wind: Math.round(wind), supply: Math.round(solar + wind), demand: Math.round(demand) }
  })
}

export default function Intermittency({ level }: InteractiveProps) {
  const [cloudy, setCloudy] = useState(false)
  const [calm, setCalm] = useState(false)
  const data = day(cloudy, calm)
  const shortHours = data.filter((d) => d.supply < d.demand).length
  const spareHours = data.filter((d) => d.supply > d.demand + 5).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={cloudy ? 'btn-primary' : 'btn-ghost'} onClick={() => setCloudy(!cloudy)}>☁️ Cloudy day</button>
        <button className={calm ? 'btn-primary' : 'btn-ghost'} onClick={() => setCalm(!calm)}>🍃 Calm day (no wind)</button>
      </div>
      <div className="card p-4">
        <div className="h-80">
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis interval="equidistantPreserveStart" minTickGap={14} dataKey="h" />
              <YAxis unit=" MW" width={78} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="wind" stackId="s" name="Wind" stroke="#2f8fe0" fill="#2f8fe055" />
              <Area type="monotone" dataKey="solar" stackId="s" name="Solar" stroke="#f59e0b" fill="#f59e0b66" />
              <Line type="monotone" dataKey="demand" name="What the town needs" stroke="#cfe3ff" strokeWidth={3} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card bg-red-50 p-4">
          <div className="text-sm font-bold text-muted">Hours with NOT enough power</div>
          <div className="font-display text-3xl font-extrabold text-red-700">{shortHours} of 25</div>
        </div>
        <div className="card bg-leaf-50 p-4">
          <div className="text-sm font-bold text-muted">Hours with power to spare</div>
          <div className="font-display text-3xl font-extrabold text-leaf-700">{spareHours} of 25</div>
        </div>
      </div>
      <div className="card p-5">
        <p className="text-lg">
          {level === 'junior'
            ? 'The sun sets every evening, and some days are cloudy or calm. So we need ways to save energy for later, like batteries!'
            : level === 'middle'
              ? 'Solar and wind go up and down with the weather and time of day, but people need power all the time. This is called intermittency. Storage and a flexible grid fill the gaps.'
              : 'Supply and demand must match second by second, or grid frequency drifts. Variable renewables need flexibility: storage, demand response, interconnection and fast-ramping plants.'}
        </p>
      </div>
    </div>
  )
}
