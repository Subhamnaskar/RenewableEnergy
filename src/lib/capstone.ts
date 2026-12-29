import { api, onFlush } from './api'

/** Capstone project data: saved in the browser, and online for signed-in students. */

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

/** Signed-in students get their own copy on the device, so guests and classmates never mix. */
let owner: number | null = null
const key = () => (owner ? `${KEY}:u${owner}` : KEY)
const dirtyKey = () => `${key()}:unsaved`

export interface CapstoneGrade {
  rubric: Record<string, number>
  feedback: string
  gradedAt: number
}
/** A project as the server stores it. */
export interface CapstoneRecord {
  data: CapstoneData
  updatedAt: number
  submittedAt: number | null
  grade: CapstoneGrade | null
}

export function loadCapstone(): CapstoneData {
  try {
    const raw = localStorage.getItem(key())
    return raw ? { ...EMPTY_CAPSTONE, ...JSON.parse(raw) } : EMPTY_CAPSTONE
  } catch {
    return EMPTY_CAPSTONE
  }
}

function store(d: CapstoneData) {
  try {
    localStorage.setItem(key(), JSON.stringify(d))
  } catch {
    /* storage unavailable */
  }
}

export const capstoneUnsaved = () => {
  try {
    return localStorage.getItem(dirtyKey()) !== null
  } catch {
    return false
  }
}

let timer = 0

/** Save on this device now and, for signed-in students, online a moment later. */
export function saveCapstone(d: CapstoneData) {
  store(d)
  if (!owner) return
  try {
    localStorage.setItem(dirtyKey(), '1')
  } catch {
    /* storage unavailable */
  }
  window.clearTimeout(timer)
  timer = window.setTimeout(() => void flushCapstone(), 1500)
}

export async function pushCapstone(submit = false) {
  window.clearTimeout(timer)
  const sent = JSON.stringify(loadCapstone())
  const { capstone } = await api<{ capstone: CapstoneRecord }>('PUT', 'capstone', { data: JSON.parse(sent), submit })
  // Keep the unsaved mark if more was typed while this was on its way.
  if (JSON.stringify(loadCapstone()) === sent) localStorage.removeItem(dirtyKey())
  return capstone
}

async function flushCapstone() {
  if (!owner || !capstoneUnsaved()) return true
  try {
    await pushCapstone()
    return !capstoneUnsaved()
  } catch {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void flushCapstone(), 20_000)
    return false
  }
}
onFlush(flushCapstone)

/** Switch to a student's project (or the guest one). Unsaved work on this device wins over the online copy. */
export function openCapstone(userId: number | null, server?: CapstoneRecord | null) {
  window.clearTimeout(timer)
  owner = userId
  if (!owner) return
  if (capstoneUnsaved()) void flushCapstone()
  else if (server) store({ ...EMPTY_CAPSTONE, ...server.data })
}

export function forgetCapstone() {
  localStorage.removeItem(key())
  localStorage.removeItem(dirtyKey())
}

/** Weighted rubric score 0–1 (each criterion scored 0–4). */
export function rubricScore(d: { rubric: Record<string, number> }) {
  return RUBRIC.reduce((s, r) => s + ((d.rubric[r.id] ?? 0) / 4) * r.weight, 0) / 100
}
