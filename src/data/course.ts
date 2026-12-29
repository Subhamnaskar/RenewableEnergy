import type { Module } from './types'

/** The app's name and tagline. index.html has its own copy for the browser tab. */
export const APP = {
  name: 'RENEW ECO LAB',
  tagline: 'Powering Young Minds for a Sustainable Future',
}

export const COURSE = {
  title: 'Renewable Energy for Young Explorers',
  overview:
    'A self-paced, activity-based course for students from Class 1 to Class 10. Find out where clean energy comes from, build simple models and finish with a project of your own.',
  outcomes: [
    'I can name the main sources of renewable energy and explain how each works',
    'I can build a simple model that shows one of them',
    'I can find ways to save energy at home and at school',
    'I can explain why clean energy matters for people and the planet',
    'I can plan and present a green project',
  ],
  safety:
    'Every experiment uses sunlight, water, paper and simple household items, and is done with an adult nearby. No activity uses mains electricity.',
}

export const MODULES: Module[] = [
  {
    id: 1,
    title: 'Energy all around us',
    emoji: '⚡',
    color: '#f59e0b',
    summary:
      'Everything that moves, lights up or heats up uses energy. Find out where energy comes from and why we need cleaner sources.',
    outcomes: {
      junior: [
        'I can name forms of energy: light, heat, motion, sound and electricity',
        'I can sort energy sources into renewable (sun, wind, water) and non-renewable (coal, oil, gas)',
        'I can explain how burning coal, oil and gas affects the air and the climate',
      ],
      middle: [
        'I can name forms of energy: light, heat, motion, sound and electricity',
        'I can sort energy sources into renewable (sun, wind, water) and non-renewable (coal, oil, gas)',
        'I can read the "units" on an electricity bill',
        'I can explain how burning coal, oil and gas affects the air and the climate',
      ],
    },
    funFact:
      'In about one hour, the sunlight that reaches Earth carries roughly as much energy as people use in a whole year.',
    quizInfo:
      '5 questions on forms of energy, renewable or not, saving electricity and the climate. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      {
        id: '1.1',
        title: 'What is energy?',
        format: 'Story',
        minutes: 5,
        kind: 'story-energy',
        intro: {
          junior: 'Energy makes things happen. Tap each card to see where you can find it!',
          middle: 'Energy is the ability to make things happen. It comes in different forms and can change from one form to another.',
          senior: 'Energy is the capacity to do work. It is never created or destroyed, only converted from one form to another.',
        },
      },
      {
        id: '1.2',
        title: 'Renewable or not?',
        format: 'Sorting game',
        minutes: 10,
        kind: 'sorting-game',
        intro: {
          junior: 'Renewable energy never runs out, like sunshine and wind. Help sort each one into the right basket!',
          middle: 'Renewable sources refill naturally. Non-renewable sources took millions of years to form and will run out.',
        },
      },
      {
        id: '1.3',
        title: 'From power station to plug',
        format: 'Animated diagram',
        minutes: 8,
        kind: 'power-to-plug',
        intro: 'How does electricity travel from a power station all the way to the plug in your wall? Follow it step by step.',
      },
      {
        id: '1.4',
        title: 'Clean air and a cooler planet',
        format: 'Animated story',
        minutes: 8,
        kind: 'video',
        scenes: {
          junior: ['smoke', 'blanket', 'renewables', 'switchoff'],
          middle: ['smoke', 'blanket', 'effects', 'renewables'],
          senior: ['smoke', 'blanket', 'effects', 'renewables', 'lifecycle'],
        },
        points: {
          junior: [
            'Burning coal, oil and gas makes smoke that dirties the air we breathe.',
            'It also makes an invisible gas that acts like a blanket around Earth and warms it up.',
            'Sun, wind and water make electricity without smoke.',
            'Switching things off when we are not using them helps too!',
          ],
          middle: [
            'Burning fossil fuels releases smoke and tiny particles that harm our lungs.',
            'It also releases carbon dioxide (CO₂), a greenhouse gas that traps heat in the atmosphere.',
            'More trapped heat means hotter summers, changing rain patterns and melting glaciers.',
            'Solar, wind and hydro power make electricity without burning anything.',
          ],
          senior: [
            'Combustion of coal, oil and gas releases CO₂ plus pollutants such as particulate matter (PM2.5), sulphur dioxide and nitrogen oxides.',
            'CO₂ and other greenhouse gases trap outgoing heat, raising the average temperature of the planet.',
            'Effects include heatwaves, shifting monsoons, sea-level rise and glacier loss.',
            'Renewables have no fuel combustion, so their operating emissions are close to zero.',
            'Their lifecycle emissions (making the panels and turbines) are far lower than those of fossil power.',
          ],
        },
      },
      {
        id: '1.5',
        title: "India's energy mix and targets, in simple words",
        format: 'Interactive chart',
        minutes: 10,
        kind: 'energy-mix',
        intro: {
          junior: 'Where does India get its electricity? Each colour is a different source.',
          middle: 'This chart shows the share of each source in India\'s power-plant capacity. Tap a slice to learn more.',
          senior: 'Compare the share of installed capacity with the share of electricity actually generated. Why are they different?',
        },
      },
      {
        id: '1.6',
        title: 'Home energy detective',
        format: 'Activity',
        minutes: 20,
        kind: 'energy-detective',
        intro: 'Find the things at home or school that use energy, then find out how much.',
      },
    ],
  },
  {
    id: 2,
    title: 'Solar energy',
    emoji: '☀️',
    color: '#fbbf24',
    summary:
      'The sun is a giant power station that never runs out. Learn how sunlight can warm water, cook food and make electricity.',
    outcomes: {
      junior: [
        'I can explain how a solar cell turns sunlight into electricity',
        'I can name the parts of a rooftop solar system',
        'I can build a solar oven and explain why it gets hot',
      ],
      senior: [
        'I can explain how a solar cell turns sunlight into electricity',
        'I can name the parts of a rooftop solar system',
        'I can build a solar oven and explain why it gets hot',
        'I can work out roughly how big a system a small home needs',
      ],
    },
    funFact: 'Solar cells have no moving parts, which is why panels can work quietly for many years.',
    quizInfo:
      '5 questions on sunlight, solar cells, rooftop systems and the solar oven. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      {
        id: '2.1',
        title: 'The sun: light and heat',
        format: 'Animated story',
        minutes: 5,
        kind: 'video',
        scenes: {
          junior: ['sun', 'lightheat', 'plant', 'safety'],
          middle: ['sun', 'lightheat', 'capture', 'darkshiny'],
          senior: ['fusion', 'spectrum', 'thermalpv', 'angle'],
        },
        points: {
          junior: [
            'The sun is a huge, hot ball of glowing gas.',
            'It gives us light so we can see, and heat so we stay warm.',
            'Plants use sunlight to make their food.',
            'Never look straight at the sun, even with sunglasses!',
          ],
          middle: [
            'The sun is a star about 150 million km away. Its light takes about 8 minutes to reach us.',
            'Sunlight carries energy as light and as heat (infrared).',
            'Plants capture it through photosynthesis; we can capture it with solar panels and solar heaters.',
            'Dark surfaces absorb more sunlight and get hotter; shiny surfaces reflect it.',
          ],
          senior: [
            'The sun releases energy through nuclear fusion, joining hydrogen into helium.',
            'Its radiation includes visible light, infrared (heat) and ultraviolet.',
            'Solar thermal systems use the heat; photovoltaic (PV) cells use the light directly.',
            'The energy reaching a surface depends on the angle of the sun, clouds, dust and time of year.',
          ],
        },
      },
      {
        id: '2.2',
        title: 'How a solar cell works',
        format: 'Animation',
        minutes: 8,
        kind: 'solar-cell',
        intro: {
          junior: 'When sunlight shines on a solar cell, it pushes tiny particles called electrons. Moving electrons are electricity! Slide the sun to make it brighter.',
          middle: 'A solar cell is made of silicon. Light knocks electrons loose, and the cell pushes them around a circuit as an electric current.',
          senior: 'Photons with enough energy free electrons in the silicon. The electric field at the p-n junction separates them, driving a direct current (DC) through the external circuit.',
        },
      },
      {
        id: '2.3',
        title: 'Parts of a rooftop system',
        format: 'Interactive diagram',
        minutes: 8,
        kind: 'rooftop-diagram',
        intro:
          'Power flows from the panels through the inverter to the building, and the net meter tracks what is exchanged with the grid. Tap each part to explore.',
      },
      {
        id: '2.4',
        title: 'Solar at home, school and farm',
        format: 'Photo story',
        minutes: 6,
        kind: 'photo-story',
      },
      {
        id: '2.5',
        title: 'Where does solar work best?',
        format: 'Map game',
        minutes: 8,
        kind: 'solar-map',
        intro: 'Pick the place that gets more sunshine for solar panels. Watch out for clouds and rain!',
      },
      {
        id: '2.6',
        title: 'Build a solar oven',
        format: 'Activity',
        minutes: 30,
        kind: 'solar-oven',
        intro:
          'An adult helps with cutting and with anything hot. Cut a flap in a pizza-box lid, line the flap with foil, cover the opening with clear plastic wrap, and set the box in direct sunlight on a clear day.',
      },
    ],
  },
  {
    id: 3,
    title: 'Wind energy',
    emoji: '🌬️',
    color: '#2f8fe0',
    summary: 'How turbines turn moving air into electricity, and how to choose a good windy place for them.',
    outcomes: {
      junior: [
        'I can name the parts of a wind turbine',
        'I can explain why turbines spin faster when it is windier',
        'I can pick a good, windy place for a turbine',
        'I can say why some people worry about turbines, and how to help',
      ],
      middle: [
        'I can describe the main parts of a wind turbine and how they work together',
        'I can compare onshore, offshore and small wind',
        'I can explain the cubic law: more wind means much more power',
        'I can use capacity factor to compare two sites',
        'I can list the environmental and community issues a developer must address',
      ],
    },
    funFact: 'A single blade on a big modern turbine can be longer than a football field is wide, and its tip can move at over 250 km/h.',
    quizInfo: '5 questions on turbine parts, the cubic law, choosing a site and capacity factor. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      {
        id: '3.1',
        title: 'How a turbine works',
        format: '3D model',
        minutes: 8,
        kind: 'turbine-3d',
        intro: {
          junior: 'Spin around this giant turbine in 3D! Tap the numbers to learn each part, and slide the wind to make it turn.',
          middle: 'Explore a 3D wind turbine. Tap each part, change the wind speed, and use X-ray to see the gearbox and generator inside.',
          senior: 'Explore the turbine anatomy in 3D. Watch how the rotor responds to wind speed between cut-in (3 m/s), rated (12 m/s) and cut-out (25 m/s).',
        },
      },
      {
        id: '3.2',
        title: 'Onshore, offshore and small wind',
        format: '3D scene',
        minutes: 10,
        kind: 'wind-types',
        intro: 'Turbines come in different sizes and live in different places. Tap each one in the 3D scene to compare.',
      },
      {
        id: '3.3',
        title: 'Measuring the wind',
        format: '3D model + chart',
        minutes: 10,
        kind: 'wind-measure',
        intro: {
          junior: 'How do we know how windy it is? Meet the anemometer, a wind-speed meter with spinning cups!',
          middle: 'Before building a turbine, engineers measure the wind. Slide the wind speed and watch what happens to the power.',
        },
      },
      {
        id: '3.4',
        title: 'Choosing a site',
        format: '3D map game',
        minutes: 12,
        kind: 'wind-site',
        intro: {
          junior: 'You are the wind farm builder! Look at five places on the 3D map and pick the best one for turbines.',
          middle: 'Inspect five possible sites on the 3D landscape. Weigh up wind, grid connection, neighbours and nature, then build your wind farm.',
        },
      },
      {
        id: '3.5',
        title: 'Environment and communities',
        format: 'Role play + vote',
        minutes: 10,
        kind: 'wind-community',
      },
      {
        id: '3.6',
        title: 'Capacity factor activity',
        format: 'Worksheet',
        minutes: 20,
        kind: 'capacity-factor',
        intro: {
          junior: 'Which place gets more windy days? Count them to find out!',
          middle: 'Calculate how hard two turbines really work over a year, then compare the sites.',
        },
      },
      {
        id: '3.7',
        title: 'From turbine to grid',
        format: '3D model',
        minutes: 8,
        kind: 'wind-plant-3d',
        bonus: true,
        intro: {
          junior: 'Where does the electricity go after the turbine? Follow the glowing dots and tap the numbers to find out!',
          middle: 'Follow the electricity from the turbine, through a substation, to the power lines. Tap each stop to see what it does.',
          senior: 'Trace the power from turbine to transmission line, and see why the voltage is raised before it travels a long way.',
        },
      },
    ],
  },
  {
    id: 4,
    title: 'Hydro, biomass and more',
    emoji: '💧',
    color: '#0ea5a4',
    summary: 'Beyond sun and wind: water power, energy from waste, heat from the ground, green hydrogen and the tides.',
    outcomes: {
      junior: [
        'I can explain how falling water makes electricity',
        'I can say which waste can be turned into biogas',
        'I can name energy from hot rocks, hydrogen and the tides',
        'I can match each energy source to a place where it works',
      ],
      middle: [
        'I can explain how hydro, biomass, geothermal and marine energy generate power',
        'I can describe how pumped storage acts like a giant water battery',
        'I can outline how green hydrogen is made and where it is used',
        'I can match each technology to places where it is practical',
      ],
    },
    funFact: 'Hydropower is one of the oldest ways of using energy: water wheels were grinding grain more than 2,000 years ago.',
    quizInfo: '5 questions, including matching each technology to the right place. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      {
        id: '4.1',
        title: 'Large hydro, small hydro and pumped storage',
        format: '3D model',
        minutes: 12,
        kind: 'hydro-3d',
        intro: {
          junior: 'Explore a 3D dam! Open the gate and watch the water rush down to make electricity.',
          middle: 'Explore a 3D hydro plant. Make electricity, then switch to pump mode to store energy by pushing water back uphill.',
          senior: 'Operate a pumped-storage plant in 3D. Watch how head and flow set the output, and how the reservoir acts as storage.',
        },
      },
      {
        id: '4.2',
        title: 'Biomass, biogas and waste-to-energy',
        format: 'Interactive simulation',
        minutes: 12,
        kind: 'biogas',
        intro: 'Feed a biogas plant with the right kind of waste, then use the gas to cook a meal.',
      },
      {
        id: '4.3',
        title: 'Geothermal basics',
        format: 'Drilling game',
        minutes: 8,
        kind: 'geothermal',
        intro: {
          junior: 'Deep under the ground, rocks are hot! Drill down and find out if it is hot enough to make electricity.',
          middle: 'Drill into the Earth and measure the temperature. Compare a place near hot springs with an ordinary place.',
        },
      },
      {
        id: '4.4',
        title: 'Green hydrogen',
        format: 'Animation',
        minutes: 10,
        kind: 'hydrogen',
        intro: {
          junior: 'Use sunshine to split water into two gases. One of them, hydrogen, is a clean fuel!',
          middle: 'Electrolysis uses electricity to split water into hydrogen and oxygen. With solar or wind power, the hydrogen is "green".',
        },
      },
      {
        id: '4.5',
        title: 'Tidal and wave energy',
        format: 'Animation',
        minutes: 8,
        kind: 'tidal',
        intro: 'The sea rises and falls twice a day. Play the tides and watch water rush through a turbine.',
      },
      {
        id: '4.6',
        title: 'Geography matching activity',
        format: 'Matching game',
        minutes: 15,
        kind: 'geo-match',
      },
    ],
  },
  {
    id: 5,
    title: 'Storing energy and the grid',
    emoji: '🔋',
    color: '#8b5cf6',
    summary: 'The sun sets and the wind drops. Batteries, smart grids and electric vehicles help keep the lights on.',
    outcomes: {
      junior: [
        'I can explain why we need to store energy for later',
        'I can name different ways to store energy',
        'I can explain how a village can have its own mini power system',
      ],
      middle: [
        'I can explain intermittency and why it creates a need for storage',
        'I can compare the main storage technologies',
        'I can describe how net metering, smart grids and microgrids work',
        'I can explain how electric vehicles can support the grid',
        'I can read a duck curve',
      ],
    },
    funFact: 'An electric car battery stores enough energy to run a typical Indian home for several days.',
    quizInfo: '5 scenario questions, such as choosing storage for a village microgrid. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      { id: '5.1', title: 'Why intermittency matters', format: 'Interactive chart', minutes: 8, kind: 'intermittency', intro: 'Watch solar and wind try to keep up with a town\'s needs. What happens on a cloudy or calm day?' },
      { id: '5.2', title: 'Battery technologies', format: 'Comparison + game', minutes: 12, kind: 'battery-chooser' },
      {
        id: '5.3',
        title: 'Smart grids and net metering',
        format: '3D simulation',
        minutes: 10,
        kind: 'net-meter-3d',
        intro: 'Run a whole day at a solar home in 3D and watch the net meter count units going in and out.',
      },
      {
        id: '5.4',
        title: 'Microgrids',
        format: '3D simulation',
        minutes: 10,
        kind: 'microgrid-3d',
        intro: {
          junior: 'Power a whole village in 3D! Add solar panels and a big battery, and keep the lights on all night.',
          middle: 'Design a village microgrid in 3D. Size the solar and battery, then try island mode with no main grid.',
        },
      },
      { id: '5.5', title: 'EV charging and vehicle-to-grid', format: 'Interactive', minutes: 8, kind: 'ev-charging' },
      { id: '5.6', title: 'Duck-curve explainer', format: 'Interactive chart', minutes: 15, kind: 'duck-curve', intro: 'Move the solar slider and watch the duck appear!' },
    ],
  },
  {
    id: 6,
    title: 'Money and energy',
    emoji: '💰',
    color: '#16a34a',
    summary: 'What does clean energy cost, and how long until it pays for itself?',
    outcomes: {
      junior: [
        'I can explain that solar costs money at first but saves money every month',
        'I can work out how long it takes to pay back',
        'I can name ways families get help to pay for solar',
      ],
      middle: [
        'I can explain LCOE and use it to compare technologies fairly',
        'I can tell CAPEX from OPEX and calculate simple payback',
        'I can compare financing models for rooftop and commercial projects',
        'I can identify subsidies that apply to a project',
      ],
    },
    funFact: 'Solar power has become several times cheaper over the last 15 years. In many places it is now the cheapest new electricity ever built.',
    quizInfo: '5 questions on costs, payback and financing. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      { id: '6.1', title: 'What LCOE means', format: 'Interactive', minutes: 10, kind: 'lcoe' },
      { id: '6.2', title: 'CAPEX, OPEX, payback and ROI', format: 'Worked example', minutes: 12, kind: 'payback' },
      { id: '6.3', title: 'Financing models', format: 'Comparison + game', minutes: 12, kind: 'financing' },
      { id: '6.4', title: 'Subsidies and incentives', format: 'Calculator', minutes: 8, kind: 'subsidies' },
      { id: '6.5', title: 'Payback calculator', format: 'Calculator', minutes: 25, kind: 'payback', intro: 'Use your own family\'s numbers, then download your workings.' },
      { id: '6.6', title: 'Commercial rooftop case study', format: 'Case study', minutes: 15, kind: 'case-study' },
    ],
  },
  {
    id: 7,
    title: 'Rules, planet and careers',
    emoji: '🌍',
    color: '#0891b2',
    summary: 'Policies that support clean energy, what happens to old panels, and green jobs of the future.',
    outcomes: {
      junior: [
        'I can say how governments help clean energy grow',
        'I can explain what happens to old solar panels',
        'I can name green jobs I might like',
        'I can share my opinion and listen to others',
      ],
      middle: [
        'I can outline the national policies that support renewables',
        'I can explain RECs, carbon markets and ESG reporting',
        'I can assess the lifecycle impacts of solar panels, including recycling',
        'I can identify career paths and the skills they need',
      ],
    },
    funFact: 'More than 80% of a solar panel\'s weight is glass and aluminium, both of which can be recycled.',
    quizInfo: '5 questions on policy, carbon markets and recycling. New questions each time, with friendly hints.',
    ready: true,
    lessons: [
      { id: '7.1', title: 'Policy frameworks', format: 'Timeline', minutes: 12, kind: 'policy-timeline' },
      { id: '7.2', title: 'RECs, carbon markets and ESG', format: 'Game', minutes: 12, kind: 'carbon-market' },
      {
        id: '7.3',
        title: 'Lifecycle impacts and recycling',
        format: '3D model',
        minutes: 10,
        kind: 'panel-lifecycle-3d',
        intro: 'Pull a solar panel apart in 3D to see what it is made of, then follow its life from mine to recycling.',
      },
      { id: '7.4', title: 'Careers and skills', format: 'Career finder', minutes: 8, kind: 'careers' },
      { id: '7.5', title: 'Should rooftop solar be mandatory?', format: 'Forum', minutes: 20, kind: 'forum' },
    ],
  },
  {
    id: 8,
    title: 'My green project',
    emoji: '🏆',
    color: '#e11d48',
    summary: 'Plan a solar setup for a home or school, a clean-energy plan for a village, or compare technologies, then present it.',
    outcomes: {
      junior: ['I can plan and present a green project'],
      middle: [
        'I can choose a project and agree its scope',
        'I can collect real data about a site',
        'I can do and check the calculations',
        'I can write a clear report with a recommendation',
      ],
    },
    funFact: 'Many of India\'s rooftop solar companies were started by young engineers who began with a project just like this one.',
    quizInfo: 'Graded on technical accuracy (30%), calculations (30%), feasibility (25%) and clarity (15%).',
    ready: true,
    lessons: [
      { id: '8.1', title: 'Choose your project and site', format: 'Proposal', minutes: 30, kind: 'capstone' },
      { id: '8.2', title: 'Gather your data', format: 'Data sheet', minutes: 60, kind: 'capstone' },
      { id: '8.3', title: 'Do the calculations', format: 'Calculator pack', minutes: 60, kind: 'capstone' },
      { id: '8.4', title: 'Write up and present', format: 'Report', minutes: 90, kind: 'capstone' },
    ],
  },
]

export function getModule(id: number) {
  return MODULES.find((m) => m.id === id)
}
