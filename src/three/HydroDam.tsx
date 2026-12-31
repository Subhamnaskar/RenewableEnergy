import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { reducedMotion } from '../interactives/motion'
import { Bars, chance, NetFence, Stones, surface, tiled, type FenceLine, type Stick, type Stone, type Vec } from './Pieces'
import { Anchor, partMat } from './Scene3D'
import { Grove, SkyRound, type Thing } from './WindFarmScenery'

export type DamPart = 'reservoir' | 'dam' | 'penstock' | 'powerhouse' | 'lower'
export const DAM_PARTS: DamPart[] = ['reservoir', 'dam', 'penstock', 'powerhouse', 'lower']
export type DamMode = 'generate' | 'pump' | 'idle'

/* ---------- The land. The front of the powerhouse is at z = 0 and its floor at y = 0. ---------- */

const ss = THREE.MathUtils.smoothstep
const mix = THREE.MathUtils.lerp
/** The dam wall runs from x = LEFT to RIGHT at z = DAM_Z. */
const DAM_Z = -12
const LEFT = -17
const RIGHT = 21
const RIM = 6.4
const RIVER_Y = -2
const FAR = -150

/** Half the width of the lake, and of the river, which widens into the lower reservoir. */
const lakeHalf = (z: number) => Math.min(56, 19.5 + (DAM_Z - z) * 0.27) * Math.sqrt(Math.max(0, 1 - ((DAM_Z - z) / (DAM_Z - FAR)) ** 8))
const LAKE_X = 3
const riverHalf = (z: number) => 4 + ss(z, 4, 14) * 1.6 + ss(z, 16, 34) * 9 - ss(z, 50, 80) * 9

function ground(x: number, z: number) {
  // behind the dam: banks, and the bowl of the lake
  const wave = Math.sin(z * 0.17) * 1.6 + Math.sin(z * 0.41 + 2) * 0.6
  const out = Math.max(Math.abs(x - LAKE_X) - lakeHalf(z) - wave * ss(-z, 13, 24), FAR - z)
  const bank = RIM + (out < 0 ? Math.max(-3.4, out * 0.42) : Math.min(0.5, out * 0.3) - ss(out, 14, 60) * 9)
  // in front: a flat yard, a cliff with trees on the right, and land that falls away to the left
  const cliff = (RIM + 0.4) * ss(x + Math.sin(z * 0.9) * 0.5, 17.6, 20) * (1 - ss(z, -3, 9))
  const front = cliff - ss(-x, 27, 70) * 3 - ss(x, 30, 80) * 9.4 - ss(z, 40, 140) * 6 + Math.sin(x * 0.4) * Math.sin(z * 0.33) * 0.12 * ss(Math.abs(z - 1), 4, 9)
  const inWall = 1 - ss(Math.abs(x - (LEFT + RIGHT) / 2), 17.4, 18.8)
  const y = mix(front, bank, mix(ss(-z, 8.8, 13), z < DAM_Z ? 1 : 0, inWall))
  if (z < 2.2) return y
  const h = riverHalf(z)
  return mix(-3.4, y, ss(Math.abs(x) + Math.sin(z * 1.1) * 0.25, h - 0.8, h + 1.9))
}

/** Lines of the grid: close together in the middle, further apart far away. */
const LINES = (() => {
  const near = Array.from({ length: 95 }, (_, k) => k * 0.62)
  let step = 0.62
  let at = near[near.length - 1]
  while (at < 270) near.push((at += step *= 1.16))
  return [...near.slice(1).reverse().map((v) => -v), ...near]
})()
const N = LINES.length - 1

