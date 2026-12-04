import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BookOpen, ChartNoAxesColumn, ClipboardList, GraduationCap, LayoutDashboard, LogOut, Menu, RotateCcw, Users } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useApp } from '../../context/AppContext'

const teacherNav = [
  ['Dashboard', '/teacher', LayoutDashboard], ['Create exam', '/teacher/create', ClipboardList], ['Exams', '/teacher/exams', ClipboardList], ['Live hosting', '/teacher/host', GraduationCap], ['Results', '/teacher/results', ChartNoAxesColumn], ['Learning gaps', '/teacher/analysis', ChartNoAxesColumn], ['Students', '/teacher/students', Users],
]
const studentNav = [['Dashboard', '/student', LayoutDashboard], ['Join exam', '/student/join', ClipboardList], ['Results', '/student/results', ChartNoAxesColumn], ['Learning progress', '/student/progress', ChartNoAxesColumn]]

export function AppShell() {
  const { user, data, update, logout, reset } = useApp()
  const [open, setOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const nav = user.role === 'teacher' ? teacherNav : studentNav
  const location = useLocation()
  const navigate = useNavigate()
  const title = nav.find(([, path]) => path === location.pathname)?.[0] || (location.pathname.includes('preview') ? 'Exam preview' : 'LearnGap')
  const activeAttempt = user.role === 'student' && data.attempts.find((a) => a.studentId === user.id && !a.submittedAt && a.status !== 'exited')
  const activeExam = activeAttempt && data.exams.find((e) => e.id === activeAttempt.examId)
  const examLocked = Boolean(activeExam?.started && location.pathname === '/student/take')
  useEffect(() => {
    if (activeExam?.started && !['/student/take', '/student/join'].includes(location.pathname)) navigate('/student/take', { replace: true })
  }, [activeExam?.id, activeExam?.started, location.pathname, navigate])
  const notices = data.notifications.filter((item) => item.userId === user.id)
  const unread = notices.filter((item) => !item.read).length
  const logoutNow = () => { logout(); navigate('/login') }
  const clearNotices = () => update((d) => ({ ...d, notifications: d.notifications.filter((n) => n.userId !== user.id) }))

  return <div className="workspace">
    {open && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <Link className="workspace-brand" to={`/${user.role}`}><span className="brand-mark"><BookOpen size={18} /></span> LearnGap</Link>
      <div className="role-chip">{user.role} workspace</div>
      {examLocked ? <div className="exam-lock-message">Examination in progress. Stay on this page until you submit.</div> : <nav>{nav.map(([label, path, Icon]) => <NavLink end={path === `/${user.role}`} onClick={() => setOpen(false)} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`} key={path} to={path}><Icon size={17} />{label}</NavLink>)}</nav>}
      {!examLocked && <div className="sidebar-bottom"><div className="profile-mini"><div className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</div><span><b>{user.name}</b><small>{user.role}</small></span></div><button className="side-link logout-link" onClick={logoutNow}><LogOut size={16} /> Log out</button><button className="reset-link" onClick={() => { if (window.confirm('Reset all demo accounts and data? This will sign you out.')) reset() }}> <RotateCcw size={13} /> Reset demo data</button></div>}
    </aside>
    <section className="workspace-main"><header className="workspace-header">{!examLocked && <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button>}<div><small>{user.role} workspace</small><h1>{title}</h1></div><div className="header-tools">{!examLocked && <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setShowNotifications((v) => !v)}><Bell size={18} />{unread > 0 && <i>{unread}</i>}</button>}<div className="header-profile">{user.name}</div></div></header>
      {showNotifications && !examLocked && <div className="notification-popover"><div className="popover-heading"><b>Notifications</b><button onClick={() => update((d) => ({ ...d, notifications: d.notifications.map((n) => n.userId === user.id ? { ...n, read: true } : n) }))}>Mark all read</button></div>{notices.length ? notices.map((notice) => <div className={`notice-item ${notice.read ? '' : 'unread'}`} key={notice.id}><span>{notice.text}</span><button className="text-button" onClick={() => update((d) => ({ ...d, notifications: d.notifications.map((n) => n.id === notice.id ? { ...n, read: true } : n) }))}>{notice.read ? 'Read' : 'Mark read'}</button><small>{new Date(notice.date).toLocaleString()}</small></div>) : <p className="muted">No notifications yet.</p>}<button className="plain-button" onClick={clearNotices}>Clear notifications</button></div>}
      <main className="workspace-content"><Outlet /></main>
    </section>
  </div>
}

export function ExamQRCode({ code }) {
  const url = `${window.location.origin}/student/join?code=${encodeURIComponent(code)}`
  return <div className="qr-card"><QRCodeSVG value={url} size={128} level="M" /><small>Scan to join · Code: <b>{code}</b></small></div>
}

