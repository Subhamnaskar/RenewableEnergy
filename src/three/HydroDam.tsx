import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { Anchor, partMat } from './Scene3D'

export type DamPart = 'reservoir' | 'dam' | 'penstock' | 'powerhouse' | 'lower'
export const DAM_PARTS: DamPart[] = ['reservoir', 'dam', 'penstock', 'powerhouse', 'lower']
export type DamMode = 'generate' | 'pump' | 'idle'

const FLOW_PATH: [number, number, number][] = [
  [0, 1.2, -6],
  [0, 1.1, -3],
  [0, 1.1, 2.5],
  [0, 0.6, 5.5],
  [0, 0.25, 8.5],
  [0, 0.25, 11],
]

function WaterFlow({ mode, gate }: { mode: DamMode; gate: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(FLOW_PATH.map((p) => new THREE.Vector3(...p))), [])
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const t = useRef(0)
  const count = 14
  useFrame((_, dt) => {
    t.current = (t.current + dt * (0.08 + gate * 0.25)) % 1
    refs.current.forEach((m, i) => {
      if (!m) return
      let u = (t.current + i / count) % 1
      if (mode === 'pump') u = 1 - u
      m.position.copy(curve.getPointAt(u))
    })
  })
  if (mode === 'idle' || gate <= 0) return null
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m }}>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshBasicMaterial color={mode === 'pump' ? '#a78bfa' : '#38bdf8'} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

function Turbine({ speed }: { speed: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += speed * dt
  })
  return (
    <group ref={ref} position={[0, 3.25, 4.5]}>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} rotation-y={(k * Math.PI) / 2} position={[0, 0, 0]}>
          <boxGeometry args={[1.4, 0.12, 0.25]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      ))}
    </group>
  )
}

interface Props {
  level: number
  mode: DamMode
  gate: number
  active?: DamPart | null
  onPick?: (p: DamPart) => void
  labels?: boolean
  /** Show the lower reservoir used by pumped storage. */
  pumped?: boolean
}

export default function HydroDam({ level, mode, gate, active = null, onPick, labels = false, pumped = true }: Props) {
  const pick = (p: DamPart) => (e: ThreeEvent<MouseEvent>) => {
    if (!onPick) return
    e.stopPropagation()
    onPick(p)
  }
  const hover = onPick
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        },
        onPointerOut: () => {
          document.body.style.cursor = ''
        },
      }
    : {}
  const is = (p: DamPart) => active === p
  const waterH = Math.max(0.3, level)

  return (
    <group>
      {/* valley floor and hills */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#7fd09a" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 11, 4.5, -9]} castShadow receiveShadow>
          <boxGeometry args={[10, 9, 16]} />
          <meshStandardMaterial color="#6b9e6b" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 4.5, -19]} receiveShadow>
        <boxGeometry args={[32, 9, 6]} />
        <meshStandardMaterial color="#6b9e6b" roughness={1} />
      </mesh>
      {/* snowy peaks for the Himalayan feel */}
      {[-9, 0, 9].map((x) => (
        <mesh key={x} position={[x, 12, -19]} castShadow>
          <coneGeometry args={[4, 6, 6]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      ))}

      {/* reservoir water */}
      <mesh position={[0, waterH / 2, -9.5]} onClick={pick('reservoir')} {...hover}>
        <boxGeometry args={[12, waterH, 13]} />
        <meshStandardMaterial {...partMat('#2f8fe0', is('reservoir'), { transparent: true, opacity: 0.85, roughness: 0.2 })} />
      </mesh>

      {/* dam wall (tapered) */}
      <mesh position={[0, 4, -2.6]} castShadow receiveShadow onClick={pick('dam')} {...hover}>
        <boxGeometry args={[12.4, 8, 1.4]} />
        <meshStandardMaterial {...partMat('#cbd5e1', is('dam'))} />
      </mesh>
      <mesh position={[0, 1.5, -1.5]} castShadow onClick={pick('dam')} {...hover}>
        <boxGeometry args={[12.4, 3, 1.2]} />
        <meshStandardMaterial {...partMat('#b8c2cc', is('dam'))} />
      </mesh>

      {/* penstock pipe */}
      <mesh position={[0, 1.1, 0.5]} rotation-x={Math.PI / 2} castShadow onClick={pick('penstock')} {...hover}>
        <cylinderGeometry args={[0.45, 0.45, 5.5, 16]} />
        <meshStandardMaterial {...partMat('#64748b', is('penstock'), { metalness: 0.5 })} />
      </mesh>

      {/* powerhouse with turbine on the roof for visibility */}
      <group onClick={pick('powerhouse')} {...hover}>
        <mesh position={[0, 1.4, 4.5]} castShadow receiveShadow>
          <boxGeometry args={[4, 2.8, 3]} />
          <meshStandardMaterial {...partMat('#fff3dc', is('powerhouse'))} />
        </mesh>
        <mesh position={[0, 2.95, 4.5]}>
          <cylinderGeometry args={[0.9, 0.9, 0.3, 24]} />
          <meshStandardMaterial {...partMat('#334155', is('powerhouse'))} />
        </mesh>
        <Turbine speed={mode === 'idle' ? 0 : (mode === 'pump' ? -1 : 1) * (0.5 + gate * 3)} />
      </group>

      {/* river / tailrace */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 13]} receiveShadow>
        <planeGeometry args={[3, 22]} />
        <meshStandardMaterial color="#5fb4f0" />
      </mesh>
      {pumped && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 11.5]} onClick={pick('lower')} {...hover}>
          <circleGeometry args={[4.5, 40]} />
          <meshStandardMaterial {...partMat('#3b9ae1', is('lower'))} />
        </mesh>
      )}

      <WaterFlow mode={mode} gate={gate} />

      {labels && (
        <>
          <Anchor id="d-reservoir" position={[-3, waterH + 0.8, -9]} />
          <Anchor id="d-dam" position={[5, 8.8, -2.6]} />
          <Anchor id="d-penstock" position={[-1.6, 1.9, 0.6]} />
          <Anchor id="d-powerhouse" position={[2.6, 3.3, 4.5]} />
          <Anchor id="d-lower" position={[3.5, 0.8, 12]} />
        </>
      )}
    </group>
  )
}
