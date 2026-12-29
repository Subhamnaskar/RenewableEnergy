import { useMemo } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { Anchor, partMat } from './Scene3D'

export type Layer = 'frame' | 'glass' | 'eva' | 'cells' | 'backsheet' | 'jbox'
export const LAYERS: Layer[] = ['frame', 'glass', 'eva', 'cells', 'backsheet', 'jbox']

const W = 6
const D = 3.6

/** A solar module whose layers pull apart as `spread` goes from 0 to 1. */
export default function SolarPanelExploded({ spread, active, onPick }: { spread: number; active: Layer | null; onPick: (l: Layer) => void }) {
  const gap = 0.12 + spread * 1.1
  const y = (k: number) => 1 + k * gap
  const is = (l: Layer) => active === l
  const click = (l: Layer) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onPick(l)
  }
  const hover = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      document.body.style.cursor = ''
    },
  }
  const cells = useMemo(() => {
    const out: [number, number][] = []
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) out.push([-W / 2 + 0.3 + i * 0.6, -D / 2 + 0.3 + j * 0.6])
    return out
  }, [])

  return (
    <group rotation-x={-0.25}>
      {/* junction box (bottom) */}
      <mesh position={[0, y(0) - 0.15, -D / 4]} onClick={click('jbox')} {...hover} castShadow>
        <boxGeometry args={[0.8, 0.25, 0.5]} />
        <meshStandardMaterial {...partMat('#1f2937', is('jbox'))} />
      </mesh>
      {/* backsheet */}
      <mesh position={[0, y(1), 0]} onClick={click('backsheet')} {...hover} castShadow receiveShadow>
        <boxGeometry args={[W, 0.05, D]} />
        <meshStandardMaterial {...partMat('#f8fafc', is('backsheet'))} />
      </mesh>
      {/* lower EVA */}
      <mesh position={[0, y(2), 0]} onClick={click('eva')} {...hover}>
        <boxGeometry args={[W, 0.04, D]} />
        <meshStandardMaterial {...partMat('#fef9c3', is('eva'), { transparent: true, opacity: 0.6 })} />
      </mesh>
      {/* cells */}
      <group position={[0, y(3), 0]} onClick={click('cells')} {...hover}>
        {cells.map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0, z]} castShadow>
            <boxGeometry args={[0.56, 0.04, 0.56]} />
            <meshStandardMaterial {...partMat('#1e3a8a', is('cells'), { metalness: 0.5, roughness: 0.3 })} />
          </mesh>
        ))}
        {[-0.15, 0.15].map((dz) =>
          Array.from({ length: 6 }).map((_, j) => (
            <mesh key={`${dz}-${j}`} position={[0, 0.03, -D / 2 + 0.3 + j * 0.6 + dz]}>
              <boxGeometry args={[W - 0.2, 0.01, 0.03]} />
              <meshStandardMaterial color="#e5e7eb" metalness={0.9} roughness={0.2} />
            </mesh>
          )),
        )}
      </group>
      {/* upper EVA */}
      <mesh position={[0, y(4), 0]} onClick={click('eva')} {...hover}>
        <boxGeometry args={[W, 0.04, D]} />
        <meshStandardMaterial {...partMat('#fef9c3', is('eva'), { transparent: true, opacity: 0.6 })} />
      </mesh>
      {/* glass */}
      <mesh position={[0, y(5), 0]} onClick={click('glass')} {...hover}>
        <boxGeometry args={[W, 0.08, D]} />
        <meshPhysicalMaterial {...partMat('#e0f2fe', is('glass'))} transparent opacity={0.35} roughness={0.05} />
      </mesh>
      {/* frame */}
      <group position={[0, y(6), 0]} onClick={click('frame')} {...hover}>
        {[
          [0, D / 2, W + 0.2, 0.15],
          [0, -D / 2, W + 0.2, 0.15],
        ].map(([x, z, w, d], k) => (
          <mesh key={`a${k}`} position={[x, 0, z]} castShadow>
            <boxGeometry args={[w, 0.25, d]} />
            <meshStandardMaterial {...partMat('#cbd5e1', is('frame'), { metalness: 0.7, roughness: 0.3 })} />
          </mesh>
        ))}
        {[W / 2, -W / 2].map((x) => (
          <mesh key={`b${x}`} position={[x, 0, 0]} castShadow>
            <boxGeometry args={[0.15, 0.25, D + 0.2]} />
            <meshStandardMaterial {...partMat('#cbd5e1', is('frame'), { metalness: 0.7, roughness: 0.3 })} />
          </mesh>
        ))}
      </group>

      <Anchor id="p-frame" position={[W / 2 + 0.6, y(6), 0]} />
      <Anchor id="p-glass" position={[-W / 2 - 0.6, y(5), 0]} />
      <Anchor id="p-eva" position={[W / 2 + 0.6, y(4), 0]} />
      <Anchor id="p-cells" position={[-W / 2 - 0.6, y(3), 0]} />
      <Anchor id="p-backsheet" position={[W / 2 + 0.6, y(1), 0]} />
      <Anchor id="p-jbox" position={[-1, y(0) - 0.2, -D / 4]} />
    </group>
  )
}
