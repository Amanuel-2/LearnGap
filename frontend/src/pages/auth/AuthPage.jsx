import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

export function AuthPage({ mode }) {
  const { user, login, register } = useApp()
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const [error, setError] = useState('')
  if (user) return <Navigate to={`/${user.role}`} replace />
  const submit = (event) => {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    try {
      if (isRegister) {
        const password = form.get('password')
        if (password.length < 6) throw new Error('Use a password with at least 6 characters.')
        if (password !== form.get('confirm')) throw new Error('The passwords do not match.')
        const account = register({ name: form.get('name').trim(), email: form.get('email').trim(), password, role: form.get('role') })
        navigate(`/${account.role}`)
      } else {
        const account = login(form.get('email').trim(), form.get('password'))
        navigate(`/${account.role}`)
      }
    } catch (err) { setError(err.message) }
  }
  const demoLogin = (role) => { const account = login(`${role}@learngap.demo`, 'learn123'); navigate(`/${account.role}`) }

  return <div className="auth-page"><div className="auth-card"><Link to="/" className="workspace-brand auth-logo"><span className="brand-mark">L</span> LearnGap</Link><p className="eyebrow">{isRegister ? 'Create demo account' : 'Welcome back'}</p><h1>{isRegister ? 'Join LearnGap' : 'Log in'}</h1><p className="muted">{isRegister ? 'Choose your workspace to get started.' : 'Use a demo account or your registered details.'}</p>
    <form className="stack-form" onSubmit={submit}>
      {isRegister && <label>Full name<input name="name" autoComplete="name" required minLength={2} /></label>}
      <label>Email<input type="email" name="email" autoComplete="email" required /></label>
      <label>Password<input type="password" name="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={6} /></label>
      {isRegister && <><label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required /></label><label>Account type<select name="role"><option value="student">Student</option><option value="teacher">Teacher</option></select></label></>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button">{isRegister ? 'Create account' : 'Log in'}</button>
    </form>
    {!isRegister && <div className="demo-box"><b>Try a demo account</b><small>teacher@learngap.demo / learn123</small><button className="secondary-button" type="button" onClick={() => demoLogin('teacher')}>Continue as teacher</button><small>student@learngap.demo / learn123</small><button className="secondary-button" type="button" onClick={() => demoLogin('student')}>Continue as student</button></div>}
    <p className="auth-switch">{isRegister ? 'Already registered?' : 'New to LearnGap?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create account'}</Link></p>
  </div></div>
}
