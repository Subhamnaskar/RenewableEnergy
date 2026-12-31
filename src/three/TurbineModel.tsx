import { Suspense, useEffect, useMemo, useRef, type ComponentProps } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Anchor, Boundary, partMat } from './Scene3D'
import WindTurbine, { rotorSpeed, type TurbinePart } from './WindTurbine'

const MODEL = '/models/wind-turbine.glb'
/** Makes the model's hub as high as the hub of the turbine built in code. */
const SCALE = 6.35
/** The model's tower stands a little behind its origin. */
const TOWER_Z = 0.23
/** Triangles closer to the axis than this (in the file's units) belong to the hub, the rest to the blades. */
const HUB_RADIUS = 1.25
/** Beyond this the blades are painted red. */
const TIP_RADIUS = 9.6
/** The file's turbine is very slim; make it sturdier, like the picture of the wind farm. */
const WIDE = { tower: 1.75, rotor: 1.32, nacelle: 1.45 }

type Props = ComponentProps<typeof WindTurbine>

/** The file has hub and blades in one mesh; split them so each can light up and be tapped. */
function splitRotor(g: THREE.BufferGeometry) {
  const pos = g.getAttribute('position')
  const index = g.getIndex()!
  const hub: number[] = []
  const blades: number[] = []
  const tips: number[] = []
  for (let i = 0; i < index.count; i += 3) {
    const t = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
    const r = t.map((v) => Math.hypot(pos.getX(v), pos.getY(v), pos.getZ(v)))
    ;(Math.max(...r) < HUB_RADIUS ? hub : Math.min(...r) > TIP_RADIUS ? tips : blades).push(...t)
  }
  return [hub, blades, tips].map((tris) => {
    const part = g.clone()
    part.setIndex(tris)
    return part
  })
}

