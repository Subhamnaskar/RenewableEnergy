import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { reducedMotion } from '../interactives/motion'
import { Anchor } from './Scene3D'
import TurbineModel from './TurbineModel'
import { Grove, hillY, Meadow, SkyRound, type Thing } from './WindFarmScenery'

export type PlantPart = 'turbine' | 'cables' | 'transformer' | 'switchgear' | 'control' | 'pylon'

/** In the order the electricity travels, with the control room last. */
export const PLANT_PARTS: PlantPart[] = ['turbine', 'cables', 'transformer', 'switchgear', 'pylon', 'control']

const MODEL = '/models/wind-power-plant.glb'
const SCALE = 0.2
const PLACE: [number, number, number] = [1.6, 0, -2]
/** Foot of the turbine and its size, in the model's own units. */
const TURBINE = { x: -28, z: -25, scale: 2.7 }

/** Paint for each piece of the model, matched to the picture. */
const PAINT: Record<string, string> = {
  Cylinder: '#a3241c', // insulators and the red tank
  Object_10: '#bfbfbb', // paths, kerbs and plinths
  Object_100: '#4a525a', // wires
  Object_116: '#d3d9de', // railings
  Object_118: '#97a3ad', // pylon
  Object_120: '#cfd5da',
  Object_19: '#5a5d63', // road
  Object_2: '#f0f2f4',
  Object_21: '#aeb0ae', // walls of the buildings
  Object_22: '#c9c7c1', // outer wall
  Object_52: '#8d969d', // door
  Object_53: '#7a2f25',
  Object_58: '#f1f3f4', // roofs
  Object_60: '#dadde0', // edges of the roofs
  Object_61: '#e3e8ec', // gantries
  Object_64: '#eceeef', // flat roofs and road markings
  Object_65: '#4f9f2c', // grass strips
  Object_72: '#6b6c6f', // yard
  Object_73: '#92a5a1', // transformers
}
const GRASS = '#5d9a2b'
const CABLE = '#2a3038'

/** Label positions, in the model's own units. */
const ANCHORS: Record<PlantPart, [number, number, number]> = {
  turbine: [-28, 30.6, -27],
  cables: [-24, 3, -10],
  transformer: [-21.5, 10, 17.7],
  switchgear: [-15, 9, 36.5],
  pylon: [2.8, 31, 54.8],
  control: [0, 9, 6],
}

