import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Cottage } from './CoastScenery'
import { SHAPE, sway, type Kind, type Thing } from './WindFarmScenery'

/** The block of land: half its width, back edge, front edge and underside. Measured from the picture. */
const W = 27.3
const BACK = -18.6
const FRONT = 19.1
const UNDER = -3.6
export const SEA_Y = -0.25
const LAKE = { x: 0, z: -3.8, rx: 8.2, rz: 3 }
const PEAK = { x: -15, z: -12 }

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Where grass ends and where water begins, for each x. */
const grassEnd = (x: number) => 9.2 + Math.sin(x * 0.31) * 0.35 + Math.sin(x * 0.83 + 1) * 0.15
const shore = (x: number) => 11.3 + Math.sin(x * 0.24 + 0.6) * 0.45 + Math.sin(x * 0.61) * 0.18

const mountain = (x: number, z: number) => Math.exp(-(((x - PEAK.x) / 6.3) ** 2) - ((z - PEAK.z) / 4.4) ** 2)
/** Height of the ground, on land and under the sea. */
export function siteY(x: number, z: number) {
  const m = mountain(x, z)
  const top = Math.min(1, Math.hypot(x - PEAK.x, z - PEAK.z) / 2.2)
  const crags = (Math.abs(Math.sin(x * 1.3 + Math.sin(z * 0.9) * 1.4)) + Math.abs(Math.sin(z * 1.7 + Math.sin(x * 1.1))) - 1.2) * 1.5 * Math.min(1, m * 2.5) * top
  const forest = 2 * Math.exp(-(((x - 14.4) / 6) ** 2) - ((z + 11.5) / 4) ** 2)
  const lake = -0.9 * Math.exp(-((((x - LAKE.x) / LAKE.rx) ** 2 + ((z - LAKE.z) / LAKE.rz) ** 2) ** 3))
  const s = shore(x)
  const g = grassEnd(x)
  const coast = z < g ? 0 : z < s ? SEA_Y * ((z - g) / (s - g)) : SEA_Y - (z - s) * 0.25
  return 7.2 * m + crags + forest + lake + coast
}

