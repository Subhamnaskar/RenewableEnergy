import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { MODULES } from '../data/course'
import { hasQuiz, PASS_MARK } from '../data/quizzes'
import { LEVELS } from '../data/types'
import { useAccount } from '../lib/account'
import { errorText } from '../lib/api'
import { useProgress } from '../lib/progress'
import Icon, { type IconName } from './Icon'

export function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/sun.svg" alt="" className="h-9 w-9" />
      <span className="font-display text-lg leading-tight font-extrabold">Young Energy <span className="block text-leaf-500">Explorers</span></span>
    </span>
  )
}

const row = (active: boolean) =>
  `flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold transition-colors ${active ? 'bg-leaf-100 text-leaf-900' : 'text-ink/80 hover:bg-black/5 hover:text-ink'}`

function Item({ to, icon, end, children }: { to: string; icon: IconName; end?: boolean; children: ReactNode }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => row(isActive)}>
      <Icon name={icon} />
      {children}
    </NavLink>
  )
}
const Heading = ({ children }: { children: ReactNode }) => <h2 className="px-3 pt-5 pb-1 text-xs font-bold tracking-wide text-muted">{children}</h2>

/** Main navigation. Shown beside the page on computers and inside the menu on phones. */
export default function Sidebar() {
  const { user, leave } = useAccount()
  const p = useProgress()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const here = Number(pathname.match(/^\/module\/(\d+)/)?.[1]) || null
  // The module you are in opens by itself; others open when you ask.
  const [toggled, setToggled] = useState<{ id: number; open: boolean; at: number | null } | null>(null)
  const manual = toggled?.at === here ? toggled : null
  const isOpen = (id: number) => (manual?.id === id ? manual.open : id === here)
  const teacher = user?.role === 'teacher'
  const level = LEVELS.find((l) => l.id === p.level)

  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="mx-3 mt-4 mb-2 rounded-xl p-2" aria-label="Young Energy Explorers, go to the start page"><Brand /></Link>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {teacher ? (
          <>
            <Heading>Teaching</Heading>
            <Item to="/teacher" icon="users">My classes</Item>
          </>
        ) : (
          <Item to="/" end icon="home">Dashboard</Item>
        )}

        <Heading>{teacher ? 'Course preview' : 'Learn'}</Heading>
        <Item to="/course" icon="path">{teacher ? 'All modules' : 'My course'}</Item>
        <ul className="mt-1 space-y-0.5">
          {MODULES.map((m) => {
            const unlocked = p.isModuleUnlocked(m)
            const done = p.isModuleComplete(m)
            const open = unlocked && isOpen(m.id)
            if (!unlocked)
              return (
                <li key={m.id} className="flex min-h-10 items-center gap-3 px-3 py-1.5 text-sm leading-snug text-muted" title={`Finish module ${m.id - 1} to unlock`}>
                  <span className="w-5 text-center" aria-hidden>{m.id}</span>
                  <span className="flex-1">{m.title}</span>
                  <Icon name="lock" className="h-4 w-4" />
                  <span className="sr-only">Locked. Finish module {m.id - 1} first.</span>
                </li>
              )
            return (
              <li key={m.id}>
                <div className={`flex items-center rounded-xl ${here === m.id ? 'bg-black/5' : 'hover:bg-black/5'}`}>
                  <Link to={`/module/${m.id}`} aria-current={pathname === `/module/${m.id}` ? 'page' : undefined} className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-xl py-1.5 pl-3 text-sm leading-snug font-semibold">
                    <span className="w-5 text-center" aria-hidden>{m.emoji}</span>
                    <span className="flex-1">{m.title}</span>
                    {done && <><Icon name="check" className="h-4 w-4 text-leaf-500" /><span className="sr-only">Complete</span></>}
                  </Link>
                  <button className="grid h-10 w-9 place-items-center rounded-xl text-muted hover:text-ink" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} lessons in ${m.title}`} onClick={() => setToggled({ id: m.id, open: !open, at: here })}>
                    <Icon name="down" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {open && (
                  <ul className="my-1 ml-5 border-l border-black/10 pl-2">
                    {p.lessonsFor(m).map((l) => (
                      <SubItem key={l.id} to={`/module/${m.id}/lesson/${l.id}`} done={p.isLessonDone(l.id)}>{l.title}</SubItem>
                    ))}
                    {hasQuiz(m.id) && <SubItem to={`/module/${m.id}/quiz`} done={(p.quizBest[m.id] ?? 0) >= PASS_MARK}>Quiz</SubItem>}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>

        <Heading>{teacher ? 'More' : 'Finish line'}</Heading>
        <Item to="/final-exam" icon="exam">Final exam</Item>
        {!teacher && <Item to="/certificate" icon="award">Scores and certificate</Item>}
        <Item to="/glossary" icon="words">Glossary</Item>
      </nav>

      <div className="border-t border-black/10 p-3">
        <NavLink to="/profile" className={({ isActive }) => `${row(isActive)} py-2`}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-black/10 text-lg" aria-hidden>{teacher ? '🧑‍🏫' : level?.emoji}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-bold">{user?.name}</span>
            <span className="block truncate text-xs text-muted">{teacher ? `Previewing ${level?.name}` : `${user?.className} · ${level?.name}`}</span>
          </span>
          {p.saving !== 'device' && (
            <span title={p.saving === 'saved' ? 'All progress saved' : 'Waiting to save online'} className={p.saving === 'saved' ? 'text-leaf-500' : 'text-sun-400'}>
              <Icon name={p.saving === 'saved' ? 'cloud' : 'wait'} />
              <span className="sr-only">{p.saving === 'saved' ? 'All progress saved' : 'Waiting to save online'}</span>
            </span>
          )}
        </NavLink>
        <button className={`${row(false)} w-full`} onClick={() => leave().then((left) => left && navigate('/login'), (e) => alert(errorText(e)))}>
          <Icon name="out" />
          Sign out
        </button>
      </div>
    </div>
  )
}

function SubItem({ to, done, children }: { to: string; done: boolean; children: ReactNode }) {
  return (
    <li>
      <NavLink to={to} className={({ isActive }) => `flex min-h-9 items-center gap-2 rounded-lg px-2 py-1 text-sm leading-snug ${isActive ? 'bg-leaf-100 font-bold text-leaf-900' : 'text-ink/75 hover:bg-black/5 hover:text-ink'}`}>
        <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${done ? 'border-leaf-500 bg-leaf-500 text-paper' : 'border-black/30'}`}>{done && <Icon name="check" className="h-3 w-3" />}</span>
        {children}
        {done && <span className="sr-only">(done)</span>}
      </NavLink>
    </li>
  )
}
