import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { Anchor, partMat } from './Scene3D'

export type HousePart = 'panels' | 'mount' | 'inverter' | 'board' | 'meter' | 'grid'
export const HOUSE_PARTS: HousePart[] = ['panels', 'mount', 'inverter', 'board', 'meter', 'grid']

const ROOF_ANGLE = Math.atan(1.7 / 2.8)
const SLOPE_LEN = Math.hypot(2.8, 1.7)

type V3 = [number, number, number]

/** Wire routes, used for both the drawn cables and the moving "power" dots. */
export const ROUTES: Record<'panelToInverter' | 'inverterToBoard' | 'boardToMeter' | 'meterToGrid', V3[]> = {
  panelToInverter: [[2.9, 3.05, 1.9], [3.12, 2.9, 1.9], [3.12, 2.2, 0.9]],
  inverterToBoard: [[3.12, 1.5, 0.9], [3.12, 1.3, 0], [3.12, 1.5, -0.9]],
  boardToMeter: [[3.12, 1.2, -0.9], [3.6, 0.15, -0.2], [4.6, 0.15, 1.2], [4.6, 1.3, 1.6]],
  meterToGrid: [[4.6, 1.75, 1.6], [6.8, 4.6, 1.6], [9, 6.4, 1.6]],
}

function FlowDots({ points, reverse = false, active, color, speed = 0.5 }: { points: V3[]; reverse?: boolean; active: boolean; color: string; speed?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), [points])
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const t = useRef(0)
  const count = 5
  useFrame((_, dt) => {
    t.current = (t.current + dt * speed) % 1
    refs.current.forEach((m, i) => {
      if (!m) return
      let u = (t.current + i / count) % 1
      if (reverse) u = 1 - u
      m.position.copy(curve.getPointAt(u))
    })
  })
  if (!active) return null
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m }}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

interface Props {
  active?: HousePart | null
  onPick?: (p: HousePart) => void
  labels?: boolean
  /** Solar output and home demand in kW drive the power-flow dots. */
  solarKw?: number
  homeKw?: number
  night?: boolean
  position?: V3
  scale?: number
  /** Draw the power lines running off into the distance from the grid pole. */
  gridLines?: boolean
}