type Vec = [number, number, number]
/** Surface over a grid of nu × nv points; u runs to the right and v to the front. */
function surface(nu: number, nv: number, at: (u: number, v: number) => Vec, uvOf: (p: Vec, u: number, v: number) => [number, number], colourOf?: (p: Vec, v: number) => number[]) {
  const pos: number[] = []
  const uv: number[] = []
  const colour: number[] = []
  const index: number[] = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const p = at(i / nu, j / nv)
      pos.push(...p)
      uv.push(...uvOf(p, i / nu, j / nv))
      if (colourOf) colour.push(...colourOf(p, j / nv))
      if (i && j) {
        const b = j * (nu + 1) + i
        const a = b - nu - 1
        index.push(a - 1, b - 1, a, a, b - 1, b)
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  if (colourOf) g.setAttribute('color', new THREE.Float32BufferAttribute(colour, colour.length / (pos.length / 3)))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const tiled = (t: THREE.Texture) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
  t.anisotropy = 8
}

/** The picture is seen from high up, so its sky fills the view from 19 to 64 degrees below the horizon. */
function Sky() {
  const map = useTexture('/ui/site-sky.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.MirroredRepeatWrapping
  })
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(200, 64, 90)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    for (let i = 0; i < pos.count; i++) {
      const down = -Math.asin(THREE.MathUtils.clamp(pos.getY(i) / 200, -1, 1))
      const y = 470 + 1136 * Math.tan(THREE.MathUtils.clamp(down - 0.719, -0.6, 0.6))
      uv.setXY(i, 3.5 - uv.getX(i) * 4, THREE.MathUtils.clamp(1 - y / 941, 0.002, 0.998))
    }
    return g
  }, [])
  useFrame(({ camera }) => ref.current?.position.copy(camera.position))
  return (
    <mesh ref={ref} geometry={geo} renderOrder={-1} frustumCulled={false}>
      <meshBasicMaterial map={map} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function Land() {
  const [grass, sand, rock, soil] = useTexture(['/ui/farm-grass.webp', '/ui/coast-sand.webp', '/ui/site-rock.webp', '/ui/site-soil.webp'], (all) => all.forEach(tiled))
  const { green, beach, crags, sides } = useMemo(() => {
    const x = (u: number) => (u * 2 - 1) * W
    const ground = (px: number, pz: number, up = 0): Vec => [px, siteY(px, pz) + up, pz]
    const edge = (along: (u: number) => [number, number]) =>
      surface(
        240,
        1,
        (u, v) => {
          const [px, pz] = along(u)
          return [px, v ? UNDER : Math.max(siteY(px, pz) + 0.03, pz > shore(px) ? SEA_Y : -9), pz]
        },
        ([px, py, pz]) => [(px + pz) / 17, (py - UNDER) / 3.6],
      )
    return {
      green: surface(
        200,
        110,
        (u, v) => ground(x(u), BACK + v * (grassEnd(x(u)) - BACK), 0.03),
        ([px, , pz]) => [px / 8, pz / 5],
        ([px, , pz]) => {
          const l = 1.02 + Math.sin(px * 0.33 + Math.sin(pz * 0.25) * 2) * Math.sin(pz * 0.34 + Math.sin(px * 0.21) * 2) * 0.13
          return [l, l, l]
        },
      ),
      beach: surface(140, 24, (u, v) => ground(x(u), grassEnd(x(u)) - 0.4 + v * (FRONT - grassEnd(x(u)) + 0.4)), ([px, , pz]) => [px / 5, pz / 5]),
      // bare rock over the grass, fading out towards the foot of the mountain
      crags: surface(
        140,
        90,
        (u, v) => ground(-W + u * 24, BACK + v * 16, 0.06),
        ([px, , pz]) => {
          // the pattern follows the slope down on every side, so it doesn't stretch
          const dx = px - PEAK.x
          const dz = pz - PEAK.z
          const far = Math.hypot(dx, dz) + 0.8
          const drop = 7.2 * (1 - mountain(px, pz))
          return [(px + (dx / far) * drop) / 7, (pz + (dz / far) * drop) / 5.6]
        },
        ([px, , pz]) => {
          const ragged = Math.sin(px * 2.1) * Math.sin(pz * 1.9 + px) * 0.09
          return [1.16, 1.12, 1.2, THREE.MathUtils.smoothstep(mountain(px, pz) + ragged, 0.1, 0.27)]
        },
      ),
      sides: [
        edge((u) => [x(u), FRONT]),
        edge((u) => [-x(u), BACK]),
        edge((u) => [W, FRONT + u * (BACK - FRONT)]),
        edge((u) => [-W, BACK + u * (FRONT - BACK)]),
      ],
    }
  }, [])
  return (
    <>
      <mesh geometry={green} receiveShadow>
        <meshStandardMaterial map={grass} vertexColors roughness={1} />
      </mesh>
      <mesh geometry={beach} receiveShadow>
        <meshStandardMaterial map={sand} roughness={1} />
      </mesh>
      <mesh geometry={crags} receiveShadow renderOrder={1}>
        <meshStandardMaterial map={rock} vertexColors transparent depthWrite={false} roughness={1} />
      </mesh>
      {sides.map((g, k) => (
        <mesh key={k} geometry={g}>
          <meshStandardMaterial map={soil} roughness={1} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} position={[0, UNDER, (BACK + FRONT) / 2]}>
        <planeGeometry args={[W * 2, FRONT - BACK]} />
        <meshStandardMaterial color="#4a3324" roughness={1} />
      </mesh>
    </>
  )
}

function Water() {
  const water = useTexture('/ui/coast-sea.webp', tiled)
  const foamMap = useTexture('/ui/coast-foam.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
  })
  const swell = useMemo(() => {
    const t = water.clone()
    t.repeat.set(0.6, 0.55)
    t.rotation = 0.5
    return t
  }, [water])
  const { sea, foam, lake } = useMemo(() => {
    const x = (u: number) => (u * 2 - 1) * W
    return {
      sea: surface(
        100,
        20,
        (u, v) => [x(u), SEA_Y, shore(x(u)) - 0.15 + v * (FRONT - shore(x(u)) + 0.15)],
        ([px, , pz]) => [px / 13, pz / 10],
        (_p, v) => {
          // light green over the shallow sand and at the cut edge, deep blue between
          const s = Math.exp(-v * 5) + Math.max(0, v - 0.55) * 0.75
          return [1 + s * 2.2, 1 + s * 1.05, 1 + s * 0.4]
        },
      ),
      foam: [0, 1].map((k) => surface(140, 2, (u, v) => [x(u), SEA_Y + 0.05 - v * 0.02, shore(x(u)) - 0.75 + v * 2], (_p, u, v) => [u * 9 + k * 0.37, 1 - v])),
      lake: new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2),
    }
  }, [])
  const waves = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const t = calm ? 0 : clock.elapsedTime
    water.offset.set(t * 0.007, t * 0.014)
    swell.offset.set(-t * 0.012, t * 0.008)
    waves.current.forEach((m, k) => {
      if (!m) return
      const phase = Math.sin(t * 0.7 + k * 2.4)
      m.position.z = phase * 0.3 + k * 0.75
      ;(m.material as THREE.MeshBasicMaterial).opacity = (k ? 0.5 : 0.95) - phase * 0.15
    })
  })
  return (
    <>
      <mesh geometry={sea} receiveShadow>
        <meshStandardMaterial map={water} vertexColors roughness={0.5} />
      </mesh>
      <mesh geometry={sea} position-y={0.015} renderOrder={1}>
        <meshBasicMaterial map={swell} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
      </mesh>
      {foam.map((g, k) => (
        <mesh key={k} ref={(m) => void (waves.current[k] = m)} geometry={g} renderOrder={2 + k}>
          <meshBasicMaterial map={foamMap} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <group position={[LAKE.x, -0.16, LAKE.z]} scale={[LAKE.rx, 1, LAKE.rz]}>
        <mesh geometry={lake} receiveShadow>
          <meshStandardMaterial map={water} color={[1.7, 1.5, 1.35]} roughness={0.35} />
        </mesh>
        <mesh geometry={lake} position-y={0.015} renderOrder={1}>
          <meshBasicMaterial map={swell} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

/** Same numbers every time, so nothing jumps about between visits. */
const chance = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

/** Stones round the lake, on the beach and on the mountain. */
const STONES = [
  ...Array.from({ length: 84 }, (_, k) => {
    const a = (k / 84) * Math.PI * 2
    const out = 1.02 + chance(k) * 0.05
    return { x: LAKE.x + Math.cos(a) * LAKE.rx * out, z: LAKE.z + Math.sin(a) * LAKE.rz * out, s: 0.18 + chance(k + 200) * 0.24 }
  }),
  ...Array.from({ length: 46 }, (_, k) => {
    const x = (chance(k + 300) * 2 - 1) * (W - 0.8)
    return { x, z: grassEnd(x) + chance(k + 400) * 2.4, s: 0.08 + chance(k + 500) ** 3 * 0.45 }
  }),
  ...Array.from({ length: 34 }, (_, k) => {
    const a = chance(k + 600) * Math.PI * 2
    const r = 1.05 + chance(k + 700) * 0.6
    return { x: PEAK.x + Math.cos(a) * 5.2 * r, z: Math.max(BACK + 0.6, PEAK.z + Math.sin(a) * 4 * r), s: 0.15 + chance(k + 800) * 0.4 }
  }),
]

function Stones() {
  const map = useTexture('/ui/site-rock.webp', tiled)
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    STONES.forEach(({ x, z, s }, k) => {
      o.position.set(x, siteY(x, z) + s * 0.25, z)
      o.rotation.set(chance(k) * 3, chance(k + 50) * 6, 0)
      o.scale.set(s * 1.25, s * 0.85, s)
      o.updateMatrix()
      ref.current?.setMatrixAt(k, o.matrix)
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, STONES.length]} castShadow receiveShadow frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial map={map} color="#e4e2ea" roughness={1} flatShading />
    </instancedMesh>
  )
}

const WOOD = '#8b6846'
type Stick = { from: Vec; to: Vec; r?: number; color?: string }
/** Straight sticks between pairs of points, drawn together. */
function Bars({ sticks }: { sticks: Stick[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const up = new THREE.Vector3(0, 1, 0)
    sticks.forEach(({ from, to, r = 0.05, color = WOOD }, k) => {
      const a = new THREE.Vector3(...from)
      const d = new THREE.Vector3(...to).sub(a)
      const length = d.length()
      o.position.copy(a).addScaledVector(d, 0.5)
      o.quaternion.setFromUnitVectors(up, d.normalize())
      o.scale.set(r, length, r)
      o.updateMatrix()
      ref.current?.setMatrixAt(k, o.matrix)
      ref.current?.setColorAt(k, new THREE.Color(color))
    })
    const m = ref.current
    if (!m) return
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [sticks])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, sticks.length]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[1, 1, 1, 6]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  )
}

function fence(x1: number, z1: number, x2: number, z2: number): Stick[] {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / 0.9))
  return [
    ...Array.from({ length: n + 1 }, (_, k): Stick => {
      const x = x1 + ((x2 - x1) * k) / n
      const z = z1 + ((z2 - z1) * k) / n
      return { from: [x, 0, z], to: [x, 0.65, z], r: 0.055 }
    }),
    ...[0.28, 0.52].map((y): Stick => ({ from: [x1, y, z1], to: [x2, y, z2], r: 0.04, color: '#a5825c' })),
  ]
}
const FENCES = [fence(7.8, 6.6, 11.2, 6.6), fence(7.8, 3, 7.8, 6.6), fence(11.2, 6.6, 11.2, 8.9), fence(11.2, 8.9, 23.6, 8.9), fence(16.4, 4.6, 16.4, 8.9), fence(16.4, 4.6, 23.6, 4.6), fence(23.6, 4.6, 23.6, 8.9)].flat()

