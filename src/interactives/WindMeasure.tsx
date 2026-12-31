import { Suspense, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Ground } from '../three/Scene3D'
import TurbineModel from '../three/TurbineModel'
import WindMeadow, { Anemometer, TURBINE_AT, WIND_FROM, WindStreaks } from '../three/WindMeadow'

const SCALE = [
  { max: 1, emoji: '🍃', name: 'Calm', sign: 'Smoke rises straight up' },
  { max: 5, emoji: '🎏', name: 'Light breeze', sign: 'Leaves rustle, flags flutter' },
  { max: 10, emoji: '🌳', name: 'Fresh breeze', sign: 'Small trees sway' },
  { max: 17, emoji: '🌬️', name: 'Strong wind', sign: 'Big branches move; hard to use an umbrella' },
  { max: 99, emoji: '🌪️', name: 'Gale or storm', sign: 'Trees bend or break. Stay indoors!' },
]

const curve = Array.from({ length: 31 }, (_, k) => {
  const v = k * 0.5
  return { v, power: Math.round(v ** 3) }
})

export default function WindMeasure({ level }: InteractiveProps) {
  const [wind, setWind] = useState(6)
  const band = SCALE.find((s) => wind <= s.max)!
  const doubled = Math.min(15, wind * 2)
  const [narrow] = useState(() => window.innerWidth < 640)

  return (
    <div className="space-y-4">
      <Scene3D
        camera={narrow ? [1.2, 5.8, 22] : [1.2, 5.1, 17.6]}
        target={[narrow ? 1.6 : 1.2, 4.9, 0]}
        blueSky
        sun={[13, 15, 9]}
        shadowSize={26}
        minDistance={6}
        maxDistance={30}
        maxPolar={1.6}
        minPolar={0.95}
      >
        <ambientLight intensity={0.7} />
        <Suspense fallback={<Ground size={60} color="#5fbf6a" />}>
          <WindMeadow wind={wind} />
        </Suspense>
        <TurbineModel wind={wind} position={TURBINE_AT} scale={0.8} rotationY={WIND_FROM} />
        <Anemometer wind={wind} />
        <WindStreaks wind={wind} />
      </Scene3D>

      <div className="card p-5">
        <label className="block">
          <span className="font-bold">🌬️ Wind speed: {wind} m/s</span>
          <span className="ml-2 text-sm text-muted">({Math.round(wind * 3.6)} km/h)</span>
          <input type="range" min={0} max={20} step={0.5} value={wind} onChange={(e) => setWind(Number(e.target.value))} className="w-full accent-sky-500" />
        </label>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-sky-100 p-3">
          <span className="text-4xl">{band.emoji}</span>
          <div>
            <div className="font-display text-xl font-bold">{band.name}</div>
            <div className="text-sm">{band.sign}</div>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {level === 'junior'
            ? 'The red cups catch the wind and spin. The faster they spin, the windier it is!'
            : 'An anemometer counts how fast its cups spin to measure wind speed. The vane shows the wind direction. Developers measure wind at turbine height for at least a year before building.'}
        </p>
      </div>

      {level === 'junior' ? (
        <div className="card p-5">
          <h2 className="text-xl font-bold">More wind, MUCH more power!</h2>
          <p className="mt-1">When the wind blows twice as fast, a turbine can make about <strong>8 times</strong> more electricity.</p>
          <div className="mt-3 grid grid-cols-2 gap-4 text-center">
            <div className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-sm font-bold text-muted">Gentle wind</div>
              <div className="text-3xl">⚡</div>
            </div>
            <div className="rounded-xl bg-sun-100 p-3">
              <div className="text-sm font-bold text-muted">Twice as windy</div>
              <div className="text-3xl tracking-tight">⚡⚡⚡⚡⚡⚡⚡⚡</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-5">
          <h2 className="text-xl font-bold">The cubic law</h2>
          <p className="mt-1 text-sm text-muted">
            Power in the wind rises with the cube of wind speed: <strong>P ∝ v³</strong>. Doubling wind speed gives 2 × 2 × 2 = 8 times the power, in theory.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-sm font-bold text-muted">At {wind} m/s</div>
              <div className="font-display text-2xl font-bold">{wind}³ = {Math.round(wind ** 3)}</div>
            </div>
            <div className="rounded-xl bg-sun-100 p-3">
              <div className="text-sm font-bold text-muted">At {doubled} m/s</div>
              <div className="font-display text-2xl font-bold">{doubled}³ = {Math.round(doubled ** 3)}</div>
            </div>
            <div className="rounded-xl bg-leaf-50 p-3">
              <div className="text-sm font-bold text-muted">That is</div>
              <div className="font-display text-2xl font-bold">{wind > 0 ? `${Math.round(doubled ** 3 / wind ** 3)}× more` : '–'}</div>
            </div>
          </div>
          <div className="mt-4 h-60">
            <ResponsiveContainer>
              <AreaChart data={curve} margin={{ right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
                <XAxis dataKey="v" type="number" domain={[0, 15]} unit=" m/s" />
                <YAxis />
                <Tooltip formatter={(v) => [v, 'v³ (relative power)']} labelFormatter={(v) => `${v} m/s`} />
                <Area type="monotone" dataKey="power" stroke="#2f8fe0" fill="#2f8fe033" strokeWidth={3} />
                {wind <= 15 && <ReferenceDot x={wind} y={Math.round(wind ** 3)} r={7} fill="#f59e0b" stroke="#fff" />}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {level === 'senior' && (
            <p className="mt-2 text-sm">
              Full formula: P = ½ ρ A v³, where ρ ≈ 1.225 kg/m³ is air density and A is the swept area of the rotor. Real turbines capture at most 59% of this (the Betz limit), and usually 35–45%.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