export default function SolarHouse({
  active = null,
  onPick,
  labels = false,
  solarKw = 2,
  homeKw = 0.8,
  night = false,
  position = [0, 0, 0],
  scale = 1,
  gridLines = true,
}: Props) {
  const roofPrism = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-2.8, 0)
    s.lineTo(2.8, 0)
    s.lineTo(0, 1.7)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false })
    g.translate(0, 0, -3)
    return g
  }, [])

  const pick = (p: HousePart) => (e: ThreeEvent<MouseEvent>) => {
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
  const is = (p: HousePart) => active === p
  const exporting = solarKw > homeKw
  const flowing = solarKw > 0.05

  return (
    <group position={position} scale={scale}>
      {/* walls (clicking them selects the home / distribution board) */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow onClick={pick('board')} {...hover}>
        <boxGeometry args={[6, 3, 5]} />
        <meshStandardMaterial {...partMat('#fff3dc', is('board'))} />
      </mesh>
      {/* door and windows */}
      <mesh position={[-0.6, 0.9, 2.51]}>
        <boxGeometry args={[0.9, 1.8, 0.05]} />
        <meshStandardMaterial color="#8a5a3b" />
      </mesh>
      {[-2, 1.4].map((x) => (
        <mesh key={x} position={[x, 1.8, 2.51]}>
          <boxGeometry args={[1, 0.8, 0.05]} />
          <meshStandardMaterial color={night ? '#fde68a' : '#bfe3ff'} emissive={night ? '#fbbf24' : '#000'} emissiveIntensity={night ? 1.2 : 0} />
        </mesh>
      ))}
      {/* attic + roof slabs */}
      <mesh geometry={roofPrism} rotation-y={Math.PI / 2} position={[0, 3, 0]} castShadow>
        <meshStandardMaterial color="#f5e3c3" />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 3 + 0.85 + 0.07, side * 1.4]} rotation-x={side * ROOF_ANGLE} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.14, SLOPE_LEN + 0.3]} />
          <meshStandardMaterial color="#c2603d" />
        </mesh>
      ))}

      {/* panels + mounting on the south (+z) slope */}
      <group position={[0, 3.98, 1.4]} rotation-x={ROOF_ANGLE}>
        <group onClick={pick('mount')} {...hover}>
          {[-0.75, 0.75].map((z) => (
            <mesh key={z} position={[0, 0.12, z]} castShadow>
              <boxGeometry args={[5.6, 0.1, 0.12]} />
              <meshStandardMaterial {...partMat('#94a3b8', is('mount'), { metalness: 0.5 })} />
            </mesh>
          ))}
        </group>
        <group onClick={pick('panels')} {...hover}>
          {[-2.04, -0.68, 0.68, 2.04].map((x) =>
            [-0.55, 0.55].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0.24, z]} castShadow>
                <boxGeometry args={[1.28, 0.06, 1.02]} />
                <meshStandardMaterial {...partMat('#1d4f8c', is('panels'), { metalness: 0.4, roughness: 0.25 })} />
              </mesh>
            )),
          )}
        </group>
      </group>

      {/* inverter on the east wall */}
      <mesh position={[3.08, 1.85, 0.9]} castShadow onClick={pick('inverter')} {...hover}>
        <boxGeometry args={[0.16, 0.75, 0.55]} />
        <meshStandardMaterial {...partMat('#e2e8f0', is('inverter'))} />
      </mesh>
      {/* distribution board */}
      <mesh position={[3.07, 1.35, -0.9]} castShadow onClick={pick('board')} {...hover}>
        <boxGeometry args={[0.12, 0.65, 0.5]} />
        <meshStandardMaterial {...partMat('#64748b', is('board'))} />
      </mesh>
      {/* net meter on a post */}
      <group position={[4.6, 0, 1.6]} onClick={pick('meter')} {...hover}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.14, 1.4, 0.14]} />
          <meshStandardMaterial color="#78716c" />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[0.45, 0.55, 0.3]} />
          <meshStandardMaterial {...partMat('#f8fafc', is('meter'))} />
        </mesh>
        <mesh position={[0, 1.62, 0.16]}>
          <boxGeometry args={[0.3, 0.14, 0.02]} />
          <meshBasicMaterial color={exporting ? '#22c55e' : '#38bdf8'} toneMapped={false} />
        </mesh>
      </group>
      {/* grid pole */}
      <group position={[9, 0, 1.6]} onClick={pick('grid')} {...hover}>
        <mesh position={[0, 3.5, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.17, 7, 12]} />
          <meshStandardMaterial {...partMat('#8a6a50', is('grid'))} />
        </mesh>
        <mesh position={[0, 6.5, 0]} castShadow>
          <boxGeometry args={[0.15, 0.15, 2.4]} />
          <meshStandardMaterial {...partMat('#8a6a50', is('grid'))} />
        </mesh>
        {gridLines && (
          <>
            <Line points={[[0, 6.5, -1.1], [-2, 5.2, -9], [-3, 5, -18]]} color="#334155" lineWidth={1.5} />
            <Line points={[[0, 6.5, 1.1], [2, 5.2, 9], [3, 5, 18]]} color="#334155" lineWidth={1.5} />
          </>
        )}
      </group>

      {/* cables */}
      {Object.values(ROUTES).map((pts, k) => (
        <Line key={k} points={pts} color="#334155" lineWidth={2} />
      ))}

      {/* power flow */}
      <FlowDots points={ROUTES.panelToInverter} active={flowing} color="#f59e0b" speed={0.3 + solarKw * 0.15} />
      <FlowDots points={ROUTES.inverterToBoard} active={flowing} color="#f59e0b" speed={0.3 + solarKw * 0.15} />
      <FlowDots
        points={ROUTES.boardToMeter}
        active={Math.abs(solarKw - homeKw) > 0.05}
        reverse={!exporting}
        color={exporting ? '#22c55e' : '#38bdf8'}
        speed={0.25}
      />
      <FlowDots
        points={ROUTES.meterToGrid}
        active={Math.abs(solarKw - homeKw) > 0.05}
        reverse={!exporting}
        color={exporting ? '#22c55e' : '#38bdf8'}
        speed={0.25}
      />

      {labels && (
        <>
          <Anchor id="h-panels" position={[0.7, 4.9, 1.6]} />
          <Anchor id="h-mount" position={[-3.4, 3.4, 2.3]} />
          <Anchor id="h-inverter" position={[3.7, 2.7, 1.3]} />
          <Anchor id="h-board" position={[0.6, 2.6, 2.7]} />
          <Anchor id="h-meter" position={[5.3, 2.1, 2.3]} />
          <Anchor id="h-grid" position={[9, 7.4, 1.6]} />
        </>
      )}
    </group>
  )
}
