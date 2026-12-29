import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Area, AreaChart, CartesianGrid, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Ground, Tree } from '../three/Scene3D'
import WindTurbine from '../three/WindTurbine'

const SCALE = [
  { max: 1, emoji: '🍃', name: 'Calm', sign: 'Smoke rises straight up' },
  { max: 5, emoji: '🎏', name: 'Light breeze', sign: 'Leaves rustle, flags flutter' },
  { max: 10, emoji: '🌳', name: 'Fresh breeze', sign: 'Small trees sway' },
  { max: 17, emoji: '🌬️', name: 'Strong wind', sign: 'Big branches move; hard to use an umbrella' },
  { max: 99, emoji: '🌪️', name: 'Gale or storm', sign: 'Trees bend or break. Stay indoors!' },
]

function Anemometer({ wind, position }: { wind: number; position: [number, number, number] }) {
  const cups = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (cups.current) cups.current.rotation.y += wind * 0.7 * dt
  })
  return (
    <group position={position}>
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 6, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.5} />
      </mesh>
      <group ref={cups} position={[0, 6.1, 0]}>
        <mesh>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {[0, 1, 2].map((k) => (
          <group key={k} rotation-y={(k * Math.PI * 2) / 3}>
            <mesh position={[0.5, 0, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.025, 0.025, 1, 8]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[1, 0, 0]} rotation-y={Math.PI / 2} castShadow>
              <sphereGeometry args={[0.22, 16, 12, 0, Math.PI]} />
              <meshStandardMaterial color="#e11d48" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
      {/* wind vane pointing into the wind */}
      <group position={[0, 5.4, 0]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.03, 0.03, 1.4, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.75, 0, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.1, 0.25, 12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[-0.65, 0, 0]}>
          <boxGeometry args={[0.35, 0.3, 0.02]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    </group>
  )
}

const curve = Array.from({ length: 31 }, (_, k) => {
  const v = k * 0.5
  return { v, power: Math.round(v ** 3) }
})

export default function WindMeasure({ level }: InteractiveProps) {
  const [wind, setWind] = useState(6)
  const band = SCALE.find((s) => wind <= s.max)!
  const doubled = Math.min(15, wind * 2)

  return (
    <div className="space-y-4">
      <Scene3D camera={[9, 7, 14]} target={[0, 4.5, 0]}>
        <Ground size={60} />
        <Anemometer wind={wind} position={[0, 0, 2]} />
        <WindTurbine wind={wind} position={[-6, 0, -10]} scale={0.7} rotationY={0.6} />
        <Tree position={[4, 0, 0]} />
        <Tree position={[5.5, 0, 3]} scale={0.8} />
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