function Land() {
  const [grass, cliff] = useTexture(['/ui/farm-grass.webp', '/ui/hydro-cliff.webp'], (all) => all.forEach(tiled))
  const { green, rock } = useMemo(() => {
    const at = (u: number, v: number): Vec => {
      const x = LINES[Math.round(u * N)]
      const z = LINES[Math.round(v * N)] - 4
      return [x, ground(x, z), z]
    }
    const steep = ([x, , z]: Vec) => Math.hypot(ground(x + 0.3, z) - ground(x - 0.3, z), ground(x, z + 0.3) - ground(x, z - 0.3)) / 0.6
    return {
      green: surface(N, N, at, ([x, , z]) => [x / 4.4, z / 2.8], ([x, y, z]) => {
        const l = 1.02 + Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) * Math.sin(z * 0.27 + Math.sin(x * 0.09) * 2) * 0.13
        // bare earth on the bank of the lake, seen when the water is low, and beside the river
        const dry = z < DAM_Z ? ss(-y, -RIM + 0.05, -RIM + 0.6) * ss(lakeHalf(z) + 3 - Math.abs(x - LAKE_X), 0, 2) : ss(-y, 1, 1.8) * ss(z, 2, 3) * (1 - ss(Math.abs(x) - riverHalf(z), 2, 4))
        return [mix(l, 1.75, dry), mix(l, 1.05, dry), mix(l, 1.9, dry)]
      }),
      rock: surface(N, N, (u, v) => { const [x, y, z] = at(u, v); return [x, y + 0.04, z] }, ([x, y, z]) => [(x + z) / 6, (y * 1.2 - x * 0.5) / 4], (p) => {
        const inLake = p[2] < DAM_Z && Math.abs(p[0] - LAKE_X) < lakeHalf(p[2]) + 2
        return [2.3, 1.95, 1.7, inLake || p[2] > 12 || (p[0] < -8 && p[2] < 0) ? 0 : ss(steep(p), 0.75, 1.3)]
      }),
    }
  }, [])
  return (
    <>
      <mesh geometry={green} receiveShadow>
        <meshStandardMaterial map={grass} vertexColors roughness={1} />
      </mesh>
      <mesh geometry={rock} receiveShadow renderOrder={1}>
        <meshStandardMaterial map={cliff} vertexColors transparent depthWrite={false} roughness={1} />
      </mesh>
    </>
  )
}

/* ---------- Water ---------- */

/** Height of the lake for a filling between 0 and 7.5. */
const lakeY = (level: number) => 3.5 + (level / 7.5) * 2.55

