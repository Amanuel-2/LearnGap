import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'

export function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  return <section className="auth-page section-wrap">
    <div className="auth-card">
      <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to home</Link>
      <div className="auth-brand"><Brand /></div>
      <div className="eyebrow">{isLogin ? 'Welcome back' : 'A fresh start'}</div>
      <h1>{isLogin ? 'Good to see you.' : 'Find your flow.'}</h1>
      <p className="auth-description">{isLogin ? 'Pick up where you left off.' : 'Create an account to make your learning more intentional.'}</p>
      <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
        {!isLogin && <label>Full name<input type="text" name="name" placeholder="Your name" autoComplete="name" required /></label>}
        <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" placeholder="At least 8 characters" autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={8} required /></label>
        {isLogin && <a href="#" className="forgot-link">Forgot password?</a>}
        <button className="button button-dark auth-submit" type="submit">{isLogin ? 'Log in' : 'Create account'} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">{isLogin ? 'New to LearnGap?' : 'Already have an account?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link></p>
      <div className="auth-note">Account access will be connected to the LearnGap API in a later step.</div>
    </div>
    <aside className="auth-aside"><div className="aside-decoration">✳</div><div className="eyebrow">A note to yourself</div><blockquote>“The beautiful thing about learning is that no one can take it away from you.”</blockquote><span className="quote-author">B. B. King</span><div className="aside-bottom"><span className="aside-line" />Small steps. Clearer thinking.</div></aside>
  </section>
}
