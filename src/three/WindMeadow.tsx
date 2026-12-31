import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CutOut, Meadow, SkyRound, sway, type Thing } from './WindFarmScenery'

/** Flat near the mast, rising to a rounded hilltop behind the turbine. */
const groundY = (x: number, z: number) => 4.9 * Math.exp(-(((x - 4) / 34) ** 2) - ((z + 34) / 25) ** 2) - (x * x + z * z) / 3000
/** The wind blows from here (turn about the up axis; 0 is towards the first view). Turbine and vane both face it. */
export const WIND_FROM = 0.72
export const TURBINE_AT: [number, number, number] = [3.6, groundY(3.6, -11), -11]

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const STEEL = { color: '#7d8896', metalness: 0.35, roughness: 0.45 }
const DARK = { color: '#273449', metalness: 0.3, roughness: 0.5 }

/** Small screen on the logger box that shows the measured wind speed. */
function useScreen(wind: number) {
  const [canvas, map] = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return [c, t] as const
  }, [])
  useEffect(() => {
    const g = canvas.getContext('2d')
    if (!g) return
    g.fillStyle = '#06251a'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#5dffa9'
    g.textAlign = 'center'
    g.font = 'bold 76px sans-serif'
    g.fillText(wind.toFixed(1), 128, 78)
    g.font = 'bold 30px sans-serif'
    g.fillText('m/s', 128, 114)
    map.needsUpdate = true
  }, [canvas, map, wind])
  useEffect(() => () => map.dispose(), [map])
  return map
}