/** Cut-outs that turn to the viewer, lean back a little when seen from above, and sway. One draw for each kind. */
function Grove({ things }: { things: Thing[] }) {
  const kinds = useMemo(() => [...new Set(things.map((t) => t.kind))], [things])
  const shade = useRef<THREE.InstancedMesh>(null)
  const trees = useMemo(() => things.filter((t) => /tree|pine/.test(t.kind)), [things])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    trees.forEach(({ kind, at: [x, z], h }, k) => {
      o.position.set(x, siteY(x, z) + h * 0.55, z)
      o.scale.set(h * SHAPE[kind] * 0.4, h * 0.38, h * SHAPE[kind] * 0.4)
      o.updateMatrix()
      shade.current?.setMatrixAt(k, o.matrix)
    })
    if (shade.current) shade.current.instanceMatrix.needsUpdate = true
  }, [trees])
  return (
    <>
      {kinds.map((kind) => (
        <OneKind key={kind} kind={kind} things={things} />
      ))}
      <instancedMesh ref={shade} args={[undefined, undefined, trees.length]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </instancedMesh>
    </>
  )
}

const pose = new THREE.Object3D()
pose.rotation.order = 'YXZ'
function OneKind({ kind, things }: { kind: Kind; things: Thing[] }) {
  const map = useTexture(`/ui/${kind}.webp`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
  })
  const mine = useMemo(() => things.filter((t) => t.kind === kind), [things, kind])
  const foot = /tree|pine/.test(kind) ? 0.485 : 0.4
  const geo = useMemo(() => new THREE.PlaneGeometry(SHAPE[kind], 1).translate(0, foot, 0), [kind, foot])
  const ref = useRef<THREE.InstancedMesh>(null)
  useFrame(({ camera, clock }) => {
    if (!ref.current) return
    mine.forEach(({ at: [x, z], h }, k) => {
      const y = siteY(x, z) - 0.05
      const dx = camera.position.x - x
      const dz = camera.position.z - z
      const turn = Math.atan2(dx, dz)
      const above = Math.atan2(camera.position.y - y, Math.hypot(dx, dz))
      const lean = kind.includes('rock') ? 0 : Math.sin(-0.6 - turn) * sway(6, clock.elapsedTime, x + z)
      pose.position.set(x, y, z)
      pose.rotation.set(-above * 0.7, turn, lean)
      pose.scale.setScalar(h)
      pose.updateMatrix()
      ref.current!.setMatrixAt(k, pose.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[geo, undefined, mine.length]} frustumCulled={false}>
      <meshBasicMaterial map={map} color={[1.18, 1.18, 1.1]} alphaTest={0.45} toneMapped={false} />
    </instancedMesh>
  )
}

/** Ploughed field with rows of crops. */
function Field({ x, z, w, d }: { x: number; z: number; w: number; d: number }) {
  const rows = Math.round(d / 0.55)
  const plants = Math.round(w / 0.42)
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let r = 0; r < rows; r++)
      for (let p = 0; p < plants; p++) {
        const k = r * plants + p
        o.position.set(((p + 0.5) / plants - 0.5) * w, 0.2, ((r + 0.5) / rows - 0.5) * d)
        o.rotation.y = chance(k) * 3
        o.scale.setScalar(0.17 + chance(k + 40) * 0.07)
        o.updateMatrix()
        ref.current?.setMatrixAt(k, o.matrix)
      }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [rows, plants, w, d])
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.04} receiveShadow>
        <boxGeometry args={[w + 0.3, 0.12, d + 0.2]} />
        <meshStandardMaterial color="#7a5636" roughness={1} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, rows * plants]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#6fae2f" roughness={1} flatShading />
      </instancedMesh>
    </group>
  )
}