function Water({ level, mode, gate, lit }: { level: number; mode: DamMode; gate: number; lit: DamPart | null }) {
  const [sea, fall, foam] = useTexture(['/ui/coast-sea.webp', '/ui/hydro-fall.webp', '/ui/hydro-foam.webp'], (all) => {
    tiled(all[0])
    tiled(all[1])
    all[1].wrapT = THREE.RepeatWrapping
    all[2].colorSpace = THREE.SRGBColorSpace
  })
  const maps = useMemo(() => {
    const copy = (sx: number, sy: number, turn: number) => {
      const t = sea.clone()
      t.repeat.set(sx, sy)
      t.rotation = turn
      return t
    }
    return { lake: copy(1, 1, 0), lakeTop: copy(0.6, 0.55, 0.5), river: copy(1, 1, 0), riverTop: copy(0.7, 0.5, 0.35) }
  }, [sea])
  const geo = useMemo(() => {
    const strip = (from: number, to: number, half: (z: number) => number, cx: number, scale: number) =>
      surface(24, 120, (u, v) => {
        const z = from + (to - from) * v
        return [cx + (u * 2 - 1) * half(z), 0, z]
      }, ([x, , z]) => [x / scale, z / scale])
    return {
      lake: strip(FAR, DAM_Z - 0.2, (z) => lakeHalf(z) + 4, LAKE_X, 13),
      river: strip(3, 200, (z) => riverHalf(z) + 2.5, 0, 9),
      // a sheet that bends over the lip and drops into the river
      fall: surface(10, 24, (u, v) => {
        const a = Math.min(1, v * 1.15)
        return [(u - 0.5) * 4.4, -0.55 - 1.55 * a ** 1.7, 2.6 + 2.9 * a ** 0.8 + Math.sin(u * 9) * 0.06]
      }, (_p, u, v) => [u * 1.4, (1 - v) * 0.9]),
    }
  }, [])
  const lakeRef = useRef<THREE.Group>(null)
  const foamRef = useRef<THREE.Mesh>(null)
  const drops = useRef<THREE.InstancedMesh>(null)
  const amount = useRef(0)
  const o = useMemo(() => new THREE.Object3D(), [])
  const calm = useMemo(reducedMotion, [])
  useFrame(({ clock }, dt) => {
    const t = calm ? 0 : clock.elapsedTime
    const step = calm ? 0 : Math.min(dt, 0.1)
    const flow = mode === 'idle' ? 0 : gate * (mode === 'pump' ? -1 : 1)
    amount.current += (flow - amount.current) * Math.min(1, dt * 3)
    const a = amount.current
    maps.lake.offset.set(t * 0.004, t * 0.006)
    maps.lakeTop.offset.set(-t * 0.007, t * 0.005)
    maps.river.offset.y -= step * a * 0.11 - step * 0.004
    maps.riverTop.offset.y -= step * a * 0.07
    maps.riverTop.offset.x = t * 0.006
    fall.offset.y += step * a * 1.1
    if (lakeRef.current) lakeRef.current.position.y += (lakeY(level) - lakeRef.current.position.y) * Math.min(1, dt * 4)
    if (foamRef.current) {
      const s = Math.max(0, a)
      foamRef.current.visible = s > 0.02
      foamRef.current.scale.set(0.9 + s * 0.25 + Math.sin(t * 5) * 0.015, 1, 0.75 + s * 0.45 + Math.sin(t * 3.7) * 0.03)
      ;(foamRef.current.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 0.35 + s)
    }
    if (drops.current) {
      const s = Math.max(0, a)
      drops.current.visible = s > 0.02 && !calm
      for (let k = 0; k < DROPS; k++) {
        const u = (t * (0.9 + chance(k) * 0.5) + chance(k + 90)) % 1
        const side = (chance(k + 30) - 0.5) * 2
        o.position.set(side * (1.8 + u * 0.9), RIVER_Y + 4 * u * (1 - u) * (0.35 + s * chance(k + 60) * 1.3), 5.1 + chance(k + 120) * 0.7 + u * 1.2)
        o.scale.setScalar(0.035 + 0.05 * chance(k + 150))
        o.updateMatrix()
        drops.current.setMatrixAt(k, o.matrix)
      }
      drops.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <>
      <group ref={lakeRef} position-y={lakeY(level)}>
        <mesh geometry={geo.lake} receiveShadow>
          <meshStandardMaterial map={maps.lake} color={lit === 'reservoir' ? [1.5, 1.5, 1.5] : [1.1, 1.1, 1.1]} emissive="#1d8fe0" emissiveIntensity={lit === 'reservoir' ? 0.35 : 0} roughness={0.45} />
        </mesh>
        <mesh geometry={geo.lake} position-y={0.02} renderOrder={2}>
          <meshBasicMaterial map={maps.lakeTop} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <group position-y={RIVER_Y}>
        <mesh geometry={geo.river} receiveShadow>
          <meshStandardMaterial map={maps.river} color={[1.1, 1.15, 1.1]} emissive="#1d8fe0" emissiveIntensity={lit === 'lower' ? 0.35 : 0} roughness={0.45} />
        </mesh>
        <mesh geometry={geo.river} position-y={0.02} renderOrder={2}>
          <meshBasicMaterial map={maps.riverTop} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={foamRef} position={[0, 0.06, 7]} renderOrder={3}>
          <planeGeometry args={[7.6, 4.4]} onUpdate={(g) => { if (!g.userData.flat) { g.userData.flat = true; g.rotateX(-Math.PI / 2) } }} />
          <meshBasicMaterial map={foam} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh geometry={geo.fall} visible={mode === 'generate' && gate > 0}>
        <meshBasicMaterial map={fall} color={[1.15, 1.15, 1.15]} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, DROPS]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#f2fbff" transparent opacity={0.85} />
      </instancedMesh>
    </>
  )
}
const DROPS = 70

/** Dots that travel along a path; they shine through walls, so the way inside can be followed. */
function Dots({ path, n, speed, color, r }: { path: Vec[]; n: number; speed: number; color: string; r: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), [path])
  const group = useRef<THREE.Group>(null)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current = (((t.current + dt * speed) % 1) + 1) % 1
    group.current?.children.forEach((m, k) => curve.getPointAt((t.current + k / n) % 1, m.position))
  })
  return (
    <group ref={group} visible={speed !== 0}>
      {Array.from({ length: n }, (_, k) => (
        <mesh key={k} renderOrder={10}>
          <sphereGeometry args={[r, 10, 10]} />
          <meshBasicMaterial color={color} transparent opacity={0.92} depthTest={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Buildings ---------- */

const UNITS = [-3.45, -1.15, 1.15, 3.45]
/** Way of the water: out of the lake, through the dam, down a penstock, through a machine and out below the road. */
const WATER_PATH: Vec[] = [[-1.15, 3.6, -17], [-1.15, 3.7, -12], [-1.15, 3.7, -5.4], [-1.15, 0.9, -2.7], [-0.6, 0.1, -0.6], [0, -0.45, 2.4], [0, -1.6, 4.9], [0, -1.85, 7], [0, -1.85, 15]]
const YARD = { x: -17.4, z: -4.6 }
const PYLON = { x: -21.4, z: -7 }
/** Way of the electricity: from the machines to the transformers, up the pylon and away. */
const WIRE_OUT: Vec[] = [[-21.4, 10.6, -7], [-30, 9.4, -13], [-42, 9.6, -21], [-60, 12.5, -33]]
const POWER_PATH: Vec[] = [[-3.45, 1.6, -2.4], [-9.6, 0.5, -2.2], [-15.4, 1.8, -4.6], [-19, 2.2, -4.8], ...WIRE_OUT]

function Concrete({ size, at, lit, color = '#d9d6cf', turn = 0, map }: { size: Vec; at: Vec; lit: boolean; color?: string; turn?: number; map: THREE.Texture }) {
  const [w, h, d] = size
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(w, h, d)
    const pos = g.getAttribute('position')
    const nor = g.getAttribute('normal')
    const uv = g.getAttribute('uv')
    // the same size of concrete slabs on every wall
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
      const flat = Math.abs(nor.getY(i)) > 0.5
      uv.setXY(i, (Math.abs(nor.getX(i)) > 0.5 ? z : x) / 5, (flat ? z : y) / 3.7)
    }
    return g
  }, [w, h, d])
  return (
    <mesh geometry={geo} position={at} rotation-y={turn} castShadow receiveShadow>
      <meshStandardMaterial map={map} color={new THREE.Color(color).multiplyScalar(2.05)} emissive="#38bdf8" emissiveIntensity={lit ? 0.22 : 0} roughness={0.95} />
    </mesh>
  )
}

/** One machine: turbine housing below, generator with a spinning top above, and the penstock that feeds it. */
function Machine({ x, speed, lit, pipeLit, pipe: pipeTap }: { x: number; speed: number; lit: boolean; pipeLit: boolean; pipe: object }) {
  const top = useRef<THREE.Group>(null)
  const pipe = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([[0, 3.7, -5.6], [0, 3.6, -4.9], [0, 2.4, -3.9], [0, 0.95, -3.2], [0.1, 0.75, -2.4]].map((p) => new THREE.Vector3(...(p as Vec))))
    return new THREE.TubeGeometry(c, 24, 0.33, 14)
  }, [])
  useFrame((_, dt) => {
    if (top.current && !reducedMotion()) top.current.rotation.y += speed * Math.min(dt, 0.1)
  })
  return (
    <group position-x={x}>
      <mesh geometry={pipe} castShadow {...pipeTap}>
        <meshStandardMaterial {...partMat('#7f95a7', pipeLit, { metalness: 0.25, roughness: 0.45 })} />
      </mesh>
      <group position={[0, 0, -1.9]}>
        {/* snail-shaped housing */}
        <mesh position-y={0.55} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.55, 0.26, 12, 28]} />
          <meshStandardMaterial {...partMat('#2374b8', lit, { roughness: 0.4 })} />
        </mesh>
        <mesh position-y={0.8} castShadow>
          <cylinderGeometry args={[0.42, 0.5, 0.9, 20]} />
          <meshStandardMaterial {...partMat('#1d5f9c', lit, { roughness: 0.4 })} />
        </mesh>
        <mesh position-y={1.45} castShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.5, 28]} />
          <meshStandardMaterial {...partMat('#2b86cf', lit, { roughness: 0.4 })} />
        </mesh>
        <group ref={top} position-y={1.8}>
          <mesh castShadow>
            <cylinderGeometry args={[0.58, 0.62, 0.2, 28]} />
            <meshStandardMaterial {...partMat('#f2b01e', lit)} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} rotation-y={(k * Math.PI) / 4} position-y={0.14}>
              <boxGeometry args={[1.12, 0.1, 0.12]} />
              <meshStandardMaterial color="#5b4a1c" />
            </mesh>
          ))}
          <mesh position-y={0.35}>
            <cylinderGeometry args={[0.1, 0.16, 0.45, 12]} />
            <meshStandardMaterial color="#d8dee4" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** Steel lattice tower. */
