import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import Art from '../components/Art'
import Icon from '../components/Icon'
import LevelPicker from '../components/LevelPicker'
import ProgressRing from '../components/ProgressRing'
import { COURSE, MODULES } from '../data/course'
import type { Module } from '../data/types'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'

/** Outline colours from the design, one per module. */
const COLOURS = ['#ffb81c', '#1a9cff', '#7be03c', '#7a6bff', '#17c8ff', '#a4e61e', '#12dcc4', '#ffa51f']
/** In these the picture is on the left and the words are on the right. */
const PICTURE_LEFT = [1, 7, 8]

export default function Course() {
  const p = useProgress()
  const teacher = useAccount().user?.role !== 'student'

  return (
    <div className="mx-auto max-w-[88rem] px-4 py-5 lg:pr-5 lg:pl-6">
      <header className="flex items-center gap-4">
        <Art name="cap" className="h-14 w-14" />
        <div>
          <h1 className="text-[1.9rem] font-bold">{teacher ? 'All Modules' : 'My Course'}</h1>
          <p className="text-[0.95rem] text-[#d5e4ff]">{teacher ? 'Look through any lesson. Change the level to see how it reads for younger or older students.' : 'Finish the lessons and quiz in one module to open the next.'}</p>
          <Link to="/curriculum" className="text-[0.95rem] font-semibold text-leaf-700 hover:underline">📘 See how it matches your NCERT books →</Link>
        </div>
      </header>
      {teacher && <div className="mt-4 max-w-2xl"><LevelPicker value={p.level} onChange={(l) => p.setProfile(p.name, l)} /></div>}

      <ol className="mt-5 grid gap-[1.1rem] md:grid-cols-2 xl:grid-cols-6">
        {MODULES.map((m) => <li key={m.id} className={m.id > 6 ? 'xl:col-span-3' : 'xl:col-span-2'}><ModuleCard m={m} /></li>)}
      </ol>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {!teacher && (
          <div className="flex items-center gap-4 rounded-[1.6rem] border-[1.5px] border-[#1a86ff] bg-[#03122f] px-5 py-3.5">
            <Art name="trophy" className="h-11 w-11" />
            <p>
              <strong className="font-semibold">After module 8: the <Link to="/final-exam" className="text-[#e6f53c] hover:underline">final exam</Link>, then your <Link to="/certificate" className="text-[#e6f53c] hover:underline">certificate</Link>.</strong>
              <span className="block text-[0.9rem] text-[#d5e4ff]">You need a course score of {Math.round(p.passMark * 100)}%.</span>
            </p>
          </div>
        )}
        <div className="flex items-center gap-4 rounded-[1.6rem] border-[1.5px] border-[#e59a1c] bg-[#1b1408] px-5 py-3.5">
          <Art name="shield" className="h-9 w-9" />
          <p className="text-[0.9rem] text-[#ffe08a]"><strong className="text-ink">Stay safe:</strong> {COURSE.safety}</p>
        </div>
      </div>
    </div>
  )
}

function ModuleCard({ m }: { m: Module }) {
  const p = useProgress()
  const open = p.isModuleUnlocked(m)
  const done = p.isModuleComplete(m)
  const value = p.moduleProgress(m)
  const left = PICTURE_LEFT.includes(m.id)
  const pill = 'inline-flex h-8 items-center gap-1.5 rounded-full border px-2 text-[0.68rem] font-semibold whitespace-nowrap'

  const body = (
    <>
      <img src={`/ui/m${m.id}.webp`} alt="" className={left ? 'module-left' : 'module-right'} />
      <div className={`relative flex h-full min-h-[14.2rem] flex-col p-4 ${left ? 'pl-[42%]' : ''}`}>
        {!open && <Art name="lock" className={left ? 'absolute top-4 left-4 h-9 w-9' : 'h-9 w-9'} />}
        {open && (
          <span className={`absolute top-4 ${left ? 'right-4' : 'left-4'} rounded-full bg-[#020c25cc]`}>
            {done ? <span className="chip border-[#2fe07a] bg-leaf-100 py-1 text-leaf-700">Complete ⭐</span> : <ProgressRing value={value} size={48} color={COLOURS[m.id - 1]} />}
          </span>
        )}
        <p className={`text-[0.84rem] ${left ? 'mt-5' : open ? 'mt-12' : 'mt-3'}`}>Module {m.id}</p>
        <h2 className="text-[1.15rem] font-bold [text-shadow:0_1px_8px_#020c25]">{m.title}</h2>
        <p className={`mt-1 mb-3 text-[0.8rem] leading-snug text-[#dbe8ff] [text-shadow:0_0_6px_#020c25,0_0_6px_#020c25] ${left ? 'max-w-[24rem]' : 'max-w-[17rem]'}`}>{m.summary}</p>
        <div className={`mt-auto flex flex-wrap justify-end gap-1.5 ${left ? '-ml-[60%]' : ''}`}>
          <span className={`${pill} border-[#1c3c72] bg-[#041230]`}><Art name="book" className="h-4.5 w-4.5" />{p.lessonsFor(m).length} Lessons</span>
          {!m.ready && <span className={`${pill} border-sun-300 bg-sun-100`}>Being written</span>}
          {open ? (
            <span className={`${pill} border-[#3cc4ff] bg-[#04245c] px-3.5 shadow-[0_0_14px_-1px_#0a9cff]`}>{done ? 'Review Module' : value ? 'Continue' : 'Start Module'} <Icon name="arrow" className="h-4 w-4" /></span>
          ) : (
            <span className={`${pill} border-[#25508f] bg-[#0a2148]`}><Icon name="lock" className="h-4 w-4" />{p.lockReason(m)}</span>
          )}
        </div>
      </div>
    </>
  )
  const style = { '--c': COLOURS[m.id - 1] } as CSSProperties
  return open ? <Link to={`/module/${m.id}`} className="bracket block h-full transition hover:brightness-115" style={style}>{body}</Link> : <div className="bracket h-full" style={style}>{body}</div>
}
