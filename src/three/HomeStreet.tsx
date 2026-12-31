import { useEffect, useMemo } from 'react'
import { Stars, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { sunPosition } from '../lib/solarDay'
import { Bars, chance, surface, tiled, type Stick, type Vec } from './Pieces'
import { hang, NEIGHBOUR, Pole, POLE, wire } from './SolarHouse'
import { Grove, Meadow, SkyRound, type Thing } from './WindFarmScenery'

const ss = THREE.MathUtils.smoothstep

/** Flat round the houses, then falling away gently. */
export const ground = (x: number, z: number) => -(Math.max(0, Math.hypot(x, z) - 30) ** 2) / 16000

/** Light at an hour of the day: `day` goes from 0 (night) to 1, `glow` is the red of sunrise and sunset. */
export function daylight(hour: number) {
  const s = Math.sin(((hour - 6) / 12) * Math.PI)
  const day = ss(s, -0.28, 0.14)
  return { day, glow: day * (1 - ss(s, 0.08, 0.5)), lamp: 1 - ss(s, -0.1, 0.16), night: s < -0.08 }
}

/** Flat strip along a line on the ground. */
export function strip(line: [number, number][], width: number, lift: number, size: number) {
  const curve = new THREE.CatmullRomCurve3(line.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
  return surface(90, 1, (u, v) => {
    const p = curve.getPointAt(u)
    const t = curve.getTangentAt(u)
    const x = p.x + t.z * (0.5 - v) * width
    const z = p.z - t.x * (0.5 - v) * width
    return [x, ground(x, z) + lift, z]
  }, ([x, , z]) => [x / size, z / size])
}
const ROAD_Z = -11.2
const across = (z: number): [number, number][] => [[-75, z], [-25, z], [25, z], [75, z]]

function Ways() {
  const stone = useTexture('/ui/hydro-concrete.webp', tiled)
  const [verge, road, path] = useMemo(
    () => [
      strip(across(ROAD_Z), 4.2, 0.03, 4),
      strip(across(ROAD_Z), 3.4, 0.06, 4),
      strip([[-0.15, 4.1], [0.1, 5.3], [2.2, 6.2], [5, 5.4], [6.7, 2.5], [7, -2], [7, -6], [7, -9.6]], 1.25, 0.04, 2.2),
    ],
    [],
  )
  return (
    <>
      {[{ g: verge, c: '#b9b2a4' }, { g: road, c: '#6a7078' }, { g: path, c: '#efe3cc' }].map(({ g, c }) => (
        <mesh key={c} geometry={g} receiveShadow>
          <meshStandardMaterial map={stone} color={new THREE.Color(c).multiplyScalar(1.35)} roughness={1} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

/** Wires along the street, and a low garden fence. */
const LINE: Stick[] = [[-15, POLE[0]], [POLE[0], 33], [-40, -15], [33, 58]].flatMap(([a, b]) =>
  [-1, 0, 1].flatMap((z) => wire(hang([a, z ? 6.62 : 7.22, POLE[2] + z], [b, z ? 6.62 : 7.22, POLE[2] + z], 0.7), 0.025)),
)
const DROPS: Stick[] = [
  ...wire(hang([POLE[0], 6.3, POLE[2]], [NEIGHBOUR[0] + 2.6, 2.85, NEIGHBOUR[2] + 1.2], 0.4), 0.03),
  ...wire(hang([POLE[0], 6.3, POLE[2]], [13.4, 2.85, -15.8], 0.4), 0.03),
  ...wire(hang([-15, 6.3, POLE[2]], [-7.4, 2.85, -16.8], 0.4), 0.03),
]
const FENCE: Stick[] = ([[-7.4, 5.5, -7.4, -6.6], [-7.4, -6.6, 5.8, -6.6], [8.2, -6.6, 11.6, -6.6], [11.6, -6.6, 11.6, 2.6]] as const).flatMap(([x1, z1, x2, z2]) => {
  const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / 0.42)
  const at = (k: number, y: number): Vec => [x1 + ((x2 - x1) * k) / n, y, z1 + ((z2 - z1) * k) / n]
  const color = '#f3efe6'
  return [
    ...[0.28, 0.66].map((y): Stick => ({ from: at(0, y), to: at(n, y), r: 0.035, color })),
    ...Array.from({ length: n + 1 }, (_, k): Stick => ({ from: at(k, 0), to: at(k, k % 5 ? 0.85 : 1.02), r: k % 5 ? 0.045 : 0.07, color })),
  ]
})

const HOMES: { at: [number, number]; turn: number; wall: string; roof: string }[] = [
  { at: [16, -17], turn: 0, wall: '#d6e6ea', roof: '#8d4a35' },
  { at: [-10, -18], turn: 0.05, wall: '#f3d3b0', roof: '#7b5242' },
  { at: [NEIGHBOUR[0], NEIGHBOUR[2]], turn: 0, wall: '#e7e3d4', roof: '#a8563a' },
  { at: [31, -18], turn: -0.12, wall: '#f0dfa8', roof: '#8d4a35' },
  { at: [-26, -17], turn: 0.1, wall: '#dbe5d0', roof: '#a8563a' },
]

const gabled = (half: number, foot: number, top: number, depth: number) => {
  const s = new THREE.Shape()
  s.moveTo(-half, foot)
  s.lineTo(half, foot)
  s.lineTo(0, top)
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2).rotateY(Math.PI / 2)
}
const ROOF = gabled(2.5, 2.75, 4.5, 5.6)
const GABLES = gabled(2.12, 2.7, 4.2, 5.7)

/** Simple house; its windows light up with `lamp`. */
export function Cottage({ at: [x, z], turn, wall, roof, lamp }: { at: [number, number]; turn: number; wall: string; roof: string; lamp: number }) {
  return (
    <group position={[x, ground(x, z), z]} rotation-y={turn}>
      <mesh position-y={1.4} castShadow receiveShadow>
        <boxGeometry args={[5, 2.8, 4]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      <mesh geometry={GABLES} scale={[0.885, 0.985, 0.97]}>
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      <mesh geometry={ROOF} castShadow>
        <meshStandardMaterial color={roof} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.95, 2.02]}>
        <boxGeometry args={[0.85, 1.9, 0.06]} />
        <meshStandardMaterial color="#6d4329" />
      </mesh>
      {[-1.55, 1.55].map((wx) => (
        <Pane key={wx} at={[wx, 1.6, 2.02]} lamp={lamp} />
      ))}
    </group>
  )
}

/** Window with two panes. */
export function Pane({ at, lamp }: { at: Vec; lamp: number }) {
  return (
    <group position={at}>
      <mesh>
        <boxGeometry args={[1.15, 1.05, 0.06]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {[-0.26, 0.26].map((dx) => (
        <mesh key={dx} position={[dx, 0, 0.035]}>
          <boxGeometry args={[0.45, 0.87, 0.02]} />
          <meshStandardMaterial color="#7fa9c6" emissive="#ffc861" emissiveIntensity={lamp * 1.3} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

const TREES: Thing[] = [
  { kind: 'plant-tree-a', at: [-6.2, -3.6], h: 5 },
  { kind: 'plant-tree-b', at: [-9.8, 2.6], h: 3.8 },
  { kind: 'plant-tree-b', at: [2.6, -8.6], h: 2.4 },
  { kind: 'plant-tree-a', at: [14.6, -3.4], h: 4.2 },
  { kind: 'plant-tree-a', at: [22.5, -15.5], h: 4.8 },
  { kind: 'plant-tree-b', at: [8.6, -17.5], h: 4 },
  { kind: 'plant-tree-a', at: [-4, -17.8], h: 4.6 },
  { kind: 'plant-tree-b', at: [-17.5, -16], h: 4 },
  { kind: 'farm-bush', at: [-1.9, 3.25], h: 0.62 },
  { kind: 'farm-bush', at: [1.95, 3.25], h: 0.62 },
  { kind: 'meadow-shrub', at: [-3.7, 3.3], h: 0.95 },
  { kind: 'meadow-shrub', at: [10.7, 1.9], h: 0.9 },
  { kind: 'meadow-shrub', at: [10.7, -2.2], h: 0.9 },
  { kind: 'farm-bush', at: [10.5, -5.6], h: 0.7 },
  { kind: 'farm-bush', at: [-6.4, 4.6], h: 0.8 },
  { kind: 'plant-tree-c', at: [4.4, 8.4], h: 1 },
  { kind: 'farm-bush', at: [-3, 7.6], h: 0.7 },
  // further away, all the way round
  ...Array.from({ length: 70 }, (_, k): Thing => {
    const a = (k / 70) * Math.PI * 2
    const r = 34 + chance(k) * 46
    return { kind: (['plant-tree-a', 'plant-tree-b', 'plant-tree-c'] as const)[k % 3], at: [Math.cos(a) * r, Math.sin(a) * r - 2], h: 3.4 + chance(k + 90) * 2 }
  }).filter(({ at: [, z] }) => Math.abs(z - ROAD_Z) > 5),
]

/** Soft round light in the sky. */
function Disc({ at, size, color, strength }: { at: Vec; size: number; color: string; strength: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.3, 'rgba(255,255,255,1)')
    r.addColorStop(0.36, 'rgba(255,255,255,.35)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <sprite position={at} scale={size} visible={strength > 0.02}>
      <spriteMaterial map={map} color={color} opacity={strength} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  )
}

const mixed = (night: Vec, day: Vec, glow: Vec, d: number, g: number): Vec =>
  [0, 1, 2].map((k) => (night[k] + (day[k] - night[k]) * d) * (1 + (glow[k] - 1) * g)) as Vec

/** Colour that trees and bushes take on at an hour of the day. */
export function leafTint(hour: number, cloudy = false) {
  const { day, glow } = daylight(hour)
  const dim = cloudy ? 0.72 : 1
  return mixed([0.025, 0.045, 0.085], [dim, dim, dim], [1, 0.74, 0.5], day, glow)
}

/** Sky, sun, moon, stars and light for an hour of the day. `reach` is half the width that gets shadows. */
export function Daytime({ hour, cloudy = false, reach = 22 }: { hour: number; cloudy?: boolean; reach?: number }) {
  const { day, glow } = daylight(hour)
  const dim = cloudy ? 0.72 : 1
  const sun = sunPosition(hour)
  const sky = mixed([0.035, 0.06, 0.16], [dim, dim, dim], [1.12, 0.7, 0.48], day, glow)
  // the sun has no light of its own near the ground, so the moon takes over
  const high = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI))
  return (
    <>
      <SkyRound src="/ui/farm-sky.webp" above={530} below={45} tint={sky} />
      {day < 0.5 && <Stars radius={90} depth={30} count={1400} factor={4} fade />}
      <Disc at={[-75, 62, -110]} size={20} color="#fff6dc" strength={1 - day} />
      <Disc at={[sun[0] * 5, sun[1] * 5, sun[2] * 5]} size={34} color={glow > 0.4 ? '#ffc27a' : '#fff3c4'} strength={cloudy ? 0.25 * day : day} />
      <hemisphereLight args={[glow > 0.3 ? '#ffe2c8' : '#dff1ff', '#7f9a6a', 1]} intensity={0.16 + day * (cloudy ? 0.95 : 0.85) + glow * 0.5} />
      <directionalLight
        position={high > 0 ? [sun[0], Math.max(sun[1], 5), sun[2]] : [-14, 24, 12]}
        intensity={high > 0 ? (cloudy ? 0.7 : 2.6) * ss(high, 0, 0.35) : 0.3 * (1 - day)}
        color={high > 0 ? (glow > 0.4 ? '#ffd2a0' : '#fff6e6') : '#9cc0ff'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-far={90}
        shadow-normalBias={0.04}
      />
    </>
  )
}

/** Street with neighbours, a garden and a sky that follows the time of day. */
export default function HomeStreet({ hour, cloudy = false }: { hour: number; cloudy?: boolean }) {
  const { lamp } = daylight(hour)
  return (
    <>
      <Daytime hour={hour} cloudy={cloudy} />
      <Meadow ground={ground} fine={1.7} />
      <Ways />
      <Bars sticks={LINE} />
      <Bars sticks={DROPS} />
      <Bars sticks={FENCE} />
      {[-40, -15, 33, 58].map((x) => (
        <group key={x} position={[x, ground(x, POLE[2]), POLE[2]]}>
          <Pole />
        </group>
      ))}
      {HOMES.map((h) => (
        <Cottage key={h.at[0]} {...h} lamp={lamp} />
      ))}
      <Grove things={TREES} ground={ground} wind={6} tint={leafTint(hour, cloudy)} />
    </>
  )
}
