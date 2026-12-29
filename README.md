# Renewable Energy for Young Explorers (LMS)

Interactive learning site for Classes 1–10, built from the course content document.

## Run it

```
npm install
npm run dev      # open http://localhost:5173
npm run build    # production build in dist/
```

## Where things live

| Path | What it holds |
|---|---|
| `src/data/course.ts` | All 8 modules, lessons, outcomes and level-specific text |
| `src/data/quizzes.ts` | Quiz question banks (5 questions drawn at random per attempt, 70% to pass) |
| `src/interactives/` | One component per interactive lesson (sorting game, solar oven, wind site game…) |
| `src/three/` | 3D models built in code with Three.js: `WindTurbine`, `SolarHouse`, the home-page `EnergyIsland`, and the shared `Scene3D` viewer |
| `src/pages/` | Home/onboarding, course dashboard, module page, lesson player, quiz, profile |
| `src/lib/progress.tsx` | Progress, unlocking and badges (saved in the browser for now) |

## Status

- All 8 modules are interactive, with Junior / Middle / Senior versions, and Modules 1–7 have quiz banks (5 random questions per attempt, 70% to pass).
- 3D lessons (React Three Fiber, models built in code except 3.7, which loads `public/models/wind-power-plant.glb`): 2.3 rooftop solar house, 3.1 wind turbine, 3.2 wind types, 3.3 anemometer, 3.4 site-choice landscape, 3.7 turbine to substation (bonus), 4.1 hydro dam with pumped storage, 5.3 net metering over a day, 5.4 village microgrid, 7.3 exploded solar panel. The home page has a rotating 3D island.
- Assessment: final exam (40 questions across all modules), weighted score (quizzes 30%, activities 20%, capstone 30%, final 20%), printable certificate at 70%.
- Module 8 capstone: guided proposal, data sheet, calculator pack, printable report, peer checklist and self-graded rubric.
- Glossary of 75 terms at `/glossary`.
- Lessons load on demand; devices without WebGL get 2D fallbacks for the rooftop lesson and a message elsewhere.
- Teachers can unlock every module via **Profile → Preview mode**.
- Lessons marked `bonus: true` in `course.ts` don't count towards unlocking, progress or the final score.
- To add a real video, set `videoUrl` on a lesson in `course.ts`.

## Before using with students

- Kid-level text for Modules 3–8 was written from the course document and needs review by the course author.
- India figures (energy mix, PM Surya Ghar subsidy, costs, tariffs) are rounded teaching numbers; check them against CEA, MNRE and the PM Surya Ghar portal.
- Progress, forum posts and capstone work are saved in the browser only. Accounts, a shared class forum and teacher grading need a backend (planned: Firebase).