const MILL = 4.4
const TOWER: Stick[] = (() => {
  const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]]
  const at = (k: number, y: number): Vec => corners[k % 4].map((c) => c * (0.75 - (y / MILL) * 0.58)).flatMap((c, i) => (i ? [y, c] : [c])) as Vec
  return corners.flatMap((_, k) => [
    { from: at(k, 0), to: at(k, MILL), r: 0.07 },
    ...[[0, 1.5], [1.5, 2.9], [2.9, MILL]].flatMap(([low, high]) => [
      { from: at(k, low + 0.05), to: at(k + 1, high), r: 0.035 },
      { from: at(k, high), to: at(k + 1, high), r: 0.04 },
    ]),
  ])
})()
const AXLE: Stick[] = [{ from: [0, 0, -1.5], to: [0, 0, 0.5], color: '#8d979f' }]

/** Old farm windmill on a wooden tower. */
function FarmMill({ at: [x, z] }: { at: [number, number] }) {
  const wheel = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (wheel.current && !calm) wheel.current.rotation.z -= Math.min(dt, 0.1) * 1.6
  })
  return (
    <group position={[x, siteY(x, z), z]} rotation-y={-0.25}>
      <Bars sticks={TOWER} />
      <group position={[0, MILL + 0.1, 0]}>
        <Bars sticks={AXLE} />
        <mesh position={[0, 0.05, -1.6]} castShadow>
          <boxGeometry args={[0.04, 0.6, 0.8]} />
          <meshStandardMaterial color="#c3ccd3" metalness={0.3} roughness={0.5} />
        </mesh>
        <group ref={wheel} position={[0, 0, 0.5]}>
          {Array.from({ length: 14 }, (_, k) => (
            <group key={k} rotation-z={(k / 14) * Math.PI * 2}>
              <mesh position={[0, 0.85, 0]} rotation-y={0.5} castShadow>
                <boxGeometry args={[0.25, 0.95, 0.02]} />
                <meshStandardMaterial color={k % 2 ? '#dfe5ea' : '#b8c2ca'} metalness={0.3} roughness={0.5} />
              </mesh>
            </group>
          ))}
          <mesh>
            <torusGeometry args={[0.95, 0.025, 6, 40]} />
            <meshStandardMaterial color="#8d979f" />
          </mesh>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.14, 0.14, 0.16, 12]} />
            <meshStandardMaterial color="#b4532f" />
          </mesh>
        </group>
      </group>
    </group>
  )
}

