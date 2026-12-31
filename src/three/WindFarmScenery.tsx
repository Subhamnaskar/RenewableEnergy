import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

/** Radius of the big, gently curved hill everything stands on. */
const HILL = 2500
const EDGE = 260
export const hillY = (x: number, z: number) => -(x * x + z * z) / (2 * HILL)

const SKY_RADIUS = 200
/** How many pixels of the original pictures make one radius: they show about 90 degrees across. */
const PIXELS = 1085

/** Sky all the way round from one picture; `above` and `below` are its pixels over and under the horizon. It moves with the camera, so it always looks far away. */
export function SkyRound({ src, above, below }: { src: string; above: number; below: number }) {
  const map = useTexture(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.MirroredRepeatWrapping
  })
  const ref = useRef<THREE.Group>(null)
  const wall = useMemo(() => {
    const foot = (-below / PIXELS) * SKY_RADIUS
    const height = ((above + below) / PIXELS) * SKY_RADIUS
    // taller than the picture: above and below it, the edge colour carries on
    const g = new THREE.CylinderGeometry(SKY_RADIUS, SKY_RADIUS, 400, 64, 1, true)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 4.5 - uv.getX(i) * 4, (pos.getY(i) - foot) / height)
    return g
  }, [above, below])
  useFrame(({ camera }) => ref.current?.position.copy(camera.position))
  return (
    <group ref={ref}>
      <mesh geometry={wall} renderOrder={-1} frustumCulled={false}>
        <meshBasicMaterial map={map} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

/** Grass out to the horizon, shaped by `ground` (keep that function outside the component). */
export function Meadow({ ground = hillY }: { ground?: (x: number, z: number) => number }) {
  const map = useTexture('/ui/farm-grass.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
    t.anisotropy = 8
  })
  const geo = useMemo(() => {
    const g = new THREE.RingGeometry(0.01, EDGE, 96, 90)
    g.rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    const colour = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      // rings closer together near the turbine
      const r0 = Math.hypot(pos.getX(i), pos.getZ(i))
      const k = r0 / EDGE
      const x = pos.getX(i) * k
      const z = pos.getZ(i) * k
      pos.setXYZ(i, x, ground(x, z), z)
      uv.setXY(i, x / 8, z / 5)
      // light and dark patches, so the grass doesn't look like wallpaper
      const n = Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) * Math.sin(z * 0.27 + Math.sin(x * 0.09) * 2)
      const far = Math.min(1, Math.hypot(x, z) / 150)
      const l = 1 + n * 0.13
      colour.set([l * (1 + far * 0.1) + 0.03, l, l * (1 + far * 1.2)], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    g.computeVertexNormals()
    return g
  }, [ground])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={map} vertexColors roughness={1} />
    </mesh>
  )
}

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
/** How far a plant leans, in radians: a steady lean plus gusts, both stronger in more wind. */
export function sway(wind: number, t: number, seed: number) {
  const s = Math.min(1, wind / 20)
  return 0.1 * s * s + (reduced ? 0 : Math.sin(t * (1.2 + wind * 0.16) + seed * 1.7) * 0.055 * s)
}

export type Kind = 'farm-tree-a' | 'farm-tree-b' | 'farm-rock' | 'farm-bush'
  | 'coast-tree'
  | 'coast-rock'
  | 'meadow-pine'
  | 'meadow-pine2'
  | 'meadow-shrub'
  | 'meadow-plant'
  | 'meadow-rock'
export interface Thing {
  kind: Kind
  at: [number, number]
  h: number
}
/** width / height of each cut-out */
export const SHAPE: Record<Kind, number> = {
  'farm-tree-a': 486 / 540,
  'farm-tree-b': 456 / 522,
  'farm-rock': 258 / 126,
  'farm-bush': 342 / 156,
  'coast-tree': 438 / 486,
  'coast-rock': 240 / 198,
  'meadow-pine': 462 / 636,
  'meadow-pine2': 360 / 480,
  'meadow-shrub': 246 / 258,
  'meadow-plant': 276 / 198,
  'meadow-rock': 540 / 222,
}

