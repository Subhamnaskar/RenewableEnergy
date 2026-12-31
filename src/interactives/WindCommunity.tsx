import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import { useStillIfAsked } from './motion'

const VOICES = [
  { who: 'Farmer', pic: 'farmer', says: 'The company will pay me rent for my land, and my cows can still graze around the turbines.', worry: 'Will the roads and cables damage my fields?', fix: 'Agree routes before building and restore the soil afterwards.' },
  { who: 'Neighbour', pic: 'neighbour', says: 'I want clean power for my village.', worry: 'Will the blades be noisy, or cast flickering shadows into my house?', fix: 'Keep turbines a safe distance from homes, and stop them at times when shadows would fall on houses.' },
  { who: 'Bird watcher', pic: 'birder', says: 'Climate change harms birds too, so I support clean energy.', worry: 'Eagles and migrating birds could fly into the blades.', fix: 'Study bird routes first and avoid them. Some turbines pause when cameras spot large birds.' },
  { who: 'Young person', pic: 'young', says: 'The wind farm needs technicians. That could be my job!', worry: 'Will the jobs go to local people?', fix: 'Train local youth to build and maintain the turbines.' },
  { who: 'Fisher', pic: 'fisher', says: 'The sea is my livelihood.', worry: 'Offshore turbines might block our fishing areas.', fix: 'Plan offshore sites with fishing communities and keep key areas open.' },
  { who: 'Grid engineer', pic: 'engineer', says: 'This site has great wind!', worry: 'The power lines nearby are too small to carry it all.', fix: 'Build a new substation and line before the turbines are switched on.' },
]

const OPTIONS = ['Yes, build it', 'Yes, but only with conditions', 'No, not here']

/** Hubs of the three turbines in the landscape, with blade length and seconds per turn. */
const ROTORS = [
  { x: 345, y: 84, r: 64, turn: 7 },
  { x: 450, y: 133, r: 36, turn: 5 },
  { x: 589, y: 112, r: 50, turn: 6 },
]

