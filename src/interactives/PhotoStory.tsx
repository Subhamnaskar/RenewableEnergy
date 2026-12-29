import { useState } from 'react'
import type { InteractiveProps } from '../pages/LessonPage'
import type { Level } from '../data/types'

const SLIDES: { scene: string; title: string; bg: string; text: Record<Level, string> }[] = [
  {
    scene: '🏠☀️',
    title: 'At home',
    bg: 'from-sun-100 to-sky-100',
    text: {
      junior: 'Riya\'s family put solar panels on their roof. Now the sun helps run their fans and lights!',
      middle: 'Rooftop panels power fans, lights and the fridge during the day. Extra power goes to the grid, lowering the family\'s bill.',
      senior: 'A 3 kW rooftop system can cover most of a typical home\'s daytime demand. Government schemes such as PM Surya Ghar give subsidies for home rooftop solar.',
    },
  },
  {
    scene: '🚿🌞',
    title: 'Hot water from the sun',
    bg: 'from-orange-100 to-sun-100',
    text: {
      junior: 'A solar water heater uses the sun\'s heat to warm water for a bath. No electricity needed!',
      middle: 'Solar water heaters have dark tubes that soak up heat. They use the sun\'s heat directly, not its light.',
      senior: 'Evacuated-tube collectors trap heat in a vacuum. Solar thermal heating can be more efficient than making electricity first and then heating water with it.',
    },
  },
  {
    scene: '🏫🔆',
    title: 'At school',
    bg: 'from-leaf-100 to-sky-100',
    text: {
      junior: 'Many schools have panels on the roof. They power the classroom lights and computers.',
      middle: 'Schools use electricity mostly in the daytime, when the sun is shining. That makes them a perfect match for solar.',
      senior: 'School demand peaks in daylight hours, which matches solar output closely. Less surplus is exported, so more of the solar power saves money directly.',
    },
  },
  {
    scene: '🌾💧',
    title: 'On the farm',
    bg: 'from-lime-100 to-leaf-100',
    text: {
      junior: 'Farmer Raju uses a solar pump to water his fields. No smoky diesel pump any more!',
      middle: 'Solar pumps lift water from wells for crops. Farmers save money on diesel, and the air stays clean.',
      senior: 'Solar irrigation pumps replace diesel pumps and cut fuel costs. Schemes like PM-KUSUM help farmers install pumps and even sell surplus power.',
    },
  },
  {
    scene: '🍲☀️',
    title: 'Cooking with the sun',
    bg: 'from-sun-100 to-orange-100',
    text: {
      junior: 'A solar cooker uses shiny mirrors to catch sunlight and cook rice and dal!',
      middle: 'Solar cookers use reflectors to focus sunlight. Some temples and hostels cook for thousands of people with solar steam.',
      senior: 'Concentrating solar cookers focus sunlight with reflectors to generate steam. Large community kitchens in India have used solar steam systems to cook at scale.',
    },
  },
  {
    scene: '🏜️🔆🔆🔆',
    title: 'Giant solar parks',
    bg: 'from-amber-100 to-sun-100',
    text: {
      junior: 'In sunny deserts, there are fields full of panels as far as you can see!',
      middle: 'Solar parks cover huge areas of sunny land and send power to cities through the grid. Rajasthan and Gujarat have some of the biggest.',
      senior: 'Utility-scale solar parks run to thousands of megawatts. The Bhadla Solar Park in Rajasthan is one of the largest in the world.',
    },
  },
]

export default function PhotoStory({ level }: InteractiveProps) {
  const [i, setI] = useState(0)
  const s = SLIDES[i]
  return (
    <div className="space-y-4">
      <div className={`card pop overflow-hidden bg-gradient-to-br ${s.bg} p-0`} key={i}>
        <div className="grid min-h-56 place-items-center text-8xl tracking-widest">{s.scene}</div>
        <div className="bg-white/80 p-5">
          <div className="text-sm font-bold text-muted">
            {i + 1} / {SLIDES.length}
          </div>
          <h2 className="text-2xl font-bold">{s.title}</h2>
          <p className="mt-1 text-lg">{s.text[level]}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
        <div className="flex gap-1.5">
          {SLIDES.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-3 w-3 rounded-full ${k === i ? 'bg-leaf-600' : 'bg-black/15'}`} />
          ))}
        </div>
        <button className="btn-sun" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next →</button>
      </div>
    </div>
  )
}