const TOWER: Stick[] = (() => {
  const H = 12.6
  const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]]
  const half = (y: number) => 1.35 - (Math.min(y, 9) / 9) * 1.02 - Math.max(0, y - 9) * 0.07
  const at = (k: number, y: number): Vec => [corners[k % 4][0] * half(y), y, corners[k % 4][1] * half(y)]
  const levels = [0, 2.1, 3.9, 5.5, 6.9, 8.1, 9.1, 10, 10.9, 11.8, H]
  const color = '#98a4ae'
  return [
    ...corners.flatMap((_, k) =>
      levels.slice(1).flatMap((y, i): Stick[] => [
        { from: at(k, levels[i]), to: at(k, y), r: 0.07, color },
        { from: at(k, levels[i]), to: at(k + 1, y), r: 0.04, color },
        { from: at(k + 1, levels[i]), to: at(k, y), r: 0.04, color },
      ]),
    ),
    ...[[8.6, 2.3], [10.2, 2], [11.8, 1.5]].flatMap(([y, w]) =>
      [-1, 1].flatMap((s): Stick[] => [
        { from: [0, y, 0], to: [s * w, y, 0], r: 0.055, color },
        { from: [0, y + 0.6, 0], to: [s * w, y, 0], r: 0.045, color },
        { from: [s * w, y, 0], to: [s * w, y - 0.45, 0], r: 0.06, color: '#7a4a35' },
      ]),
    ),
  ]
})()

