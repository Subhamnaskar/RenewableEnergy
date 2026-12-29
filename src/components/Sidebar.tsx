import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { APP, MODULES } from '../data/course'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'
import Art, { type ArtName } from './Art'
import Icon from './Icon'

/** Logo and name. `wide` puts them side by side for the phone header. */
export function Brand({ wide = false }: { wide?: boolean }) {
  return (
    <span className={`flex items-center ${wide ? 'gap-2.5' : 'flex-col'}`}>
      <img src="/logo.svg" alt="" className={`drop-shadow-[0_0_8px_#12b4ff99] ${wide ? 'h-11' : 'h-[3.9rem]'}`} />
      <span className={wide ? '' : 'text-center'}>
        <span className={`block leading-tight font-extrabold whitespace-nowrap ${wide ? 'text-[1.35rem]' : 'mt-1.5 text-[1.25rem]'}`}>{APP.name}</span>
        <span className="mt-0.5 block text-[0.7rem] leading-snug text-ink/90">{APP.tagline}</span>
      </span>
    </span>
  )
}

function Item({ to, art, on, children }: { to: string; art: ArtName; on: boolean; children: ReactNode }) {
  return (
    <Link to={to} aria-current={on ? 'page' : undefined} className={`nav-row ${on ? 'nav-on' : ''}`}>
      <Art name={art} />
      {children}
    </Link>
  )
}

/** Main navigation. Shown beside the page on computers and inside the menu on phones. */
export default function Sidebar() {
  const { user } = useAccount()
  const p = useProgress()
  const { pathname } = useLocation()
  const role = user?.role
  const at = (...paths: string[]) => paths.some((x) => pathname === x || pathname.startsWith(x + '/'))

  const next = p.nextStep()
  const energy = MODULES.reduce((sum, m) => sum + p.moduleProgress(m), 0) / MODULES.length
  const nextUrl = next.kind === 'lesson' ? `/module/${next.module.id}/lesson/${next.lesson.id}` : next.kind === 'quiz' ? `/module/${next.module.id}/quiz` : next.kind === 'waiting' ? '/course' : '/certificate'
  const level = 'module' in next ? next.module.id : MODULES.filter(p.isModuleComplete).length || 1

  return (
    <div className="side-frame">
      <Link to="/" className="mx-auto block w-fit rounded-xl" aria-label={`${APP.name}, go to the start page`}><Brand /></Link>
      <div className="mx-3 mt-5 mb-3 border-t border-[#0d3a78]" />

      <nav aria-label="Main">
        {role === 'admin' ? (
          <Item to="/admin" art="shield" on={at('/admin', '/teacher')}>Control Panel</Item>
        ) : role === 'teacher' ? (
          <Item to="/teacher" art="users" on={at('/teacher')}>My Classes</Item>
        ) : (
          <>
            <Item to="/dashboard" art="home" on={at('/dashboard')}>Dashboard</Item>
            <Link to={nextUrl} className="nav-row" title="How much of the course you have finished. Opens your next step.">
              <Art name="bolt" />
              <span className="whitespace-nowrap">Your Energy</span>
              <span className="-ml-2 rounded-full border-[1.5px] border-[#1fd05f] bg-[#04301f] px-2 py-0.5 text-[0.7rem] font-bold text-[#7dffa0]">{Math.round(energy * 100)}%</span>
            </Link>
          </>
        )}
        <Item to="/course" art="grid" on={at('/course', '/module', '/final-exam')}>Modules</Item>
        <Item to="/renewable-energy" art="leaves" on={at('/renewable-energy')}><span className="font-semibold whitespace-nowrap">Renewable Energy</span></Item>
        {role !== 'student' && <Item to="/curriculum" art="book" on={at('/curriculum')}>NCERT Match</Item>}
        {role !== 'admin' && <Item to="/certificate" art="bars" on={at('/certificate')}>Progress</Item>}
        <Item to="/profile" art="gear" on={at('/profile')}>Settings</Item>
      </nav>

      <NavLink to="/profile" className="mt-6 flex items-center gap-2 rounded-[1.3rem] border-[1.5px] border-[#0f5fb8] bg-[#03122f] py-2.5 pr-1.5 pl-2 hover:border-cyan">
        <img src="/ui/robot.webp" alt="" className="h-10 w-10 rounded-full" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[0.9rem] font-semibold">{user?.name}</span>
          <span className="block truncate text-[0.64rem] tracking-tight">{role === 'admin' ? 'Admin' : role === 'teacher' ? 'Teacher' : `Level ${level} • Explorer`}</span>
        </span>
        {p.saving === 'waiting' && <span className="text-sun-400" title="Waiting to save online"><Icon name="wait" className="h-4 w-4" /><span className="sr-only">Waiting to save online</span></span>}
        <Icon name="right" className="h-3.5 w-3.5" />
      </NavLink>

      <div className="-mx-2.5 mt-9 pb-7">
        <img src="/ui/green.webp" alt="" className="w-full [mask-image:linear-gradient(#0000,#000_8%,#000_88%,#0000)]" />
        <div className="px-4">
          <p className="text-[1.4rem] font-semibold text-[#7dea4b]">Go Green!</p>
          <p className="mt-1.5 px-1 text-[0.95rem] leading-snug">Learn Renewable Energy for a Sustainable Future</p>
          <Link to="/course" className="btn-ghost mx-auto mt-4 flex w-32 rounded-full py-2">Explore <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  )
}
