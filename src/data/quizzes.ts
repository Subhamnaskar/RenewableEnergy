import { MORE_QUESTIONS } from './questions'
import type { Level, Question } from './types'

/** The first questions for modules 1–7. The larger bank is in questions.ts. */
const CORE: Record<number, Question[]> = {
  1: [
    {
      id: '1-sun',
      type: 'tf',
      emoji: '☀️',
      prompt: 'Sunshine is a renewable energy source.',
      answer: true,
      hint: 'Will the sun run out tomorrow? It shines again every day!',
    },
    {
      id: '1-coal',
      type: 'tf',
      emoji: '🪨',
      prompt: 'Coal is a renewable energy source.',
      answer: false,
      hint: 'Coal took millions of years to form underground. Once we burn it, it is gone.',
    },
    {
      id: '1-sort-wind',
      type: 'mcq',
      emoji: '🌬️',
      prompt: 'Which basket does wind go in?',
      options: ['Renewable', 'Non-renewable'],
      answer: 0,
      hint: 'The wind keeps blowing again and again.',
    },
    {
      id: '1-sort-gas',
      type: 'mcq',
      emoji: '🔥',
      prompt: 'Which basket does natural gas go in?',
      options: ['Renewable', 'Non-renewable'],
      answer: 1,
      hint: 'Natural gas is dug up from deep underground, like coal and oil.',
    },
    {
      id: '1-odd-one',
      type: 'mcq',
      prompt: 'Which one is NOT renewable?',
      options: ['☀️ Sun', '💧 Flowing water', '🛢️ Oil', '🌬️ Wind'],
      answer: 2,
      hint: 'Three of these come back by themselves. One gets used up.',
    },
    {
      id: '1-forms',
      type: 'mcq',
      prompt: 'A ringing school bell gives out which form of energy?',
      options: ['Light', 'Sound', 'Heat'],
      answer: 1,
      hint: 'Close your eyes. How do you know the bell is ringing?',
    },
    {
      id: '1-smoke',
      type: 'tf',
      emoji: '🏭',
      prompt: 'Burning coal makes smoke that dirties the air.',
      answer: true,
      hint: 'Think about what comes out of a chimney.',
    },
    {
      id: '1-solar-smoke',
      type: 'tf',
      emoji: '🔆',
      prompt: 'Solar panels make smoke when they make electricity.',
      answer: false,
      hint: 'Solar panels do not burn anything.',
    },
    {
      id: '1-unit',
      type: 'mcq',
      prompt: 'On an electricity bill, one "unit" means…',
      options: ['1 watt', '1 kilowatt-hour (kWh)', '1 rupee', '1 hour'],
      answer: 1,
      hint: 'A 1 kW heater switched on for one hour uses exactly one unit.',
      levels: ['middle', 'senior'],
    },
    {
      id: '1-heater',
      type: 'mcq',
      prompt: 'A 2 kW heater runs for 3 hours. How many units does it use?',
      options: ['2 units', '3 units', '5 units', '6 units'],
      answer: 3,
      hint: 'Units = kilowatts × hours.',
      levels: ['middle', 'senior'],
    },
    {
      id: '1-co2',
      type: 'mcq',
      prompt: 'A family uses 200 units a month. At about 0.7 kg CO₂ per unit, how much CO₂ is that?',
      options: ['14 kg', '140 kg', '200 kg', '1,400 kg'],
      answer: 1,
      hint: 'Multiply 200 by 0.7.',
      levels: ['senior'],
    },
    {
      id: '1-grid',
      type: 'order',
      prompt: 'Put these in order, from the power station to your home.',
      items: ['Power station', 'Transmission lines', 'Substation', 'Your home'],
      hint: 'Electricity travels a long way on tall towers before it is stepped down near town.',
      levels: ['middle', 'senior'],
    },
  ],
  2: [
    {
      id: '2-inverter',
      type: 'mcq',
      emoji: '🔌',
      prompt: 'In a rooftop system, which part changes the panels\' DC into the AC our homes use?',
      options: ['Net meter', 'Inverter', 'Solar panel', 'Grid'],
      answer: 1,
      hint: 'It "inverts" the current. It sits between the panels and the house.',
    },
    {
      id: '2-netmeter',
      type: 'mcq',
      emoji: '📟',
      prompt: 'Which part keeps track of electricity going to and from the grid?',
      options: ['Inverter', 'Mounting frame', 'Net meter', 'Bulb'],
      answer: 2,
      hint: 'It "meters" what is exchanged: the "net" amount.',
    },
    {
      id: '2-panels',
      type: 'mcq',
      emoji: '🏠',
      prompt: 'Where are the solar panels usually placed on a home?',
      options: ['In the kitchen', 'On the roof, facing the sun', 'Under the ground', 'Inside a cupboard'],
      answer: 1,
      hint: 'Panels need as much sunlight as possible, with no shade.',
    },
    {
      id: '2-order',
      type: 'order',
      prompt: 'Put the steps in order, from sunlight to a lit bulb.',
      items: ['Sunlight hits the solar panel', 'Electrons start to move', 'Current flows through the wires', 'The bulb lights up'],
      hint: 'Start with the sun and end with the light.',
    },
    {
      id: '2-oven-foil',
      type: 'mcq',
      emoji: '🍕',
      prompt: 'Why do we line the solar oven\'s flap with foil?',
      options: ['To make it look shiny', 'To reflect more sunlight into the box', 'To keep ants out', 'To make it lighter'],
      answer: 1,
      hint: 'Shiny surfaces bounce light. Where do we want that light to go?',
    },
    {
      id: '2-oven-wrap',
      type: 'tf',
      prompt: 'The plastic wrap on the solar oven lets sunlight in and helps keep the heat inside.',
      answer: true,
      hint: 'It works like the windows of a car parked in the sun.',
    },
    {
      id: '2-moving',
      type: 'tf',
      emoji: '🔆',
      prompt: 'Solar panels have lots of moving parts, like a fan.',
      answer: false,
      hint: 'Solar cells work quietly. Nothing spins.',
    },
    {
      id: '2-cloud',
      type: 'mcq',
      prompt: 'When do solar panels make the most electricity?',
      options: ['At night', 'On a clear sunny noon', 'During heavy rain', 'At sunrise in fog'],
      answer: 1,
      hint: 'More bright sunlight means more electricity.',
    },
    {
      id: '2-fairtest',
      type: 'mcq',
      prompt: 'In a fair test of two solar ovens, you change the flap angle. What should you keep the same?',
      options: ['Nothing', 'Only the box', 'Everything else: box, foil, wrap, place and time', 'Only the time of day'],
      answer: 2,
      hint: 'A fair test changes only one thing.',
      levels: ['senior'],
    },
    {
      id: '2-size',
      type: 'mcq',
      prompt: 'A home uses 8 units a day. 1 kW of panels makes about 4 units a day. What size system is needed?',
      options: ['1 kW', '2 kW', '4 kW', '8 kW'],
      answer: 1,
      hint: 'Divide the daily units by what 1 kW makes.',
      levels: ['senior'],
    },
    {
      id: '2-graph',
      type: 'mcq',
      prompt: 'You measure the oven every 10 minutes. Which graph best shows how the temperature changes over time?',
      options: ['Pie chart', 'Line graph', 'Pictogram'],
      answer: 1,
      hint: 'Which graph joins measurements over time with a line?',
      levels: ['middle', 'senior'],
    },
  ],
  3: [
    {
      id: '3-gen',
      type: 'mcq',
      emoji: '⚙️',
      prompt: 'Which part of a wind turbine turns spinning into electricity?',
      options: ['Tower', 'Generator', 'Foundation', 'Blades'],
      answer: 1,
      hint: 'It sits inside the nacelle, the box at the top.',
    },
    {
      id: '3-tower',
      type: 'mcq',
      emoji: '🗼',
      prompt: 'Why are wind turbines so tall?',
      options: ['To look nice', 'Wind is stronger higher up', 'To keep birds away', 'So they are easy to repair'],
      answer: 1,
      hint: 'Trees and buildings slow the wind near the ground.',
    },
    {
      id: '3-calm',
      type: 'tf',
      emoji: '🍃',
      prompt: 'On a completely calm day, a wind turbine makes lots of electricity.',
      answer: false,
      hint: 'No wind, no push on the blades.',
    },
    {
      id: '3-offshore',
      type: 'mcq',
      emoji: '🌊',
      prompt: 'Why do people build turbines out at sea?',
      options: ['The wind is stronger and steadier', 'It is cheaper', 'Fish need electricity', 'There is no wind on land'],
      answer: 0,
      hint: 'There are no hills or buildings at sea to block the wind.',
    },
    {
      id: '3-site',
      type: 'mcq',
      emoji: '📍',
      prompt: 'Which is the best place for a wind farm?',
      options: ['A sheltered valley', 'Right next to houses', 'A windy ridge near a power line', 'On a bird migration route'],
      answer: 2,
      hint: 'Think: strong wind, a grid connection, and not bothering people or wildlife.',
    },
    {
      id: '3-community',
      type: 'tf',
      prompt: 'Turbines should be kept a safe distance from homes because of noise and flickering shadows.',
      answer: true,
      hint: 'Remember the neighbour at the village meeting.',
    },
    {
      id: '3-order',
      type: 'order',
      prompt: 'Put the steps in order, from wind to electricity.',
      items: ['Wind pushes the blades', 'The rotor spins the shaft', 'The gearbox speeds it up', 'The generator makes electricity'],
      hint: 'Start with the wind and end with electricity.',
      levels: ['middle', 'senior'],
    },
    {
      id: '3-cube',
      type: 'mcq',
      prompt: 'If wind speed doubles, about how much more power is in the wind?',
      options: ['2 times', '4 times', '8 times', '16 times'],
      answer: 2,
      hint: 'Power goes with the cube of wind speed: 2 × 2 × 2.',
      levels: ['middle', 'senior'],
    },
    {
      id: '3-max',
      type: 'mcq',
      prompt: 'How much could a 2 MW turbine make in a year if it ran at full power every hour?',
      options: ['2,000 MWh', '8,760 MWh', '17,520 MWh', '730 MWh'],
      answer: 2,
      hint: 'Rated power × 8,760 hours.',
      levels: ['middle', 'senior'],
    },
    {
      id: '3-cf',
      type: 'mcq',
      prompt: 'A 1 MW turbine makes 2,628 MWh in a year (8,760 hours). What is its capacity factor?',
      options: ['10%', '30%', '50%', '26%'],
      answer: 1,
      hint: '2,628 ÷ (1 × 8,760), then × 100.',
      levels: ['senior'],
    },
  ],
  4: [
    { id: '4-hydro', type: 'mcq', emoji: '💧', prompt: 'What spins the turbine in a hydro power plant?', options: ['Wind', 'Falling water', 'Steam from coal', 'Sunlight'], answer: 1, hint: 'Think of water rushing down from the dam.' },
    { id: '4-biogas', type: 'mcq', emoji: '🐄', prompt: 'Which of these can go into a biogas plant?', options: ['Plastic bags', 'Cow dung and food scraps', 'Glass bottles', 'Metal cans'], answer: 1, hint: 'Only things that can rot are eaten by the microbes.' },
    { id: '4-slurry', type: 'tf', prompt: 'The leftover slurry from a biogas plant can be used as fertiliser.', answer: true, hint: 'Farmers spread it on their fields.' },
    { id: '4-geo', type: 'mcq', emoji: '🌋', prompt: 'Where does geothermal energy come from?', options: ['The Moon', 'Heat inside the Earth', 'Ocean waves', 'Burning wood'], answer: 1, hint: 'Geo means Earth, thermal means heat.' },
    { id: '4-tide', type: 'mcq', emoji: '🌙', prompt: 'What causes the tides?', options: ['Wind', 'The Moon\'s pull', 'Rain', 'Ships'], answer: 1, hint: 'Something in the night sky pulls the oceans.' },
    { id: '4-match', type: 'mcq', prompt: 'Which place suits geothermal power best?', options: ['A flat desert', 'Hot springs in Ladakh', 'A big city', 'A rice field'], answer: 1, hint: 'Where is hot rock close to the surface?' },
    { id: '4-h2', type: 'mcq', prompt: 'Green hydrogen is made by…', options: ['Burning coal', 'Splitting water using renewable electricity', 'Digging it from mines', 'Burning natural gas'], answer: 1, hint: 'It is "green" because the electricity is clean.', levels: ['middle', 'senior'] },
    { id: '4-pumped', type: 'mcq', prompt: 'In pumped storage, when is water usually pumped uphill?', options: ['When electricity is plentiful, like sunny middays', 'During the evening peak', 'Only during floods', 'Never'], answer: 0, hint: 'Store energy when there is extra, use it when it is scarce.', levels: ['middle', 'senior'] },
    { id: '4-h2-use', type: 'mcq', prompt: 'Which industry is a key user for green hydrogen?', options: ['Making fertiliser and steel', 'Charging phones', 'Lighting homes', 'Cooling fridges'], answer: 0, hint: 'Industries that are hard to run on electricity alone.', levels: ['senior'] },
    { id: '4-geo-temp', type: 'tf', prompt: 'In most places, the rock gets hotter the deeper you drill.', answer: true, hint: 'Remember the drilling game.', levels: ['middle', 'senior'] },
  ],
  5: [
    { id: '5-why', type: 'mcq', emoji: '🌙', prompt: 'Why do we need to store solar energy?', options: ['The sun does not shine at night', 'Panels get bored', 'Batteries are pretty', 'Solar is too strong'], answer: 0, hint: 'What happens every evening?' },
    { id: '5-battery', type: 'mcq', emoji: '🔋', prompt: 'Which of these stores energy?', options: ['A battery', 'A light bulb', 'A fan', 'A window'], answer: 0, hint: 'You charge it and use it later.' },
    { id: '5-micro', type: 'mcq', emoji: '🏘️', prompt: 'A village has solar panels but the lights go out at night. What should it add?', options: ['More fans', 'A battery', 'Bigger windows', 'A taller roof'], answer: 1, hint: 'Store some of the daytime sunshine.' },
    { id: '5-net', type: 'tf', prompt: 'A net meter counts electricity going both to and from the grid.', answer: true, hint: 'Remember the 3D house running through a whole day.' },
    { id: '5-ev', type: 'mcq', emoji: '🚗', prompt: 'When is the best time to charge an electric car with solar power?', options: ['Midday', 'Midnight', 'The evening peak', 'It does not matter'], answer: 0, hint: 'When is the sun highest?' },
    { id: '5-duck', type: 'mcq', prompt: 'In the duck curve, what causes the dip at midday?', options: ['Lots of solar power', 'Everyone is asleep', 'Wind stops', 'Coal plants break'], answer: 0, hint: 'What makes the most power around noon?', levels: ['middle', 'senior'] },
    { id: '5-pumped', type: 'mcq', prompt: 'Which storage is best for huge amounts of energy over many hours, if there are hills?', options: ['Lithium-ion phone battery', 'Pumped hydro', 'A capacitor', 'A torch battery'], answer: 1, hint: 'Water and two reservoirs.', levels: ['middle', 'senior'] },
    { id: '5-island', type: 'mcq', prompt: 'A microgrid running with no connection to the main grid is in…', options: ['Island mode', 'Sleep mode', 'Flight mode', 'Turbo mode'], answer: 0, hint: 'It stands alone, like an island.', levels: ['middle', 'senior'] },
    { id: '5-flow', type: 'mcq', prompt: 'Which battery lets you scale energy and power separately by using bigger tanks?', options: ['Flow battery', 'Lithium-ion', 'Lead-acid', 'Sodium-ion'], answer: 0, hint: 'It stores energy in liquid tanks.', levels: ['senior'] },
  ],
  6: [
    { id: '6-pay', type: 'mcq', emoji: '⏳', prompt: 'Solar costs ₹1,20,000 and saves ₹2,000 a month. How long to pay back?', options: ['6 months', '2 years', '5 years', '10 years'], answer: 2, hint: '₹2,000 × 12 = ₹24,000 a year. How many years make ₹1,20,000?' },
    { id: '6-free', type: 'tf', emoji: '☀️', prompt: 'Once solar panels are installed, the sunshine they use is free.', answer: true, hint: 'Nobody sends a bill for sunlight!' },
    { id: '6-subsidy', type: 'mcq', emoji: '🏠', prompt: 'What is a subsidy?', options: ['Money the government gives to help pay', 'A kind of solar panel', 'A tax you must pay', 'A loan you repay'], answer: 0, hint: 'PM Surya Ghar gives one for home solar.' },
    { id: '6-capex', type: 'mcq', prompt: 'Which is CAPEX?', options: ['Buying and installing the panels', 'Cleaning the panels each month', 'Insurance each year', 'Repairs'], answer: 0, hint: 'CAPEX is the up-front cost.' },
    { id: '6-resco', type: 'mcq', emoji: '🏭', prompt: 'A factory wants solar with no up-front cost. Which model fits?', options: ['Pay cash', 'RESCO / PPA', 'Buy shares', 'Wait 10 years'], answer: 1, hint: 'A developer pays and owns the system.' },
    { id: '6-lcoe', type: 'mcq', prompt: 'LCOE means…', options: ['Lifetime cost divided by lifetime energy', 'The price of one panel', 'The monthly bill', 'The government tax'], answer: 0, hint: 'Levelised cost of energy: cost per unit over the whole life.', levels: ['middle', 'senior'] },
    { id: '6-loan', type: 'mcq', prompt: 'With a solar loan, who owns the system?', options: ['The bank, forever', 'The customer', 'The government', 'The installer'], answer: 1, hint: 'The bank lends money; the customer repays and owns it.', levels: ['middle', 'senior'] },
    { id: '6-discount', type: 'tf', prompt: 'A higher discount rate makes projects with big up-front costs, like solar, look more expensive.', answer: true, hint: 'Future savings count for less when the discount rate is high.', levels: ['senior'] },
  ],
  7: [
    { id: '7-recycle', type: 'mcq', emoji: '♻️', prompt: 'What should happen to old solar panels?', options: ['Throw them in a river', 'Recycle the glass, metal and silicon', 'Burn them', 'Bury them in a field'], answer: 1, hint: 'Most of a panel can be recycled.' },
    { id: '7-glass', type: 'mcq', prompt: 'Most of a solar panel\'s weight is…', options: ['Glass', 'Gold', 'Plastic', 'Wood'], answer: 0, hint: 'Remember the 3D exploded panel.' },
    { id: '7-job', type: 'mcq', emoji: '🔧', prompt: 'Who fits solar panels on roofs?', options: ['A solar PV installer', 'A pilot', 'A chef', 'A dentist'], answer: 0, hint: 'PV means photovoltaic.' },
    { id: '7-netzero', type: 'mcq', emoji: '🎯', prompt: 'By which year has India pledged to reach net zero?', options: ['2030', '2050', '2070', '2100'], answer: 2, hint: 'It was announced at COP26 in 2021.' },
    { id: '7-life', type: 'tf', prompt: 'Solar panels usually work for 25 years or more.', answer: true, hint: 'Remember the panel\'s life story.' },
    { id: '7-rec', type: 'mcq', prompt: 'A renewable energy certificate (REC) is proof that…', options: ['1 MWh of renewable power was generated', 'A factory is closed', 'A panel was recycled', 'A bill was paid'], answer: 0, hint: 'It is traded by buyers who cannot generate their own green power.', levels: ['middle', 'senior'] },
    { id: '7-esg', type: 'mcq', prompt: 'What does the E in ESG stand for?', options: ['Energy', 'Environmental', 'Electric', 'Efficient'], answer: 1, hint: 'Environmental, social and governance.', levels: ['middle', 'senior'] },
    { id: '7-eva', type: 'mcq', prompt: 'Which part of a solar panel makes recycling harder?', options: ['The aluminium frame', 'The EVA glue layers', 'The glass', 'The copper wires'], answer: 1, hint: 'It sticks everything together.', levels: ['senior'] },
  ],
}

