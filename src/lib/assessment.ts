import { MODULES } from '../data/course'
import { FINAL_EXAM_ID, hasQuiz } from '../data/quizzes'
import { useAccount } from './account'
import { loadCapstone, rubricScore, type CapstoneRecord } from './capstone'
import { useProgress } from './progress'
import type { ProgressReader } from './progressData'

export const PASS = 0.7

/** How the project was marked: by the teacher for class students, by themselves for guests. */
type ProjectMark = { by: 'self'; score: number } | { by: 'teacher'; score: number | null }

/** Weights from the course plan: quizzes 30%, activities 20%, capstone 30%, final exam 20%. */
export function assess(p: ProgressReader, project: ProjectMark) {
  const quizModules = MODULES.filter((m) => hasQuiz(m.id))
  const quizzes = quizModules.reduce((s, m) => s + (p.quizBest[m.id] ?? 0), 0) / quizModules.length
  const allLessons = MODULES.flatMap((m) => p.lessonsFor(m)).filter((l) => !l.bonus)
  const activities = allLessons.filter((l) => p.isLessonDone(l.id)).length / allLessons.length
  const capstone = project.score ?? 0
  const finalTaken = p.quizBest[FINAL_EXAM_ID] !== undefined
  const final = p.quizBest[FINAL_EXAM_ID] ?? 0
  const total = 0.3 * quizzes + 0.2 * activities + 0.3 * capstone + 0.2 * final
  const modulesDone = MODULES.filter((m) => p.isModuleComplete(m)).length
  const allModules = modulesDone === MODULES.length
  const projectMarked = project.score !== null
  const projectName = project.by === 'self' ? 'Capstone project (self-assessed)' : projectMarked ? 'Capstone project (teacher\'s mark)' : 'Capstone project (not marked yet)'
  return {
    parts: [
      { name: 'Module quizzes', weight: 30, score: quizzes },
      { name: 'Activities and assignments', weight: 20, score: activities },
      { name: projectName, weight: 30, score: capstone },
      { name: 'Final exam', weight: 20, score: final },
    ],
    total,
    finalTaken,
    allModules,
    modulesDone,
    projectBy: project.by,
    projectMarked,
    eligible: total >= PASS && allModules && finalTaken && projectMarked,
  }
}

export const teacherMark = (c: CapstoneRecord | null): ProjectMark => ({ by: 'teacher', score: c?.grade ? rubricScore(c.grade) : null })

export function useAssessment() {
  const p = useProgress()
  const { user, capstone } = useAccount()
  return assess(p, user?.role === 'student' ? teacherMark(capstone) : { by: 'self', score: rubricScore(loadCapstone()) })
}