const PYLON: Stick[] = [
  { from: [-1.2, 0, -0.7], to: [-1.2, 2.4, -0.7], r: 0.06, color: '#9aa7b1' },
  { from: [1.2, 0, -0.7], to: [1.2, 2.4, -0.7], r: 0.06, color: '#9aa7b1' },
  { from: [-1.5, 2.3, -0.7], to: [1.5, 2.3, -0.7], r: 0.06, color: '#9aa7b1' },
]

/** Transformers and a pylon frame behind a fence: where wind farms join the grid. */
function Substation({ at: [x, z] }: { at: [number, number] }) {
  return (
    <group position={[x, siteY(x, z), z]}>
      <mesh position-y={0.05} receiveShadow>
        <boxGeometry args={[3, 0.12, 2.2]} />
        <meshStandardMaterial color="#b9bdc2" roughness={1} />
      </mesh>
      {[-0.75, 0.75].map((dx) => (
        <group key={dx} position={[dx, 0.1, 0.35]}>
          <mesh position-y={0.4} castShadow>
            <boxGeometry args={[0.8, 0.75, 0.65]} />
            <meshStandardMaterial color="#7f909e" roughness={0.6} />
          </mesh>
          {[-0.24, 0, 0.24].map((i) => (
            <mesh key={i} position={[i, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.07, 0.4, 8]} />
              <meshStandardMaterial color="#b4532f" />
            </mesh>
          ))}
        </group>
      ))}
      <Bars sticks={PYLON} />
    </group>
  )
}

