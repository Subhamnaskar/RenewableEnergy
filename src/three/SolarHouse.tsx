import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { reducedMotion } from '../interactives/motion'
import { Bars, tiled, type Stick, type Vec } from './Pieces'
import { Anchor, partMat } from './Scene3D'

export type HousePart = 'panels' | 'mount' | 'inverter' | 'board' | 'meter' | 'grid'
export const HOUSE_PARTS: HousePart[] = ['panels', 'mount', 'inverter', 'board', 'meter', 'grid']

const ROOF_ANGLE = Math.atan(1.7 / 2.8)
const SLOPE_LEN = Math.hypot(2.8, 1.7) + 0.3

/** The pole behind the house, and where its wires are fixed. */
export const POLE: Vec = [9.5, 0, -8]
const POLE_TOP: Vec = [9.5, 6.3, -8]
/** Bracket on the wall where the wire from the street arrives. */
const BRACKET: Vec = [3.95, 3.35, -1.5]
/** The neighbour who gets the extra power. */
export const NEIGHBOUR: Vec = [2.6, 0, -19.5]

/** Points of a wire that hangs between a and b. */
export const hang = (a: Vec, b: Vec, sag: number, n = 14): Vec[] =>
  Array.from({ length: n + 1 }, (_, k) => {
    const u = k / n
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]
  })
export const wire = (points: Vec[], r = 0.03, color = '#2b333b'): Stick[] => points.slice(1).map((to, k) => ({ from: points[k], to, r, color }))

const FROM_PANELS: Vec[] = [[3.0, 3.18, 2.2], [3.13, 2.95, 1.5], [3.13, 2.2, 1.5]]
const TO_BOARD: Vec[] = [[3.13, 1.3, 1.5], [3.13, 1.02, 1.5], [3.13, 1.02, 0.05], [3.13, 1.3, 0.05]]
const TO_METER: Vec[] = [[3.13, 1.3, -0.15], [3.13, 1.02, -0.15], [3.13, 1.02, -1.5], [3.13, 1.2, -1.5]]
const TO_BRACKET: Vec[] = [[3.13, 2.2, -1.5], [3.13, 3.2, -1.5], BRACKET]
const TO_POLE = hang(BRACKET, POLE_TOP, 0.35)
const TO_NEIGHBOUR = hang(POLE_TOP, [NEIGHBOUR[0] + 2.6, 2.85, NEIGHBOUR[2] + 1.2], 0.4)
const FROM_FAR = hang([33, 6.3, -8], POLE_TOP, 0.7)

const OUT_PATH = [...TO_METER, ...TO_BRACKET, ...TO_POLE.slice(1), ...TO_NEIGHBOUR.slice(1)]
const IN_PATH = [...FROM_FAR, ...[...TO_POLE].reverse().slice(1), ...[...TO_BRACKET].reverse().slice(1), ...[...TO_METER].reverse()]
const SOLAR_PATHS = [FROM_PANELS, TO_BOARD]

const PIPES: Stick[] = [FROM_PANELS, TO_BOARD, TO_METER, TO_BRACKET].flatMap((p) => wire(p, 0.045, '#6b7680'))
const HANGING: Stick[] = wire(TO_POLE, 0.035)