/** Simplified route of the electricity: down the tower, along the cables, through the substation, out on the pylon. */
const ROUTE = new THREE.CatmullRomCurve3(
  ([
    [-28, 26, -28],
    [-28, 1.8, -28.4],
    [-25.6, 1.6, -22],
    [-21, 1.6, 12],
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
          <sphereGeometry args={[0.7, 12, 12]} />
          <meshBasicMaterial color="#fde047" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Gives the triangles that pass the test a second material of their own. */
function repaint(mesh: THREE.Mesh, color: string, test: (corners: THREE.Vector3[]) => boolean) {
  const g = mesh.geometry
  const pos = g.getAttribute('position')
  const index = g.getIndex()!
  const keep: number[] = []
  const other: number[] = []
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
  for (let i = 0; i < index.count; i += 3) {
    const t = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
    t.forEach((n, k) => v[k].fromBufferAttribute(pos, n).applyMatrix4(mesh.matrixWorld))
    ;(test(v) ? other : keep).push(...t)
  }
  g.setIndex([...keep, ...other])
  g.clearGroups()
  g.addGroup(0, keep.length, 0)
  g.addGroup(keep.length, other.length, 1)
  const first = mesh.material as THREE.MeshStandardMaterial
  const second = first.clone()
  second.color.set(color)
  mesh.material = [first, second]
}

/** Paints the model like the picture and takes its cables to where our turbine stands. Works on a copy, so it runs once per load. */
function prepare(source: THREE.Object3D) {
  const scene = source.clone(true)
  scene.position.set(0, 0, 0)
  scene.updateMatrixWorld(true)
  const gone: THREE.Object3D[] = []
  scene.traverse((o) => {
    if (o.name === 'rotor' || o.name === 'turbineHousing_1') gone.push(o)
    if (!(o instanceof THREE.Mesh)) return
    const m = (o.material as THREE.MeshStandardMaterial).clone()
    o.material = m
    if (PAINT[o.name]) {
      m.color.set(PAINT[o.name])
      m.metalness = 0
      m.roughness = 0.8
    }
    // The model's materials are double-sided, which speckles flat surfaces with their own shadow.
    m.shadowSide = THREE.BackSide
    o.receiveShadow = true
    // Very detailed meshes skip the shadow pass to stay smooth on modest devices.
    o.castShadow = (o.geometry.index?.count ?? 0) < 90_000
    if (o.name === 'Cylinder' || o.name === 'Object_64') o.geometry = o.geometry.clone()
    if (o.name === 'Object_64') repaint(o, GRASS, (v) => v.every((p) => p.x < -39.5))
    if (o.name === 'Cylinder') {
      repaint(o, CABLE, (v) => v.every((p) => p.x < -19 && p.y < 3))
      const pos = o.geometry.getAttribute('position')
      const back = o.matrixWorld.clone().invert()
      const p = new THREE.Vector3()
      const moved = new Float32Array(pos.count * 3)
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
        if (p.z < -30) p.set(p.x + TURBINE.x + 21, p.y, TURBINE.z)
        p.applyMatrix4(back).toArray(moved, i * 3)
      }
      o.geometry.setAttribute('position', new THREE.BufferAttribute(moved, 3))
    }
  })
  gone.forEach((o) => o.removeFromParent())
  return scene
}

/** Steel fence along the front, the left side and beside the road: posts, two rails and see-through mesh. */
const FENCES: [number, number, number, number][] = [
  [26.2, -18.6, -22, -18.6],
  [26.2, -18.6, 26.2, 60],
  [-49, -16, -49, 53],
]
const FENCE_H = 2.7
function Fence() {
  const posts = useMemo(
    () =>
      FENCES.flatMap(([x1, z1, x2, z2]) => {
        const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / 3)
        return Array.from({ length: n + 1 }, (_, k) => [x1 + ((x2 - x1) * k) / n, z1 + ((z2 - z1) * k) / n])
      }),
    [],
  )
  const ref = useRef<THREE.InstancedMesh>(null)
  const net = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 32
    const g = c.getContext('2d')!
    g.strokeStyle = '#eef2f5'
    g.lineWidth = 3
    g.strokeRect(0, 0, 32, 32)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }, [])
  useEffect(() => () => net.dispose(), [net])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    posts.forEach(([x, z], k) => ref.current?.setMatrixAt(k, m.makeTranslation(x, FENCE_H / 2 - 0.6, z)))
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [posts])
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, posts.length]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.12, 0.12, FENCE_H, 6]} />
        <meshStandardMaterial color="#c5ccd2" />
      </instancedMesh>
      {FENCES.map(([x1, z1, x2, z2]) => {
        const length = Math.hypot(x2 - x1, z2 - z1)
        return (
          <group key={`${x1} ${z1} ${x2}`} position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation-y={Math.atan2(z1 - z2, x2 - x1)}>
            {[-0.3, FENCE_H - 0.7].map((y) => (
              <mesh key={y} position-y={y}>
                <boxGeometry args={[length, 0.12, 0.12]} />
                <meshStandardMaterial color="#d5dbe0" />
              </mesh>
            ))}
            <mesh position-y={FENCE_H / 2 - 0.6}>
              <planeGeometry args={[length, FENCE_H]} onUpdate={(g) => {
                const uv = g.getAttribute('uv')
                if (g.userData.tiled) return
                g.userData.tiled = true
                for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * length * 2.2, uv.getY(i) * FENCE_H * 2.2)
              }} />
              <meshBasicMaterial map={net} transparent opacity={0.45} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

/** Way of the white car: up one lane, round at the end and back down the other. */
const LANE = 1.7
const ROAD_X = -38
const DRIVE = new THREE.CatmullRomCurve3(
  [
    [-LANE, -10], [-LANE, 0], [-LANE, 20], [-LANE, 42], [0, 47], [LANE, 42], [LANE, 20], [LANE, 0], [LANE, -10], [0, -14],
  ].map(([x, z]) => new THREE.Vector3(ROAD_X + x, 0.35, z)),
  true,
  'catmullrom',
  0.3,
)
function Car() {
  const ref = useRef<THREE.Group>(null)
  const ahead = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const u = reducedMotion() ? 0.25 : (clock.elapsedTime / 26) % 1
    DRIVE.getPointAt(u, ref.current.position)
    DRIVE.getTangentAt(u, ahead)
    ref.current.rotation.y = Math.atan2(ahead.x, ahead.z)
  })
  return (
    <group ref={ref}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.9, 0.75, 4.3]} />
        <meshStandardMaterial color="#f7f9fb" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.4, -0.25]} castShadow>
        <boxGeometry args={[1.65, 0.65, 2.3]} />
        <meshStandardMaterial color="#33424f" roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.76, -0.25]}>
        <boxGeometry args={[1.6, 0.1, 2]} />
        <meshStandardMaterial color="#f7f9fb" roughness={0.4} />
      </mesh>
      {[-1, 1].flatMap((x) =>
        [-1.35, 1.35].map((z) => (
          <mesh key={`${x}${z}`} position={[x * 0.9, 0.38, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.4, 0.4, 0.25, 14]} />
            <meshStandardMaterial color="#1d2126" />
          </mesh>
        )),
      )}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.85, 2.16]}>
          <boxGeometry args={[0.4, 0.2, 0.04]} />
          <meshBasicMaterial color="#fff6cf" />
        </mesh>
      ))}
    </group>
  )
}

