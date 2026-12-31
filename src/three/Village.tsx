import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Cottage, daylight, Daytime, ground, leafTint, Pane, strip } from './HomeStreet'
import { Bars, chance, tiled, type Stick, type Vec } from './Pieces'
import { Anchor } from './Scene3D'
import { FlowDots, hang, painted, panelFace, Pole, useDrawn, wire } from './SolarHouse'
import TurbineModel from './TurbineModel'
import { Grove, Meadow, type Thing } from './WindFarmScenery'

const HOMES: { at: [number, number]; turn: number; wall: string; roof: string }[] = [
  { at: [-18, 1.5], turn: 0.3, wall: '#f7e6c6', roof: '#b5532f' },
  { at: [-10, 5], turn: 0.14, wall: '#cfe3e8', roof: '#8d4a35' },
  { at: [-1.5, 6.4], turn: 0, wall: '#f3cfa6', roof: '#a8482c' },
  { at: [7, 5.4], turn: -0.14, wall: '#dfe8cf', roof: '#8d4a35' },
  { at: [15.4, 2.2], turn: -0.3, wall: '#f5e0a4', roof: '#b5532f' },
]
const SCHOOL: Vec = [17.5, 0, -11]

/** Village poles are the street pole, a little smaller. */
const SMALL = 0.76
const TOP = 6.3 * SMALL
/** The control box, where all the wires meet, with a pole next to it. */
const HUB: Vec = [8.6, 0, -6.2]
const MAST: Vec = [10, 0, -6.2]
const LEFT: Vec = [-6, 0, -1.2]
const FAR_LEFT: Vec = [-14.4, 0, -2.6]
const RIGHT: Vec = [11.4, 0, -0.6]
/** Last pole of the main grid; the switch hangs on it. */
const GATE: Vec = [25, 0, -4]
const up = ([x, , z]: Vec, y = TOP): Vec => [x, y, z]
const eave = (k: number, side: 1 | -1): Vec => [HOMES[k].at[0] + side * 2.5, 2.9, HOMES[k].at[1] - 0.6]

const RISER: Vec[] = [[HUB[0], 1.7, HUB[2]], [HUB[0], 2.6, HUB[2]], [MAST[0], 2.9, MAST[2]], up(MAST)]
const SPANS = {
  left: hang(up(MAST), up(LEFT), 0.45),
  farLeft: hang(up(LEFT), up(FAR_LEFT), 0.35),
  right: hang(up(MAST), up(RIGHT), 0.2),
  gate: hang(up(MAST), up(GATE, 6.3), 0.6),
  away: hang(up(GATE, 6.3), [44, 6.3, -10], 0.8),
}
/** Wires to the homes and the school, in this order: first pole or poles, then the drop. */
const DROPS: Vec[][] = [
  hang(up(FAR_LEFT), eave(0, 1), 0.15),
  hang(up(LEFT), eave(1, 1), 0.15),
  hang(up(LEFT), eave(2, -1), 0.15),
  hang(up(RIGHT), eave(3, 1), 0.15),
  hang(up(RIGHT), eave(4, -1), 0.15),
  hang(up(MAST), [SCHOOL[0] - 4.6, 3.1, SCHOOL[2] + 1.4], 0.1),
]
const TO_HOMES: Vec[][] = [
  [...RISER, ...SPANS.left.slice(1), ...SPANS.farLeft.slice(1), ...DROPS[0].slice(1)],
  DROPS[1],
  DROPS[2],
  [...SPANS.right, ...DROPS[3].slice(1)],
  DROPS[4],
  DROPS[5],
]
const FROM_SUN: Vec[] = [[-13.8, 0.25, -5], [6.6, 0.25, -5], [HUB[0], 0.25, -5.3], [HUB[0], 1.1, -5.5]]
const FROM_WIND: Vec[] = [[-5.5, 0.25, -20], [-5.5, 0.25, -13.4], [HUB[0], 0.25, -13.4], [HUB[0], 0.25, -7], [HUB[0], 1.1, -6.9]]
const BATTERY_IN: Vec[] = [[HUB[0] - 0.8, 0.7, -6.5], [6.4, 0.25, -6.9], [0.4, 0.25, -6.9]]
const BATTERY_OUT = [...BATTERY_IN].reverse()
const GRID_IN: Vec[] = [...[...SPANS.away].reverse(), ...[...SPANS.gate].reverse().slice(1), ...[...RISER].reverse().slice(1)]
const GRID_OUT = [...GRID_IN].reverse()

