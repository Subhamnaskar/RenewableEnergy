import type { ArtName } from '../components/Art'
import { GLOSSARY } from '../data/glossary'

/** Topics on the Renewable Energy page. Each one opens the module that teaches it. */
export type Topic = 'solar' | 'wind' | 'hydro' | 'bio' | 'other'

export const FILTERS: { id: Topic | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'solar', label: 'Solar' },
  { id: 'wind', label: 'Wind' },
  { id: 'hydro', label: 'Hydro' },
  { id: 'bio', label: 'Bioenergy' },
  { id: 'other', label: 'Others' },
]

export interface Category { topic: Topic; title: string; text: string; image: string; art: ArtName; module: number; from: string; to: string }
/** The first four are always shown; the rest appear under "Others". */
export const CATEGORIES: Category[] = [
  { topic: 'solar', title: 'Solar Energy', text: 'Harness the power of the sun.', image: 'solar', art: 'sun', module: 2, from: '#e0a93a', to: '#2b6fc4' },
  { topic: 'wind', title: 'Wind Energy', text: 'Learn about wind power.', image: 'wind', art: 'wind', module: 3, from: '#22c994', to: '#18b8c8' },
  { topic: 'hydro', title: 'Hydro Energy', text: 'Explore water energy.', image: 'hydro', art: 'water', module: 4, from: '#1ca8e8', to: '#1c86d8' },
  { topic: 'bio', title: 'Bioenergy', text: 'Turn organic matter into energy.', image: 'bio', art: 'bio', module: 4, from: '#23b98a', to: '#4a6fa8' },
  { topic: 'other', title: 'Energy Basics', text: 'See where energy comes from.', image: 'hero', art: 'other', module: 1, from: '#e0a93a', to: '#2b6fc4' },
  { topic: 'other', title: 'Storage and Grid', text: 'Keep the lights on.', image: 't-biofuel', art: 'bolt', module: 5, from: '#22c994', to: '#18b8c8' },
  { topic: 'other', title: 'Money', text: 'Find out what energy costs.', image: 'green', art: 'bars', module: 6, from: '#1ca8e8', to: '#1c86d8' },
  { topic: 'other', title: 'Planet and Careers', text: 'Rules, recycling and jobs.', image: 't-geo', art: 'leaf', module: 7, from: '#23b98a', to: '#4a6fa8' },
]

const LOOK = {
  solar: { tag: 'Solar Energy', colour: '#8dfb6a', image: 't-solar' },
  wind: { tag: 'Wind Energy', colour: '#d9a2ff', image: 't-wind' },
  hydro: { tag: 'Hydro Energy', colour: '#74d8ff', image: 't-hydro' },
  bio: { tag: 'Bioenergy', colour: '#8dfb6a', image: 't-biomass' },
}
const BASICS = { tag: 'Energy Basics', colour: '#ffd76a', image: 'hero' }
const OTHER: Record<number, { tag: string; colour: string; image: string }> = {
  1: BASICS,
  4: { tag: 'More Sources', colour: '#74d8ff', image: 'hero' },
  5: { tag: 'Storage and Grid', colour: '#74d8ff', image: 't-biofuel' },
  6: { tag: 'Money', colour: '#ffd76a', image: 'green' },
  7: { tag: 'Planet and Careers', colour: '#8dfb6a', image: 'green' },
  8: { tag: 'My Project', colour: '#d9a2ff', image: 'hero' },
}
const HYDRO = ['Hydroelectric power', 'Reservoir', 'Penstock', 'Run-of-river', 'Pumped storage', 'Tidal energy']
const BIO = ['Biofuel', 'Biomass energy', 'Biogas', 'Digester']
const FIRST = ['Solar panel', 'Wind turbine', 'Hydroelectric power', 'Biofuel', 'Geothermal energy', 'Biomass energy']
/** Shorter wording for the cards; "View Details" shows the full meaning. */
const SHORT: Record<string, string> = {
  'Wind turbine': 'A machine that converts wind energy into electricity.',
  'Hydroelectric power': 'Electricity generated from moving water.',
  'Geothermal energy': "Energy from the Earth's heat.",
  'Biomass energy': 'Energy from organic materials.',
}

const topicOf = (term: string, module: number): Topic =>
  module === 2 ? 'solar' : module === 3 ? 'wind' : HYDRO.includes(term) ? 'hydro' : BIO.includes(term) ? 'bio' : 'other'
/** Capital letters for headings; abbreviations such as kWh stay as they are. */
const heading = (term: string) => term.replace(/(^|[\s(-])([a-z])(?=[a-z]{2,})/g, (_, before, letter) => before + letter.toUpperCase())

/** Every glossary word with its picture and topic. The best-known six come first, the rest from A to Z. */
export const TERMS = GLOSSARY.map((g) => {
  const topic = topicOf(g.term, g.module)
  const look = g.term === 'Geothermal energy' ? { tag: 'Geothermal', colour: '#ffb27a', image: 't-geo' } : topic === 'other' ? (OTHER[g.module] ?? BASICS) : LOOK[topic]
  return { ...g, ...look, image: g.term === 'Biofuel' ? 't-biofuel' : look.image, title: heading(g.term), short: SHORT[g.term] ?? g.def, topic, rank: FIRST.includes(g.term) ? FIRST.indexOf(g.term) : FIRST.length }
}).sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title))
export type Term = (typeof TERMS)[number]
