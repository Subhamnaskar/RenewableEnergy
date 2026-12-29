import { useMemo, useState } from 'react'
import * as THREE from 'three'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Anchor, Tree } from '../three/Scene3D'
import WindTurbine from '../three/WindTurbine'

function terrainHeight(x: number, z: number) {
  const ridge = 5.5 * Math.exp(-((x + 10) ** 2 / 40 + (z + 6) ** 2 / 90))
  const hill = 2.5 * Math.exp(-((x - 11) ** 2 + (z + 12) ** 2) / 30)
  const valley = -0.6 * Math.exp(-((x + 1) ** 2 + (z - 1) ** 2) / 20)
  const coast = z > 13 ? -(z - 13) * 0.6 : 0
  return ridge + hill + valley + coast
}

type SiteId = 'A' | 'B' | 'C' | 'D' | 'E'

const SITES: { id: SiteId; x: number; z: number; name: string; emoji: string; wind: number; grid: string; people: string; nature: string; verdict: string; best?: boolean }[] = [
  { id: 'A', x: -10, z: -6, name: 'Windy ridge', emoji: '⛰️', wind: 7.5, grid: '4 km to a substation', people: 'Nearest homes 2 km away', nature: 'Grazing land, no special wildlife', verdict: 'Great choice! Strong steady wind, a grid line close by and few neighbours to disturb.', best: true },
  { id: 'B', x: 8, z: 5, name: 'Next to the town', emoji: '🏘️', wind: 5, grid: '0.5 km to a substation', people: 'Homes only 200 m away', nature: 'Town edge', verdict: 'Grid is close, but the wind is weak and the turbines would be noisy and flicker shadows over people\'s homes.' },
  { id: 'C', x: 11, z: -12, name: 'Forest hill', emoji: '🌲', wind: 6.5, grid: '6 km to a substation', people: 'No homes nearby', nature: 'On a bird migration route 🦅', verdict: 'Decent wind, but turbines here could harm migrating birds. Developers must avoid sensitive wildlife areas.' },
  { id: 'D', x: -1, z: 1, name: 'Sheltered valley', emoji: '🏞️', wind: 4, grid: '2 km to a substation', people: 'A few farms 1 km away', nature: 'Farmland', verdict: 'The hills block the wind here. At 4 m/s a turbine would barely turn. Remember the cubic law!' },
  { id: 'E', x: 2, z: 21, name: 'Out at sea', emoji: '🌊', wind: 8.5, grid: 'Needs a 25 km undersea cable', people: 'No homes', nature: 'Fishing area', verdict: 'Excellent wind, but this is an offshore project: much costlier, with undersea cables and special ships. A good choice only for a big developer.' },
]

function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(56, 56, 110, 110)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    const colors: number[] = []
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = terrainHeight(x, z)
      pos.setY(i, y)
      if (y < 0.15 && z > 12) c.set('#f4e2b8')
      else if (y > 3.5) c.set('#5f9e5f')
      else c.set('#7fd09a').lerp(new THREE.Color('#6bbf87'), Math.min(1, y / 3))
      colors.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.25, 22]}>
        <planeGeometry args={[56, 14]} />
        <meshStandardMaterial color="#2f8fe0" transparent opacity={0.9} roughness={0.2} />
      </mesh>
    </>
  )
}