/** Birds on their yearly route over the forest. */
function Birds() {
  const flock = useRef<THREE.Group>(null)
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.13, 0, 0, -0.13, 0.62, 0, -0.1], 3))
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const t = calm ? 2 : clock.elapsedTime
    flock.current?.children.forEach((b, k) => {
      const a = t * 0.28 - k * 0.13
      const r = 6 + (k % 2) * 0.9
      b.position.set(14.4 + Math.cos(a) * r, 8.2 + Math.sin(t * 0.7 + k) * 0.35, -11 + Math.sin(a) * r * 0.6)
      b.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.6)
      const flap = Math.sin(t * 7 + k * 1.3) * 0.55
      b.children[0].rotation.z = flap
      b.children[1].rotation.z = -flap
    })
  })
  return (
    <group ref={flock}>
      {Array.from({ length: 7 }, (_, k) => (
        <group key={k}>
          {[1, -1].map((side) => (
            <mesh key={side} geometry={wing} scale-x={side}>
              <meshBasicMaterial color="#22303c" side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Bobbing({ at: [x, z], children }: { at: [number, number]; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current || calm) return
    const t = clock.elapsedTime
    ref.current.position.y = SEA_Y + Math.sin(t * 1.3) * 0.05
    ref.current.rotation.x = Math.sin(t * 1.1) * 0.06
    ref.current.rotation.z = Math.sin(t * 0.8) * 0.03
  })
  return (
    <group ref={ref} position={[x, SEA_Y, z]} rotation-y={0.35}>
      {children}
    </group>
  )
}

const MAST: Stick[] = [{ from: [0.3, 0.3, 0], to: [0.3, 1.5, 0], r: 0.03 }]
function FishingBoat() {
  const hull = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-1.1, -0.4)
    s.lineTo(0.5, -0.4)
    s.quadraticCurveTo(1.1, -0.3, 1.5, 0)
    s.quadraticCurveTo(1.1, 0.3, 0.5, 0.4)
    s.lineTo(-1.1, 0.4)
    return new THREE.ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2)
  }, [])
  return (
    <>
      <mesh geometry={hull} position-y={-0.1} castShadow>
        <meshStandardMaterial color="#c8452c" roughness={0.6} />
      </mesh>
      <mesh geometry={hull} position-y={0.33} scale={[0.93, 0.08, 0.85]}>
        <meshStandardMaterial color="#e7d3ac" roughness={0.9} />
      </mesh>
      <mesh position={[-0.45, 0.65, 0]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.5]} />
        <meshStandardMaterial color="#f4f1ea" />
      </mesh>
      <mesh position={[-0.45, 0.98, 0]}>
        <boxGeometry args={[0.75, 0.07, 0.62]} />
        <meshStandardMaterial color="#2f6fa8" />
      </mesh>
      <Bars sticks={MAST} />
    </>
  )
}

/** The forest, thick at the top of its hill, with a clearing for site C. */
const FOREST: Thing[] = Array.from({ length: 58 }, (_, k): Thing => {
  const a = k * 2.4
  const r = Math.sqrt((k + 1) / 58)
  const kinds: Thing['kind'][] = ['meadow-pine', 'meadow-pine2', 'meadow-pine', 'farm-tree-b']
  return { kind: kinds[k % 4], at: [14.4 + Math.cos(a) * r * 9.6, -12.8 + Math.sin(a) * r * 5.2], h: k % 4 === 3 ? 2.6 : 3.2 + chance(k + 900) * 2.2 }
}).filter(({ at: [x, z] }) => Math.hypot(x - 14.4, z + 10.4) > 1.5 && z > BACK + 0.4)

