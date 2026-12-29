import type { ReactNode } from 'react'
import Scene3D, { Tree } from './Scene3D'
import WindTurbine from './WindTurbine'
import SolarHouse from './SolarHouse'

/** Slowly rotating island with a solar home and wind turbines, for the home page. */
export default function EnergyIsland({ fallback }: { fallback: ReactNode }) {
  return (
    <Scene3D
      camera={[16, 11, 18]}
      target={[0, 2, 0]}
      height="h-[300px] sm:h-[380px]"
      autoRotate
      minDistance={14}
      maxDistance={40}
      fallback={fallback}
      sun={[12, 16, 10]}
    >
      {/* sea */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.3, 0]} receiveShadow>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#5fb4f0" roughness={0.3} />
      </mesh>
      {/* island */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <cylinderGeometry args={[12.5, 13.5, 0.5, 48]} />
        <meshStandardMaterial color="#f4e2b8" />
      </mesh>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[11.2, 11.8, 0.2, 48]} />
        <meshStandardMaterial color="#7fd09a" />
      </mesh>
      <SolarHouse position={[-3.5, 0, 1]} scale={0.7} solarKw={2.5} homeKw={0.8} gridLines={false} />
      <WindTurbine wind={10} position={[5, 0, -4]} scale={0.6} rotationY={0.6} />
      <WindTurbine wind={10} position={[1, 0, -7]} scale={0.5} rotationY={0.6} />
      <Tree position={[-8, 0, -4]} scale={1.1} />
      <Tree position={[-6, 0, -6.5]} />
      <Tree position={[7, 0, 4]} scale={0.9} />
      <Tree position={[2, 0, 7]} scale={1.2} />
    </Scene3D>
  )
}