/** Mast with spinning cups, a vane that points into the wind, and a box showing the speed. */
export function Anemometer({ wind }: { wind: number }) {
  const cups = useRef<THREE.Group>(null)
  const vane = useRef<THREE.Group>(null)
  const screen = useScreen(wind)
  useFrame(({ clock }, dt) => {
    if (cups.current) cups.current.rotation.y += wind * 0.7 * dt
    const gust = reduced ? 0 : (Math.sin(clock.elapsedTime * 1.3) + Math.sin(clock.elapsedTime * 2.9 + 1)) * 0.05 * Math.min(1, wind / 8)
    if (vane.current) vane.current.rotation.y = WIND_FROM - Math.PI / 2 + gust
  })
  return (
    <group position={[0, groundY(0, 0), 0]}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.44, 0.12, 32]} />
        <meshStandardMaterial color="#a7abb0" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[Math.cos(k * 1.571 + 0.78) * 0.32, 0.15, Math.sin(k * 1.571 + 0.78) * 0.32]}>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 6]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
      ))}
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.145, 5.9, 24]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>

      {/* logger box */}
      <group position={[0.3, 2.95, 0.16]} scale={1.55}>
        <mesh castShadow>
          <boxGeometry args={[0.66, 0.8, 0.34]} />
          <meshStandardMaterial color="#c9cdd2" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.12, 0.175]}>
          <planeGeometry args={[0.54, 0.3]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <mesh position={[-0.2, -0.24, 0.18]}>
          <boxGeometry args={[0.05, 0.12, 0.03]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        {[0.46, -0.46].map((y) => (
          <mesh key={y} position={[-0.22, y, -0.12]}>
            <cylinderGeometry args={[0.18, 0.18, 0.09, 24]} />
            <meshStandardMaterial {...DARK} />
          </mesh>
        ))}
      </group>

      {/* vane: the arrow looks into the wind, the wide tail is pushed downwind */}
      <mesh position={[0, 5.3, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.2, 24]} />
        <meshStandardMaterial {...DARK} />
      </mesh>
      <group ref={vane} position={[0, 5.3, 0]} rotation-y={WIND_FROM - Math.PI / 2}>
        <mesh rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.5, 12]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        <mesh position={[0.82, 0, 0]} rotation-z={-Math.PI / 2} castShadow>
          <coneGeometry args={[0.13, 0.34, 20]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        <mesh position={[-0.74, 0, 0]} castShadow>
          <boxGeometry args={[0.46, 0.48, 0.03]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
      </group>

      {/* cups: the hollow side catches the wind */}
      <group ref={cups} position={[0, 6.1, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.28, 24]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        {[0, 1, 2].map((k) => (
          <group key={k} rotation-y={(k * Math.PI * 2) / 3}>
            <mesh position={[0.5, 0, 0]} rotation-z={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.035, 0.035, 1, 10]} />
              <meshStandardMaterial {...DARK} />
            </mesh>
            <mesh position={[1.08, 0, 0]} rotation-y={Math.PI} castShadow>
              <sphereGeometry args={[0.28, 28, 20, 0, Math.PI]} />
              <meshStandardMaterial color="#e3101c" roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

const STREAKS = 34
/** Pale lines that fly with the wind: none when calm, long and fast in a gale. */
export function WindStreaks({ wind }: { wind: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const lines = useMemo(
    () => Array.from({ length: STREAKS }, (_, k) => ({ side: ((k * 0.618) % 1) * 26 - 13, y: 1.6 + ((k * 0.377) % 1) * 9.5, at: (k * 0.732) % 1, pace: 0.8 + ((k * 0.291) % 1) * 0.5 })),
    [],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }, dt) => {
    const m = ref.current
    if (!m) return
    const span = 44
    lines.forEach((l, k) => {
      if (!reduced) l.at = (l.at + (dt * wind * l.pace) / span) % 1
      const along = span / 2 - l.at * span
      const s = Math.sin(WIND_FROM)
      const c = Math.cos(WIND_FROM)
      // thin at both ends of the trip, so lines never pop in or out
      const fade = Math.sin(l.at * Math.PI)
      const shown = k < (wind / 20) * STREAKS + (wind > 0.5 ? 6 : 0) ? 1 : 0
      dummy.position.set(along * s + l.side * c, l.y + Math.sin(l.at * 9 + k + clock.elapsedTime * 0.4) * 0.25, along * c - l.side * s)
      dummy.rotation.set(0, WIND_FROM, 0)
      dummy.scale.set(fade * shown, fade * shown, (0.8 + wind * 0.17) * shown)
      dummy.updateMatrix()
      m.setMatrixAt(k, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, STREAKS]} frustumCulled={false}>
      <boxGeometry args={[0.035, 0.035, 1]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  )
}

/** The layered paper-style fir in front, in real 3D. */
function Fir({ at: [x, z], h, wind }: { at: [number, number]; h: number; wind: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.set(-sway(wind, clock.elapsedTime, x) * Math.cos(WIND_FROM), 0, sway(wind, clock.elapsedTime, x) * Math.sin(WIND_FROM))
  })
  return (
    <group position={[x, groundY(x, z) - 0.03, z]} scale={h / 3.4}>
      <group ref={ref}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.19, 0.6, 10]} />
          <meshStandardMaterial color="#6b4226" roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} position={[0, 0.95 + k * 0.52, 0]} rotation-y={k * 0.5} castShadow receiveShadow>
            <cylinderGeometry args={[k === 4 ? 0 : 0.42 - k * 0.075, 0.98 - k * 0.15, 0.86, 13]} />
            <meshStandardMaterial color={['#1c7a35', '#20853b', '#249041', '#289a47', '#2ea64e'][k]} roughness={0.85} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Measured from the picture, plus some behind the first view. */
const THINGS: Thing[] = [
  { kind: 'meadow-pine', at: [-10.6, -4], h: 4 },
  { kind: 'meadow-pine2', at: [-13.6, -19], h: 3.8 },
  { kind: 'farm-tree-a', at: [-6.4, -15], h: 2.3 },
  { kind: 'meadow-pine2', at: [12, -21], h: 3.2 },
  { kind: 'meadow-pine2', at: [14.2, -9], h: 4 },
  { kind: 'farm-bush', at: [-15.4, -6], h: 1.2 },
  { kind: 'farm-bush', at: [-11, -17], h: 0.8 },
  { kind: 'farm-bush', at: [1, -23], h: 0.8 },
  { kind: 'farm-bush', at: [9.6, -14], h: 0.9 },
  { kind: 'farm-bush', at: [17, -15], h: 1 },
  { kind: 'meadow-shrub', at: [4.4, -2.6], h: 1.35 },
  { kind: 'farm-bush', at: [14.4, -2.6], h: 1.1 },
  { kind: 'farm-bush', at: [-7.6, -7.4], h: 0.8 },
  { kind: 'meadow-plant', at: [-7, 3.4], h: 0.8 },
  { kind: 'meadow-plant', at: [-8.2, 3], h: 0.6 },
  { kind: 'meadow-plant', at: [-2.9, 6.2], h: 0.75 },
  { kind: 'meadow-plant', at: [5.1, 6.4], h: 0.5 },
  { kind: 'meadow-plant', at: [9.3, 4.6], h: 0.6 },
  { kind: 'meadow-rock', at: [-9.4, 2.4], h: 0.95 },
  { kind: 'meadow-rock', at: [-6, -8], h: 0.9 },
  { kind: 'meadow-rock', at: [-11.4, -2.6], h: 0.7 },
  { kind: 'meadow-rock', at: [10.8, -1.8], h: 1 },
  { kind: 'meadow-rock', at: [8.4, 5], h: 0.55 },
  { kind: 'meadow-pine', at: [-16, 34], h: 4.6 },
  { kind: 'meadow-pine2', at: [6, 40], h: 4.4 },
  { kind: 'farm-tree-a', at: [24, 32], h: 4 },
  { kind: 'meadow-pine', at: [34, 8], h: 4.4 },
  { kind: 'meadow-pine2', at: [-34, 12], h: 4.4 },
]

export default function WindMeadow({ wind }: { wind: number }) {
  return (
    <>
      <SkyRound src="/ui/meadow-sky.webp" above={432} below={62} />
      <Meadow ground={groundY} />
      <Fir at={[5.9, 2.6]} h={3.3} wind={wind} />
      <mesh position={[TURBINE_AT[0], TURBINE_AT[1] + 0.05, TURBINE_AT[2]]} receiveShadow castShadow>
        <cylinderGeometry args={[1.45, 1.5, 0.45, 48]} />
        <meshStandardMaterial color="#b9b7b2" roughness={0.9} />
      </mesh>
      {THINGS.map((t, k) => (
        <CutOut key={k} {...t} y={groundY(...t.at)} wind={wind} windFrom={WIND_FROM} />
      ))}
    </>
  )
}
