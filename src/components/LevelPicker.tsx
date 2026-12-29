import { LEVELS, type Level } from '../data/types'

/** Three big, tappable choices. */
export default function LevelPicker({ value, onChange }: { value: Level | null; onChange: (l: Level) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {LEVELS.map((l) => (
        <button type="button" key={l.id} aria-pressed={value === l.id} onClick={() => onChange(l.id)} className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors ${value === l.id ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 hover:border-black/30'}`}>
          <span className="text-2xl" aria-hidden>{l.emoji}</span>
          <span className="leading-tight">
            <span className="block font-bold">{l.name}</span>
            <span className="text-sm text-muted">{l.classes}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