export const QUIZ_LENGTH = 5

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export { shuffle }

export const BANKS: Record<number, Question[]> = Object.fromEntries(
  Object.entries(CORE).map(([m, list]) => [m, [...list, ...(MORE_QUESTIONS[Number(m)] ?? [])]]),
)

export function hasQuiz(moduleId: number) {
  return (BANKS[moduleId]?.length ?? 0) > 0
}

/** Mix the answers so the right one isn't always in the same place. */
function mixOptions(q: Question): Question {
  if (q.type !== 'mcq') return q
  const options = shuffle(q.options)
  return { ...q, options, answer: options.indexOf(q.options[q.answer]) }
}

/** When each question was last shown since the page was opened, so "Try again" brings new ones first. */
const seen = new Map<string, number>()
let turn = 0

/** Pick `count` questions for this level: mostly ones written for it, the rest from those everyone gets. */
function choose(moduleId: number, level: Level, count: number): Question[] {
  const bank = BANKS[moduleId] ?? []
  const own = shuffle(bank.filter((q) => q.levels?.includes(level)))
  const everyone = shuffle(bank.filter((q) => !q.levels))
  const ownFresh = own.filter((q) => !seen.has(q.id))
  const everyoneFresh = everyone.filter((q) => !seen.has(q.id))
  // Everything was shown already? Start again with the ones shown longest ago.
  const shownBefore = [...own, ...everyone].filter((q) => seen.has(q.id)).sort((a, b) => seen.get(a.id)! - seen.get(b.id)!)
  const ownCount = Math.ceil(count * 0.7)
  const order = [...ownFresh.slice(0, ownCount), ...everyoneFresh, ...ownFresh.slice(ownCount), ...shownBefore]
  const picked = order.slice(0, count)
  return shuffle(picked).map(mixOptions)
}

/** Draw a randomized quiz for this level from the module's bank. */
export function drawQuiz(moduleId: number, level: Level): Question[] {
  const quiz = choose(moduleId, level, QUIZ_LENGTH)
  turn++
  quiz.forEach((q) => seen.set(q.id, turn))
  return quiz
}

export const FINAL_EXAM_ID = 99
export const FINAL_LENGTH = 40

/** Draw the final exam: questions spread evenly across every module that has a quiz. */
export function drawFinal(level: Level): (Question & { moduleId: number })[] {
  const ids = Object.keys(BANKS).map(Number)
  const each = Math.ceil(FINAL_LENGTH / ids.length)
  const pools = ids.map((id) => choose(id, level, each).map((q) => ({ ...q, moduleId: id })))
  const rounds = Array.from({ length: each }, (_, k) => pools.flatMap((pool) => pool[k] ?? []))
  return shuffle(rounds.flat().slice(0, FINAL_LENGTH))
}
