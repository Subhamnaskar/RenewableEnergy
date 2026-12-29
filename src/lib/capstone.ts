/** Capstone project data, saved in the browser (moves to accounts in a later phase). */

export type CapOption = 'solar-plan' | 'transition' | 'comparison'

export interface CapstoneData {
  option: CapOption | null
  site: string
  proposal: string
  monthlyUnits: number
  roofArea: number
  tariff: number
  budget: number
  location: string
  assumptions: string
  conclusion: string
  /** Self-assessment: criterion id → 0–4. */
  rubric: Record<string, number>
  peerChecked: string[]
}

export const EMPTY_CAPSTONE: CapstoneData = {
  option: null,
  site: '',
  proposal: '',
  monthlyUnits: 300,
  roofArea: 30,
  tariff: 7,
  budget: 200000,
  location: '',
  assumptions: '',
  conclusion: '',
  rubric: {},
  peerChecked: [],
}

export const RUBRIC = [
  { id: 'accuracy', name: 'Technical accuracy', weight: 30, strong: 'Correct technology choices and units' },
  { id: 'calcs', name: 'Calculations', weight: 30, strong: 'Clear, checkable workings with stated assumptions' },
  { id: 'feasibility', name: 'Feasibility', weight: 25, strong: 'Realistic costs, site limits and risks' },
  { id: 'clarity', name: 'Clarity', weight: 15, strong: 'Logical structure and readable visuals' },
]

const KEY = 'yee-capstone-v1'

export function loadCapstone(): CapstoneData {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY_CAPSTONE, ...JSON.parse(raw) } : EMPTY_CAPSTONE
  } catch {
    return EMPTY_CAPSTONE
  }
}

export function saveCapstone(d: CapstoneData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* storage unavailable */
  }
}

/** Weighted rubric score 0–1 (each criterion self-scored 0–4). */
export function rubricScore(d: CapstoneData) {
  return RUBRIC.reduce((s, r) => s + ((d.rubric[r.id] ?? 0) / 4) * r.weight, 0) / 100
}
