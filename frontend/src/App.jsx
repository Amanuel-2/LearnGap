import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout'
import { HomePage } from './pages/HomePage'
import { AuthPage } from './pages/AuthPage'
import { getHealth } from './services/api'

export default function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  useEffect(() => { getHealth().then(() => setApiStatus('connected')).catch(() => setApiStatus('offline')) }, [])

  return <SiteLayout apiStatus={apiStatus}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  </SiteLayout>
}