const ALWAYS: Stick[] = [...wire(RISER, 0.045), ...[SPANS.left, SPANS.farLeft, SPANS.right, ...DROPS].flatMap((p) => wire(p, 0.035)), ...[-1, 0, 1].flatMap((z) => wire(SPANS.away.map(([x, y, w]): Vec => [x, y + (z ? 0.3 : 0.9), w + z]), 0.03)), ...wire(FROM_SUN, 0.07), ...wire(BATTERY_IN, 0.07)]
const WIND_WIRE = wire(FROM_WIND, 0.07)
const GATE_WIRE = wire(SPANS.gate, 0.04)

const signBoard = () =>
  painted(512, 96, (g) => {
    g.fillStyle = '#1d5f9c'
    g.fillRect(0, 0, 512, 96)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.font = 'bold 62px sans-serif'
    g.fillText('VILLAGE SCHOOL', 256, 70, 480)
  })

function Block({ at, size, color, glow }: { at: Vec; size: Vec; color: string; glow?: string }) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      {glow ? <meshBasicMaterial color={glow} toneMapped={false} /> : <meshStandardMaterial color={color} roughness={0.8} />}
    </mesh>
  )
}

function School({ lamp }: { lamp: number }) {
  const sign = useDrawn(signBoard)
  return (
    <group position={SCHOOL}>
      <Block at={[0, 0.15, 0.6]} size={[10, 0.3, 6]} color="#cbbfae" />
      <Block at={[0, 1.8, -0.4]} size={[9.2, 3.2, 3.6]} color="#fbe3a2" />
      <Block at={[0, 3.55, 0.3]} size={[10.2, 0.28, 5.8]} color="#b3542f" />
      {[-4.4, -1.5, 1.5, 4.4].map((x) => (
        <Block key={x} at={[x, 1.8, 2.9]} size={[0.2, 3.2, 0.2]} color="#fffaf0" />
      ))}
      {[-3.2, 0, 3.2].map((x) => (
        <group key={x}>
          <Pane at={[x - 0.75, 1.95, 1.43]} lamp={lamp} />
          <Block at={[x + 0.6, 1.35, 1.42]} size={[0.9, 2.1, 0.06]} color="#2f6f8f" />
        </group>
      ))}
      <mesh position={[0, 4.12, 2.6]}>
        <planeGeometry args={[4.8, 0.9]} />
        <meshBasicMaterial map={sign} color={lamp > 0.1 ? '#b8c4d0' : '#ffffff'} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** Tables of panels: one for every 2.5 kW. */
function Panels({ kw }: { kw: number }) {
  const cells = useDrawn(panelFace)
  return (
    <>
      {Array.from({ length: Math.round(kw / 2.5) }, (_, k) => (
        <group key={k} position={[-18.4 + (k % 4) * 3.1, 0, -7.2 - Math.floor(k / 4) * 3]}>
          {[-1, 1].map((x) => (
            <Block key={x} at={[x, 0.62, -0.25]} size={[0.1, 1.24, 0.1]} color="#8d99a4" />
          ))}
          <group position-y={1.15} rotation-x={0.5}>
            <Block at={[0, 0, 0]} size={[2.9, 0.08, 2.1]} color="#cbd5dd" />
            {[-0.72, 0.72].map((x) => (
              <mesh key={x} position={[x, 0.045, 0]} rotation-x={-Math.PI / 2} receiveShadow>
                <planeGeometry args={[1.42, 2.06]} />
                <meshStandardMaterial map={cells} roughness={0.28} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  )
}

/** Battery cabinets, one for every 20 kWh; the bars show how full they are. */
function Batteries({ kwh, soc }: { kwh: number; soc: number }) {
  const bars = Math.ceil(soc * 6 - 0.05)
  const color = soc > 0.3 ? '#2ee67d' : soc > 0.12 ? '#ffb020' : '#ff4d4d'
  return (
    <group position={[-3, 0, -9.4]}>
      <Block at={[3.4, 0.12, 0]} size={[9.4, 0.24, 3.2]} color="#b9b5ac" />
      {Array.from({ length: Math.ceil(kwh / 20) }, (_, k) => (
        <group key={k} position={[k * 2.26, 0.24, 0]}>
          <Block at={[0, 1.5, 0]} size={[2.1, 3, 2]} color="#e9eef2" />
          <Block at={[0, 3.05, 0]} size={[2.2, 0.12, 2.1]} color="#3f8f63" />
          <Block at={[0, 1.6, 1.01]} size={[1.24, 2.4, 0.04]} color="#1c2733" />
          <Block at={[0, 2.88, 1.01]} size={[0.5, 0.16, 0.04]} color="#1c2733" />
          {Array.from({ length: 6 }, (_, b) => (
            <Block key={b} at={[0, 0.62 + b * 0.39, 1.04]} size={[1.04, 0.31, 0.03]} color="#33424f" glow={b < bars ? color : undefined} />
          ))}
        </group>
      ))}
    </group>
  )
}

function Ways() {
  const stone = useTexture('/ui/hydro-concrete.webp', tiled)
  const [path, yard] = useMemo(
    () => [
      strip([[-46, 12], [-28, 7.4], [-17, 5.6], [-9.2, 9.2], [-1.5, 10.6], [6.4, 9.6], [14.4, 6.2], [24, 4.6], [46, 10]], 2, 0.05, 2.6),
      strip([[21, 4.9], [20.6, 0], [18.4, -5], [17.5, -7.6]], 1.6, 0.06, 2.6),
    ],
    [],
  )
  return (
    <>
      {[path, yard].map((g) => (
        <mesh key={g.uuid} geometry={g} receiveShadow>
          <meshStandardMaterial map={stone} color={[1.45, 1.2, 0.9]} roughness={1} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

const LAMPS: Vec[] = [[-13.6, 0, 9], [2.4, 0, 12], [19, 0, 6.6]]
const TREES: Thing[] = [
  { kind: 'plant-tree-a', at: [-23.4, 4.6], h: 5 },
  { kind: 'plant-tree-b', at: [-24, -8], h: 4.2 },
  { kind: 'plant-tree-a', at: [-2, 1.2], h: 4 },
  { kind: 'plant-tree-b', at: [2.8, 3.2], h: 2.8 },
  { kind: 'plant-tree-a', at: [21.8, 1], h: 4.4 },
  { kind: 'plant-tree-b', at: [26.4, -12.6], h: 4.4 },
  { kind: 'plant-tree-a', at: [11, -16.4], h: 4.4 },
  { kind: 'plant-tree-b', at: [2, -17], h: 3.6 },
  { kind: 'plant-tree-a', at: [-13, -23], h: 4.6 },
  { kind: 'farm-bush', at: [-13.8, 4.4], h: 0.9 },
  { kind: 'farm-bush', at: [-5.8, 7.6], h: 0.8 },
  { kind: 'meadow-shrub', at: [2.4, 8], h: 1 },
  { kind: 'farm-bush', at: [11.3, 5.6], h: 0.8 },
  { kind: 'meadow-shrub', at: [-8, 13.4], h: 1 },
  { kind: 'farm-bush', at: [9.4, 13], h: 0.9 },
  { kind: 'plant-tree-c', at: [-20, 11.4], h: 1.6 },
  { kind: 'plant-tree-c', at: [22, 10.6], h: 1.6 },
  ...Array.from({ length: 80 }, (_, k): Thing => {
    const a = (k / 80) * Math.PI * 2
    const r = 38 + chance(k) * 46
    return { kind: (['plant-tree-a', 'plant-tree-b', 'plant-tree-c'] as const)[k % 3], at: [Math.cos(a) * r, Math.sin(a) * r - 2], h: 3.6 + chance(k + 90) * 2 }
  }).filter(({ at: [x, z] }) => !(z > 24 && Math.abs(x) < 34) && !(x > 24 && z > -14 && z < 16) && !(x < -24 && z > 4 && z < 18)),
]

export interface Power {
  /** All in kW. A battery number above zero means charging; a grid number above zero means power coming in. */
  solar: number
  wind: number
  battery: number
  grid: number
}

interface Props {
  hour: number
  solarKw: number
  batteryKwh: number
  /** How full the battery is, 0 to 1. */
  soc: number
  turbine: boolean
  windSpeed: number
  connected: boolean
  /** True when homes have power. */
  powered: boolean
  power: Power
}

/** Village with its own solar field, wind turbine and batteries, and a switch to the main grid. */
export default function Village({ hour, solarKw, batteryKwh, soc, turbine, windSpeed, connected, powered, power }: Props) {
  const evening = daylight(hour).lamp
  const lamp = powered ? evening : 0
  return (
    <group>
      <Daytime hour={hour} reach={34} />
      <Meadow ground={ground} fine={1.05} />
      <Ways />
      <Grove things={TREES} ground={ground} wind={turbine ? windSpeed : 6} windFrom={0.4} tint={leafTint(hour)} />
      {HOMES.map((h) => (
        <Cottage key={h.at[0]} {...h} lamp={lamp} />
      ))}
      <School lamp={lamp} />
      <Panels kw={solarKw} />
      <Batteries kwh={batteryKwh} soc={soc} />
      {turbine && <TurbineModel wind={windSpeed} position={[-5.5, 0, -21]} scale={1.05} rotationY={0.35} />}

      {/* control box: every wire of the microgrid meets here */}
      <group position={HUB}>
        <Block at={[0, 0.1, 0]} size={[2, 0.2, 1.6]} color="#b9b5ac" />
        <Block at={[0, 1, 0]} size={[1.6, 1.7, 1.1]} color="#2f7f9e" />
        <Block at={[0, 1.9, 0]} size={[1.75, 0.12, 1.25]} color="#22566c" />
        <Block at={[0, 1.25, 0.57]} size={[1, 0.55, 0.04]} color="#0f2430" />
        {[-0.3, 0, 0.3].map((x) => (
          <Block key={x} at={[x, 1.25, 0.6]} size={[0.16, 0.16, 0.03]} color="#000" glow={powered ? '#2ee67d' : '#ff4d4d'} />
        ))}
      </group>

      {[MAST, LEFT, FAR_LEFT, RIGHT].map((at) => (
        <group key={at[0]} position={at} scale={SMALL}>
          <Pole />
        </group>
      ))}
      {[GATE, [44, 0, -10] as Vec].map((at) => (
        <group key={at[0]} position={[at[0], ground(at[0], at[2]), at[2]]}>
          <Pole />
        </group>
      ))}
      {/* the switch: green joins the village to the main grid, red cuts it off */}
      <group position={[GATE[0], 0, GATE[2]]}>
        <Block at={[0, 3.6, 0.36]} size={[0.8, 1.1, 0.4]} color="#dfe6ea" />
        <Block at={[0, 3.85, 0.58]} size={[0.44, 0.3, 0.03]} color="#000" glow={connected ? '#2ee67d' : '#ff4d4d'} />
      </group>
      <Bars sticks={ALWAYS} />
      {turbine && <Bars sticks={WIND_WIRE} />}
      {connected && <Bars sticks={GATE_WIRE} />}

      {/* lamps along the path */}
      {LAMPS.map((at) => (
        <group key={at[0]} position={at}>
          <Block at={[0, 1.7, 0]} size={[0.12, 3.4, 0.12]} color="#4b5661" />
          <Block at={[0, 3.45, 0]} size={[0.5, 0.2, 0.5]} color="#cfd6dc" glow={lamp > 0.1 ? '#ffe2a0' : undefined} />
          <pointLight position={[0, 3.1, 0]} intensity={lamp * 26} distance={13} color="#ffc873" />
        </group>
      ))}

      <FlowDots points={FROM_SUN} active={power.solar > 0.05} color="#ffb020" speed={2 + power.solar * 0.12} gap={1.7} />
      <FlowDots points={FROM_WIND} active={power.wind > 0.05} color="#c792ff" speed={2 + power.wind * 0.3} gap={1.7} />
      <FlowDots points={BATTERY_IN} active={power.battery > 0.05} color="#2ee67d" speed={2.4} />
      <FlowDots points={BATTERY_OUT} active={power.battery < -0.05} color="#2ee67d" speed={2.4} />
      <FlowDots points={GRID_IN} active={connected && power.grid > 0.05} color="#38bdf8" speed={3} gap={1.7} />
      <FlowDots points={GRID_OUT} active={connected && power.grid < -0.05} color="#38bdf8" speed={3} gap={1.7} />
      {TO_HOMES.map((p, k) => (
        <FlowDots key={k} points={p} active={powered} color="#fff6b0" speed={2.4} gap={1.7} />
      ))}

      <Anchor id="v-solar" position={[-13.8, 3.6, -9]} />
      <Anchor id="v-wind" position={[-5.5, 14, -21]} />
      <Anchor id="v-battery" position={[0.4, 4.6, -9.4]} />
      <Anchor id="v-homes" position={[-1.5, 5.5, 6.4]} />
      <Anchor id="v-grid" position={[GATE[0] - 4.4, 7.9, GATE[2]]} />
    </group>
  )
}
