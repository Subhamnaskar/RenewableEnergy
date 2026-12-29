import { MODULES } from '../data/course'
import { FINAL_EXAM_ID, hasQuiz } from '../data/quizzes'
import { loadCapstone, rubricScore } from './capstone'
import type { useProgress } from './progress'

type Progress = ReturnType<typeof useProgress>

export const PASS = 0.7

/** Weights from the course plan: quizzes 30%, activities 20%, capstone 30%, final exam 20%. */
export function assessment(p: Progress) {
  const quizModules = MODULES.filter((m) => hasQuiz(m.id))
  const quizzes = quizModules.reduce((s, m) => s + (p.quizBest[m.id] ?? 0), 0) / quizModules.length
  const allLessons = MODULES.flatMap((m) => p.lessonsFor(m)).filter((l) => !l.bonus)
  const activities = allLessons.filter((l) => p.isLessonDone(l.id)).length / allLessons.length
  const capstone = rubricScore(loadCapstone())
  const finalTaken = p.quizBest[FINAL_EXAM_ID] !== undefined
  const final = p.quizBest[FINAL_EXAM_ID] ?? 0
  const total = 0.3 * quizzes + 0.2 * activities + 0.3 * capstone + 0.2 * final
  const modulesDone = MODULES.filter((m) => p.isModuleComplete(m)).length
  const allModules = modulesDone === MODULES.length
  return {
    parts: [
      { name: 'Module quizzes', weight: 30, score: quizzes },
      { name: 'Activities and assignments', weight: 20, score: activities },
      { name: 'Capstone project (self-assessed)', weight: 30, score: capstone },
      { name: 'Final exam', weight: 20, score: final },
    ],
    total,
    finalTaken,
    allModules,
    modulesDone,
    eligible: total >= PASS && allModules && finalTaken,
  }
}