/** The village under the ridge: blades turn and birds fly past. */
function Landscape() {
  const svg = useStillIfAsked()
  return (
    <svg ref={svg} viewBox="0 0 724 330" preserveAspectRatio="xMaxYMid slice" className="meet-land" role="img" aria-label="A village below a green ridge with three wind turbines and solar panels">
      <image href="/ui/meet-land.webp" width="724" height="330" preserveAspectRatio="none" />
      {ROTORS.map(({ x, y, r, turn }) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="20" to="380" dur={`${turn}s`} repeatCount="indefinite" />
            {[0, 120, 240].map((a) => (
              <path key={a} transform={`rotate(${a}) scale(${r})`} d="M-.03 0C-.09-.16-.06-.3-.03-.55L0-1 .03-.55C.045-.3.05-.16.03 0Z" fill="#fff" stroke="#b9cbe0" strokeWidth={0.01} />
            ))}
          </g>
          <circle r={r * 0.075} fill="#eef4fb" stroke="#a9bdd4" strokeWidth={0.7} />
        </g>
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-60 96;320 40;760 84" dur="24s" repeatCount="indefinite" />
        {[[0, 0], [-20, 9], [-22, -8], [-41, 15]].map(([x, y], k) => (
          <path key={k} transform={`translate(${x} ${y})`} fill="none" stroke="#0b2140" strokeWidth={1.8} strokeLinecap="round" d="M-7-3Q-3-4 0 0Q3-4 7-3">
            <animate attributeName="d" values="M-7-4Q-3-5 0 0Q3-5 7-4;M-7 4Q-3 0 0 0Q3 0 7 4;M-7-4Q-3-5 0 0Q3-5 7-4" dur="0.7s" begin={`${-k * 0.2}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>
    </svg>
  )
}

export default function WindCommunity({ level }: InteractiveProps) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const [talking, setTalking] = useState<number | null>(null)
  const [vote, setVote] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [saved, setSaved] = useState(false)

  return (
    <div className="space-y-4">
      <div className="meet-card relative overflow-hidden sm:min-h-64">
        <Landscape />
        <div className="relative flex gap-4 p-5 sm:min-h-64 sm:w-[56%] sm:items-center">
          <img src="/ui/meet-horn.webp" alt="" className="meet-horn h-14 w-auto shrink-0 self-start sm:self-center" />
          <div className="border-l-2 border-cyan-400/60 pl-4">
            <h2 className="text-xl font-bold">Village meeting</h2>
            <p className="mt-1">
              {level === 'junior'
                ? 'A company wants to build wind turbines on the hill near a village. Tap each person to hear what they think.'
                : 'A developer plans a 20-turbine wind farm on the ridge above a village. Tap each person to hear their view, their worry, and how it could be solved.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VOICES.map((v, k) => {
          const isOpen = open.has(k)
          return (
            <button
              key={v.who}
              aria-expanded={isOpen}
              onClick={() => {
                setOpen((s) => new Set(s).add(k))
                setTalking(k)
              }}
              className={`meet-card block w-full overflow-hidden text-left ${isOpen ? 'is-open' : ''} ${talking === k ? 'is-talking' : ''}`}
            >
              <span className="relative flex h-40 items-stretch">
                <img src={`/ui/meet-${v.pic}-bg.webp`} alt="" className="absolute top-0 right-0 h-full w-auto" />
                <span className="relative flex w-[42%] shrink-0 items-end justify-center overflow-hidden pt-3 pl-2">
                  <img src={`/ui/meet-${v.pic}.webp`} alt="" className="meet-person max-h-full max-w-full object-contain object-bottom" style={{ animationDelay: `${-k * 0.9}s` }} />
                </span>
                <span className="relative my-8 flex flex-1 flex-col justify-center border-l-2 border-cyan-400/60 pl-3">
                  <span className="font-display text-xl leading-tight font-bold">{v.who}</span>
                  <span className="mt-1 text-sm font-bold text-cyan-200">{isOpen ? 'Heard' : 'Tap to listen'}</span>
                </span>
                <span className="meet-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d={isOpen ? 'M5 13l5 5L19 7' : 'M5 12h14M13 6l6 6-6 6'} />
                  </svg>
                </span>
              </span>
              {isOpen && (
                <span className="pop block space-y-2 p-3 text-sm">
                  <span className="block rounded-xl bg-leaf-50 p-2">💬 "{v.says}"</span>
                  <span className="block rounded-xl bg-sun-100 p-2">😟 {v.worry}</span>
                  {level !== 'junior' && <span className="block rounded-xl bg-sky-100 p-2">💡 {v.fix}</span>}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="text-center font-bold text-muted">{open.size} of {VOICES.length} voices heard</p>

      <div className="card p-5">
        <h2 className="text-xl font-bold">🗳️ What do you think?</h2>
        <p className="text-muted">Should the village agree to the wind farm?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {OPTIONS.map((o) => (
            <button key={o} onClick={() => { setVote(o); setSaved(false) }} className={`btn border-2 ${vote === o ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>{o}</button>
          ))}
        </div>
        {vote && (
          <div className="pop mt-4">
            <label className="block">
              <span className="text-sm font-bold">{level === 'junior' ? 'Tell us why (or say it to your teacher):' : 'Give one reason, using a cost, a nature or a people point:'}</span>
              <textarea className="input mt-1 min-h-24" value={reason} maxLength={400} onChange={(e) => { setReason(e.target.value); setSaved(false) }} />
            </label>
            <button className="btn-sun mt-2" disabled={!reason.trim()} onClick={() => setSaved(true)}>Save my answer</button>
            {saved && <p className="pop mt-2 font-bold text-leaf-700">✓ Saved. Discuss it with your class!</p>}
          </div>
        )}
      </div>
    </div>
  )
}
