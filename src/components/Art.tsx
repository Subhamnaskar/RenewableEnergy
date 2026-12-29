import type { ReactNode } from 'react'

const line = { fill: 'url(#art-ice)', fillOpacity: 0.35, stroke: '#cfe2ff', strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const leafPair = (
  <>
    <path d="M12 2.5c2.6 2 3.3 4.6 2.4 7.5H9.6C8.7 7.1 9.4 4.5 12 2.5z" fill="#12803c" />
    <path d="M1.5 6.5C8 6.5 12 10 11.6 19.5 5 19.5 1.2 14.5 1.5 6.5z" fill="url(#art-green)" />
    <path d="M22.5 6.5C16 6.5 11.5 11 11.6 19.5 18.5 20 22.8 14.5 22.5 6.5z" fill="url(#art-green)" />
    <path d="M10.5 22c.4-5 3-9.5 7-12M4.5 9.5c3 2 5.5 5 6.6 9" fill="none" stroke="#0b5a2a" strokeWidth="1" strokeLinecap="round" />
  </>
)

const ART = {
  home: <><path d="M4 11v10h5.5v-5.5a2.5 2.5 0 0 1 5 0V21H20V11" fill="url(#art-blue)" stroke="#cfe2ff" strokeWidth="1.3" strokeLinejoin="round" /><path d="M1.8 12.3L12 3.2l3.6 3.2V4.2h2.6v4.5l4 3.6" fill="url(#art-blue)" stroke="#cfe2ff" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" /></>,
  bolt: <path d="M15.5 1.5L3.5 13.5h6.3L7 22.5l13-13.3h-6.8z" fill="url(#art-gold)" stroke="#ffe27a" strokeWidth=".6" strokeLinejoin="round" />,
  grid: <g {...line}><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /></g>,
  leaves: leafPair,
  bars: <g {...line}><path d="M2.5 21V13a1.7 1.7 0 0 1 1.7-1.7h2.3A1.7 1.7 0 0 1 8.2 13v8zM9.2 21V4.7A1.7 1.7 0 0 1 10.9 3h2.3a1.7 1.7 0 0 1 1.7 1.7V21zM15.9 21V9.7A1.7 1.7 0 0 1 17.6 8h2.2a1.7 1.7 0 0 1 1.7 1.7V21z" /></g>,
  gear: <g {...line}><path d="M10.2 1.8h3.6l.6 2.7 1.9.8 2.4-1.5 2.5 2.5-1.5 2.4.8 1.9 2.7.6v3.6l-2.7.6-.8 1.9 1.5 2.4-2.5 2.5-2.4-1.5-1.9.8-.6 2.7h-3.6l-.6-2.7-1.9-.8-2.4 1.5-2.5-2.5 1.5-2.4-.8-1.9-2.7-.6v-3.6l2.7-.6.8-1.9-1.5-2.4 2.5-2.5 2.4 1.5 1.9-.8z" transform="translate(1.2 1.2) scale(.9)" /><circle cx="12" cy="12" r="3" fill="#020d26" fillOpacity="1" /></g>,
  users: <g {...line}><circle cx="9" cy="8" r="4" /><path d="M2 20c.3-4 3-6 7-6s6.7 2 7 6z" /><path d="M15.5 4.3a4 4 0 0 1 0 7.4M18 14.3c2.4.8 3.8 2.7 4 5.7" fill="none" /></g>,
  book: <><path d="M1 5.5h2v14h7.5c.8 0 1.5.7 1.5 1.5 0-.8.7-1.5 1.5-1.5H21v-14h2V21.5h-9.5c-.6 0-1 .8-1.5.8s-.9-.8-1.5-.8H1z" fill="#0b6fe0" /><path d="M3 3.5h6c1.8 0 3 1 3 2.7V21c-.6-1-1.5-1.5-3-1.5H3z" fill="url(#art-sky)" /><path d="M21 3.5h-6c-1.8 0-3 1-3 2.7V21c.6-1 1.5-1.5 3-1.5h6z" fill="url(#art-sky)" /><path d="M12 5.5V21" stroke="#0757b8" strokeWidth=".8" /></>,
  check: <><circle cx="12" cy="12" r="11" fill="url(#art-green)" stroke="#6dff9a" strokeWidth=".6" /><path d="M7 12.3l3.5 3.5L17 8.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></>,
  clock: <><circle cx="12" cy="12" r="11" fill="url(#art-gold)" /><circle cx="12" cy="12" r="8" fill="#ffc31f" stroke="#ffe88a" strokeWidth="1" /><path d="M12 7v5.5l3.5 1.7" fill="none" stroke="#7a4300" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></>,
  star: <path d="M12 1.5l3.2 6.8 7.3 1-5.3 5.2 1.3 7.4L12 18.3l-6.5 3.6 1.3-7.4L1.5 9.3l7.3-1z" fill="url(#art-gold)" stroke="#ffe27a" strokeWidth=".8" strokeLinejoin="round" />,
  leaf: <><path d="M21.5 2.5C9 3.5 2.5 8 3 16.5c.1 1.5.6 2.7 1.3 3.7C15 21.5 21.5 14 21.5 2.5z" fill="url(#art-green)" /><path d="M2.5 22.5C5 16 10 10.5 16.5 7.5" fill="none" stroke="#0b5a2a" strokeWidth="1.3" strokeLinecap="round" /></>,
  sun: <><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="#ffd23c" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="12" r="5.5" fill="url(#art-gold)" /></>,
  wind: <path d="M2 8.5h11.5a3 3 0 1 0-2.9-3.8M2 12.5h17a3 3 0 1 1-2.9 3.8M4 16.5h6.5a2.5 2.5 0 1 1-2.4 3.2" fill="none" stroke="url(#art-sky)" strokeWidth="2.4" strokeLinecap="round" />,
  water: <path d="M12 1.5c3 4 4 6.2 4 8.5 1-.7 1.6-1.7 2-3 2.7 3.5 4 6.5 4 9 0 4-3.5 6.5-10 6.5S2 20 2 16c0-2.5 1.3-5.5 4-9 .4 1.3 1 2.3 2 3 0-2.3 1-4.5 4-8.5z" fill="url(#art-sky)" />,
  bio: <><path d="M12 2l3.5 3.5L20 4l.5 6L22 14l-3 2.5V21a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 21v-4.5L2 14l1.5-4L4 4l4.5 1.5z" fill="url(#art-gold)" /><path d="M9 12.5h.1M15 12.5h.1M9 17h6" stroke="#a35a00" strokeWidth="2" strokeLinecap="round" /></>,
  other: <><circle cx="12" cy="12" r="10" fill="url(#art-blue)" stroke="#9cc8ff" strokeWidth="1" /><path d="M13.5 5l-6 8h4l-1 6 6-8h-4z" fill="#ffd23c" /></>,
  cap: <><path d="M12 3L.8 8.6 12 14.2l11.2-5.6z" fill="url(#art-sky)" /><path d="M5.5 12v5c1.8 2 4 2.8 6.5 2.8s4.7-.8 6.5-2.8v-5L12 15.3z" fill="url(#art-blue)" /><path d="M21.5 9.5V17" stroke="#4fdcff" strokeWidth="1.4" strokeLinecap="round" /><circle cx="21.5" cy="18" r="1.4" fill="#4fdcff" /></>,
  lock: <><path d="M7 11V7.5a5 5 0 0 1 10 0V11" fill="none" stroke="#f3c04a" strokeWidth="2.4" /><rect x="3.5" y="10" width="17" height="12.5" rx="2.5" fill="url(#art-gold)" /><path d="M12 14.5v3.5" stroke="#7a4300" strokeWidth="2.6" strokeLinecap="round" /></>,
  trophy: <><path d="M6 4H2.500c0 4 1.5 6.5 5 7M18 4h3.5c0 4-1.5 6.5-5 7" fill="none" stroke="#ffb71f" strokeWidth="1.8" /><path d="M6 2h12v6.5a6 6 0 0 1-12 0z" fill="url(#art-gold)" /><path d="M10.8 14h2.4v4h-2.4zM7 18h10v4H7z" fill="url(#art-gold)" /></>,
  shield: <><path d="M12 1.5l9 3.2v7c0 5.5-3.8 9-9 11-5.2-2-9-5.5-9-11v-7z" fill="url(#art-gold)" stroke="#ffe27a" strokeWidth=".8" /><path d="M7.5 12l3.2 3.2 5.8-6.2" fill="none" stroke="#5a3200" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></>,
} satisfies Record<string, ReactNode>
export type ArtName = keyof typeof ART

/** Colours shared by the pictures below. Rendered once, in the app frame. */
export function ArtColours() {
  const g = (id: string, a: string, b: string) => <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
  return (
    <svg className="absolute h-0 w-0" aria-hidden>
      <defs>
        {g('art-blue', '#4aa8ff', '#0b4fc4')}
        {g('art-sky', '#4fdcff', '#0a86f0')}
        {g('art-gold', '#ffe14d', '#ff9d0a')}
        {g('art-green', '#6dfb5f', '#0cae4c')}
        {g('art-ice', '#6f9fff', '#1b3f9c')}
      </defs>
    </svg>
  )
}

/** Small glowing colour pictures from the NuronixAi design. */
export default function Art({ name, className = 'h-7 w-7' }: { name: ArtName; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>{ART[name]}</svg>
}
