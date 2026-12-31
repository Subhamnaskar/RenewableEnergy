import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

/** Radius of the big, gently curved hill everything stands on. */
const HILL = 2500
const EDGE = 260
export const hillY = (x: number, z: number) => -(x * x + z * z) / (2 * HILL)

const SKY_RADIUS = 200
/** farm-sky.webp: 90 degrees of view, 0.531 of it tall-to-wide at this radius; the horizon is 45/575 from its foot. */
const SKY_TOP = (530 / 1083) * SKY_RADIUS
const SKY_FOOT = (-45 / 1083) * SKY_RADIUS

/** Sky, clouds and far hills all the way round. It moves with the camera, so it always looks far away. */
function SkyRound() {
  const map = useTexture('/ui/farm-sky.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.MirroredRepeatWrapping
  })
  const ref = useRef<THREE.Group>(null)
  const wall = useMemo(() => {
    // taller than the picture: above and below it, the edge colour carries on
    const g = new THREE.CylinderGeometry(SKY_RADIUS, SKY_RADIUS, 400, 64, 1, true)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 4.5 - uv.getX(i) * 4, (pos.getY(i) - SKY_FOOT) / (SKY_TOP - SKY_FOOT))
    return g
  }, [])
  useFrame(({ camera }) => ref.current?.position.copy(camera.position))
  return (
    <group ref={ref}>
      <mesh geometry={wall} renderOrder={-1} frustumCulled={false}>
        <meshBasicMaterial map={map} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

function Meadow() {
  const map = useTexture('/ui/farm-grass.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
    t.anisotropy = 8
  })
  const geo = useMemo(() => {
    const g = new THREE.RingGeometry(0.01, EDGE, 96, 90)
    g.rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    const uv = g.getAttribute('uv')
    const colour = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      // rings closer together near the turbine
      const r0 = Math.hypot(pos.getX(i), pos.getZ(i))
      const k = r0 / EDGE
      const x = pos.getX(i) * k
      const z = pos.getZ(i) * k
      pos.setXYZ(i, x, hillY(x, z), z)
      uv.setXY(i, x / 8, z / 5)
      // light and dark patches, so the grass doesn't look like wallpaper
      const n = Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) * Math.sin(z * 0.27 + Math.sin(x * 0.09) * 2)
      const far = Math.min(1, Math.hypot(x, z) / 150)
      const l = 1 + n * 0.13
      colour.set([l * (1 + far * 0.1) + 0.03, l, l * (1 + far * 1.2)], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={map} vertexColors roughness={1} />
    </mesh>
  )
}

type Kind = 'tree-a' | 'tree-b' | 'rock' | 'bush'
/** width / height of each cut-out */
const SHAPE: Record<Kind, number> = { 'tree-a': 486 / 540, 'tree-b': 456 / 522, rock: 258 / 126, bush: 342 / 156 }

/** Cut-out that always turns to face the viewer, with a simple solid that casts its shadow. */
function CutOut({ kind, at: [x, z], h }: { kind: Kind; at: [number, number]; h: number }) {
  const map = useTexture(`/ui/farm-${kind}.webp`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
  })
  const face = useRef<THREE.Mesh>(null)
  const y = hillY(x, z)
  useFrame(({ camera }) => {
    if (face.current) face.current.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z)
  })
  const tree = kind.startsWith('tree')
  return (
    <group position={[x, y, z]}>
      <mesh ref={face} position={[0, h * (tree ? 0.485 : 0.4), 0]}>
        <planeGeometry args={[h * SHAPE[kind], h]} />
        <meshBasicMaterial map={map} alphaTest={0.45} toneMapped={false} />
      </mesh>
      {tree && (
        <mesh position={[0, h * 0.58, 0]} scale={[h * 0.4, h * 0.38, h * 0.4]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

/** Where things stand, measured from the picture; the last few are behind the first view. */
const THINGS: { kind: Kind; at: [number, number]; h: number }[] = [
  { kind: 'tree-a', at: [-7.4, 4.6], h: 3.6 },
  { kind: 'tree-b', at: [9.6, 8.2], h: 2.9 },
  { kind: 'tree-a', at: [-19, -14], h: 3.6 },
  { kind: 'tree-b', at: [-11.5, -30], h: 4 },
  { kind: 'tree-a', at: [12.4, -15], h: 4 },
  { kind: 'tree-b', at: [28, -18], h: 3.4 },
  { kind: 'tree-b', at: [-23, -5], h: 2.2 },
  { kind: 'bush', at: [-19, -8], h: 1.1 },
  { kind: 'bush', at: [12.2, 7.4], h: 0.9 },
  { kind: 'bush', at: [6.4, 7.6], h: 0.6 },
  { kind: 'bush', at: [-9.4, 4.2], h: 0.7 },
  { kind: 'rock', at: [-10.6, 8.6], h: 0.75 },
  { kind: 'rock', at: [-9.2, 8.4], h: 0.35 },
  { kind: 'rock', at: [5.6, -2.5], h: 0.4 },
  { kind: 'rock', at: [15.4, 3.2], h: 0.6 },
  { kind: 'rock', at: [-15, 0.5], h: 0.5 },
  { kind: 'tree-a', at: [24, 30], h: 4.4 },
  { kind: 'tree-b', at: [-22, 34], h: 4 },
  { kind: 'tree-a', at: [4, 48], h: 4.6 },
  { kind: 'tree-b', at: [38, 12], h: 4 },
  { kind: 'tree-a', at: [-38, 14], h: 4.2 },
]

/** Meadow on a hilltop with trees, rocks, clouds and far hills. */
export default function WindFarmScenery() {
  return (
    <>
      <SkyRound />
      <Meadow />
      {THINGS.map((t, k) => (
        <CutOut key={k} {...t} />
      ))}
    </>
  )
}