/** Cut-out that always turns to face the viewer, with a simple solid that casts its shadow. Plants sway in the wind. */
export function CutOut({ kind, at: [x, z], h, y = hillY(x, z), wind = 0, windFrom = 0 }: Thing & { y?: number; wind?: number; windFrom?: number }) {
  const map = useTexture(`/ui/${kind}.webp`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
  })
  const face = useRef<THREE.Group>(null)
  const bend = useRef<THREE.Group>(null)
  const tree = /tree|pine/.test(kind)
  const sways = !kind.includes('rock')
  useFrame(({ camera, clock }) => {
    const turn = Math.atan2(camera.position.x - x, camera.position.z - z)
    if (face.current) face.current.rotation.y = turn
    // lean away from the wind, as seen from where the viewer stands
    if (bend.current && sways) bend.current.rotation.z = wind ? Math.sin(windFrom - turn) * sway(wind, clock.elapsedTime, x + z) : 0
  })
  return (
    <group position={[x, y, z]}>
      <group ref={face}>
        <group ref={bend}>
          <mesh position={[0, h * (tree ? 0.485 : 0.4), 0]}>
            <planeGeometry args={[h * SHAPE[kind], h]} />
            <meshBasicMaterial map={map} alphaTest={0.45} toneMapped={false} />
          </mesh>
        </group>
      </group>
      {tree && (
        <mesh position={[0, h * 0.58, 0]} scale={[h * SHAPE[kind] * 0.44, h * 0.38, h * SHAPE[kind] * 0.44]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

/** Where things stand, measured from the picture; the last few are behind the first view. */
const THINGS: Thing[] = [
  { kind: 'farm-tree-a', at: [-7.4, 4.6], h: 3.6 },
  { kind: 'farm-tree-b', at: [9.6, 8.2], h: 2.9 },
  { kind: 'farm-tree-a', at: [-19, -14], h: 3.6 },
  { kind: 'farm-tree-b', at: [-11.5, -30], h: 4 },
  { kind: 'farm-tree-a', at: [12.4, -15], h: 4 },
  { kind: 'farm-tree-b', at: [28, -18], h: 3.4 },
  { kind: 'farm-tree-b', at: [-23, -5], h: 2.2 },
  { kind: 'farm-bush', at: [-19, -8], h: 1.1 },
  { kind: 'farm-bush', at: [12.2, 7.4], h: 0.9 },
  { kind: 'farm-bush', at: [6.4, 7.6], h: 0.6 },
  { kind: 'farm-bush', at: [-9.4, 4.2], h: 0.7 },
  { kind: 'farm-rock', at: [-10.6, 8.6], h: 0.75 },
  { kind: 'farm-rock', at: [-9.2, 8.4], h: 0.35 },
  { kind: 'farm-rock', at: [5.6, -2.5], h: 0.4 },
  { kind: 'farm-rock', at: [15.4, 3.2], h: 0.6 },
  { kind: 'farm-rock', at: [-15, 0.5], h: 0.5 },
  { kind: 'farm-tree-a', at: [24, 30], h: 4.4 },
  { kind: 'farm-tree-b', at: [-22, 34], h: 4 },
  { kind: 'farm-tree-a', at: [4, 48], h: 4.6 },
  { kind: 'farm-tree-b', at: [38, 12], h: 4 },
  { kind: 'farm-tree-a', at: [-38, 14], h: 4.2 },
]

/** Meadow on a hilltop with trees, rocks, clouds and far hills. */
export default function WindFarmScenery() {
  return (
    <>
      <SkyRound src="/ui/farm-sky.webp" above={530} below={45} />
      <Meadow />
      {THINGS.map((t, k) => (
        <CutOut key={k} {...t} />
      ))}
    </>
  )
}