function Model({ wind = 8, position = [0, 0, 0], rotationY = 0, scale = 1, active = null, onPick, labels = false, xray = false, noFoundation = false }: Props) {
  // No Draco: its decoder would be fetched from a CDN.
  const { nodes, animations } = useGLTF(MODEL, false, true) as unknown as { nodes: Record<string, THREE.Mesh>; animations: THREE.AnimationClip[] }
  const [hub, blades, tips] = useMemo(() => splitRotor(nodes.prop_1.geometry), [nodes])
  const body = nodes.windTurbineGrp_1
  const rotor = useRef<THREE.Group>(null)
  const top = useRef<THREE.Group>(null)
  const speed = useRef(rotorSpeed(wind))

  // the little wind vane on top turns to and fro, as in the file
  const { actions } = useAnimations(animations, top)
  useEffect(() => {
    const a = Object.values(actions)[0]
    if (!a) return
    a.setLoop(THREE.LoopPingPong, Infinity).play()
    a.timeScale = wind < 1 ? 0 : 0.4 + wind / 15
  }, [actions, wind])

  useFrame((_, dt) => {
    speed.current += (rotorSpeed(wind) - speed.current) * Math.min(1, dt * 1.5)
    if (rotor.current) rotor.current.rotation.z -= speed.current * dt
  })

  const tap = (p: TurbinePart) =>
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
  const mat = (color: string, p: TurbinePart, extra = {}) => <meshStandardMaterial side={THREE.DoubleSide} {...partMat(color, active === p, extra)} />
  const place = (n: THREE.Object3D) => ({ position: n.position, quaternion: n.quaternion, scale: n.scale })
  const hubY = nodes.prop_1.position.y * SCALE
  const hubZ = -nodes.prop_1.position.z * SCALE + TOWER_Z

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {!noFoundation && (
        <>
          <mesh position={[0, 0.1, 0]} receiveShadow castShadow {...tap('foundation')}>
            <cylinderGeometry args={[1.05, 1.1, 0.75, 40]} />
            <meshStandardMaterial {...partMat('#b9b7b2', active === 'foundation')} />
          </mesh>
          {/* steel ring and bolts that hold the tower to the concrete */}
          <mesh position={[0, 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.62, 0.62, 0.1, 32]} />
            <meshStandardMaterial color="#dfe3e8" roughness={0.5} />
          </mesh>
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[Math.cos((k * Math.PI) / 6) * 0.76, 0.53, Math.sin((k * Math.PI) / 6) * 0.76]}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 8]} />
              <meshStandardMaterial color="#7b8087" metalness={0.4} roughness={0.5} />
            </mesh>
          ))}
        </>
      )}

      {/* the file's front is -z; ours is +z */}
      <group position={[0, 0.03, TOWER_Z]} rotation-y={Math.PI} scale={SCALE}>
        <group ref={top} {...place(body)}>
          <group scale={[WIDE.tower, WIDE.tower, 1]}>
            <mesh geometry={nodes.windTurbinePost_1.geometry} {...place(nodes.windTurbinePost_1)} castShadow {...tap('tower')}>
              {mat('#f1f5f9', 'tower')}
            </mesh>
          </group>
          {/* grows around the point where the shaft meets the tower */}
          <group position={[0, 1.291, -30.65]} scale={WIDE.nacelle}>
            <group position={[0, -1.291, 30.65]}>
          <mesh geometry={nodes.turbineHousing_1.geometry} {...place(nodes.turbineHousing_1)} castShadow {...tap('nacelle')}>
            {mat('#e2e8f0', 'nacelle', { transparent: xray, opacity: xray ? 0.25 : 1, depthWrite: !xray })}
          </mesh>
          <mesh geometry={nodes.windVaneRod_1.geometry} {...place(nodes.windVaneRod_1)} {...tap('nacelle')}>
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh name="windVane_1" geometry={nodes.windVane_1.geometry} {...place(nodes.windVane_1)} castShadow {...tap('nacelle')}>
            <meshStandardMaterial color="#ef4444" side={THREE.DoubleSide} />
          </mesh>
            </group>
          </group>
        </group>
      </group>

      {xray && (
        <group position={[0, hubY, hubZ - 0.35]} scale={1.3}>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.05]}>
            <cylinderGeometry args={[0.06, 0.06, 0.6, 12]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, -0.5]}>
            <boxGeometry args={[0.36, 0.36, 0.42]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, -1.08]}>
            <cylinderGeometry args={[0.18, 0.18, 0.55, 20]} />
            <meshStandardMaterial color="#2f8fe0" />
          </mesh>
        </group>
      )}

      <group ref={rotor} position={[0, hubY, hubZ]}>
        <group rotation-y={Math.PI} scale={SCALE * WIDE.rotor}>
          <group quaternion={nodes.prop_1.quaternion} scale={nodes.prop_1.scale}>
            <mesh geometry={hub} castShadow {...tap('hub')}>{mat('#cbd5e1', 'hub')}</mesh>
            <mesh geometry={blades} castShadow {...tap('blades')}>{mat('#ffffff', 'blades')}</mesh>
            <mesh geometry={tips} castShadow {...tap('blades')}>{mat('#e0241b', 'blades')}</mesh>
          </group>
        </group>
      </group>

      {labels && (
        <>
          <Anchor id="t-blades" position={[0, 13.4, 0.8]} />
          <Anchor id="t-hub" position={[1.5, 9.6, 1.2]} />
          <Anchor id="t-nacelle" position={[-1.1, 11.4, -0.6]} />
          <Anchor id="t-tower" position={[0.8, 5, 0]} />
          <Anchor id="t-foundation" position={[1.8, 1, 0]} />
        </>
      )}
    </group>
  )
}

/** Wind turbine from the 3D file. Shows the turbine built in code while loading, or if the file can't load. */
export default function TurbineModel(props: Props) {
  const builtIn = <WindTurbine {...props} />
  return (
    <Boundary fallback={builtIn}>
      <Suspense fallback={builtIn}>
        <Model {...props} />
      </Suspense>
    </Boundary>
  )
}
