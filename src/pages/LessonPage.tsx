import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { lazy, Suspense, type ComponentType } from 'react'
import { getModule } from '../data/course'
import { pick, type Lesson, type LessonKind, type Level } from '../data/types'
import AskHelper from '../components/AskHelper'
import { useProgress } from '../lib/progress'
import EnergyStory from '../interactives/EnergyStory'
import SortingGame from '../interactives/SortingGame'
import PowerToPlug from '../interactives/PowerToPlug'
import VideoLesson from '../interactives/VideoLesson'
import EnergyMix from '../interactives/EnergyMix'
import EnergyDetective from '../interactives/EnergyDetective'
import SolarCell from '../interactives/SolarCell'
import PhotoStory from '../interactives/PhotoStory'
import SolarMapGame from '../interactives/SolarMapGame'
import SolarOven from '../interactives/SolarOven'
import WindCommunity from '../interactives/WindCommunity'
import CapacityFactor from '../interactives/CapacityFactor'

// 3D lessons load on demand so the 3D engine isn't downloaded until it's needed.
const Rooftop3D = lazy(() => import('../interactives/Rooftop3D'))
const Turbine3D = lazy(() => import('../interactives/Turbine3D'))
const WindTypes = lazy(() => import('../interactives/WindTypes'))
const WindMeasure = lazy(() => import('../interactives/WindMeasure'))
const WindSite = lazy(() => import('../interactives/WindSite'))
const WindPlant3D = lazy(() => import('../interactives/WindPlant3D'))
const Hydro3D = lazy(() => import('../interactives/Hydro3D'))
const NetMeter3D = lazy(() => import('../interactives/NetMeter3D'))
const Microgrid3D = lazy(() => import('../interactives/Microgrid3D'))
const PanelLifecycle = lazy(() => import('../interactives/PanelLifecycle'))

// Modules 4–8 lessons also load on demand to keep the first page load small.
const Biogas = lazy(() => import('../interactives/Biogas'))
const Geothermal = lazy(() => import('../interactives/Geothermal'))
const Hydrogen = lazy(() => import('../interactives/Hydrogen'))
const TidalWave = lazy(() => import('../interactives/TidalWave'))
const GeoMatch = lazy(() => import('../interactives/GeoMatch'))
const Intermittency = lazy(() => import('../interactives/Intermittency'))
const BatteryChooser = lazy(() => import('../interactives/BatteryChooser'))
const EVCharging = lazy(() => import('../interactives/EVCharging'))
const DuckCurve = lazy(() => import('../interactives/DuckCurve'))
const Lcoe = lazy(() => import('../interactives/Lcoe'))
const Payback = lazy(() => import('../interactives/Payback'))
const Financing = lazy(() => import('../interactives/Financing'))
const Subsidies = lazy(() => import('../interactives/Subsidies'))
const CaseStudy = lazy(() => import('../interactives/CaseStudy'))
const PolicyTimeline = lazy(() => import('../interactives/PolicyTimeline'))
const CarbonMarket = lazy(() => import('../interactives/CarbonMarket'))
const Careers = lazy(() => import('../interactives/Careers'))
const Forum = lazy(() => import('../interactives/Forum'))
const Capstone = lazy(() => import('../interactives/Capstone'))

export interface InteractiveProps {
  level: Level
  lesson: Lesson
}

const COMPONENTS: Partial<Record<LessonKind, ComponentType<InteractiveProps>>> = {
  'story-energy': EnergyStory,
  'sorting-game': SortingGame,
  'power-to-plug': PowerToPlug,
  video: VideoLesson,
  'energy-mix': EnergyMix,
  'energy-detective': EnergyDetective,
  'solar-cell': SolarCell,
  'rooftop-diagram': Rooftop3D,
  'photo-story': PhotoStory,
  'solar-map': SolarMapGame,
  'solar-oven': SolarOven,
  'turbine-3d': Turbine3D,
  'wind-types': WindTypes,
  'wind-measure': WindMeasure,
  'wind-site': WindSite,
  'wind-community': WindCommunity,
  'capacity-factor': CapacityFactor,
  'wind-plant-3d': WindPlant3D,
  'hydro-3d': Hydro3D,
  biogas: Biogas,
  geothermal: Geothermal,
  hydrogen: Hydrogen,
  tidal: TidalWave,
  'geo-match': GeoMatch,
  intermittency: Intermittency,
  'battery-chooser': BatteryChooser,
  'net-meter-3d': NetMeter3D,
  'microgrid-3d': Microgrid3D,
  'ev-charging': EVCharging,
  'duck-curve': DuckCurve,
  lcoe: Lcoe,
  payback: Payback,
  financing: Financing,
  subsidies: Subsidies,
  'case-study': CaseStudy,
  'policy-timeline': PolicyTimeline,
  'carbon-market': CarbonMarket,
  'panel-lifecycle-3d': PanelLifecycle,
  careers: Careers,
  forum: Forum,
  capstone: Capstone,
}

export default function LessonPage() {
  const { moduleId, lessonId } = useParams()
  const navigate = useNavigate()
  const p = useProgress()
  const m = getModule(Number(moduleId))
  if (!m || !m.ready || !p.isModuleUnlocked(m)) return <Navigate to="/course" replace />

  const lessons = p.lessonsFor(m)
  const idx = lessons.findIndex((l) => l.id === lessonId)
  if (idx < 0) return <Navigate to={`/module/${m.id}`} replace />

  const lesson = lessons[idx]
  const level = p.level!
  const next = lessons[idx + 1]
  const prev = lessons[idx - 1]
  const Interactive = COMPONENTS[lesson.kind]
  const intro = pick(lesson.intro, level)
  const done = p.isLessonDone(lesson.id)

  const finish = () => {
    p.markLesson(lesson.id)
    navigate(next ? `/module/${m.id}/lesson/${next.id}` : `/module/${m.id}`)
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="flex items-center justify-between gap-3 text-sm font-bold print:hidden">
        <Link to={`/module/${m.id}`} className="text-leaf-700 hover:underline">
          ← {m.emoji} Module {m.id}
        </Link>
        <span className="text-muted">
          Lesson {idx + 1} of {lessons.length}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/5 print:hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${((idx + 1) / lessons.length) * 100}%`, background: m.color }} />
      </div>

      <header className="mt-6 print:hidden">
        <div className="flex flex-wrap gap-2">
          <span className="chip bg-black/5">{lesson.format}</span>
          <span className="chip bg-black/5">⏱ {lesson.minutes} min</span>
          {lesson.bonus && <span className="chip bg-sun-100">⭐ Bonus</span>}
          {done && <span className="chip bg-leaf-100 text-leaf-700">✓ Done</span>}
        </div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          {lesson.id} {lesson.title}
        </h1>
        {intro && <p className="mt-2 max-w-3xl text-lg">{intro}</p>}
      </header>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="grid h-[420px] place-items-center rounded-2xl bg-sky-100 font-bold text-muted">
              Loading lesson…
            </div>
          }
        >
          {Interactive ? <Interactive key={lesson.id} level={level} lesson={lesson} /> : <p>This lesson is coming soon.</p>}
        </Suspense>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-6 print:hidden">
        {prev ? (
          <Link to={`/module/${m.id}/lesson/${prev.id}`} className="btn-ghost">← {prev.title}</Link>
        ) : (
          <span />
        )}
        <button className="btn-primary text-lg" onClick={finish}>
          {done ? 'Next' : 'I finished this lesson ✓'}
          {next ? ' →' : ''}
        </button>
      </div>
      <AskHelper key={`${lesson.id}-${level}`} lesson={lesson} level={level} />
    </div>
  )
}
