import { Line } from '@react-three/drei'
import { Anchor, Tree } from './Scene3D'
import WindTurbine from './WindTurbine'

const HOUSES: [number, number, number][] = [
  [-6, 0, 4],
  [-2.5, 0, 6],
  [1.5, 0, 6.5],
  [5, 0, 4.5],
  [-7, 0, 0],
]

function Hut({ position, lit }: { position: [number, number, number]; lit: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[2, 1.4, 1.6]} />
        <meshStandardMaterial color="#fff3dc" />
      </mesh>
      <mesh position={[0, 1.75, 0]} rotation-y={Math.PI / 4} castShadow>
        <coneGeometry args={[1.6, 0.9, 4]} />
        <meshStandardMaterial color="#c2603d" />
      </mesh>
      <mesh position={[0.4, 0.8, 0.81]}>
        <boxGeometry args={[0.5, 0.45, 0.02]} />
        <meshStandardMaterial color={lit ? '#fde68a' : '#475569'} emissive={lit ? '#fbbf24' : '#000'} emissiveIntensity={lit ? 1.4 : 0} />
      </mesh>
    </group>
  )
}

interface Props {
  /** 0–1 state of charge of the battery. */
  soc: number
  /** Number of solar panel rows to draw (1–4). */
  solarRows: number
  connected: boolean
  /** True when homes have power. */
  powered: boolean
  night: boolean
}

export default function Village({ soc, solarRows, connected, powered, night }: Props) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[22, 64]} />
        <meshStandardMaterial color={night ? '#1f4d33' : '#7fd09a'} />
      </mesh>
      {HOUSES.map((p, k) => (
        <Hut key={k} position={p} lit={powered && night} />
      ))}
      {/* school */}
      <group position={[7, 0, -1]}>
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[4, 2, 2.4]} />
          <meshStandardMaterial color="#fde68a" />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <boxGeometry args={[4.4, 0.3, 2.8]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>
      </group>

      {/* solar field */}
      <group position={[-4, 0, -5]}>
        {Array.from({ length: solarRows }).map((_, r) => (
          <group key={r} position={[0, 0, -r * 1.8]}>
            {[-2.4, -0.8, 0.8, 2.4].map((x) => (
              <group key={x} position={[x, 0.7, 0]}>
                <mesh position={[0, -0.35, 0]}>
                  <boxGeometry args={[0.1, 0.7, 0.1]} />
                  <meshStandardMaterial color="#94a3b8" />
                </mesh>
                <mesh rotation-x={-0.5} castShadow>
                  <boxGeometry args={[1.5, 0.06, 1]} />
                  <meshStandardMaterial color="#1d4f8c" metalness={0.4} roughness={0.25} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* battery container with charge bar */}
      <group position={[2, 0, -4]}>
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[3, 2, 1.4]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
        <mesh position={[0, 0.25 + (1.5 * soc) / 2, 0.72]}>
          <boxGeometry args={[2.4, Math.max(0.02, 1.5 * soc), 0.04]} />
          <meshBasicMaterial color={soc > 0.3 ? '#22c55e' : soc > 0.1 ? '#f59e0b' : '#ef4444'} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1, 0.71]}>
          <boxGeometry args={[2.5, 1.6, 0.02]} />
          <meshStandardMaterial color="#334155" transparent opacity={0.25} />
        </mesh>
      </group>

      <WindTurbine wind={7} position={[-10, 0, -9]} scale={0.45} rotationY={0.5} />

      {/* main-grid connection */}
      <group position={[11, 0, 6]}>
        <mesh position={[0, 3, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 6, 10]} />
          <meshStandardMaterial color="#8a6a50" />
        </mesh>
        {connected && <Line points={[[0, 5.6, 0], [-4, 4.5, -4], [-8, 1.2, -9.4]]} color="#334155" lineWidth={2} />}
        <Line points={[[0, 5.6, 0], [3, 5.1, 3]]} color="#334155" lineWidth={2} />
      </group>

      <Tree position={[9, 0, 8]} />
      <Tree position={[-11, 0, 5]} scale={1.2} />
      <Tree position={[-1, 0, 10]} />

      <Anchor id="v-solar" position={[-4, 2.4, -6]} />
      <Anchor id="v-battery" position={[2, 2.8, -4]} />
      <Anchor id="v-homes" position={[-2.5, 3, 6]} />
      <Anchor id="v-grid" position={[11, 6.6, 6]} />
    </group>
  )
}
