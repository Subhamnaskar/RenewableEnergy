import { Link } from 'react-router-dom'
import { APP, COURSE, MODULES } from '../data/course'
import { LEVELS } from '../data/types'
import { useAssessment } from '../lib/assessment'
import { useProgress } from '../lib/progress'

export default function Certificate() {
  const p = useProgress()
  const a = useAssessment()
  const lv = LEVELS.find((l) => l.id === p.level)!
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 lg:px-8 lg:py-10">
      <div className="print:hidden">
        <h1 className="text-3xl font-extrabold">My scores and certificate</h1>
        <p className="text-muted">A weighted score of {Math.round(p.passMark * 100)}% or more, with every module complete and the final exam taken, earns the certificate.</p>
      </div>

      <div className="card p-5 print:hidden">
        <div className="space-y-3">
          {a.parts.map((part) => (
            <div key={part.name} className="grid grid-cols-[1fr_auto] items-center gap-2 sm:grid-cols-[260px_1fr_80px]">
              <span className="font-bold">{part.name} <span className="text-sm text-muted">({part.weight}%)</span></span>
              <div className="col-span-2 h-3 rounded-full bg-black/10 sm:col-span-1"><div className="h-full rounded-full bg-leaf-500" style={{ width: `${part.score * 100}%` }} /></div>
              <span className="row-start-1 text-right font-bold sm:row-auto">{Math.round(part.score * 100)}%</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4">
          <div className="font-display text-3xl font-extrabold">Total: {Math.round(a.total * 100)}%</div>
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            <span className={`chip py-1 ${a.allModules ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{a.allModules ? '✓' : '○'} Modules {a.modulesDone}/8</span>
            <span className={`chip py-1 ${a.finalTaken ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{a.finalTaken ? '✓' : '○'} Final exam</span>
            {a.projectBy === 'teacher' && <span className={`chip py-1 ${a.projectMarked ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{a.projectMarked ? '✓' : '○'} Project marked</span>}
            <span className={`chip py-1 ${a.total >= p.passMark ? 'bg-leaf-100 text-leaf-700' : 'bg-sun-100'}`}>{a.total >= p.passMark ? '✓' : '○'} {Math.round(p.passMark * 100)}% score</span>
          </div>
        </div>
      </div>

      {a.eligible ? (
        <>
          <div className="relative overflow-hidden rounded-3xl border-8 border-double border-leaf-600 bg-white p-8 text-center shadow-xl sm:p-12" id="certificate">
            <div className="absolute -top-10 -right-10 text-[140px] opacity-10">☀️</div>
            <div className="absolute -bottom-10 -left-8 text-[140px] opacity-10">🌬️</div>
            <img src="/logo.svg" alt="" className="mx-auto h-16 w-16" />
            <div className="mt-1 font-display text-xl font-extrabold">{APP.name}</div>
            <div className="mt-2 text-sm font-bold tracking-widest text-leaf-700 uppercase">Certificate of completion</div>
            <div className="mt-4 text-muted">This certifies that</div>
            <div className="mt-1 font-display text-5xl font-extrabold text-leaf-900">{p.name || 'Young Explorer'}</div>
            <div className="mt-3 text-muted">has successfully completed</div>
            <div className="mt-1 font-display text-2xl font-bold">{COURSE.title}</div>
            <div className="mt-1">{lv.name} level ({lv.classes}) · Score {Math.round(a.total * 100)}%</div>
            <div className="mt-6 flex flex-wrap justify-center gap-2 text-3xl">{MODULES.map((m) => <span key={m.id} title={m.title}>{m.emoji}</span>)}</div>
            <div className="mt-6 text-sm text-muted">Awarded on {date}</div>
          </div>
          <div className="flex justify-center print:hidden">
            <button className="btn-primary text-lg" onClick={() => window.print()}>🖨️ Print or save my certificate</button>
          </div>
        </>
      ) : (
        <div className="card p-6 text-center print:hidden">
          <div className="text-5xl">🔒</div>
          <p className="mt-2 text-lg font-bold">Your certificate unlocks when every tick is green.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to="/course" className="btn-ghost">Go to my course</Link>
            <Link to="/final-exam" className="btn-primary">Final exam</Link>
          </div>
        </div>
      )}
      <p className="text-xs text-muted print:hidden">{a.projectBy === 'teacher' ? (a.projectMarked ? 'Your teacher marked your project.' : 'Your project counts once your teacher has marked it. Hand it in from lesson 8.4.') : 'This is a preview. For students, the project mark comes from their teacher.'}</p>
    </div>
  )
}
