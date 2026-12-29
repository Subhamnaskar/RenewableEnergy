export type Level = 'junior' | 'middle' | 'senior'

export const LEVELS: { id: Level; name: string; classes: string; emoji: string; blurb: string }[] = [
  { id: 'junior', name: 'Junior', classes: 'Classes 1–5', emoji: '🌱', blurb: 'Stories, pictures and games' },
  { id: 'middle', name: 'Middle', classes: 'Classes 6–8', emoji: '🌿', blurb: 'Experiments and measuring' },
  { id: 'senior', name: 'Senior', classes: 'Classes 9–10', emoji: '🌳', blurb: 'Calculations and fair tests' },
]

/** Text that can differ by level. A plain string is shown to every level. */
export type ByLevel<T = string> = T | Partial<Record<Level, T>>

export function pick<T>(value: ByLevel<T> | undefined, level: Level): T | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value === 'object' && !Array.isArray(value) && ('junior' in value || 'middle' in value || 'senior' in value)) {
    const v = value as Partial<Record<Level, T>>
    return v[level] ?? v.middle ?? v.junior ?? v.senior
  }
  return value as T
}

/** Which interactive component a lesson renders. */
export type LessonKind =
  | 'story-energy'
  | 'sorting-game'
  | 'power-to-plug'
  | 'video'
  | 'energy-mix'
  | 'energy-detective'
  | 'solar-cell'
  | 'rooftop-diagram'
  | 'photo-story'
  | 'solar-map'
  | 'solar-oven'
  | 'turbine-3d'
  | 'wind-types'
  | 'wind-measure'
  | 'wind-site'
  | 'wind-community'
  | 'capacity-factor'
  | 'wind-plant-3d'
  | 'hydro-3d'
  | 'biogas'
  | 'geothermal'
  | 'hydrogen'
  | 'tidal'
  | 'geo-match'
  | 'intermittency'
  | 'battery-chooser'
  | 'net-meter-3d'
  | 'microgrid-3d'
  | 'ev-charging'
  | 'duck-curve'
  | 'lcoe'
  | 'payback'
  | 'financing'
  | 'subsidies'
  | 'case-study'
  | 'policy-timeline'
  | 'carbon-market'
  | 'panel-lifecycle-3d'
  | 'careers'
  | 'forum'
  | 'capstone'
  | 'coming-soon'

/** Illustrated scenes for animated stories, drawn in StoryScene.tsx. */
export type StorySceneId =
  | 'smoke' | 'blanket' | 'effects' | 'renewables' | 'switchoff' | 'lifecycle'
  | 'sun' | 'lightheat' | 'plant' | 'safety' | 'capture' | 'darkshiny' | 'fusion' | 'spectrum' | 'thermalpv' | 'angle'

export interface Lesson {
  id: string
  title: string
  format: string
  minutes: number
  kind: LessonKind
  /** Short intro shown above the interactive. */
  intro?: ByLevel
  /** Key points: the captions of an animated story. */
  points?: ByLevel<string[]>
  /** The scene for each point, in the same order. */
  scenes?: ByLevel<StorySceneId[]>
  /** YouTube embed or .mp4 link. Without it, the animated story plays. */
  videoUrl?: string
  /** Only show this lesson to some levels. */
  levels?: Level[]
  /** Optional extra: doesn't count towards unlocking, progress or the final score. */
  bonus?: boolean
}

export interface Module {
  id: number
  title: string
  emoji: string
  color: string
  summary: string
  outcomes: ByLevel<string[]>
  lessons: Lesson[]
  funFact?: string
  quizInfo: string
  /** False while the module's interactives and kid-level content are still being written. */
  ready: boolean
}

export type Question =
  | {
      id: string
      type: 'mcq'
      prompt: string
      emoji?: string
      options: string[]
      answer: number
      hint: string
      levels?: Level[]
    }
  | {
      id: string
      type: 'tf'
      prompt: string
      emoji?: string
      answer: boolean
      hint: string
      levels?: Level[]
    }
  | {
      id: string
      type: 'order'
      prompt: string
      /** Items in the correct order; shown shuffled. */
      items: string[]
      hint: string
      levels?: Level[]
    }
