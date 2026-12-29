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
import Curriculum from './pages/Curriculum'
import Energy from './pages/Energy'
import Login from './pages/Login'
import AdminLogin from './pages/AdminLogin'
import { useAccount } from './lib/account'
import { useSettings } from './lib/settings'
import Closed from './pages/Closed'
import { lazy, Suspense } from 'react'

const Teacher = lazy(() => import('./pages/Teacher'))
const Admin = lazy(() => import('./pages/Admin'))
const TeacherClass = lazy(() => import('./pages/TeacherClass'))

/** The whole app needs an account. After signing in, people go back to the page they asked for. */
function NeedsAccount() {
  const { user, recoveryCode, adminLeft } = useAccount()
  const { pathname } = useLocation()
  const { settings } = useSettings()
  if (settings.closed && user?.role === 'student') return <Closed />
  return user && !recoveryCode ? <Outlet /> : <Navigate to={!user && (adminLeft || pathname.startsWith('/admin')) ? '/admin/login' : '/login'} replace state={{ from: pathname }} />
}

const START = { admin: '/admin', teacher: '/teacher', student: '/renewable-energy' }
const Start = () => <Navigate to={START[useAccount().user?.role ?? 'student']} replace />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route element={<NeedsAccount />}>
          <Route index element={<Start />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="renewable-energy" element={<Energy />} />
          <Route path="course" element={<Course />} />
          <Route path="module/:moduleId" element={<ModulePage />} />
          <Route path="module/:moduleId/lesson/:lessonId" element={<LessonPage />} />
          <Route path="module/:moduleId/quiz" element={<QuizPage />} />
          <Route path="curriculum" element={<Curriculum />} />
          <Route path="profile" element={<Profile />} />
          <Route path="final-exam" element={<FinalExam />} />
          <Route path="certificate" element={<Certificate />} />
          <Route path="teacher" element={<Suspense><Teacher /></Suspense>} />
          <Route path="teacher/class/:classId" element={<Suspense><TeacherClass /></Suspense>} />
          <Route path="admin/:tab?" element={<Suspense><Admin /></Suspense>} />
          <Route path="glossary" element={<Navigate to="/renewable-energy" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
