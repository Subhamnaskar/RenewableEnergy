import { Suspense, useRef, useState, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import CoastScenery, { Cottage, LAND } from '../three/CoastScenery'
import Scene3D, { Ground } from '../three/Scene3D'
import TurbineModel from '../three/TurbineModel'

type Kind = 'small' | 'onshore' | 'offshore'

const TYPES: Record<Kind, { name: string; emoji: string; height: string; power: string; where: string; text: Record<Level, string>; pros: string; cons: string }> = {
  small: {
    name: 'Small wind',
    emoji: '🏡',
    height: '10–30 m',
    power: 'up to 100 kW',
    where: 'Farms, homes, schools, telecom towers, remote villages',
    text: {
      junior: 'A little turbine that can power one farm or house.',
      middle: 'Small turbines make power right where it is used, which helps places far from the grid.',
      senior: 'Distributed generation close to the load. Output is low because it sits in slower, more turbulent wind near the ground.',
    },
    pros: 'Easy to put up; useful off-grid',
    cons: 'Low output; slower wind near the ground',
  },
  onshore: {
    name: 'Onshore wind',
    emoji: '⛰️',
    height: '80–140 m to the hub',
    power: '2–5 MW each',
    where: 'Wind farms on open land, hills and coasts',
    text: {
      junior: 'Big turbines on land, often lots of them together in a "wind farm".',
      middle: 'Most of India\'s wind power comes from onshore wind farms in states like Tamil Nadu, Gujarat and Karnataka.',
      senior: 'Utility-scale turbines in wind farms that connect to the transmission grid. The cheapest kind of wind power to build and maintain.',
    },
    pros: 'Cheaper to build and repair',
    cons: 'Needs land; noise and views matter to neighbours',
  },
  offshore: {
    name: 'Offshore wind',
    emoji: '🌊',
    height: '100–150 m+ to the hub',
    power: '8–15 MW each',
    where: 'Out at sea, away from the coast',
    text: {
      junior: 'Giant turbines standing in the sea, where the wind blows strong and steady.',
      middle: 'Winds at sea are stronger and steadier, with nothing to block them. But building in the sea is hard and costly.',
      senior: 'Higher, steadier wind gives higher capacity factors, but undersea cables, foundations and marine maintenance raise costs. India has planned its first offshore projects off Gujarat and Tamil Nadu.',
    },
    pros: 'Strong, steady wind; very large turbines',
    cons: 'Expensive; needs undersea cables and boats to maintain',
  },
}

function Selectable({ kind, active, onPick, children, ringRadius, position }: { kind: Kind; active: boolean; onPick: (k: Kind) => void; children: ReactNode; ringRadius: number; position: [number, number, number] }) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(s.clock.elapsedTime * 3) * 0.05)
  })
  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onPick(kind)
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {children}
      {active && (
        <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.16, 0]}>
          <ringGeometry args={[ringRadius, ringRadius + 0.35, 64]} />
          <meshBasicMaterial color="#f59e0b" toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

export default function WindTypes({ level }: InteractiveProps) {
  const [kind, setKind] = useState<Kind>('onshore')
  const t = TYPES[kind]
  // a phone sees a narrower slice, so stand further back to keep the sea turbine in view
  const [narrow] = useState(() => window.innerWidth < 640)

  return (
    <div className="space-y-4">
      <Scene3D
        camera={narrow ? [4, 9.5, 58] : [3.5, 7.4, 40]}
        target={[3.5, 4.6, 0]}
        blueSky
        sun={[15, 19, 9]}
        shadowSize={34}
        minDistance={8}
        maxDistance={62}
        maxPolar={1.52}
        minPolar={0.95}
      >
        <ambientLight intensity={0.7} />
        <Suspense fallback={<Ground size={80} color="#5fbf6a" />}>
          <CoastScenery />
        </Suspense>

        <Selectable kind="small" active={kind === 'small'} onPick={setKind} ringRadius={2.7} position={[-9.2, LAND, 8]}>
          <group position={[-1.2, 0, 0.2]}>
            <Cottage />
          </group>
          <TurbineModel wind={9} position={[1.7, 0, 0]} scale={0.3} rotationY={0.1} />
        </Selectable>
        <Selectable kind="onshore" active={kind === 'onshore'} onPick={setKind} ringRadius={2.6} position={[0, LAND, 0]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[2, 2.05, 0.16, 48]} />
            <meshStandardMaterial color="#b9b7b2" roughness={0.9} />
          </mesh>
          <TurbineModel wind={9} rotationY={0.05} />
          <group position={[-20, 0, -44]}>
            <TurbineModel wind={9} rotationY={0.05} />
          </group>
        </Selectable>
        <Selectable kind="offshore" active={kind === 'offshore'} onPick={setKind} ringRadius={2.2} position={[21, 0, -7]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[1.05, 1.05, 2, 32]} />
            <meshStandardMaterial color="#f5b90c" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.52, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.15, 0.12, 32]} />
            <meshStandardMaterial color="#d99c00" roughness={0.5} />
          </mesh>
          <TurbineModel wind={11} rotationY={0.55} scale={1.4} noFoundation position={[0, 1.4, 0]} />
        </Selectable>
      </Scene3D>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(TYPES) as Kind[]).map((k) => (
          <button key={k} onClick={() => setKind(k)} className={`btn border-2 ${k === kind ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>
            {TYPES[k].emoji} {TYPES[k].name}
          </button>
        ))}
      </div>

      <div className="card pop p-5" key={kind}>
        <h2 className="text-2xl font-bold">{t.emoji} {t.name}</h2>
        <p className="mt-1 text-lg">{t.text[level]}</p>
        {level !== 'junior' && (
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-black/[0.03] p-3"><dt className="text-sm font-bold text-muted">Height</dt><dd className="font-bold">{t.height}</dd></div>
            <div className="rounded-xl bg-black/[0.03] p-3"><dt className="text-sm font-bold text-muted">Power each</dt><dd className="font-bold">{t.power}</dd></div>
            <div className="rounded-xl bg-black/[0.03] p-3"><dt className="text-sm font-bold text-muted">Where</dt><dd className="font-bold">{t.where}</dd></div>
          </dl>
        )}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-leaf-50 p-3">👍 {t.pros}</div>
          <div className="rounded-xl bg-sun-100 p-3">👎 {t.cons}</div>
        </div>
      </div>
      <p className="text-xs text-muted">Sizes in the 3D view are not to scale. Real offshore turbines can be taller than a 50-storey building.</p>
    </div>
  )
}
