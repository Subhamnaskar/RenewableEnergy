import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Anchor } from './Scene3D'
import { rotorSpeed } from './WindTurbine'

export type PlantPart = 'turbine' | 'cables' | 'transformer' | 'switchgear' | 'control' | 'pylon'

/** In the order the electricity travels, with the control room last. */
export const PLANT_PARTS: PlantPart[] = ['turbine', 'cables', 'transformer', 'switchgear', 'pylon', 'control']

const MODEL = '/models/wind-power-plant.glb'
const SCALE = 0.2

/** Label positions, in the model's own units. */
const ANCHORS: Record<PlantPart, [number, number, number]> = {
  turbine: [-21, 43, -40],
  cables: [-21, 3, -14],
  transformer: [-21.5, 10, 17.7],
  switchgear: [-15, 9, 36.5],
  pylon: [2.8, 31, 54.8],
  control: [0, 9, 6],
}

/** Simplified route of the electricity: down the tower, along the cables, through the substation, out on the pylon. */
const ROUTE = new THREE.CatmullRomCurve3(
  ([
    [-21, 37, -36],
    [-21, 2, -36],
    [-21, 2, 12],
    [-21.5, 7, 17.7],
    [-15, 7, 36.5],
    [2.8, 22, 54.8],
  ] as const).map((p) => new THREE.Vector3(...p)),
  false,
  'catmullrom',
  0.05,
)
const DOTS = 14

/** Glowing dots that show electricity moving. `flow` is 0 (none) to 1 (full power). */
function Flow({ flow }: { flow: number }) {
  const group = useRef<THREE.Group>(null)
  const offset = useRef(0)
  useFrame((_, dt) => {
    offset.current = (offset.current + dt * (0.03 + flow * 0.09)) % 1
    group.current?.children.forEach((dot, k) => {
      ROUTE.getPointAt((offset.current + k / DOTS) % 1, dot.position)
    })
  })
  return (
    <group ref={group} visible={flow > 0}>
      {Array.from({ length: DOTS }, (_, k) => (
        <mesh key={k}>
          <sphereGeometry args={[0.9, 12, 12]} />
          <meshBasicMaterial color="#fde047" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

interface Props {
  wind: number
  flow: number
  onReady?: () => void
}

/** Wind turbine wired to a full substation. Loads the compressed model in public/models. */
export default function WindPlant({ wind, flow, onReady }: Props) {
  // No Draco: its decoder would be fetched from a CDN. Meshopt's decoder ships with the app.
  const { scene } = useGLTF(MODEL, false, true)
  const rotor = useMemo(() => scene.getObjectByName('rotor'), [scene])
  const speed = useRef(rotorSpeed(wind))

  useEffect(() => {
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.receiveShadow = true
      // The model's materials are double-sided, which speckles flat surfaces with their own shadow.
      ;(o.material as THREE.Material).shadowSide = THREE.BackSide
      // Very detailed meshes skip the shadow pass to stay smooth on modest devices.
      o.castShadow = (o.geometry.index?.count ?? 0) < 90_000
    })
    onReady?.()
  }, [scene, onReady])

  useFrame((_, dt) => {
    speed.current += (rotorSpeed(wind) - speed.current) * Math.min(1, dt * 1.5)
    if (rotor) rotor.rotation.z += speed.current * dt
  })

  return (
    <group scale={SCALE} position={[1.6, 0, -2]}>
      <primitive object={scene} />
      {/* concrete base, so the tower meets the grass */}
      <mesh position={[-21, -0.8, -38]} receiveShadow>
        <cylinderGeometry args={[4, 4.5, 2, 32]} />
        <meshStandardMaterial color="#a8a29e" />
      </mesh>
      <Flow flow={flow} />
      {PLANT_PARTS.map((p) => (
        <Anchor key={p} id={`p-${p}`} position={ANCHORS[p]} />
      ))}
    </group>
  )
}
