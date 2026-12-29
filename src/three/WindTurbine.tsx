import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { Anchor, partMat } from './Scene3D'

export type TurbinePart = 'blades' | 'hub' | 'nacelle' | 'tower' | 'foundation'

export const TURBINE_PARTS: TurbinePart[] = ['blades', 'hub', 'nacelle', 'tower', 'foundation']

const CUT_IN = 3
const RATED = 12
const CUT_OUT = 25

/** Rotor speed in rad/s for a wind speed in m/s (stops below cut-in and above cut-out). */
export function rotorSpeed(wind: number) {
  if (wind < CUT_IN || wind > CUT_OUT) return 0
  return 0.25 + Math.min(1, (wind - CUT_IN) / (RATED - CUT_IN)) * 1.35
}

/** Share of rated power: rises with the cube of wind speed up to rated speed. */
export function powerShare(wind: number) {
  if (wind < CUT_IN || wind > CUT_OUT) return 0
  if (wind >= RATED) return 1
  return (wind ** 3 - CUT_IN ** 3) / (RATED ** 3 - CUT_IN ** 3)
}

function useBladeGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.28, 0.3)
    s.quadraticCurveTo(-0.42, 1.4, -0.16, 3.2)
    s.lineTo(-0.04, 5.2)
    s.lineTo(0.06, 5.2)
    s.quadraticCurveTo(0.18, 2.6, 0.26, 0.3)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 })
    g.translate(0, 0, -0.035)
    return g
  }, [])
}

interface Props {
  wind?: number
  position?: [number, number, number]
  rotationY?: number
  scale?: number
  active?: TurbinePart | null
  onPick?: (p: TurbinePart) => void
  /** Place anchors for part labels (see turbineLabels). */
  labels?: boolean
  xray?: boolean
  /** Hide the concrete base, e.g. for offshore turbines on a platform. */
  noFoundation?: boolean
}

export default function WindTurbine({
  wind = 8,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  active = null,
  onPick,
  labels = false,
  xray = false,
  noFoundation = false,
}: Props) {
  const rotor = useRef<THREE.Group>(null)
  const speed = useRef(rotorSpeed(wind))
  const blade = useBladeGeometry()

  useFrame((_, dt) => {
    speed.current += (rotorSpeed(wind) - speed.current) * Math.min(1, dt * 1.5)
    if (rotor.current) rotor.current.rotation.z -= speed.current * dt
  })

  const pick = (p: TurbinePart) => (e: ThreeEvent<MouseEvent>) => {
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
  const is = (p: TurbinePart) => active === p

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {/* foundation */}
      {!noFoundation && (
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow onClick={pick('foundation')} {...hover}>
          <cylinderGeometry args={[1.3, 1.5, 0.4, 24]} />
          <meshStandardMaterial {...partMat('#a8a29e', is('foundation'))} />
        </mesh>
      )}
      {/* tower */}
      <mesh position={[0, 5.2, 0]} castShadow onClick={pick('tower')} {...hover}>
        <cylinderGeometry args={[0.22, 0.42, 10, 24]} />
        <meshStandardMaterial {...partMat('#f1f5f9', is('tower'))} />
      </mesh>
      {/* nacelle */}
      <group position={[0, 10.45, -0.25]}>
        <mesh castShadow onClick={pick('nacelle')} {...hover}>
          <boxGeometry args={[0.95, 0.95, 2.4]} />
          <meshStandardMaterial
            {...partMat('#e2e8f0', is('nacelle'))}
            transparent={xray}
            opacity={xray ? 0.22 : 1}
            depthWrite={!xray}
          />
        </mesh>
        {xray && (
          <group>
            {/* main shaft */}
            <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.8]}>
              <cylinderGeometry args={[0.08, 0.08, 1, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.6} />
            </mesh>
            {/* gearbox */}
            <mesh position={[0, -0.05, 0.15]}>
              <boxGeometry args={[0.55, 0.55, 0.6]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
            {/* generator */}
            <mesh rotation-x={Math.PI / 2} position={[0, -0.05, -0.65]}>
              <cylinderGeometry args={[0.3, 0.3, 0.75, 20]} />
              <meshStandardMaterial color="#2f8fe0" />
            </mesh>
          </group>
        )}
      </group>
      {/* rotor: hub + blades */}
      <group ref={rotor} position={[0, 10.45, 1.15]}>
        <mesh rotation-x={Math.PI / 2} castShadow onClick={pick('hub')} {...hover}>
          <coneGeometry args={[0.42, 0.9, 20]} />
          <meshStandardMaterial {...partMat('#cbd5e1', is('hub'))} />
        </mesh>
        {[0, 1, 2].map((k) => (
          <mesh
            key={k}
            geometry={blade}
            rotation-z={(k * Math.PI * 2) / 3}
            castShadow
            onClick={pick('blades')}
            {...hover}
          >
            <meshStandardMaterial {...partMat('#ffffff', is('blades'))} />
          </mesh>
        ))}
      </group>

      {labels && (
        <>
          <Anchor id="t-blades" position={[0, 13.6, 1.3]} />
          <Anchor id="t-hub" position={[0.9, 10.45, 1.7]} />
          <Anchor id="t-nacelle" position={[-0.9, 11.2, -1.1]} />
          <Anchor id="t-tower" position={[0.7, 5, 0]} />
          <Anchor id="t-foundation" position={[1.9, 0.4, 0]} />
        </>
      )}
    </group>
  )
}
