import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'

const EVENTS = [
  { year: 2010, emoji: '☀️', title: 'National Solar Mission', text: 'India launches the Jawaharlal Nehru National Solar Mission to grow solar power.' },
  { year: 2015, emoji: '🎯', title: '175 GW target', text: 'India sets a goal of 175 GW of renewable power by 2022.' },
  { year: 2015, emoji: '🌍', title: 'Paris Agreement', text: 'Almost every country agrees to limit global warming. India commits to more clean power.' },
  { year: 2019, emoji: '🌾', title: 'PM-KUSUM', text: 'A scheme to help farmers use solar pumps and solar plants.' },
  { year: 2021, emoji: '🖐️', title: 'Panchamrit at COP26', text: 'India pledges 500 GW of non-fossil capacity by 2030 and net zero by 2070.' },
  { year: 2023, emoji: '💧', title: 'Green Hydrogen Mission', text: 'A national plan to make green hydrogen at large scale.' },
  { year: 2023, emoji: '📊', title: 'Carbon market', text: 'India notifies its Carbon Credit Trading Scheme to put a price on emissions.' },
  { year: 2024, emoji: '🏠', title: 'PM Surya Ghar', text: 'Subsidies for rooftop solar in households across the country.' },
  { year: 2025, emoji: '🏁', title: 'Half the capacity is clean', text: 'Non-fossil sources reach about 50% of India\'s installed power capacity, years ahead of the 2030 target.' },
]

const TOOLS = [
  { emoji: '📏', name: 'Renewable purchase obligations', text: 'Power companies must buy a minimum share of renewable electricity.' },
  { emoji: '🔨', name: 'Auctions', text: 'Developers bid to build solar and wind; the lowest price wins.' },
  { emoji: '📟', name: 'Net metering rules', text: 'Let homes earn credit for solar power they send to the grid.' },
  { emoji: '💰', name: 'Subsidies', text: 'Pay part of the cost of solar for homes and farmers.' },
  { emoji: '🧾', name: 'Tax benefits', text: 'Lower taxes for businesses that invest in clean energy.' },
]

export default function PolicyTimeline({ level }: InteractiveProps) {
  const [open, setOpen] = useState<number>(EVENTS.length - 1)
  const e = EVENTS[open]

  return (
    <div className="space-y-4">
      <div className="card overflow-x-auto p-5">
        <div className="relative flex min-w-[640px] items-start justify-between pt-2">
          <div className="absolute top-7 right-4 left-4 h-1 rounded bg-leaf-200" />
          {EVENTS.map((ev, k) => (
            <button key={k} onClick={() => setOpen(k)} className="relative z-10 flex w-16 flex-col items-center gap-1">
              <span className={`grid h-11 w-11 place-items-center rounded-full border-2 text-xl transition ${k === open ? 'scale-110 border-leaf-600 bg-leaf-100' : 'border-black/10 bg-white'}`}>{ev.emoji}</span>
              <span className="text-xs font-bold">{ev.year}</span>
            </button>
          ))}
        </div>
        <div className="pop mt-4 rounded-xl bg-leaf-50 p-4" key={open}>
          <div className="text-sm font-bold text-muted">{e.year}</div>
          <div className="font-display text-2xl font-bold">{e.emoji} {e.title}</div>
          <p className="mt-1 text-lg">{e.text}</p>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">{level === 'junior' ? 'How governments help clean energy grow' : 'The policy toolbox'}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <div key={t.name} className="rounded-xl bg-black/[0.03] p-3">
              <div className="text-2xl">{t.emoji}</div>
              <div className="font-bold">{t.name}</div>
              <div className="text-sm">{t.text}</div>
            </div>
          ))}
        </div>
        {level !== 'junior' && <p className="mt-3 text-sm text-muted">Rules differ by state. Look up your own State Electricity Regulatory Commission's website to see the local net-metering rules.</p>}
      </div>
    </div>
  )
}