/** Wires with a gentle sag, from the transformers up to the tower and away over the land. */
const WIRES: Stick[] = (() => {
  const line = (a: Vec, b: Vec, sag: number): Stick[] => {
    const p = (u: number): Vec => [mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u)]
    return Array.from({ length: 12 }, (_, k) => ({ from: p(k / 12), to: p((k + 1) / 12), r: 0.022, color: '#3b444d' }))
  }
  return [[8.15, 2.3], [9.75, 2], [11.35, 1.5]].flatMap(([y, w], i) =>
    [-1, 1].flatMap((s) => [
      ...line([PYLON.x + s * w, y, PYLON.z], [-62 + s * w, y + 3.5, -34], 3),
      ...(i === 0 ? line([PYLON.x + s * w, y, PYLON.z], [YARD.x - 1.6 + s * 0.8, 1.9, YARD.z], 0.5) : []),
    ]),
  )
})()

function SwitchYard({ map }: { map: THREE.Texture }) {
  return (
    <>
      <group position={[YARD.x, 0, YARD.z]}>
        <mesh position-y={0.08} receiveShadow>
          <boxGeometry args={[9.4, 0.16, 5]} />
          <meshStandardMaterial map={map} color={[1.5, 1.5, 1.5]} roughness={1} />
        </mesh>
        {[-3.1, -1.1].map((x) => (
          <group key={x} position={[x, 0.16, 0.6]}>
            <mesh position-y={0.75} castShadow>
              <boxGeometry args={[1.3, 1.4, 1.1]} />
              <meshStandardMaterial color="#87949d" roughness={0.6} />
            </mesh>
            {Array.from({ length: 7 }, (_, k) => (
              <mesh key={k} position={[-0.6 + k * 0.2, 0.75, 0.68]} castShadow>
                <boxGeometry args={[0.07, 1.15, 0.28]} />
                <meshStandardMaterial color="#9ba8b1" roughness={0.6} />
              </mesh>
            ))}
            {[-0.4, 0, 0.4].map((dx) => (
              <mesh key={dx} position={[dx, 1.7, 0]}>
                <cylinderGeometry args={[0.06, 0.1, 0.55, 8]} />
                <meshStandardMaterial color="#8a4a33" />
              </mesh>
            ))}
          </group>
        ))}
        <Concrete map={map} size={[3, 1.9, 2.2]} at={[2.4, 1.05, 0.6]} lit={false} color="#e6e4de" />
        <Concrete map={map} size={[3.3, 0.14, 2.5]} at={[2.4, 2.05, 0.6]} lit={false} color="#f1efea" />
        <mesh position={[1.7, 0.75, 1.72]}>
          <boxGeometry args={[0.6, 1.1, 0.05]} />
          <meshStandardMaterial color="#56616b" />
        </mesh>
      </group>
      <group position={[PYLON.x, 0, PYLON.z]}>
        <Bars sticks={TOWER} />
      </group>
      <Bars sticks={WIRES} />
    </>
  )
}

