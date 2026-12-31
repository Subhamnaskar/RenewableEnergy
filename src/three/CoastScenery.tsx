import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { CutOut, SkyRound, type Thing } from './WindFarmScenery'

/** Height of the flat part of the island above the sea. */
export const LAND = 0.4

/* ---------- Shape of the island: a long rounded box with a gently wavy shore ---------- */

const MID = { x: -16, z: -22 }
const HALF = { x: 25, z: 84 }
const STEPS = 480

/** Shore point number i, with the direction that points out to sea. */
const SHORE = Array.from({ length: STEPS + 1 }, (_, i) => {
  const a = (i / STEPS) * Math.PI * 2
  const c = Math.cos(a)
  const s = Math.sin(a)
  const x = Math.sign(c) * Math.abs(c) ** (2 / 3) * HALF.x
  const z = Math.sign(s) * Math.abs(s) ** (2 / 3) * HALF.z
  const n = new THREE.Vector2((Math.sign(x) * x * x) / HALF.x ** 3, (Math.sign(z) * z * z) / HALF.z ** 3).normalize()
  const wave = Math.sin(z * 0.19) * 0.35 + Math.sin(z * 0.43 + 1) * 0.18
  return { x: MID.x + x + n.x * wave, z: MID.z + z + n.y * wave, nx: n.x, nz: n.y }
})
const ALONG = SHORE.reduce<number[]>((sum, p, i) => {
  sum.push(i ? sum[i - 1] + Math.hypot(p.x - SHORE[i - 1].x, p.z - SHORE[i - 1].z) : 0)
  return sum
}, [])
const LENGTH = ALONG[STEPS]

/** The hill at the far end of the island. */
const hill = (x: number, z: number) => 6.2 * Math.exp(-(((x + 13) / 17) ** 2) - ((z + 74) / 19) ** 2)
export const landY = (x: number, z: number) => LAND + hill(x, z)