/** Measured from the picture. */
const THINGS: Thing[] = [
  { kind: 'farm-tree-a', at: [-24, 4.3], h: 3 },
  { kind: 'farm-tree-b', at: [-19.9, 6.3], h: 2.8 },
  { kind: 'farm-bush', at: [-26, 4.9], h: 0.8 },
  { kind: 'farm-rock', at: [-24.7, 6.6], h: 0.9 },
  { kind: 'farm-tree-b', at: [-23.1, -4.4], h: 2.8 },
  { kind: 'farm-tree-a', at: [-25.3, -8.7], h: 2.6 },
  { kind: 'farm-bush', at: [-19.7, -1.5], h: 0.9 },
  { kind: 'farm-tree-a', at: [-19.7, -5.3], h: 2.4 },
  { kind: 'farm-tree-b', at: [-16, -6.2], h: 2.2 },
  { kind: 'meadow-pine', at: [-22.9, -11], h: 2.8 },
  { kind: 'meadow-pine2', at: [-7.8, -9.7], h: 2.6 },
  { kind: 'meadow-pine', at: [-7.5, -15.7], h: 3 },
  { kind: 'farm-tree-a', at: [-3.9, -11], h: 2.3 },
  { kind: 'farm-bush', at: [-11.2, -9.4], h: 0.9 },
  { kind: 'farm-bush', at: [-18.2, -9.6], h: 0.9 },
  { kind: 'meadow-pine2', at: [-20.2, -15.4], h: 2.3 },
  { kind: 'farm-tree-b', at: [4.1, 5.8], h: 2.6 },
  { kind: 'farm-bush', at: [5.6, 6.5], h: 0.7 },
  { kind: 'farm-bush', at: [9.6, -5.2], h: 0.9 },
  { kind: 'farm-tree-a', at: [25.6, -7.2], h: 2.8 },
  { kind: 'farm-tree-b', at: [25.9, -4.4], h: 2.6 },
  { kind: 'farm-tree-a', at: [25.8, 2.6], h: 3 },
  { kind: 'farm-tree-b', at: [15.6, 1.6], h: 2.3 },
  { kind: 'farm-bush', at: [-5.2, 8], h: 0.7 },
  { kind: 'farm-rock', at: [-14, 3], h: 0.6 },
  { kind: 'farm-bush', at: [-12.5, 7.4], h: 0.8 },
  { kind: 'farm-tree-a', at: [-9.8, 0.6], h: 2.4 },
  { kind: 'coast-rock', at: [25.4, 9], h: 0.9 },
  { kind: 'farm-bush', at: [1.8, -15], h: 0.9 },
  { kind: 'farm-tree-b', at: [0.4, -14], h: 2.6 },
  // on the mountain
  { kind: 'farm-tree-a', at: [-18.6, -13.4], h: 2.2 },
  { kind: 'farm-tree-b', at: [-20.4, -12], h: 2.4 },
  { kind: 'farm-tree-b', at: [-19.6, -9.6], h: 2.1 },
  { kind: 'farm-tree-a', at: [-16.4, -7.9], h: 2.3 },
  { kind: 'farm-tree-b', at: [-10.6, -11.4], h: 2 },
  { kind: 'farm-bush', at: [-13.2, -8.2], h: 0.8 },
  { kind: 'farm-tree-a', at: [-9.6, -14], h: 2.2 },
  // round the lake
  { kind: 'farm-bush', at: [-8.7, -5], h: 0.9 },
  { kind: 'farm-bush', at: [-6.6, -1.3], h: 0.9 },
  { kind: 'farm-tree-b', at: [8.6, -6.1], h: 2.2 },
  { kind: 'farm-bush', at: [6.9, -1.2], h: 0.8 },
  { kind: 'farm-bush', at: [5.4, -7], h: 0.9 },
]
const EVERYTHING = [...THINGS, ...FOREST]

const HOUSES: [number, number, number][] = [[9.9, 4.6, 0.1], [13.7, 3.4, 0.35], [18, 2.6, 0.5], [13.4, 7.2, 0.2]]

/** Block of land with a mountain, forest, lake, village and sea for choosing a wind farm site. */
export default function SiteMap() {
  return (
    <>
      <Sky />
      <Land />
      <Water />
      <Stones />
      <Grove things={EVERYTHING} />
      {HOUSES.map(([x, z, turn]) => (
        <group key={x + z} position={[x, 0, z]} rotation-y={turn} scale={1.2}>
          <Cottage />
        </group>
      ))}
      <Bars sticks={FENCES} />
      <Field x={20} z={6.7} w={6.4} d={3.4} />
      <Field x={-5.5} z={4.2} w={5} d={2.6} />
      <FarmMill at={[22, 2.7]} />
      <Substation at={[9.3, 0.6]} />
      <Birds />
      <Bobbing at={[-9, 15.2]}>
        <FishingBoat />
      </Bobbing>
    </>
  )
}
