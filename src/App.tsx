import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Home'
import Course from './pages/Course'
import ModulePage from './pages/ModulePage'
import LessonPage from './pages/LessonPage'
import QuizPage from './pages/QuizPage'
import Profile from './pages/Profile'
import FinalExam from './pages/FinalExam'
import Certificate from './pages/Certificate'
import Energy from './pages/Energy'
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

/** Teachers start on their classes, students on the Renewable Energy page. */
const Start = () => <Navigate to={useAccount().user?.role === 'teacher' ? '/teacher' : '/renewable-energy'} replace />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route element={<NeedsAccount />}>
          <Route index element={<Start />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="renewable-energy" element={<Energy />} />
          <Route path="course" element={<Course />} />
          <Route path="module/:moduleId" element={<ModulePage />} />
          <Route path="module/:moduleId/lesson/:lessonId" element={<LessonPage />} />
          <Route path="module/:moduleId/quiz" element={<QuizPage />} />
          <Route path="profile" element={<Profile />} />
          <Route path="final-exam" element={<FinalExam />} />
          <Route path="certificate" element={<Certificate />} />
          <Route path="teacher" element={<Suspense><Teacher /></Suspense>} />
          <Route path="teacher/class/:classId" element={<Suspense><TeacherClass /></Suspense>} />
          <Route path="glossary" element={<Navigate to="/renewable-energy" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
