import { Component, createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import * as THREE from 'three'

export function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

export class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/* ---------- Labels: DOM buttons that follow points in the 3D scene ---------- */

export interface SceneLabel {
  /** Matches the id of an <Anchor> inside the scene. */
  id: string
  text: string
  active?: boolean
  seen?: boolean
  /** Accessible name; the visible text is often just a number. */
  title?: string
  onClick?: () => void
  /** Pill style for longer text (e.g. "A ⛰️"); round badge otherwise. */
  pill?: boolean
}

type AnchorMap = Map<string, THREE.Object3D>
const AnchorCtx = createContext<RefObject<AnchorMap> | null>(null)

/** Invisible point in the scene that a label can follow. */
export function Anchor({ id, position }: { id: string; position: [number, number, number] }) {
  const map = useContext(AnchorCtx)
  const ref = useRef<THREE.Group>(null)
  useEffect(() => {
    const m = map?.current
    const obj = ref.current
    if (!m || !obj) return
    m.set(id, obj)
    return () => {
      if (m.get(id) === obj) m.delete(id)
    }
  }, [id, map])
  return <group ref={ref} position={position} />
}

const tmp = new THREE.Vector3()

function Projector({ anchors, buttons }: { anchors: RefObject<AnchorMap>; buttons: RefObject<Map<string, HTMLElement>> }) {
  const { camera, size } = useThree()
  useFrame(() => {
    buttons.current.forEach((el, id) => {
      const obj = anchors.current.get(id)
      if (!obj) {
        el.style.visibility = 'hidden'
        return
      }
      obj.getWorldPosition(tmp)
      tmp.project(camera)
      const behind = tmp.z > 1
      const x = ((tmp.x + 1) / 2) * size.width
      const y = ((1 - tmp.y) / 2) * size.height
      el.style.visibility = behind ? 'hidden' : 'visible'
      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    })
  })
  return null
}

interface Props {
  children: ReactNode
  camera?: [number, number, number]
  target?: [number, number, number]
  /** Tailwind height classes for the canvas box. */
  height?: string
  /** Shown instead of the 3D view when WebGL is missing or crashes. */
  fallback?: ReactNode
  autoRotate?: boolean
  minDistance?: number
  maxDistance?: number
  /** Lowest the camera may go, as an angle from straight up. */
  maxPolar?: number
  /** Highest the camera may go; 0 is straight above. */
  minPolar?: number
  /** Half the width of the area that gets shadows. */
  shadowSize?: number
  /** Sun direction for the sky and default light. Pass null to supply your own lights and sky. */
  sun?: [number, number, number] | null
  background?: string
  /** Plain blue sky, so white things stand out. */
  blueSky?: boolean
  hint?: boolean
  labels?: SceneLabel[]
}

/** Shared 3D viewport: orbit controls, soft shadows, sky, clickable labels and a 2D fallback. */
export default function Scene3D({
  children,
  camera = [12, 8, 14],
  target = [0, 2, 0],
  height = 'h-[420px] sm:h-[500px]',
  fallback = <p className="p-6 text-center text-muted">3D view isn't available on this device.</p>,
  autoRotate = false,
  minDistance = 5,
  maxDistance = 45,
  maxPolar = Math.PI / 2.05,
  minPolar = 0,
  shadowSize = 20,
  sun = [10, 14, 8],
  background,
  blueSky = false,
  hint = true,
  labels = [],
}: Props) {
  const [ok] = useState(webglAvailable)
  const [touched, setTouched] = useState(false)
  const anchors = useRef<AnchorMap>(new Map())
  const buttons = useRef<Map<string, HTMLElement>>(new Map())
  if (!ok) return <>{fallback}</>

  return (
    <Boundary fallback={fallback}>
      <div className={`hud relative overflow-hidden rounded-2xl bg-sky-100 ${height}`} onPointerDown={() => setTouched(true)}>
        <div className="pointer-events-none absolute top-3 left-4 z-10">
          <span className="hud-tag bg-paper/70 backdrop-blur">
            <span className="live-dot" /> 3D · Live
          </span>
        </div>
        <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ position: camera, fov: 45 }} style={blueSky ? { background: 'linear-gradient(#1f7fd6, #7cc0f2 45%, #d6eefc 70%)' } : background ? { background } : undefined}>
          <AnchorCtx.Provider value={anchors}>
            <Suspense fallback={null}>
              {sun && (
                <>
                  {!blueSky && <Sky sunPosition={sun} turbidity={6} rayleigh={1.2} />}
                  <hemisphereLight args={['#dff1ff', '#7fd09a', 0.9]} />
                  <directionalLight
                    position={sun}
                    intensity={2.2}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                    shadow-camera-left={-shadowSize}
                    shadow-camera-right={shadowSize}
                    shadow-camera-top={shadowSize}
                    shadow-camera-bottom={-shadowSize}
                  />
                </>
              )}
              {children}
            </Suspense>
            <Projector anchors={anchors} buttons={buttons} />
          </AnchorCtx.Provider>
          <OrbitControls
            target={target}
            enablePan={false}
            minDistance={minDistance}
            maxDistance={maxDistance}
            maxPolarAngle={maxPolar}
            minPolarAngle={minPolar}
            autoRotate={autoRotate}
            autoRotateSpeed={0.6}
            makeDefault
          />
        </Canvas>

        {labels.map((l) => (
          <button
            key={l.id}
            ref={(el) => {
              if (el) buttons.current.set(l.id, el)
              else buttons.current.delete(l.id)
            }}
            onClick={l.onClick}
            aria-label={l.title ?? l.text}
            style={{ visibility: 'hidden' }}
            className={`absolute top-0 left-0 z-10 grid h-8 place-items-center rounded-full border-2 text-sm font-extrabold whitespace-nowrap shadow-md transition-colors hover:brightness-95 ${
              l.pill ? 'px-2.5' : 'min-w-8 px-1.5'
            } ${l.active ? 'border-sun-400 bg-sun-400 text-[#1a1203] shadow-[0_0_18px_rgba(251,191,36,0.9)]' : l.seen ? 'border-leaf-500 bg-leaf-500 text-[#03121f] shadow-[0_0_14px_rgba(46,242,160,0.7)]' : 'border-cyan-300/70 bg-paper/85 text-ink shadow-[0_0_12px_-2px_rgba(34,211,238,0.8)] backdrop-blur'}`}
          >
            {l.text}
          </button>
        ))}

        {hint && !touched && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-cyan-400/40 bg-paper/75 px-3 py-1 text-xs font-bold whitespace-nowrap text-cyan-100 backdrop-blur">
            🖐️ Drag to turn · Pinch or scroll to zoom
          </div>
        )}
      </div>
    </Boundary>
  )
}

/** Material props that glow when a part is selected (in its own colour, so dark parts don't turn brown). */
export function partMat(color: string, active: boolean, extra: Record<string, unknown> = {}) {
  return {
    color,
    emissive: active ? color : '#000000',
    emissiveIntensity: active ? 0.6 : 0,
    roughness: 0.6,
    ...extra,
  }
}

export function Ground({ size = 60, color = '#7fd09a' }: { size?: number; color?: string }) {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[size / 2, 64]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
}

export function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 1.2, 8]} />
        <meshStandardMaterial color="#8a5a3b" />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.8, 1.8, 10]} />
        <meshStandardMaterial color="#2f8a4a" roughness={0.9} />
      </mesh>
    </group>
  )
}