type Row = (i: number) => [x: number, y: number, z: number]
/** Surface through rows of points that run along the shore. */
function sheet(rows: Row[], uvOf: (x: number, z: number, i: number, row: number) => [number, number], tint?: (x: number, z: number) => [number, number, number]) {
  const pos: number[] = []
  const uv: number[] = []
  const colour: number[] = []
  const index: number[] = []
  rows.forEach((row, r) => {
    for (let i = 0; i <= STEPS; i++) {
      const [x, y, z] = row(i)
      pos.push(x, y, z)
      uv.push(...uvOf(x, z, i, r))
      if (tint) colour.push(...tint(x, z))
      if (r && i) {
        const a = (r - 1) * (STEPS + 1) + i
        const b = r * (STEPS + 1) + i
        index.push(a - 1, a, b, a - 1, b, b - 1)
      }
    }
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
/** Row of points `out` metres from the shoreline (negative is inland) at height y. */
const shoreRow = (out: number | ((i: number) => number), y: number): Row => (i) => {
  const p = SHORE[i]
  const d = typeof out === 'number' ? out : out(i)
  return [p.x + p.nx * d, y, p.z + p.nz * d]
}

const tiled = (t: THREE.Texture) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
  t.anisotropy = 8
}

function Island() {
  const grass = useTexture('/ui/farm-grass.webp', tiled)
  const sand = useTexture('/ui/coast-sand.webp', tiled)
  const [green, beach] = useMemo(() => {
    const ragged = (i: number) => -2.5 + (i % STEPS ? Math.sin(i * 2.4) * 0.12 + Math.sin(i * 0.71) * 0.16 : 0)
    const rim = shoreRow(ragged, LAND)
    const rows: Row[] = Array.from({ length: 44 }, (_, k) => {
      const f = 1 - k / 43
      return (i: number): [number, number, number] => {
        const [rx, , rz] = rim(i)
        const x = MID.x + (rx - MID.x) * f
        const z = MID.z + (rz - MID.z) * f
        return [x, landY(x, z) + (k ? 0.03 : -0.05), z]
      }
    })
    const g = sheet(
      rows,
      (x, z) => [x / 8, z / 5],
      (x, z) => {
        const n = Math.sin(x * 0.23 + Math.sin(z * 0.15) * 2) * Math.sin(z * 0.24 + Math.sin(x * 0.11) * 2)
        const l = 1.02 + n * 0.13
        return [l, l, l]
      },
    )
    const s = sheet([shoreRow(3.5, -0.9), shoreRow(0, 0), shoreRow(-1, 0.22), shoreRow(-2, LAND - 0.04), shoreRow(-3.4, LAND - 0.02)], (x, z) => [x / 5, z / 5])
    return [g, s]
  }, [])
  return (
    <>
      <mesh geometry={green} receiveShadow>
        <meshStandardMaterial map={grass} vertexColors roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={beach} receiveShadow>
        <meshStandardMaterial map={sand} roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Water with two moving layers, a light band over the shallow sand, and foam that washes in and out. */
function Sea() {
  const water = useTexture('/ui/coast-sea.webp', tiled)
  const foamMap = useTexture('/ui/coast-foam.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
  })
  const swell = useMemo(() => {
    const t = water.clone()
    t.repeat.set(0.41, 0.37)
    t.rotation = 0.5
    return t
  }, [water])
  const surface = useMemo(() => {
    // rings close together near the island; far water takes the colour of the horizon
    const g = new THREE.RingGeometry(0.01, 1, 96, 60)
    g.rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    const colour: number[] = []
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i))
      const k = r * r * 900
      const x = pos.getX(i) * k
      const z = pos.getZ(i) * k
      pos.setXYZ(i, x, 0, z)
      uv.setXY(i, x / 17, z / 13)
      const far = Math.min(1, (k * r) / 420)
      colour.push(1 + far * 5, 1 + far * 0.75, 1 + far * 0.62)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3))
    return g
  }, [])
  const shallow = useMemo(() => {
    const g = sheet([shoreRow(-0.6, 0.03), shoreRow(1.2, 0.03), shoreRow(8, 0.03)], (_x, _z, i, r) => [i / STEPS, r / 2])
    const a: number[] = []
    for (const alpha of [0.35, 0.6, 0]) for (let i = 0; i <= STEPS; i++) a.push(0.22, 0.78, 0.8, alpha)
    g.setAttribute('color', new THREE.Float32BufferAttribute(a, 4))
    return g
  }, [])
  const waves = useMemo(
    () => [0, 1].map((k) => sheet([shoreRow(-0.9, 0.09), shoreRow(0.8, 0.06), shoreRow(2.4, 0.05)], (_x, _z, i, r) => [(ALONG[i] / LENGTH) * 22 + k * 0.37, 1 - r / 2])),
    [],
  )
  const foam = useRef<(THREE.Mesh | null)[]>([])
  const calm = useMemo(still, [])
  useFrame(({ clock }) => {
    const t = calm ? 0 : clock.elapsedTime
    water.offset.set(t * 0.006, t * 0.012)
    swell.offset.set(-t * 0.008, t * 0.005)
    foam.current.forEach((m, k) => {
      if (!m) return
      // grow and shrink about the middle of the island: a wave running up the beach and back
      const phase = Math.sin(t * 0.7 + k * 2.4)
      const s = 1 + (phase * 0.45 + k * 0.7) / HALF.x
      m.scale.set(s, 1, 1 + (s - 1) * (HALF.x / HALF.z))
      m.position.set(MID.x * (1 - s), 0, MID.z * (1 - m.scale.z))
      ;(m.material as THREE.MeshBasicMaterial).opacity = (k ? 0.55 : 0.95) - phase * 0.15
    })
  })
  return (
    <>
      <mesh geometry={surface} receiveShadow>
        <meshStandardMaterial map={water} vertexColors roughness={0.55} />
      </mesh>
      <mesh geometry={surface} position={[0, 0.015, 0]} renderOrder={1}>
        <meshBasicMaterial map={swell} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={shallow} renderOrder={2}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {waves.map((g, k) => (
        <mesh key={k} ref={(m) => void (foam.current[k] = m)} geometry={g} renderOrder={3 + k}>
          <meshBasicMaterial map={foamMap} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

/** White cottage with a red tiled roof, as in the picture. */
export function Cottage() {
  const gable = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-0.8, 0), new THREE.Vector2(0.8, 0), new THREE.Vector2(0, 0.72)])
    return new THREE.ExtrudeGeometry(s, { depth: 1.98, bevelEnabled: false }).translate(0, 0, -0.99)
  }, [])
  return (
    <group rotation-y={-0.35}>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.12, 2]} />
        <meshStandardMaterial color="#b9b7b2" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[2, 1.2, 1.5]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.9} />
      </mesh>
      <mesh geometry={gable} position={[0, 1.22, 0]} rotation-y={Math.PI / 2} scale={[0.93, 1, 1]} castShadow>
        <meshStandardMaterial color="#efece4" roughness={0.9} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side} position={[0, 1.6, side * 0.45]} rotation-x={side * 0.76}>
          <mesh castShadow>
            <boxGeometry args={[2.3, 0.08, 1.3]} />
            <meshStandardMaterial color="#d8492b" roughness={0.8} />
          </mesh>
          {/* rows of tiles */}
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[-1.045 + k * 0.19, 0.045, 0]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.05, 0.05, 1.3, 8]} />
              <meshStandardMaterial color="#e2583a" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.1, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.75, 0.755]}>
          <boxGeometry args={[0.34, 0.4, 0.03]} />
          <meshStandardMaterial color="#41586e" roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[-0.65, 0.5, 0.755]}>
        <boxGeometry args={[0.38, 0.8, 0.03]} />
        <meshStandardMaterial color="#8a5a3b" />
      </mesh>
      <mesh position={[1.005, 0.75, 0]}>
        <boxGeometry args={[0.03, 0.4, 0.36]} />
        <meshStandardMaterial color="#41586e" roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Measured from the picture, plus a few on the side you only see after turning. */