/** The grass lies just under the yard and falls away into the distance. */
const ground = (x: number, z: number) => hillY(x, z) - 0.13

/** Measured from the picture; the last few are behind the first view. */
const THINGS: Thing[] = [
  { kind: 'plant-tree-a', at: [9.6, -5.4], h: 2.3 },
  { kind: 'plant-tree-c', at: [7.9, -6.6], h: 1.2 },
  { kind: 'plant-tree-c', at: [9.4, -1.6], h: 1.6 },
  { kind: 'plant-tree-a', at: [9.4, 2.4], h: 2.4 },
  { kind: 'plant-tree-b', at: [8.8, 8.6], h: 2 },
  { kind: 'plant-tree-a', at: [15.7, 7.3], h: 2.7 },
  { kind: 'plant-tree-b', at: [13.4, 13.2], h: 2.2 },
  { kind: 'plant-tree-a', at: [18.6, 3.4], h: 2.5 },
  { kind: 'plant-tree-b', at: [18, 20.9], h: 2.3 },
  { kind: 'plant-tree-b', at: [12.2, 23], h: 2.5 },
  { kind: 'plant-tree-a', at: [8, 21], h: 2.8 },
  { kind: 'plant-tree-b', at: [4.6, 19], h: 2.4 },
  { kind: 'plant-tree-a', at: [1, 22], h: 2.6 },
  { kind: 'plant-tree-b', at: [-3, 18.4], h: 2.3 },
  { kind: 'plant-tree-b', at: [-7, 21], h: 2.6 },
  { kind: 'plant-tree-a', at: [-10.6, 16.4], h: 2.2 },
  { kind: 'plant-tree-a', at: [-12.4, 2.4], h: 2.5 },
  { kind: 'plant-tree-a', at: [-11, -4.6], h: 2 },
  { kind: 'plant-tree-b', at: [-14.6, -0.6], h: 1.6 },
  { kind: 'plant-tree-b', at: [-13.8, 9.1], h: 1.9 },
  { kind: 'plant-tree-b', at: [-17.2, 21], h: 2.3 },
  { kind: 'plant-tree-b', at: [-20.8, 12.2], h: 1.8 },
  { kind: 'plant-tree-a', at: [-19.2, 6.6], h: 2.3 },
  { kind: 'plant-tree-a', at: [27, 34], h: 3.2 },
  { kind: 'plant-tree-b', at: [16, 40], h: 3 },
  { kind: 'plant-tree-a', at: [-24, 38], h: 3.2 },
  { kind: 'plant-tree-b', at: [-6, 44], h: 3 },
  { kind: 'plant-tree-b', at: [30, 14], h: 2.8 },
  { kind: 'plant-tree-a', at: [-31, 24], h: 3 },
  { kind: 'plant-tree-a', at: [14, -26], h: 2.8 },
  { kind: 'plant-tree-b', at: [-8, -31], h: 3 },
  { kind: 'plant-tree-b', at: [-26, -16], h: 2.8 },
  { kind: 'plant-tree-a', at: [24, -12], h: 2.8 },
  { kind: 'plant-tree-a', at: [4, -38], h: 3 },
  // low hedges along the fences
  ...Array.from({ length: 13 }, (_, k): Thing => ({ kind: 'farm-bush', at: [6.7 - k * 0.72, -6.05 + Math.sin(k * 2.1) * 0.08], h: 0.3 + (k % 3) * 0.05 })),
  ...Array.from({ length: 15 }, (_, k): Thing => ({ kind: 'farm-bush', at: [-8.7 + Math.sin(k * 1.7) * 0.1, -5.6 + k * 0.98], h: 0.32 + (k % 3) * 0.06 })),
]

interface Props {
  wind: number
  flow: number
  onReady?: () => void
}

/** Wind turbine wired to a full substation, among hills and trees. Loads the compressed model in public/models. */
export default function WindPlant({ wind, flow, onReady }: Props) {
  // No Draco: its decoder would be fetched from a CDN. Meshopt's decoder ships with the app.
  const { scene } = useGLTF(MODEL, false, true)
  const plant = useMemo(() => prepare(scene), [scene])
  useEffect(() => onReady?.(), [plant, onReady])

  return (
    <>
      <SkyRound src="/ui/plant-sky.webp" above={235} below={95} />
      <Meadow ground={ground} fine={2.2} />
      <Grove things={THINGS} ground={ground} wind={wind} windFrom={2.6} />
      <group scale={SCALE} position={PLACE}>
        <primitive object={plant} />
        <TurbineModel wind={wind} position={[TURBINE.x, -0.6, TURBINE.z]} rotationY={Math.PI - 0.12} scale={TURBINE.scale} />
        <Fence />
        <Car />
        <Flow flow={flow} />
        {PLANT_PARTS.map((p) => (
          <Anchor key={p} id={`p-${p}`} position={ANCHORS[p]} />
        ))}
      </group>
    </>
  )
}
