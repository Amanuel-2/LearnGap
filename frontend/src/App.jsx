import { Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { AppShell } from './components/layout/AppShell'
import { AuthPage } from './pages/auth/AuthPage'
import { WorkspacePage } from './pages/workspace/WorkspacePage'
import { HomePage } from './pages/HomePage'

function Guard({ role, children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />
  return children
}

function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/teacher" element={<Guard role="teacher"><AppShell /></Guard>}>
      <Route index element={<WorkspacePage page="teacher-dashboard" />} />
      <Route path="lectures" element={<WorkspacePage page="lectures" />} />
      <Route path="create" element={<WorkspacePage page="create" />} />
      <Route path="exams" element={<WorkspacePage page="exams" />} />
      <Route path="preview/:examId" element={<WorkspacePage page="preview" />} />
      <Route path="host" element={<WorkspacePage page="host" />} />
      <Route path="host/:examId" element={<WorkspacePage page="host" />} />
      <Route path="results" element={<WorkspacePage page="results" />} />
      <Route path="analysis" element={<WorkspacePage page="analysis" />} />
      <Route path="students" element={<WorkspacePage page="students" />} />
    </Route>
    <Route path="/student" element={<Guard role="student"><AppShell /></Guard>}>
      <Route index element={<WorkspacePage page="student-dashboard" />} />
      <Route path="join" element={<WorkspacePage page="join" />} />
      <Route path="waiting" element={<WorkspacePage page="waiting" />} />
      <Route path="take" element={<WorkspacePage page="take" />} />
      <Route path="results" element={<WorkspacePage page="student-results" />} />
      <Route path="progress" element={<WorkspacePage page="progress" />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}

export default function App() { return <AppProvider><AppRoutes /></AppProvider> }
