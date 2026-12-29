import type { Level } from './types'

/**
 * Where this course meets the NCERT textbooks.
 * Read from the books on ncert.nic.in marked "Reprint 2026-27". This is our own matching:
 * it is not made, checked or approved by NCERT or CBSE. Check it again when the books change.
 */
export const NCERT_EDITION = '2026–27'

export interface NcertChapter {
  cls: number
  subject: 'The World Around Us' | 'Science' | 'Social Science'
  book: string
  chapter: number
  title: string
  /** What the chapter says that this course builds on, in our own words. */
  covers: string
  lessons: string[]
  /** True when energy is a main topic of the chapter, not only a mention. */
  main?: boolean
}

const EVS = 'Our Wondrous World'
const SCI = 'Curiosity'
const S7A = 'Exploring Society: India and Beyond, Part I'
const S7B = 'Exploring Society: India and Beyond, Part II'
const S9A = 'Understanding Society: India and Beyond, Part I'
const S9B = 'Understanding Society: India and Beyond, Part II'

export const NCERT: NcertChapter[] = [
  { cls: 3, subject: 'The World Around Us', book: EVS, chapter: 12, title: 'Taking Charge of Waste', covers: 'Sorting waste and making less of it', lessons: ['7.3'] },

  { cls: 4, subject: 'The World Around Us', book: EVS, chapter: 5, title: 'Food for Health', covers: 'A short note on cooking with a solar cooker', lessons: ['2.6'] },
  { cls: 4, subject: 'The World Around Us', book: EVS, chapter: 8, title: 'How Things are Made', covers: 'Recycling paper; reduce, reuse, recycle', lessons: ['7.3'] },

  { cls: 5, subject: 'The World Around Us', book: EVS, chapter: 7, title: 'Energy—How Things Work', covers: 'Forms and sources of energy, fuels, electricity, coal and pollution, clean energy, solar parks', lessons: ['1.1', '1.2', '1.4', '1.6', '2.1', '2.4'], main: true },
  { cls: 5, subject: 'The World Around Us', book: EVS, chapter: 2, title: 'Journey of a River', covers: 'Dams, electricity from water, and people who had to move', lessons: ['4.1'] },
  { cls: 5, subject: 'The World Around Us', book: EVS, chapter: 4, title: 'Our School—A Happy Place', covers: 'Saving electricity in a green school', lessons: ['1.6'] },

  { cls: 6, subject: 'Science', book: SCI, chapter: 11, title: 'Nature’s Treasures', covers: 'Renewable and non-renewable resources, wind farms, solar panels, solar cookers and heaters, fossil fuels', lessons: ['1.2', '1.4', '2.1', '2.4', '2.6', '3.1'], main: true },
  { cls: 6, subject: 'Science', book: SCI, chapter: 12, title: 'Beyond Earth', covers: 'The Sun as our main source of energy, and how far away it is', lessons: ['2.1'] },

  { cls: 7, subject: 'Science', book: SCI, chapter: 3, title: 'Electricity: Circuits and their Components', covers: 'Ways of generating electricity, cells and batteries', lessons: ['1.3', '2.2', '5.2'] },
  { cls: 7, subject: 'Science', book: SCI, chapter: 7, title: 'Heat Transfer in Nature', covers: 'Conduction, convection and radiation, sea breeze, dark and light colours', lessons: ['2.1', '2.6', '3.3'] },
  { cls: 7, subject: 'Science', book: SCI, chapter: 10, title: 'Life Processes in Plants', covers: 'How plants use sunlight to make food', lessons: ['2.1'] },
  { cls: 7, subject: 'Social Science', book: S7A, chapter: 2, title: 'Understanding the Weather', covers: 'Measuring wind with an anemometer and a wind vane', lessons: ['3.3'] },
  { cls: 7, subject: 'Social Science', book: S7A, chapter: 3, title: 'Climates of India', covers: 'Climate change, greenhouse gases and renewable energy', lessons: ['1.4'] },
  { cls: 7, subject: 'Social Science', book: S7B, chapter: 7, title: 'Infrastructure: Engine of India’s Development', covers: 'Dams, windmills and solar parks as part of the country’s infrastructure', lessons: ['1.3', '1.5'] },

  { cls: 8, subject: 'Social Science', book: 'Exploring Society: India and Beyond, Part I', chapter: 1, title: 'Natural Resources and Their Use', covers: 'Renewable and non-renewable resources, solar, wind, water and coal', lessons: ['1.2', '1.5'], main: true },
  { cls: 8, subject: 'Science', book: SCI, chapter: 13, title: 'Our Home: Earth, a Unique Life Sustaining Planet', covers: 'The greenhouse effect, fossil fuels and climate change', lessons: ['1.4', '7.3'] },
  { cls: 8, subject: 'Science', book: SCI, chapter: 4, title: 'Electricity: Magnetic and Heating Effects', covers: 'Cells, rechargeable batteries, heating effect and generators', lessons: ['1.3', '5.2', '5.5'] },
  { cls: 8, subject: 'Science', book: SCI, chapter: 6, title: 'Pressure, Winds, Storms, and Cyclones', covers: 'What makes the wind blow, and what strong wind can do', lessons: ['3.1', '3.3'] },
  { cls: 8, subject: 'Science', book: SCI, chapter: 2, title: 'The Invisible Living World: Beyond Our Naked Eye', covers: 'Microbes that make biogas', lessons: ['4.2'] },
  { cls: 8, subject: 'Social Science', book: 'Exploring Society: India and Beyond, Part I', chapter: 7, title: 'Factors of Production', covers: 'Capital, bank loans and interest, skills for work', lessons: ['6.2', '6.3', '7.4'] },

  { cls: 9, subject: 'Science', book: 'Exploration', chapter: 13, title: 'Earth as a System: Energy, Matter, and Life', covers: 'Solar energy reaching Earth, uneven heating and wind, rising carbon dioxide, renewables', lessons: ['1.4', '2.1', '2.5', '3.3'], main: true },
  { cls: 9, subject: 'Science', book: 'Exploration', chapter: 7, title: 'Work, Energy, and Simple Machines', covers: 'Forms of energy, potential energy, power in watts', lessons: ['1.1', '1.6', '4.1'], main: true },
  { cls: 9, subject: 'Science', book: 'Exploration', chapter: 12, title: 'Patterns in Life: Diversity and Classification', covers: 'A note on biogas from microbes', lessons: ['4.2'] },
  { cls: 9, subject: 'Social Science', book: S9A, chapter: 3, title: 'Atmosphere and Climate', covers: 'Greenhouse gases, carbon footprint and renewable energy', lessons: ['1.4', '7.2'] },
  { cls: 9, subject: 'Social Science', book: S9B, chapter: 1, title: 'Oceans and Life', covers: 'Waves, tides and tidal energy, the Gulf of Khambhat', lessons: ['4.5'] },

  { cls: 10, subject: 'Social Science', book: 'Contemporary India II', chapter: 5, title: 'Minerals and Energy Resources', covers: 'Coal, oil and gas; solar, wind, biogas, tidal and geothermal energy; saving energy', lessons: ['1.2', '1.5', '2.4', '2.5', '3.2', '4.1', '4.2', '4.3', '4.5', '4.6'], main: true },
  { cls: 10, subject: 'Science', book: 'Science', chapter: 11, title: 'Electricity', covers: 'Electric power, the kilowatt-hour (“unit”) and the cost of energy', lessons: ['1.6', '6.5', '8.3'], main: true },
  { cls: 10, subject: 'Science', book: 'Science', chapter: 12, title: 'Magnetic Effects of Electric Current', covers: 'Current, magnetism and electricity supply in our homes', lessons: ['1.3', '3.1'] },
  { cls: 10, subject: 'Science', book: 'Science', chapter: 1, title: 'Chemical Reactions and Equations', covers: 'Splitting water into hydrogen and oxygen with electricity', lessons: ['4.4'] },
  { cls: 10, subject: 'Science', book: 'Science', chapter: 13, title: 'Our Environment', covers: 'How sunlight feeds the food chain, and managing waste', lessons: ['2.1', '7.3'] },
  { cls: 10, subject: 'Social Science', book: 'Contemporary India II', chapter: 1, title: 'Resources and Development', covers: 'Types of resources and planning; where India has solar and wind', lessons: ['1.2', '2.5'] },
  { cls: 10, subject: 'Social Science', book: 'Contemporary India II', chapter: 3, title: 'Water Resources', covers: 'Multi-purpose dams, their benefits and problems', lessons: ['4.1'] },
  { cls: 10, subject: 'Social Science', book: 'Contemporary India II', chapter: 6, title: 'Manufacturing Industries', covers: 'Pollution from industry and power stations, and how to cut it', lessons: ['7.2', '7.3'] },
  { cls: 10, subject: 'Social Science', book: 'Understanding Economic Development', chapter: 1, title: 'Development', covers: 'Sustainable development and running out of resources', lessons: ['1.2', '7.1'] },
  { cls: 10, subject: 'Social Science', book: 'Understanding Economic Development', chapter: 3, title: 'Money and Credit', covers: 'Loans, interest and collateral', lessons: ['6.3'] },
]

export const LEVEL_CLASSES: Record<Level, number[]> = { junior: [1, 2, 3, 4, 5], middle: [6, 7, 8], senior: [9, 10] }

/** Chapters for this module that a student at this level has in their own books. */
export function chaptersFor(moduleId: number, level: Level) {
  return NCERT.filter((c) => LEVEL_CLASSES[level].includes(c.cls) && c.lessons.some((l) => l.startsWith(`${moduleId}.`)))
}

/** Honest notes shown above a class's list. */
export const CLASS_NOTES: Record<number, string> = {
  1: 'NCERT has no separate science or environment textbook for Class 1. Use the Junior stories and games as an extra activity.',
  2: 'NCERT has no separate science or environment textbook for Class 2. Use the Junior stories and games as an extra activity.',
  3: 'The Class 3 book does not teach energy as a topic. The recycling lesson fits best; use the rest as extra learning.',
  4: 'The Class 4 book only touches on energy. These links are small; use the rest as extra learning.',
  10: 'The old chapter “Sources of Energy” is not in this Class 10 Science book. Energy sources are now mainly in Geography.',
}
