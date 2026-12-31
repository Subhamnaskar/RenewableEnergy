# RENEW ECO LAB

*Powering Young Minds for a Sustainable Future*

The course inside is "Renewable Energy for Young Explorers".

Interactive learning site for Classes 1–10, built from the course content document.

## Run it

```
npm install
npm run dev      # open http://localhost:5173
npm run dev:api  # second terminal: accounts server and local database
npm run build    # production build in dist/
```

For accounts on your PC, first copy `dev.vars.example` to `.dev.vars` and fill it in.

## Accounts

- **Teachers** need the `TEACHER_CODE` to sign up. They create classes, see progress, mark projects, moderate the forum and reset PINs.
- **Students** join with a class code, a nickname and a 6-number PIN. No email or phone number is collected.
- **The admin** is one separate account that signs in at `/admin/login` and runs the control panel (`/admin`). Teachers can't open it. The admin opens and closes the website, sign-ups, forum and exam, posts announcements, pauses modules, hides lessons, sets the pass mark, and manages teachers, classes and students. Every change is recorded. To create the account, open `/admin/login` and enter `ADMIN_CODE`; it works only while there is no admin. If both the password and the recovery code are lost, delete the row in `users` where `is_admin = 1` and create the account again.
- Nobody can use the app without signing in. The gate is in the app itself: the lesson text is still part of the public site files and this repo, but students' data is protected on the server.
- Work done offline is kept on the device and saved online when the connection returns.
- Quiz scores are worked out in the browser, so they suit learning, not high-stakes exams.

It runs on Cloudflare Pages Functions with a D1 database. To set it up online:

```
npx wrangler d1 create renewable-energy          # put the id in wrangler.toml
npx wrangler d1 migrations apply renewable-energy --remote
npx wrangler pages secret put PEPPER --project-name renewable-energy
npx wrangler pages secret put TEACHER_CODE --project-name renewable-energy
npx wrangler pages secret put ADMIN_CODE --project-name renewable-energy
npm run build
npx wrangler pages deploy dist --project-name renewable-energy --branch main
```

Never change `PEPPER` once people have accounts: every password and PIN would stop working.

## AI study helper ("Ask Eco")

A chat on lesson pages that answers questions about the lesson in words that suit the student's level. It is **off** until the admin turns it on in Control Panel → Website; the admin can try it any time.

- It uses Cloudflare Workers AI through the `AI` binding in `wrangler.toml`; there is no key to store. It needs migration `0003_ai_helper.sql`. On your PC it also uses your real Cloudflare account and its daily free amount.
- Limits: 20 questions a person and 250 for the whole website each day (UTC), to stay near the free daily amount. Change `AI_PER_PERSON` and `AI_PER_DAY` in `functions/api/[[path]].ts`.
- The app does not save questions or answers, only how many were asked. The question, recent chat, lesson and level go to Cloudflare; the student's account name is not added. Phone numbers and emails are masked where they can be spotted, but a child can still type personal details.
- A second AI model checks each exchange, and if that check fails no answer is shown. Messages that look like a child in danger get a fixed reply with Childline 1098 and 112. **Nobody is alerted**: teachers don't see these messages.
- It can be wrong. Rules and wording are in `functions/_helper.ts`.

## Where things live

| Path | What it holds |
|---|---|
| `src/data/course.ts` | All 8 modules, lessons, outcomes and level-specific text |
| `src/data/quizzes.ts`, `questions.ts` | Quiz question banks and how questions are drawn. Add new ones to `questions.ts`, then run `npm run check:quiz` |
| `src/data/ncert.ts` | Which lessons go with which NCERT chapter (shown at `/curriculum` and on module pages) |
| `src/interactives/` | One component per interactive lesson (sorting game, solar oven, wind site game…) |
| `src/three/` | 3D models built in code with Three.js: `WindTurbine`, `SolarHouse`, the sign-in page `EnergyIsland`, and the shared `Scene3D` viewer |
| `src/pages/` | Login, Renewable Energy start page (`Energy`: progress, topics, glossary), student dashboard, course, module page, lesson player, quiz, scores, profile, teacher area |
| `src/components/` | App frame (`Layout`: sidebar on computers, bottom tabs and a slide-in menu on phones), `Sidebar`, `Art` (colour pictures), `Icon` and shared parts |
| `src/lib/progress.tsx`, `progressData.ts` | Progress, unlocking and badges, saved on the device and online |
| `src/lib/account.tsx`, `src/pages/Login.tsx` | Signing in and out |
| `src/pages/Teacher.tsx`, `TeacherClass.tsx` | Teacher's classes, marking and forum |
| `src/pages/AdminLogin.tsx`, `Admin.tsx`, `src/lib/settings.tsx` | Admin sign-in, control panel, and the website settings it changes |
| `functions/api/` | The accounts server |
| `functions/_helper.ts`, `src/components/AskHelper.tsx` | AI study helper: its rules and safety checks, and the chat window |
| `migrations/` | Database tables |

