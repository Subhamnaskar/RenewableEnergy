import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Art, { type ArtName } from '../components/Art'
import Icon from '../components/Icon'
import { getModule, MODULES } from '../data/course'
import { useProgress } from '../lib/progress'
import { CATEGORIES, FILTERS, TERMS, type Term, type Topic } from '../lib/topics'

const PER_PAGE = 6
const glow = (from: string, to: string) => ({ '--from': from, '--to': to }) as CSSProperties

/** Start page for students: progress at a glance, topics and the glossary. */
export default function Energy() {
  const p = useProgress()
  const [topic, setTopic] = useState<Topic | 'all'>('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [shown, setShown] = useState<Term | null>(null)
  const details = useRef<HTMLDialogElement>(null)
  const isOpen = (id: number) => p.isModuleUnlocked(MODULES[id - 1])

  // Real figures: words count as learned once their module is finished.
  const learned = TERMS.filter((t) => p.isModuleComplete(MODULES[t.module - 1])).length
  const minutes = MODULES.flatMap((m) => p.lessonsFor(m)).filter((l) => p.isLessonDone(l.id)).reduce((sum, l) => sum + l.minutes, 0)
  const scores = Object.values(p.quizBest)
  const average = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : null
  const bars = scores.length ? [0, 0, 0, ...scores].slice(-4) : [0, 0, 0, 0]

  const find = q.trim().toLowerCase()
  const list = TERMS.filter((t) => (topic === 'all' || t.topic === topic) && (!find || t.term.toLowerCase().includes(find) || t.def.toLowerCase().includes(find)))
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const first = Math.max(1, Math.min(page - 1, pages - 2))
  const cards = topic === 'all' ? CATEGORIES.slice(0, 4) : CATEGORIES.filter((c) => c.topic === topic)
  const open = (t: Term) => {
    setShown(t)
    details.current?.showModal()
  }

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-8 lg:pr-5 lg:pl-6">
      <header className="relative -mx-4 overflow-hidden px-4 pt-5 pb-6 sm:min-h-[17.1rem] lg:-mr-5 lg:-ml-6 lg:pl-9">
        <img src="/ui/hero.webp" alt="" className="hero-art absolute top-0 right-0 h-full max-w-none object-cover object-right opacity-35 min-[1100px]:opacity-100" />
        <div className="relative">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 pt-1 text-[0.86rem]">
            <Art name="home" className="h-5 w-5" />
            <Link to="/" className="hover:underline">Home</Link>
            <Icon name="right" className="h-3 w-3" />
            <span aria-current="page">Renewable Energy</span>
          </nav>
          <div className="mt-9 flex items-center gap-4 sm:mt-11">
            <Art name="leaves" className="h-12 w-12 sm:h-[3.7rem] sm:w-[3.7rem]" />
            <h1 className="text-[1.9rem] font-bold sm:text-[2.75rem]">Renewable <span className="text-[#7dea4b]">Energy</span></h1>
          </div>
          <p className="mt-2.5 max-w-[24rem] text-[1.12rem] leading-snug text-[#d5e4ff]">Explore clean and sustainable energy sources that power our future.</p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 sm:gap-[1.15rem] md:grid-cols-4">
        <Stat art="book" size="h-[3.2rem] w-[3.2rem]" value={`${Math.floor(TERMS.length / 10) * 10}+`} label="Total Terms" from="#12b8ff" to="#1a6fe0" indent />
        <Stat art="check" value={learned} label="Learned Terms" from="#2fe07a" to="#1a8f8a"><Ring value={learned / TERMS.length} /></Stat>
        <Stat art="clock" value={`${(minutes / 60).toFixed(1)}h`} label="Learning Time" from="#f0b429" to="#1a86ff" indent />
        <Stat art="star" value={<>{average === null ? '–' : `${average}%`}{average !== null && average >= p.passMark * 100 && <span className="ml-3 inline-block align-top text-[#2fe85a]" title="Above the pass mark"><Icon name="up" className="h-5 w-5" /></span>}</>} label="Avg. Score" from="#3fe0a0" to="#1ac8ff">
          <span className="absolute right-4 bottom-4 hidden items-end gap-1 lg:flex" aria-hidden>
            {bars.map((b, i) => <span key={i} className="w-2.5 rounded-[2px] bg-gradient-to-b from-[#35bdff] to-[#0a6fe0]" style={{ height: `${0.7 + b * (1.2 + i * 0.35)}rem`, opacity: b ? 1 : 0.35 }} />)}
          </span>
        </Stat>
      </dl>

      <section className="neon mt-8 p-4 lg:px-[1.1rem] lg:pt-4 lg:pb-5" aria-labelledby="topics">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Art name="leaf" className="ml-1.5 h-10 w-10" />
          <div className="flex-1 basis-48">
            <h2 id="topics" className="text-[1.35rem] font-semibold">Categories</h2>
            <p className="text-[0.86rem] text-[#cfe0ff]">Explore topics in Renewable Energy</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a topic">
            {FILTERS.map((f) => (
              <button key={f.id} aria-pressed={topic === f.id} onClick={() => { setTopic(f.id); setPage(1) }} className={`h-[2.1rem] rounded-full border-[1.5px] px-3 text-[0.78rem] font-semibold ${topic === f.id ? 'border-[#5fd8ff] bg-gradient-to-b from-[#0c84f5] to-[#0757d8] px-4 shadow-[0_0_16px_#0a8cff]' : 'border-[#12499a] bg-[#020f2c] hover:border-cyan'}`}>{f.label}</button>
            ))}
          </div>
        </div>
        <ul className="mt-5 grid grid-cols-1 gap-[1.1rem] min-[480px]:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const card = (
              <>
                <img src={`/ui/${c.image}.webp`} alt="" className="h-[7.3rem] w-full object-cover [mask-image:linear-gradient(#000_78%,#0000)]" />
                <div className="relative -mt-1 px-4 pb-6">
                  <h3 className="flex items-center gap-2 text-[0.95rem] font-semibold whitespace-nowrap xl:gap-2.5 xl:text-[1.02rem]"><Art name={c.art} className="h-[1.4rem] w-[1.4rem]" />{c.title}</h3>
                  <p className="mt-2 mr-8 max-w-[8rem] text-[0.88rem] xl:mr-0 leading-tight text-[#dbe8ff]">{c.text}</p>
                  <span className="absolute right-2.5 bottom-6 grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-[#1a9cff] bg-[#062a6b]"><Icon name={isOpen(c.module) ? 'arrow' : 'lock'} className="h-4 w-4" /></span>
                  {!isOpen(c.module) && <span className="sr-only">Locked. {p.lockReason(MODULES[c.module - 1])}.</span>}
                </div>
              </>
            )
            const box = 'glow-card block h-full overflow-hidden'
            return <li key={c.title}>{isOpen(c.module) ? <Link to={`/module/${c.module}`} className={`${box} transition hover:brightness-115`} style={glow(c.from, c.to)}>{card}</Link> : <div className={box} style={glow(c.from, c.to)} title={p.lockReason(MODULES[c.module - 1])}>{card}</div>}</li>
          })}
        </ul>
      </section>

      <section className="neon mt-6 p-4 lg:px-[1.1rem]" aria-labelledby="glossary">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Art name="book" className="ml-1.5 h-11 w-11" />
          <div className="flex-1 basis-48">
            <h2 id="glossary" className="text-[1.35rem] font-semibold">Glossary</h2>
            <p className="text-[0.86rem] text-[#cfe0ff]">Discover key terms and concepts in Renewable Energy</p>
          </div>
          <label className="flex h-[2.7rem] w-full items-center gap-3 rounded-full border-[1.5px] border-[#1566c0] bg-[#020f2c] px-4 focus-within:border-cyan sm:w-[15.6rem]">
            <Icon name="search" className="h-5 w-5" />
            <input type="search" className="min-w-0 flex-1 bg-transparent text-[0.86rem] outline-none placeholder:text-[#b4c7ea]" placeholder="Search terms..." aria-label="Search the glossary" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
          </label>
        </div>

        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((t) => (
            <li key={t.term} className="flex min-h-[7.6rem] gap-4 rounded-2xl border-[1.5px] border-[#1a66b8] bg-gradient-to-br from-[#0c2452] to-[#041233] p-1 pr-2.5">
              <img src={`/ui/${t.image}.webp`} alt="" className="w-24 shrink-0 rounded-xl object-cover sm:w-[7.6rem]" />
              <div className="flex min-w-0 flex-1 flex-col pt-3 pb-1.5">
                <h3 className="text-[1.05rem] font-semibold">{t.title}</h3>
                <p className="mt-1 line-clamp-2 text-[0.88rem] leading-tight text-[#dbe8ff]">{t.short}</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
                  <Tag term={t} />
                  <button className="btn-ghost ml-auto h-[2.1rem] gap-1.5 px-2.5 py-0 text-[0.78rem] font-semibold" onClick={() => open(t)}>View Details<span className="sr-only"> about {t.title}</span> <Icon name="arrow" className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {!list.length && <p className="py-10 text-center text-muted">No terms match “{q}”.</p>}

        <nav aria-label="Glossary pages" className="mt-6 mb-1 flex justify-center gap-[1.15rem]">
          <PageButton label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><Icon name="left" className="h-4 w-4" /></PageButton>
          {[first, first + 1, first + 2].filter((n) => n <= pages).map((n) => <PageButton key={n} label={`Page ${n} of ${pages}`} current={n === page} onClick={() => setPage(n)}>{n}</PageButton>)}
          <PageButton label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)}><Icon name="right" className="h-4 w-4" /></PageButton>
        </nav>
      </section>

      <dialog ref={details} className="pop-card neon overflow-hidden" aria-labelledby="term" onClick={(e) => e.target === e.currentTarget && details.current?.close()}>
        {shown && (
          <div>
            <img src={`/ui/${shown.image}.webp`} alt="" className="h-44 w-full object-cover" />
            <div className="space-y-3 p-5">
              <h2 id="term" className="text-2xl font-bold">{shown.title}</h2>
              <Tag term={shown} />
              <p className="text-lg">{shown.def}</p>
              <p className="text-sm text-muted">Taught in module {shown.module}: {getModule(shown.module)?.title}{!isOpen(shown.module) && `. ${p.lockReason(MODULES[shown.module - 1])}.`}</p>
              <div className="flex flex-wrap gap-3 pt-1">
                {isOpen(shown.module) && <Link to={`/module/${shown.module}`} className="btn-primary">Open the module</Link>}
                <button className="btn-ghost" onClick={() => details.current?.close()}>Close</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}

function Stat({ art, size = 'h-[2.3rem] w-[2.3rem]', value, label, from, to, indent, children }: { art: ArtName; size?: string; value: ReactNode; label: string; from: string; to: string; indent?: boolean; children?: ReactNode }) {
  return (
    <div className="glow-card relative flex min-h-[8.4rem] flex-col justify-between p-4 pl-5" style={glow(from, to)}>
      <Art name={art} className={size} />
      <div className={`flex flex-col-reverse ${indent ? 'sm:mx-auto sm:w-fit' : ''}`}>
        <dt className="text-[0.88rem] whitespace-nowrap">{label}</dt>
        <dd className="text-[2.2rem] leading-none font-bold">{value}</dd>
      </div>
      {children}
    </div>
  )
}

function Ring({ value }: { value: number }) {
  return (
    <span className="absolute top-4 right-4 grid h-14 w-14 place-items-center lg:h-20 lg:w-20">
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r="35" fill="none" stroke="#24467f" strokeWidth="8" />
        <circle cx="40" cy="40" r="35" fill="none" stroke="#34e07a" strokeWidth="8" pathLength="100" strokeDasharray={`${value * 100} 100`} />
      </svg>
      <span className="text-[0.85rem] font-bold lg:text-[1.05rem]">{Math.round(value * 100)}%</span>
    </span>
  )
}

const Tag = ({ term }: { term: Term }) => (
  <span className="inline-flex w-fit items-center gap-2 rounded-full border px-2 py-[0.15rem] text-[0.74rem] font-medium whitespace-nowrap" style={{ color: term.colour, borderColor: `${term.colour}66`, background: `${term.colour}14` }}>
    <span className="h-3 w-3 rounded-full" style={{ background: term.colour }} aria-hidden />
    {term.tag}
  </span>
)

function PageButton({ label, current, disabled, onClick, children }: { label: string; current?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return <button aria-label={label} aria-current={current ? 'page' : undefined} disabled={disabled} onClick={onClick} className={`grid h-9 w-9 place-items-center rounded-lg border-[1.5px] font-semibold disabled:opacity-40 ${current ? 'border-[#5fd8ff] bg-gradient-to-b from-[#0c84f5] to-[#0757d8] shadow-[0_0_16px_#0a8cff]' : 'border-[#1a4f94] bg-[#020f2c] hover:border-cyan'}`}>{children}</button>
}