function Town() {
  const houses: [number, number][] = [[6, 6], [8, 7.5], [10, 6], [7, 9], [9.5, 9], [11.5, 8]]
  return (
    <>
      {houses.map(([x, z]) => {
        const y = terrainHeight(x, z)
        return (
          <group key={`${x}${z}`} position={[x, y, z]}>
            <mesh position={[0, 0.4, 0]} castShadow>
              <boxGeometry args={[1, 0.8, 0.9]} />
              <meshStandardMaterial color="#fff3dc" />
            </mesh>
            <mesh position={[0, 1, 0]} rotation-y={Math.PI / 4} castShadow>
              <coneGeometry args={[0.8, 0.5, 4]} />
              <meshStandardMaterial color="#c2603d" />
            </mesh>
          </group>
        )
      })}
      {/* substation */}
      <mesh position={[7, terrainHeight(7, 2.5) + 0.4, 2.5]} castShadow>
        <boxGeometry args={[1.4, 0.8, 1]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
    </>
  )
}

export default function WindSite({ level }: InteractiveProps) {
  const [selected, setSelected] = useState<SiteId | null>(null)
  const [built, setBuilt] = useState<SiteId | null>(null)
  const [tries, setTries] = useState(0)
  const site = SITES.find((s) => s.id === selected)
  const builtSite = SITES.find((s) => s.id === built)

  const forest = useMemo(() => {
    const out: [number, number, number][] = []
    for (let k = 0; k < 22; k++) {
      const x = 11 + Math.cos(k * 2.4) * (2 + (k % 5))
      const z = -12 + Math.sin(k * 2.4) * (2 + (k % 4))
      out.push([x, terrainHeight(x, z), z])
    }
    return out
  }, [])

  return (
    <div className="space-y-4">
      <Scene3D
        camera={[0, 30, 40]}
        target={[0, 1, 4]}
        maxDistance={70}
        minDistance={12}
        labels={SITES.map((s) => ({
          id: `site-${s.id}`,
          text: `${s.id} ${s.emoji}`,
          title: `Site ${s.id}: ${s.name}`,
          active: selected === s.id,
          pill: true,
          onClick: () => setSelected(s.id),
        }))}
      >
        <Terrain />
        <Town />
        {forest.map((p, k) => <Tree key={k} position={p} scale={0.7 + (k % 3) * 0.15} />)}
        {SITES.map((s) => {
          const y = s.id === 'E' ? -0.25 : terrainHeight(s.x, s.z)
          return (
            <group key={s.id}>
              {built === s.id ? (
                <WindTurbine wind={s.wind} position={[s.x, y, s.z]} scale={0.35} rotationY={0.4} noFoundation={s.id === 'E'} />
              ) : (
                <mesh position={[s.x, y + 0.6, s.z]} rotation-x={Math.PI} onClick={(e) => { e.stopPropagation(); setSelected(s.id) }}>
                  <coneGeometry args={[0.4, 1.2, 16]} />
                  <meshStandardMaterial color={selected === s.id ? '#f59e0b' : '#e11d48'} />
                </mesh>
              )}
              <Anchor id={`site-${s.id}`} position={[s.x, y + (built === s.id ? 6.5 : 2.2), s.z]} />
            </group>
          )
        })}
      </Scene3D>

      {!site ? (
        <div className="card p-5 text-lg">👆 Tap a site marker (A–E) to inspect it.</div>
      ) : (
        <div className="card pop p-5" key={site.id}>
          <h2 className="text-2xl font-bold">Site {site.id}: {site.emoji} {site.name}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-sky-100 p-3">
              <div className="text-sm font-bold text-muted">Average wind</div>
              <div className="font-display text-xl font-bold">
                {level === 'junior' ? '🌬️'.repeat(Math.round(site.wind / 2)) : `${site.wind} m/s`}
              </div>
              <div className="mt-1 h-2 rounded-full bg-black/10">
                <div className="h-full rounded-full bg-sky-500" style={{ width: `${(site.wind / 9) * 100}%` }} />
              </div>
            </div>
            <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">⚡ Grid connection</div><div className="font-bold">{site.grid}</div></div>
            <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">🏠 Neighbours</div><div className="font-bold">{site.people}</div></div>
            <div className="rounded-xl bg-black/[0.03] p-3"><div className="text-sm font-bold text-muted">🦋 Nature</div><div className="font-bold">{site.nature}</div></div>
          </div>
          <button
            className="btn-primary mt-4"
            onClick={() => {
              setBuilt(site.id)
              setTries((t) => t + 1)
            }}
          >
            🏗️ Build the wind farm here
          </button>
        </div>
      )}

      {builtSite && (
        <div className={`pop rounded-xl p-4 ${builtSite.best ? 'bg-leaf-100' : 'bg-sun-100'}`} role="status">
          <strong>{builtSite.best ? '🏆 ' : '🤔 '}Site {builtSite.id}:</strong> {builtSite.verdict}
          {builtSite.best && tries > 1 && <span className="block text-sm">Found it in {tries} tries.</span>}
          {!builtSite.best && <span className="block text-sm font-bold">Try another site!</span>}
        </div>
      )}

      {level !== 'junior' && (
        <div className="card p-5">
          <h2 className="text-lg font-bold">A developer's checklist</h2>
          <ul className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            <li>🌬️ Strong, steady wind (measured for a year or more)</li>
            <li>⚡ Close to the grid, so cables are short</li>
            <li>🏠 Far enough from homes to avoid noise and shadow flicker</li>
            <li>🦅 Away from bird and bat routes</li>
            <li>🚚 Roads big enough to deliver 60 m blades</li>
            <li>🤝 Support from the local community</li>
          </ul>
        </div>
      )}
    </div>
  )
}
