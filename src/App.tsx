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
import { lazy, Suspense } from 'react'

const Teacher = lazy(() => import('./pages/Teacher'))
const TeacherClass = lazy(() => import('./pages/TeacherClass'))

/** The whole app needs an account. After signing in, people go back to the page they asked for. */
function NeedsAccount() {
  const { user, recoveryCode } = useAccount()
  const { pathname } = useLocation()
  return user && !recoveryCode ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route element={<NeedsAccount />}>
          <Route index element={<Home />} />
          <Route path="course" element={<Course />} />
          <Route path="module/:moduleId" element={<ModulePage />} />
          <Route path="module/:moduleId/lesson/:lessonId" element={<LessonPage />} />
          <Route path="module/:moduleId/quiz" element={<QuizPage />} />
          <Route path="profile" element={<Profile />} />
          <Route path="final-exam" element={<FinalExam />} />
          <Route path="certificate" element={<Certificate />} />
          <Route path="teacher" element={<Suspense><Teacher /></Suspense>} />
          <Route path="teacher/class/:classId" element={<Suspense><TeacherClass /></Suspense>} />
          <Route path="glossary" element={<Glossary />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
