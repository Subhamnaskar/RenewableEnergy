import { Suspense, useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import Scene3D, { Anchor, Ground } from '../three/Scene3D'
import SiteMap, { SEA_Y, siteY } from '../three/SiteMap'
import TurbineModel from '../three/TurbineModel'

type SiteId = 'A' | 'B' | 'C' | 'D' | 'E'

const SITES: { id: SiteId; x: number; z: number; name: string; emoji: string; wind: number; grid: string; people: string; nature: string; verdict: string; best?: boolean }[] = [
  { id: 'A', x: -15, z: -12, name: 'Windy ridge', emoji: '⛰️', wind: 7.5, grid: '4 km to a substation', people: 'Nearest homes 2 km away', nature: 'Grazing land, no special wildlife', verdict: 'Great choice! Strong steady wind, a grid line close by and few neighbours to disturb.', best: true },
  { id: 'B', x: 13.4, z: 0.4, name: 'Next to the town', emoji: '🏘️', wind: 5, grid: '0.5 km to a substation', people: 'Homes only 200 m away', nature: 'Town edge', verdict: 'Grid is close, but the wind is weak and the turbines would be noisy and flicker shadows over people\'s homes.' },
  { id: 'C', x: 14.4, z: -10.4, name: 'Forest hill', emoji: '🌲', wind: 6.5, grid: '6 km to a substation', people: 'No homes nearby', nature: 'On a bird migration route 🦅', verdict: 'Decent wind, but turbines here could harm migrating birds. Developers must avoid sensitive wildlife areas.' },
  { id: 'D', x: 0, z: 0.8, name: 'Sheltered valley', emoji: '🏞️', wind: 4, grid: '2 km to a substation', people: 'A few farms 1 km away', nature: 'Farmland', verdict: 'The hills block the wind here. At 4 m/s a turbine would barely turn. Remember the cubic law!' },
  { id: 'E', x: 1.2, z: 15.1, name: 'Out at sea', emoji: '🌊', wind: 8.5, grid: 'Needs a 25 km undersea cable', people: 'No homes', nature: 'Fishing area', verdict: 'Excellent wind, but this is an offshore project: much costlier, with undersea cables and special ships. A good choice only for a big developer.' },
]

export default function WindSite({ level }: InteractiveProps) {
  const [selected, setSelected] = useState<SiteId | null>(null)
  const [built, setBuilt] = useState<SiteId | null>(null)
  const [tries, setTries] = useState(0)
  const site = SITES.find((s) => s.id === selected)
  const builtSite = SITES.find((s) => s.id === built)

  // the map is wide, so phones start further back
  const [narrow] = useState(() => window.innerWidth < 640)

  return (
    <div className="space-y-4">
      <Scene3D
        camera={narrow ? [0, 53, 63] : [0, 34, 42]}
        target={[0, 1, 1.6]}
        maxDistance={95}
        minDistance={14}
        minPolar={0.6}
        maxPolar={1.38}
        shadowSize={34}
        sun={[26, 42, 30]}
        blueSky
        labels={SITES.map((s) => ({
          id: `site-${s.id}`,
          text: `${s.id} ${s.emoji}`,
          title: `Site ${s.id}: ${s.name}`,
          active: selected === s.id,
          pill: true,
          onClick: () => setSelected(s.id),
        }))}
      >
        <ambientLight intensity={0.5} />
        <Suspense fallback={<Ground size={50} color="#76a53a" />}>
          <SiteMap />
        </Suspense>
        {SITES.map((s) => {
          const y = s.id === 'E' ? SEA_Y : siteY(s.x, s.z)
          return (
            <group key={s.id}>
              {built === s.id ? (
                <TurbineModel wind={s.wind} position={[s.x, y, s.z]} scale={0.5} rotationY={0.4} noFoundation={s.id === 'E'} />
              ) : (
                <mesh position={[s.x, y + 0.6, s.z]} rotation-x={Math.PI} onClick={(e) => { e.stopPropagation(); setSelected(s.id) }}>
                  <coneGeometry args={[0.4, 1.2, 16]} />
                  <meshStandardMaterial color={selected === s.id ? '#f59e0b' : '#e11d48'} />
                </mesh>
              )}
              <Anchor id={`site-${s.id}`} position={built === s.id ? [s.x, y - 0.4, s.z + 1.6] : [s.x, y + 2.2, s.z]} />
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