/** Glowing dots that run along a wire. */
export function FlowDots({ points, active, color, speed, gap = 1.1 }: { points: Vec[]; active: boolean; color: string; speed: number; gap?: number }) {
  const curve = useMemo(() => {
    const c = new THREE.CurvePath<THREE.Vector3>()
    points.slice(1).forEach((p, k) => c.add(new THREE.LineCurve3(new THREE.Vector3(...points[k]), new THREE.Vector3(...p))))
    return c
  }, [points])
  const length = curve.getLength()
  const n = Math.max(2, Math.round(length / gap))
  const group = useRef<THREE.Group>(null)
  const t = useRef(0)
  const calm = useMemo(reducedMotion, [])
  useFrame((_, dt) => {
    if (!active) return
    if (!calm) t.current = (t.current + (Math.min(dt, 0.1) * speed) / length) % 1
    group.current?.children.forEach((m, k) => {
      const p = curve.getPointAt((t.current + k / n) % 1)
      if (p) m.position.copy(p)
    })
  })
  return (
    <group ref={group} visible={active}>
      {Array.from({ length: n }, (_, k) => (
        <group key={k}>
          <mesh>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.19, 12, 12]} />
            <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function painted(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Rows of rounded clay tiles, each a little different. */
const roofTiles = () =>
  painted(1024, 512, (g) => {
    const [cols, rows] = [32, 9]
    const [w, h] = [1024 / cols, 512 / rows]
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const l = 43 + ((c * 7 + r * 13) % 5) * 1.6 + ((c * 3 + r * 5) % 7) * 0.7
        const side = g.createLinearGradient(c * w, 0, (c + 1) * w, 0)
        side.addColorStop(0, `hsl(14 58% ${l - 17}%)`)
        side.addColorStop(0.45, `hsl(16 62% ${l + 7}%)`)
        side.addColorStop(1, `hsl(13 58% ${l - 13}%)`)
        g.fillStyle = side
        g.fillRect(c * w, r * h, w + 1, h + 1)
        const edge = g.createLinearGradient(0, r * h, 0, (r + 1) * h)
        edge.addColorStop(0, 'rgba(40,10,0,.5)')
        edge.addColorStop(0.2, 'rgba(40,10,0,0)')
        g.fillStyle = edge
        g.fillRect(c * w, r * h, w + 1, h + 1)
      }
  })

/** Solar panel with its cells, thin silver lines and a frame. */
export const panelFace = () =>
  painted(384, 306, (g) => {
    g.fillStyle = '#dfe6ec'
    g.fillRect(0, 0, 384, 306)
    g.fillStyle = '#0b1c3a'
    g.fillRect(9, 9, 366, 288)
    const [cols, rows] = [8, 6]
    const [w, h] = [362 / cols, 284 / rows]
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const [x, y] = [11 + c * w, 11 + r * h]
        const blue = g.createLinearGradient(x, y, x + w, y + h)
        blue.addColorStop(0, '#2c69b8')
        blue.addColorStop(1, '#153f82')
        g.fillStyle = blue
        g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3)
        g.fillStyle = 'rgba(205,225,245,.5)'
        for (const k of [0.33, 0.67]) g.fillRect(x + w * k, y + 1.5, 1.3, h - 3)
      }
  })

export function useDrawn(make: () => THREE.Texture) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(make, [])
  useEffect(() => () => t.dispose(), [t])
  return t
}

/** The face of the net meter: which way the power goes, and how much. */
function MeterFace({ kw }: { kw: number }) {
  const map = useDrawn(() => painted(256, 256, () => {}))
  const text = Math.abs(kw).toFixed(1)
  const out = kw > 0.05
  const still = Math.abs(kw) <= 0.05
  useEffect(() => {
    const c = map.image as HTMLCanvasElement
    const g = c.getContext('2d')!
    g.fillStyle = '#f4f7f9'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = still ? '#334155' : out ? '#0c5a34' : '#0c4a78'
    g.fillRect(14, 14, 228, 172)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.font = 'bold 92px sans-serif'
    g.fillText(text, 150, 118)
    g.font = 'bold 40px sans-serif'
    g.fillText('kW', 150, 166)
    if (!still) {
      // arrow up: out to the grid; arrow down: in from the grid
      g.fillStyle = out ? '#5dfca9' : '#7dd3fc'
      g.beginPath()
      const y = (v: number) => (out ? v : 200 - v)
      for (const [px, py] of [[52, 45], [82, 95], [62, 95], [62, 155], [42, 155], [42, 95], [22, 95]]) g.lineTo(px, y(py))
      g.fill()
    }
    g.fillStyle = '#334155'
    g.font = 'bold 34px sans-serif'
    g.fillText('NET METER', 128, 228)
    map.needsUpdate = true
  }, [map, text, out, still])
  return (
    <mesh position={[0.121, 0, 0]} rotation-y={Math.PI / 2}>
      <planeGeometry args={[0.86, 0.86]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

function Box({ at, size, color, map }: { at: Vec; size: Vec; color: string; map?: THREE.Texture }) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} map={map ?? null} roughness={0.85} />
    </mesh>
  )
}

function Window({ x, lamp }: { x: number; lamp: number }) {
  return (
    <group position={[x, 1.75, 2.5]}>
      <Box at={[0, 0, 0.02]} size={[1.3, 1.16, 0.1]} color="#ffffff" />
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[1.08, 0.94, 0.02]} />
        <meshStandardMaterial color="#7fb2d6" emissive="#ffc861" emissiveIntensity={lamp * 1.3} roughness={0.15} />
      </mesh>
      <Box at={[0, 0, 0.1]} size={[0.06, 0.94, 0.03]} color="#ffffff" />
      <Box at={[0, 0.12, 0.1]} size={[1.08, 0.06, 0.03]} color="#ffffff" />
      <Box at={[0, -0.64, 0.12]} size={[1.5, 0.1, 0.3]} color="#e9e2d6" />
      <Box at={[0, 0.72, 0.2]} size={[1.6, 0.09, 0.48]} color="#b9573a" />
    </group>
  )
}

const WALLS = '#f7e6c6'

interface Props {
  active?: HousePart | null
  onPick?: (p: HousePart) => void
  labels?: boolean
  /** Solar output and home demand in kW drive the moving power. */
  solarKw?: number
  homeKw?: number
  /** How brightly the lamps shine, from 0 to 1. */
  lamp?: number
}

