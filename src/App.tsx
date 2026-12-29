import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Course from './pages/Course'
import ModulePage from './pages/ModulePage'
import LessonPage from './pages/LessonPage'
import QuizPage from './pages/QuizPage'
import Profile from './pages/Profile'
import FinalExam from './pages/FinalExam'
import Certificate from './pages/Certificate'
import Glossary from './pages/Glossary'
import { useProgress } from './lib/progress'
import type { ReactNode } from 'react'

function NeedsProfile({ children }: { children: ReactNode }) {
  const { level } = useProgress()
  return level ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="course" element={<NeedsProfile><Course /></NeedsProfile>} />
        <Route path="module/:moduleId" element={<NeedsProfile><ModulePage /></NeedsProfile>} />
        <Route path="module/:moduleId/lesson/:lessonId" element={<NeedsProfile><LessonPage /></NeedsProfile>} />
        <Route path="module/:moduleId/quiz" element={<NeedsProfile><QuizPage /></NeedsProfile>} />
        <Route path="profile" element={<NeedsProfile><Profile /></NeedsProfile>} />
        <Route path="final-exam" element={<NeedsProfile><FinalExam /></NeedsProfile>} />
        <Route path="certificate" element={<NeedsProfile><Certificate /></NeedsProfile>} />
        <Route path="glossary" element={<Glossary />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
