// Checks the quiz bank and the NCERT list. Run: npm run check:quiz
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const { BANKS, drawQuiz, drawFinal, QUIZ_LENGTH, FINAL_LENGTH } = await vite.ssrLoadModule('/src/data/quizzes.ts')
const { NCERT } = await vite.ssrLoadModule('/src/data/ncert.ts')
const { MODULES } = await vite.ssrLoadModule('/src/data/course.ts')
await vite.close()

const problems = []
const bad = (id, why) => problems.push(`${id}: ${why}`)
const LEVELS = ['junior', 'middle', 'senior']
const MIN = 20 // questions each level must have in every module
const ids = new Set()
const prompts = new Set()
const table = []

for (const [m, bank] of Object.entries(BANKS)) {
  for (const q of bank) {
    if (ids.has(q.id)) bad(q.id, 'id used twice')
    ids.add(q.id)
    const text = q.prompt.toLowerCase()
    if (prompts.has(text)) bad(q.id, 'same question twice')
    prompts.add(text)
    if (!q.prompt.trim() || !q.hint?.trim()) bad(q.id, 'question or hint is empty')
    if (q.levels && (!q.levels.length || q.levels.some((l) => !LEVELS.includes(l)))) bad(q.id, 'unknown level')
    const list = q.type === 'mcq' ? q.options : q.type === 'order' ? q.items : null
    if (list && (list.length < 2 || new Set(list).size !== list.length)) bad(q.id, 'too few or repeated choices')
    if (q.type === 'mcq' && !q.options[q.answer]) bad(q.id, 'no right answer')
    if (q.type === 'tf' && typeof q.answer !== 'boolean') bad(q.id, 'no right answer')
  }
  const count = (l) => bank.filter((q) => !q.levels || q.levels.includes(l)).length
  for (const l of LEVELS) if (count(l) < MIN) bad(`module ${m}`, `only ${count(l)} questions for ${l}`)
  table.push({ module: +m, all: bank.length, junior: count('junior'), middle: count('middle'), senior: count('senior') })
}

const right = new Map(Object.values(BANKS).flat().filter((q) => q.type === 'mcq').map((q) => [q.id, q.options[q.answer]]))
const place = [0, 0, 0, 0]
for (const l of LEVELS) {
  const check = (name, qs, length) => {
    if (qs.length !== length || new Set(qs.map((q) => q.id)).size !== length) bad(name, 'wrong number of questions, or one repeats')
    for (const q of qs) {
      if (q.levels && !q.levels.includes(l)) bad(q.id, `shown to ${l}`)
      if (q.type === 'mcq' && q.options[q.answer] !== right.get(q.id)) bad(q.id, 'right answer lost when mixing')
      if (q.type === 'mcq' && q.options.length === 4) place[q.answer]++
    }
  }
  for (const m of Object.keys(BANKS)) {
    const first = drawQuiz(+m, l)
    const second = drawQuiz(+m, l)
    check(`quiz ${m} ${l}`, first, QUIZ_LENGTH)
    if (second.some((q) => first.some((f) => f.id === q.id))) bad(`quiz ${m} ${l}`, 'second try repeats a question')
    for (let i = 0; i < 40; i++) check(`quiz ${m} ${l}`, drawQuiz(+m, l), QUIZ_LENGTH)
  }
  for (let i = 0; i < 20; i++) check(`final ${l}`, drawFinal(l), FINAL_LENGTH)
}

const lessons = new Set(MODULES.flatMap((m) => m.lessons.map((l) => l.id)))
const chapters = new Set()
for (const c of NCERT) {
  const key = `${c.cls} ${c.book} ${c.chapter}`
  if (chapters.has(key)) bad(key, 'chapter listed twice')
  chapters.add(key)
  if (!c.lessons.length) bad(key, 'no lessons')
  for (const l of c.lessons) if (!lessons.has(l)) bad(key, `lesson ${l} does not exist`)
}

console.table(table)
console.log(`${ids.size} questions, ${NCERT.length} textbook chapters. Right answer in place 1–4: ${place.join(', ')}`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else console.log('No problems found.')
