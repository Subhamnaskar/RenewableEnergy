import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'
import Scene3D from '../three/Scene3D'
import SolarPanelExploded, { LAYERS, type Layer } from '../three/SolarPanelExploded'

const INFO: Record<Layer, { name: string; share: string; recycle: string; text: Record<Level, string> }> = {
  frame: { name: 'Aluminium frame', share: '≈ 10%', recycle: 'Easy to recycle', text: { junior: 'A metal border that makes the panel strong.', middle: 'Aluminium keeps the panel stiff and lets it be bolted down. It recycles easily.', senior: 'Anodised aluminium; recycling it uses about 5% of the energy of making new aluminium.' } },
  glass: { name: 'Front glass', share: '≈ 70–75%', recycle: 'Recyclable', text: { junior: 'Strong glass on top that lets sunlight in and keeps rain out.', middle: 'Tough tempered glass is most of the panel\'s weight. It can be recycled into new glass.', senior: 'Low-iron tempered glass, often with an anti-reflective coating. It is the largest mass fraction.' } },
  eva: { name: 'EVA layers', share: '≈ 5–7%', recycle: 'Hard to separate', text: { junior: 'Clear, sticky sheets that glue everything together.', middle: 'Plastic layers that seal the cells so water and air can\'t get in.', senior: 'Ethylene-vinyl acetate encapsulant. Separating it from glass and cells needs heat or chemicals, which makes recycling harder.' } },
  cells: { name: 'Silicon cells', share: '≈ 3–5%', recycle: 'Valuable to recover', text: { junior: 'The blue squares that turn sunlight into electricity!', middle: 'Silicon cells with thin silver lines that collect the electricity. Silver and silicon are valuable to recover.', senior: 'Crystalline silicon wafers with silver and copper contacts. Recovering high-value silver and silicon is key to making recycling pay.' } },
  backsheet: { name: 'Backsheet', share: '≈ 2–3%', recycle: 'Hard to recycle', text: { junior: 'A tough sheet on the back that protects the panel.', middle: 'A plastic sheet that protects the back from weather and electricity leaks.', senior: 'A multi-layer polymer (often with fluoropolymers) providing insulation and weather protection; difficult to recycle.' } },
  jbox: { name: 'Junction box', share: '≈ 1%', recycle: 'Copper is recyclable', text: { junior: 'A little box where the wires come out.', middle: 'Where the cables connect. It holds diodes that protect the panel if part of it is shaded.', senior: 'Contains bypass diodes and copper terminals; cables and copper are recovered in recycling.' } },
}

const STAGES = [
  { emoji: '⛏️', name: 'Mining', text: 'Sand (for silicon and glass), bauxite (aluminium), copper and silver are dug up.' },
  { emoji: '🏭', name: 'Manufacturing', text: 'Most of a panel\'s carbon footprint comes from making it, but it pays this back within a few years of clean power.' },
  { emoji: '🚚', name: 'Transport and installing', text: 'Shipped and fitted on roofs and in solar parks. Uses land and roof space.' },
  { emoji: '☀️', name: '25+ years of use', text: 'Makes clean electricity for decades, slowly losing about 0.5% of its output each year.' },
  { emoji: '♻️', name: 'End of life', text: 'Recycle the glass, aluminium, copper, silicon and silver, or reuse working panels elsewhere. India\'s e-waste rules now cover old solar panels.' },
]

export default function PanelLifecycle({ level }: InteractiveProps) {
  const [spread, setSpread] = useState(0.7)
  const [active, setActive] = useState<Layer>('cells')
  const [stage, setStage] = useState(0)
  const info = INFO[active]

  return (
    <div className="space-y-4">
      <Scene3D
        camera={[7, 7, 9]}
        target={[0, 3, 0]}
        minDistance={6}
        maxDistance={22}
        labels={LAYERS.map((l) => ({ id: `p-${l}`, text: INFO[l].name, pill: true, active: l === active, onClick: () => setActive(l) }))}
      >
        <SolarPanelExploded spread={spread} active={active} onPick={setActive} />
      </Scene3D>

      <div className="card p-5">
        <label className="block">
          <span className="font-bold">🔍 Pull the panel apart: {Math.round(spread * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={spread} onChange={(e) => setSpread(Number(e.target.value))} className="w-full accent-leaf-600" />
        </label>
        <div className="pop mt-3 rounded-xl bg-black/[0.03] p-4" key={active}>
          <div className="font-display text-xl font-bold">{info.name}</div>
          <p className="mt-1">{info.text[level]}</p>
          {level !== 'junior' && (
            <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
              <span className="chip bg-sky-100 py-1">Share of weight: {info.share}</span>
              <span className="chip bg-leaf-100 py-1 text-leaf-700">♻️ {info.recycle}</span>
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">A panel's life story</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {STAGES.map((s, k) => (
            <button key={s.name} onClick={() => setStage(k)} className={`btn border-2 ${k === stage ? 'border-leaf-500 bg-leaf-50' : 'border-black/10 bg-white'}`}>
              {s.emoji} {s.name}
            </button>
          ))}
        </div>
        <p className="pop mt-3 rounded-xl bg-sky-100 p-3 text-lg" key={stage}>{STAGES[stage].emoji} {STAGES[stage].text}</p>
      </div>
      <p className="text-xs text-muted">Material shares are approximate for a typical crystalline-silicon module.</p>
    </div>
  )
}
