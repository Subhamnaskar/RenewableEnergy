import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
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
import Login from './pages/Login'
import { useAccount } from './lib/account'
import { useProgress } from './lib/progress'
import { lazy, Suspense, type ReactNode } from 'react'

const Teacher = lazy(() => import('./pages/Teacher'))
const TeacherClass = lazy(() => import('./pages/TeacherClass'))

/** The whole app needs an account. After signing in, people go back to the page they asked for. */
function NeedsAccount() {
  const { user, recoveryCode } = useAccount()
  const { pathname } = useLocation()
  return user && !recoveryCode ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />
}

function NeedsProfile({ children }: { children: ReactNode }) {
  const { level } = useProgress()
  return level ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route element={<NeedsAccount />}>
          <Route index element={<Home />} />
          <Route path="course" element={<NeedsProfile><Course /></NeedsProfile>} />
          <Route path="module/:moduleId" element={<NeedsProfile><ModulePage /></NeedsProfile>} />
          <Route path="module/:moduleId/lesson/:lessonId" element={<NeedsProfile><LessonPage /></NeedsProfile>} />
          <Route path="module/:moduleId/quiz" element={<NeedsProfile><QuizPage /></NeedsProfile>} />
          <Route path="profile" element={<NeedsProfile><Profile /></NeedsProfile>} />
          <Route path="final-exam" element={<NeedsProfile><FinalExam /></NeedsProfile>} />
          <Route path="certificate" element={<NeedsProfile><Certificate /></NeedsProfile>} />
          <Route path="teacher" element={<Suspense><Teacher /></Suspense>} />
          <Route path="teacher/class/:classId" element={<Suspense><TeacherClass /></Suspense>} />
          <Route path="glossary" element={<Glossary />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