const THINGS: Thing[] = [
  { kind: 'coast-tree', at: [-14.5, 16.5], h: 3.3 },
  { kind: 'coast-tree', at: [-1.8, 15.5], h: 2.5 },
  { kind: 'coast-tree', at: [3.2, 23.8], h: 2.2 },
  { kind: 'coast-tree', at: [4.9, 11], h: 1.8 },
  { kind: 'farm-tree-a', at: [-18, -3], h: 3.7 },
  { kind: 'coast-tree', at: [-19.5, -19], h: 5 },
  { kind: 'farm-tree-b', at: [-8.6, -19], h: 3.2 },
  { kind: 'farm-tree-a', at: [-33, -42], h: 4.4 },
  { kind: 'farm-tree-b', at: [-27, -62], h: 5 },
  { kind: 'farm-tree-a', at: [-9, -56], h: 4.2 },
  { kind: 'coast-tree', at: [0.5, -50], h: 4 },
  { kind: 'farm-tree-b', at: [5, -40], h: 2.8 },
  { kind: 'coast-tree', at: [-30, 8], h: 3.6 },
  { kind: 'farm-tree-a', at: [-33, 26], h: 3.4 },
  { kind: 'farm-bush', at: [-11, 14], h: 0.7 },
  { kind: 'farm-bush', at: [-5.5, 24.6], h: 1.1 },
  { kind: 'farm-bush', at: [4.6, 26.2], h: 0.6 },
  { kind: 'farm-bush', at: [5.4, 19.6], h: 0.6 },
  { kind: 'farm-bush', at: [-20, 4], h: 0.9 },
  { kind: 'farm-bush', at: [-1.8, 8], h: 0.5 },
  { kind: 'farm-bush', at: [-8.4, 21.4], h: 0.6 },
  { kind: 'coast-rock', at: [-9.3, 20.4], h: 1.1 },
  { kind: 'coast-rock', at: [-10.7, 20.6], h: 0.75 },
  { kind: 'coast-rock', at: [-8.4, 20.7], h: 0.5 },
  { kind: 'coast-rock', at: [-1.4, 20.6], h: 0.55 },
  { kind: 'coast-rock', at: [1.1, 16.6], h: 0.4 },
  { kind: 'coast-rock', at: [1.9, 24.6], h: 0.5 },
  { kind: 'farm-rock', at: [-24, -12], h: 0.6 },
]

export default function CoastScenery() {
  return (
    <>
      <SkyRound src="/ui/coast-sky.webp" above={374} below={12} />
      <Sea />
      <Island />
      {THINGS.map((t, k) => (
        <CutOut key={k} {...t} y={landY(...t.at)} />
      ))}
    </>
  )
}