## Status

- All 8 modules are interactive, with Junior / Middle / Senior versions, and Modules 1–7 have quiz banks (342 questions in all; 5 per attempt, new ones first when trying again, 70% to pass unless an admin changes it).
- NCERT match: lessons linked to textbook chapters for Classes 3–10, from the books marked "Reprint 2026-27" on ncert.nic.in. It is our own matching, not approved by NCERT or CBSE; check it again when new books come out.
- 3D lessons (React Three Fiber, models built in code except 3.1, which loads `public/models/wind-turbine.glb` into a meadow made from cut-outs of a picture (`src/three/WindFarmScenery.tsx`, `public/ui/farm-*.webp`), 3.2, which uses the same turbine on an island made the same way (`src/three/CoastScenery.tsx`, `public/ui/coast-*.webp`), 3.3, whose meadow, anemometer and wind lines all follow the wind slider (`src/three/WindMeadow.tsx`, `public/ui/meadow-*.webp`), 3.4, a block of land with mountain, forest, lake, village and moving sea (`src/three/SiteMap.tsx`, `public/ui/site-*.webp`), and 3.7, which loads `public/models/wind-power-plant.glb`, repaints it and sets it among hills (`src/three/WindPlant.tsx`, `public/ui/plant-*.webp`)): 2.3 rooftop solar house (opens as an animated picture, `SolarHomePicture.tsx`; the 3D house is one tap away), 3.1 wind turbine, 3.2 wind types, 3.3 anemometer, 3.4 site-choice landscape, 3.7 turbine to substation (bonus), 4.1 hydro dam with pumped storage (`src/three/HydroDam.tsx`, `public/ui/hydro-*.webp`; shared scene parts are in `src/three/Pieces.tsx`), 5.3 net metering over a day, 5.4 village microgrid, 7.3 exploded solar panel. The sign-in page shows an island picture with turning turbine blades on computers (`src/components/EnergyIsland.tsx`).
- Assessment: final exam (40 questions across all modules), weighted score (quizzes 30%, activities 20%, capstone 30%, final 20%), printable certificate at 70%.
- Module 8 capstone: guided proposal, data sheet, calculator pack, printable report, peer checklist and rubric. Class students hand it in and their teacher marks it.
- Glossary of 76 terms on the Renewable Energy page.
- Lessons load on demand; devices without WebGL get 2D fallbacks for the rooftop lesson and a message elsewhere.
- Lesson 2.5 uses real photos of its seven places from Wikimedia Commons. Six are CC BY-SA, so their credits (`src/data/photoCredits.ts`, shown at the bottom of Settings) must stay, and the cropped photos in `public/ui/place-*.webp` keep the same licence.
- Every module is unlocked for teachers.
- Lessons marked `bonus: true` in `course.ts` don't count towards unlocking, progress or the final score.
- Lessons 1.4 and 2.1 are animated stories read aloud by the browser's own voice (`src/components/StoryScene.tsx`, pictures in `public/ui/story`). To use a real video instead, set `videoUrl` on the lesson in `course.ts`.

## Before using with students

- Kid-level text for Modules 3–8 was written from the course document and needs review by the course author. A teacher should also check the quiz questions and the NCERT match.
- India figures (energy mix, PM Surya Ghar subsidy, costs, tariffs) are rounded teaching numbers; check them against CEA, MNRE and the PM Surya Ghar portal.
- Accounts hold children's nicknames, progress, projects and forum posts. Check your school's rules on consent and privacy first.
- Before turning on the AI helper, get the school's and parents' agreement, and have a teacher try it on several lessons.
