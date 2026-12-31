import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

/* Small building blocks shared by the picture-like 3D scenes. */

export type Vec = [number, number, number]
/** Surface over a grid of nu × nv points; u runs to the right and v to the front. */
export function surface(nu: number, nv: number, at: (u: number, v: number) => Vec, uvOf: (p: Vec, u: number, v: number) => [number, number], colourOf?: (p: Vec, v: number) => number[]) {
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

export const tiled = (t: THREE.Texture) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping
  t.anisotropy = 8
}

/** Same numbers every time, so nothing jumps about between visits. */
export const chance = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

export interface Stone {
  x: number
  z: number
  s: number
}
/** Rough stones lying on the ground. Keep both props outside the component. */
export function Stones({ stones, ground, src = '/ui/site-rock.webp', color = '#e4e2ea' }: { stones: Stone[]; ground: (x: number, z: number) => number; src?: string; color?: THREE.ColorRepresentation }) {
  const map = useTexture(src, tiled)
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    stones.forEach(({ x, z, s }, k) => {
      o.position.set(x, ground(x, z) + s * 0.25, z)
      o.rotation.set(chance(k) * 3, chance(k + 50) * 6, 0)
      o.scale.set(s * 1.25, s * 0.85, s)
      o.updateMatrix()
      ref.current?.setMatrixAt(k, o.matrix)
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [stones, ground])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, stones.length]} castShadow receiveShadow frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial map={map} color={color} roughness={1} flatShading />
    </instancedMesh>
  )
}

const WOOD = '#8b6846'
export type Stick = { from: Vec; to: Vec; r?: number; color?: string }
/** Straight sticks between pairs of points, drawn together. */
export function Bars({ sticks }: { sticks: Stick[] }) {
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

export type FenceLine = [x1: number, z1: number, x2: number, z2: number]
/** Steel fence: posts, two rails and see-through mesh. Sizes are in units of the scene it stands in. */
export function NetFence({ lines, h = 2.7, y = -0.6, gap = 3 }: { lines: FenceLine[]; h?: number; y?: number; gap?: number }) {
  const r = h / 22
  const posts = useMemo(
    () =>
      lines.flatMap(([x1, z1, x2, z2]) => {
        const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / gap))
        return Array.from({ length: n + 1 }, (_, k): [number, number] => [x1 + ((x2 - x1) * k) / n, z1 + ((z2 - z1) * k) / n])
      }),
    [lines, gap],
  )
  const ref = useRef<THREE.InstancedMesh>(null)
  const net = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 32
    const g = c.getContext('2d')!
    g.strokeStyle = '#eef2f5'
    g.lineWidth = 3
    g.strokeRect(0, 0, 32, 32)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }, [])
  useEffect(() => () => net.dispose(), [net])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    posts.forEach(([x, z], k) => ref.current?.setMatrixAt(k, m.makeTranslation(x, h / 2 + y, z)))
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [posts, h, y])
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, posts.length]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[r, r, h, 6]} />
        <meshStandardMaterial color="#c5ccd2" />
      </instancedMesh>
      {lines.map(([x1, z1, x2, z2]) => {
        const length = Math.hypot(x2 - x1, z2 - z1)
        return (
          <group key={`${x1} ${z1} ${x2}`} position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation-y={Math.atan2(z1 - z2, x2 - x1)}>
            {[y + h * 0.11, y + h * 0.96].map((at) => (
              <mesh key={at} position-y={at}>
                <boxGeometry args={[length, r, r]} />
                <meshStandardMaterial color="#d5dbe0" />
              </mesh>
            ))}
            <mesh position-y={h / 2 + y}>
              <planeGeometry args={[length, h]} onUpdate={(g) => {
                const uv = g.getAttribute('uv')
                if (g.userData.tiled) return
                g.userData.tiled = true
                for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ((length * 6) / h), uv.getY(i) * 6)
              }} />
              <meshBasicMaterial map={net} transparent opacity={0.45} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}