/** Road along the front, round the switch yard on the left and up to the dam on the right. */
const ROAD = new THREE.CatmullRomCurve3(
  [[14.4, -9.6], [15.4, -5.6], [15.2, -1.6], [12.6, 1.2], [8, 1.8], [0, 1.8], [-8, 1.8], [-14, 1.5], [-20.4, 0.6], [-25, -2.6], [-25.2, -6.4], [-22.5, -8.9]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
)
const side = (u: number, d: number): [number, number] => {
  const p = ROAD.getPointAt(u)
  const t = ROAD.getTangentAt(u)
  return [p.x + t.z * d, p.z - t.x * d]
}
const EDGE: [number, number][] = Array.from({ length: 41 }, (_, k) => side(k / 40, -1.65))
const FENCE: FenceLine[] = EDGE.slice(1).map(([x, z], k) => [EDGE[k][0], EDGE[k][1], x, z])

function Road() {
  const [geo, line] = useMemo(() => {
    const ribbon = (w: number, y: number) =>
      surface(140, 1, (u, v) => {
        const [x, z] = side(u, (0.5 - v) * w)
        return [x, y, z]
      }, (_p, u, v) => [u * 40, v])
    return [ribbon(2.7, 0.17), ribbon(3.2, 0.13)]
  }, [])
  return (
    <>
      <mesh geometry={line} receiveShadow>
        <meshStandardMaterial color="#c9c7c1" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial color="#5c5f65" roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}

const pyramid = new THREE.CylinderGeometry(0.16, 2.35, 3.4, 4).rotateY(Math.PI / 4)

/* ---------- Trees and rocks ---------- */

const NEAR: Thing[] = [
  { kind: 'plant-tree-a', at: [-14.9, 9.2], h: 4.2 },
  { kind: 'meadow-pine', at: [-10.7, 6.8], h: 3.7 },
  { kind: 'plant-tree-c', at: [-15.4, 4.9], h: 1.8 },
  { kind: 'plant-tree-b', at: [-8.6, 10.9], h: 2.2 },
  { kind: 'plant-tree-c', at: [-7.9, 7.4], h: 1.4 },
  { kind: 'farm-bush', at: [-11.3, 11.4], h: 0.9 },
  { kind: 'plant-tree-b', at: [-10.4, 15], h: 2.4 },
  { kind: 'plant-tree-c', at: [-8.6, 13.7], h: 1.6 },
  { kind: 'meadow-pine', at: [-14, 15.4], h: 3 },
  { kind: 'plant-tree-c', at: [8.2, 7.4], h: 1.6 },
  { kind: 'plant-tree-b', at: [10.9, 5.4], h: 1.6 },
  { kind: 'farm-bush', at: [13, 6.4], h: 0.8 },
  { kind: 'plant-tree-a', at: [14.6, 9.4], h: 4.6 },
  { kind: 'plant-tree-b', at: [10.9, 10.6], h: 1.6 },
  { kind: 'farm-bush', at: [8.8, 9.6], h: 0.8 },
  { kind: 'plant-tree-c', at: [9.6, 13.2], h: 1.4 },
  { kind: 'farm-bush', at: [13.2, 12.3], h: 0.8 },
  { kind: 'plant-tree-c', at: [12.2, 15.4], h: 1.4 },
  { kind: 'plant-tree-b', at: [17.8, 1.2], h: 3.6 },
  { kind: 'plant-tree-b', at: [11.9, -4.4], h: 2.4 },
  { kind: 'plant-tree-a', at: [12, -8.4], h: 3 },
  { kind: 'plant-tree-b', at: [16.9, -9.4], h: 2.8 },
  { kind: 'farm-bush', at: [10.9, -0.9], h: 0.7 },
  { kind: 'farm-bush', at: [-11, -0.7], h: 0.7 },
  { kind: 'farm-bush', at: [-12.1, -3.6], h: 0.8 },
  { kind: 'plant-tree-b', at: [-12.2, -7.6], h: 2.6 },
  { kind: 'plant-tree-a', at: [-15.4, -8.7], h: 2.6 },
  { kind: 'plant-tree-b', at: [-18, -9.8], h: 2.6 },
  { kind: 'plant-tree-a', at: [-27.8, -2], h: 3.2 },
  { kind: 'plant-tree-b', at: [-28.4, 3.4], h: 3 },
  { kind: 'plant-tree-a', at: [-23, 6], h: 3.2 },
  { kind: 'plant-tree-b', at: [-28, 11], h: 3.4 },
  { kind: 'plant-tree-a', at: [24, 10], h: 3.8 },
]
const KINDS: Thing['kind'][] = ['plant-tree-a', 'plant-tree-b', 'meadow-pine', 'plant-tree-b', 'plant-tree-c']
/** Woods round the lake, on the cliff and beside the lower reservoir. */
const WOODS: Thing[] = [
  ...Array.from({ length: 120 }, (_, k): Thing => {
    const z = DAM_Z - 3 - (k / 120) ** 1.5 * 142
    const s = k % 2 ? 1 : -1
    return { kind: KINDS[k % 5], at: [LAKE_X + s * (lakeHalf(z) + 4 + chance(k) * (7 + -z * 0.12)), z], h: 2.8 + chance(k + 40) * 1.8 }
  }),
  ...Array.from({ length: 26 }, (_, k): Thing => ({ kind: KINDS[k % 5], at: [LAKE_X + (k - 12.5) * 4.6, FAR - 5 - chance(k + 80) * 8], h: 4 + chance(k + 90) * 2 })),
  ...Array.from({ length: 16 }, (_, k): Thing => ({ kind: KINDS[k % 5], at: [22 + chance(k + 200) * 14, -10 + chance(k + 220) * 9], h: 2.6 + chance(k + 240) * 1.6 })),
  ...Array.from({ length: 24 }, (_, k): Thing => ({ kind: KINDS[k % 5], at: [-30 - chance(k + 300) * 34, -26 + chance(k + 320) * 60], h: 3 + chance(k + 340) * 1.6 })),
  ...Array.from({ length: 30 }, (_, k): Thing => {
    const z = 20 + chance(k + 400) * 50
    return { kind: KINDS[k % 5], at: [(k % 2 ? 1 : -1) * (riverHalf(z) + 5 + chance(k + 420) * 24), z], h: 3 + chance(k + 440) * 1.6 }
  }),
]
const TREES = [...NEAR, ...WOODS]

const ROCK = new THREE.Color(2.5, 2.2, 2)
const ROCKS: Stone[] = [
  // both banks of the river, in two rows
  ...Array.from({ length: 110 }, (_, k): Stone => {
    const z = 4.4 + (k / 110) * 22
    const s = 0.28 + chance(k + 500) * 0.55
    return { x: (k % 2 ? 1 : -1) * (riverHalf(z) + 0.15 + chance(k + 520) * 1.5), z, s }
  }),
  { x: -8.3, z: 12.2, s: 1.2 },
  { x: -7.2, z: 15.8, s: 1 },
  { x: 7.8, z: 11.4, s: 1.35 },
  { x: 8.4, z: 15.4, s: 1.1 },
  // round the lake
  ...Array.from({ length: 90 }, (_, k): Stone => {
    const z = DAM_Z - 1.5 - (k / 90) * 60
    return { x: LAKE_X + (k % 2 ? 1 : -1) * (lakeHalf(z) + chance(k + 600) * 1.6 - 0.4), z, s: 0.25 + chance(k + 620) * 0.4 }
  }),
]

interface Props {
  level: number
  mode: DamMode
  gate: number
  active?: DamPart | null
  onPick?: (p: DamPart) => void
  labels?: boolean
}

/** Dam with a lake, an open powerhouse, a switch yard and a river that widens into the lower reservoir. */
export default function HydroDam({ level, mode, gate, active = null, onPick, labels = false }: Props) {
  const concrete = useTexture('/ui/hydro-concrete.webp', tiled)
  const tap = (p: DamPart) =>
    onPick
      ? {
          onClick: (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation()
            onPick(p)
          },
          onPointerOver: (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
          },
          onPointerOut: () => {
            document.body.style.cursor = ''
          },
        }
      : {}
  const flow = mode === 'idle' ? 0 : gate * (mode === 'pump' ? -1 : 1)
  const spin = flow === 0 ? 0 : Math.sign(flow) * (0.8 + Math.abs(flow) * 6)
  const house = active === 'powerhouse'
  const wall = active === 'dam'
  const block = { map: concrete, lit: house }

  return (
    <group>
      <SkyRound src="/ui/plant-sky.webp" above={235} below={95} />
      <Land />
      <Water level={level} mode={mode} gate={gate} lit={active} />
      <Grove things={TREES} ground={ground} wind={6} windFrom={-0.9} />
      <Stones stones={ROCKS} ground={ground} src="/ui/hydro-cliff.webp" color={ROCK} />
      <Road />
      <NetFence lines={FENCE} h={0.85} y={0.05} gap={1.2} />
      <SwitchYard map={concrete} />

      {/* the dam, with buttresses and a walkway on top */}
      <group {...tap('dam')}>
        <Concrete map={concrete} lit={wall} size={[RIGHT - LEFT, 10, 1.4]} at={[(LEFT + RIGHT) / 2, 1.9, DAM_Z]} color="#cfccc5" />
        <Concrete map={concrete} lit={wall} size={[RIGHT - LEFT, 0.28, 2]} at={[(LEFT + RIGHT) / 2, 7, DAM_Z]} color="#e9e6df" />
        {[-14.4, -11, 11, 14.6, 18].map((x) => (
          <Concrete key={x} map={concrete} lit={wall} size={[0.7, 7, 1.1]} at={[x, 3.4, DAM_Z + 1]} color="#dedbd4" />
        ))}
      </group>

      {/* powerhouse: two closed ends, and an open middle that shows the machines */}
      <group {...tap('powerhouse')}>
        {[-1, 1].map((s) => (
          <Concrete key={s} {...block} size={[4.9, 5, 9]} at={[s * 7.35, 2.5, -4.5]} />
        ))}
        <Concrete {...block} size={[9.8, 5, 3.4]} at={[0, 2.5, -7.3]} color="#b9ae9b" />
        <Concrete {...block} size={[20.1, 0.4, 9.4]} at={[0, 5.2, -4.5]} color="#efece6" />
        <Concrete {...block} size={[9.8, 0.5, 0.5]} at={[0, 4.75, -0.3]} />
        <Concrete {...block} size={[9.8, 0.16, 5.6]} at={[0, 0.1, -2.8]} color="#a9a59c" />
        {/* gallery and warm lamps */}
        <Concrete {...block} size={[9.8, 0.14, 1]} at={[0, 3.05, -5.1]} color="#b08a5a" />
        {[-3, 0, 3].map((x) => (
          <mesh key={x} position={[x, 4.4, -2]}>
            <boxGeometry args={[1.3, 0.07, 0.25]} />
            <meshBasicMaterial color="#ffe9b8" toneMapped={false} />
          </mesh>
        ))}
        <pointLight position={[0, 3.8, -1.6]} intensity={15} distance={9} color="#ffd9a0" />
        {/* dark glass in the roof */}
        <mesh position={[0, 5.42, -4]} receiveShadow>
          <boxGeometry args={[8.6, 0.05, 5]} />
          <meshStandardMaterial color="#6d747b" roughness={0.35} />
        </mesh>
        {[-6.75, -2.25, 2.25, 6.75].map((x) => (
          <group key={x} position={[x, 0, -9.6]}>
            <Concrete {...block} size={[3.7, 0.7, 3.2]} at={[0, 5.7, 0]} color="#d5d2cb" />
            <mesh geometry={pyramid} position-y={7.75} castShadow receiveShadow>
              <meshStandardMaterial map={concrete} color={[2, 1.95, 1.84]} emissive="#38bdf8" emissiveIntensity={house ? 0.22 : 0} roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>
      <group {...tap('powerhouse')}>
        {UNITS.map((x) => (
          <Machine key={x} x={x} speed={spin} lit={house} pipeLit={active === 'penstock'} pipe={tap('penstock')} />
        ))}
      </group>

      {/* road deck, and the outlet under it */}
      <Concrete map={concrete} lit={false} size={[13, 0.35, 3.6]} at={[0, -0.09, 1.8]} color="#c2bfb8" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Concrete map={concrete} lit={false} size={[5.2, 3, 0.7]} at={[s * 5.1, -1.5, 3.4]} color="#cfccc5" />
          <Concrete map={concrete} lit={false} size={[0.5, 2.6, 2.6]} at={[s * 2.5, -1.35, 4.4]} color="#e3e0d9" />
        </group>
      ))}
      <mesh position={[0, -1.3, 2.3]}>
        <boxGeometry args={[4.9, 2, 0.2]} />
        <meshStandardMaterial color="#1c2a33" roughness={1} />
      </mesh>

      <Dots path={WATER_PATH} n={16} speed={flow === 0 ? 0 : Math.sign(flow) * (0.05 + Math.abs(flow) * 0.13)} color={mode === 'pump' ? '#c4a6ff' : '#7be0ff'} r={0.17} />
      <Dots path={POWER_PATH} n={16} speed={flow === 0 ? 0 : Math.sign(flow) * (0.04 + Math.abs(flow) * 0.1)} color="#fde047" r={0.15} />

      {/* the river and the lake are tapped through these, so the moving water stays simple */}
      <mesh position={[0, RIVER_Y + 0.1, 16]} rotation-x={-Math.PI / 2} {...tap('lower')}>
        <planeGeometry args={[10, 22]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh position={[LAKE_X, lakeY(level) + 0.1, -45]} rotation-x={-Math.PI / 2} {...tap('reservoir')}>
        <planeGeometry args={[42, 64]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {labels && (
        <>
          <Anchor id="d-reservoir" position={[-7, 8.2, -30]} />
          <Anchor id="d-dam" position={[13, 5.2, DAM_Z + 1]} />
          <Anchor id="d-penstock" position={[-2.3, 3.4, -4]} />
          <Anchor id="d-powerhouse" position={[2.3, 2.5, -1.2]} />
          <Anchor id="d-lower" position={[3.4, -1.4, 8.5]} />
        </>
      )}
    </group>
  )
}