/** Home with solar panels; the inverter, the board and the net meter hang side by side on its east wall. */
export default function SolarHouse({ active = null, onPick, labels = false, solarKw = 2, homeKw = 0.8, lamp = 0 }: Props) {
  const plaster = useTexture('/ui/hydro-concrete.webp', tiled)
  const tiles = useDrawn(roofTiles)
  const cells = useDrawn(panelFace)
  const gable = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-2.5, 0)
    s.lineTo(2.5, 0)
    s.lineTo(2.5, 0.18)
    s.lineTo(0, 1.7)
    s.lineTo(-2.5, 0.18)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }).translate(0, 0, -3)
  }, [])

  const tap = (p: HousePart) =>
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
  const is = (p: HousePart) => active === p
  const net = solarKw - homeKw
  const sunny = solarKw > 0.05
  const home = is('board')

  return (
    <group>
      {/* walls: tapping them selects the home and its board */}
      <group {...tap('board')}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[6, 3, 5]} />
          <meshStandardMaterial {...partMat(WALLS, false)} emissive={WALLS} emissiveIntensity={home ? 0.25 : 0} roughness={0.95} />
        </mesh>
        <mesh geometry={gable} rotation-y={Math.PI / 2} position={[0, 3, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={WALLS} emissive={WALLS} emissiveIntensity={home ? 0.25 : 0} roughness={0.95} />
        </mesh>
        <Box at={[0, 0.2, 0]} size={[6.16, 0.4, 5.16]} color="#c9b49a" map={plaster} />
        {[-3, 3].flatMap((x) => [-2.5, 2.5].map((z) => <Box key={`${x} ${z}`} at={[x, 1.55, z]} size={[0.24, 2.9, 0.24]} color="#fff8ea" />))}
        <Window x={-2.05} lamp={lamp} />
        <Window x={1.75} lamp={lamp} />

        {/* door, steps and porch */}
        <Box at={[-0.15, 1.35, 2.5]} size={[1.2, 2.1, 0.12]} color="#ffffff" />
        <Box at={[-0.15, 1.32, 2.55]} size={[0.98, 1.95, 0.08]} color="#7a4524" />
        {[0.45, -0.4].map((y) => (
          <Box key={y} at={[-0.15, 1.35 + y, 2.6]} size={[0.7, 0.66, 0.03]} color="#93592f" />
        ))}
        <mesh position={[0.24, 1.3, 2.64]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#e8c25a" roughness={0.3} />
        </mesh>
        <Box at={[-0.15, 0.17, 3.2]} size={[2.1, 0.34, 1.4]} color="#ddd2c2" />
        <Box at={[-0.15, 0.08, 4.05]} size={[1.6, 0.16, 0.5]} color="#cfc4b4" />
        {[-1.08, 0.78].map((x) => (
          <Box key={x} at={[x, 1.35, 3.72]} size={[0.13, 2.1, 0.13]} color="#fff8ea" />
        ))}
        <Box at={[-0.15, 2.47, 3.2]} size={[2.4, 0.14, 1.6]} color="#b9573a" />
        <mesh position={[-0.15, 2.34, 3.3]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshBasicMaterial color={lamp > 0.1 ? '#ffe2a0' : '#d8d2c4'} toneMapped={false} />
        </mesh>
        <pointLight position={[-0.15, 1.9, 3.6]} intensity={lamp * 14} distance={9} color="#ffc873" />
      </group>

      {/* tiled roof */}
      {[1, -1].map((side) => (
        <group key={side} position={[0, 3.92, side * 1.4]} rotation-x={side * ROOF_ANGLE}>
          <Box at={[0, 0, 0]} size={[6.7, 0.14, SLOPE_LEN]} color="#8f3f26" />
          <mesh position-y={0.075} rotation={[-Math.PI / 2, 0, side > 0 ? 0 : Math.PI]} receiveShadow>
            <planeGeometry args={[6.7, SLOPE_LEN]} />
            <meshStandardMaterial map={tiles} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.83, 0]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 6.8, 12]} />
        <meshStandardMaterial color="#a94c2f" roughness={0.9} />
      </mesh>

      {/* rails and panels on the south side of the roof */}
      <group position={[0, 3.98, 1.4]} rotation-x={ROOF_ANGLE}>
        <group {...tap('mount')}>
          {[-0.82, 0.82].map((z) => (
            <mesh key={z} position={[0, 0.12, z]} castShadow>
              <boxGeometry args={[6.1, 0.1, 0.12]} />
              <meshStandardMaterial {...partMat('#b4c0ca', is('mount'))} />
            </mesh>
          ))}
        </group>
        <group {...tap('panels')}>
          {[-2.04, -0.68, 0.68, 2.04].flatMap((x) =>
            [-0.61, 0.61].map((z) => (
              <group key={`${x} ${z}`} position={[x, 0.24, z]}>
                <mesh castShadow>
                  <boxGeometry args={[1.3, 0.07, 1.16]} />
                  <meshStandardMaterial color="#cbd5dd" roughness={0.5} />
                </mesh>
                <mesh position-y={0.037} rotation-x={-Math.PI / 2} receiveShadow>
                  <planeGeometry args={[1.3, 1.16]} />
                  <meshStandardMaterial map={cells} emissive="#2f8cff" emissiveIntensity={is('panels') ? 0.45 : 0} roughness={0.28} />
                </mesh>
              </group>
            )),
          )}
        </group>
      </group>

      {/* on the east wall: inverter, board, net meter */}
      <Bars sticks={PIPES} />
      <group position={[3.14, 1.75, 1.5]} {...tap('inverter')}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.95, 0.75]} />
          <meshStandardMaterial {...partMat('#eef2f5', is('inverter'), { roughness: 0.5 })} emissive="#38bdf8" emissiveIntensity={is('inverter') ? 0.35 : 0} />
        </mesh>
        <mesh position={[0.145, 0.18, 0]}>
          <boxGeometry args={[0.02, 0.26, 0.46]} />
          <meshBasicMaterial color={sunny ? '#f9a825' : '#334155'} toneMapped={false} />
        </mesh>
        {[-0.2, -0.29, -0.38].map((y) => (
          <Box key={y} at={[0.14, y, 0]} size={[0.03, 0.035, 0.6]} color="#93a0ab" />
        ))}
      </group>
      <group position={[3.12, 1.7, -0.05]} {...tap('board')}>
        <mesh castShadow>
          <boxGeometry args={[0.2, 0.85, 0.7]} />
          <meshStandardMaterial color="#5b6f86" emissive="#38bdf8" emissiveIntensity={home ? 0.35 : 0} roughness={0.5} />
        </mesh>
        {[0.17, -0.05].map((y) => (
          <Box key={y} at={[0.105, y, 0]} size={[0.02, 0.17, 0.5]} color="#e8edf1" />
        ))}
        {[0.17, -0.05].flatMap((y) => [-0.16, 0, 0.16].map((z) => <Box key={`${y} ${z}`} at={[0.12, y, z]} size={[0.03, 0.09, 0.06]} color="#1f2937" />))}
      </group>
      <group position={[3.12, 1.7, -1.5]} {...tap('meter')}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 1, 1]} />
          <meshStandardMaterial color="#dfe6ea" emissive="#38bdf8" emissiveIntensity={is('meter') ? 0.5 : 0} roughness={0.5} />
        </mesh>
        <MeterFace kw={net} />
      </group>

      {/* wire to the street */}
      <Bars sticks={HANGING} />
      <group position={POLE} {...tap('grid')}>
        <Pole lit={is('grid')} />
      </group>

      {SOLAR_PATHS.map((p, k) => (
        <FlowDots key={k} points={p} active={sunny} color="#ffb020" speed={0.7 + solarKw * 0.5} gap={0.55} />
      ))}
      <FlowDots points={OUT_PATH} active={net > 0.05} color="#22e07a" speed={1.6 + net} />
      <FlowDots points={IN_PATH} active={net < -0.05} color="#38bdf8" speed={1.6 - net} />

      {labels && (
        <>
          <Anchor id="h-panels" position={[-0.4, 5, 1.5]} />
          <Anchor id="h-mount" position={[-3.5, 3.4, 2.3]} />
          <Anchor id="h-inverter" position={[3.4, 2.55, 1.6]} />
          <Anchor id="h-board" position={[3.4, 0.75, 0.1]} />
          <Anchor id="h-meter" position={[3.6, 0.75, -1.7]} />
          <Anchor id="h-grid" position={[POLE[0], 7.7, POLE[2]]} />
        </>
      )}
    </group>
  )
}

/** Wooden pole with a cross-bar and three insulators. */
export function Pole({ lit = false }: { lit?: boolean }) {
  return (
    <>
      <mesh position={[0, 3.5, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.19, 7, 14]} />
        <meshStandardMaterial {...partMat('#8a6a50', lit)} />
      </mesh>
      <mesh position={[0, 6.3, 0]} castShadow>
        <boxGeometry args={[0.16, 0.16, 2.2]} />
        <meshStandardMaterial {...partMat('#7a5c45', lit)} />
      </mesh>
      {[-1, 0, 1].map((z) => (
        <mesh key={z} position={[0, z ? 6.5 : 7.1, z]} castShadow>
          <cylinderGeometry args={[0.06, 0.1, 0.26, 10]} />
          <meshStandardMaterial color="#e6ecef" roughness={0.3} />
        </mesh>
      ))}
    </>
  )
}
