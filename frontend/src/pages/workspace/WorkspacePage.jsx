import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Download, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { generateMockQuestions } from '../../services/mock/examService'
import { ExamQRCode } from '../../components/layout/AppShell'

const makeId = () => crypto.randomUUID()
const dateText = (value) => value ? new Date(value).toLocaleDateString() : 'Not set'
const addNotice = (data, userId, text) => [...data, { id: makeId(), userId, text, read: false, date: new Date().toISOString() }]
function PageTitle({ title, detail, actions }) { return <div className="page-title-row"><div><h2>{title}</h2>{detail && <p className="muted">{detail}</p>}</div>{actions}</div> }
function StatCards({ items }) { return <div className="stat-grid">{items.map(([label, value, hint]) => <div className="stat-card" key={label}><small>{label}</small><strong>{value}</strong><span>{hint}</span></div>)}</div> }
function Empty({ children }) { return <div className="empty-state">{children}</div> }
function SelectExam({ exams, value, onChange }) { return <select value={value} onChange={(e) => onChange(e.target.value)}><option value="">Select an examination</option>{exams.map((exam) => <option key={exam.id} value={exam.id}>{exam.title}</option>)}</select> }

export function WorkspacePage({ page }) {
  const { user, data, update } = useApp()
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState('')
  const myExams = data.exams.filter((exam) => user.role === 'teacher' ? exam.ownerId === user.id : data.users.find((u) => u.id === exam.ownerId)?.role === 'teacher')
  const myLectures = data.lectures.filter((lecture) => lecture.ownerId === user.id || (user.role === 'student' && lecture.ownerId === 'teacher-demo'))
  const notice = (text) => { update((d) => ({ ...d, notifications: addNotice(d.notifications, user.id, text) })); setMessage(text) }

  if (page === 'teacher-dashboard') return <TeacherDashboard data={data} exams={myExams} lectures={myLectures} navigate={navigate} />
  if (page === 'lectures') return <LecturesPage data={data} lectures={myLectures} user={user} update={update} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} />
  if (page === 'create') return <CreateExam data={data} lectures={myLectures} user={user} update={update} navigate={navigate} />
  if (page === 'exams') return <ExamsPage exams={myExams} data={data} update={update} navigate={navigate} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} />
  if (page === 'preview') return <ExamPreview exam={myExams.find((item) => item.id === params.examId)} navigate={navigate} />
  if (page === 'host') return <HostPage exams={myExams} data={data} update={update} initialExamId={params.examId} />
  if (page === 'results') return <TeacherResults exams={myExams} data={data} query={query} setQuery={setQuery} />
  if (page === 'analysis') return <AnalysisPage data={data} exams={myExams} />
  if (page === 'students') return <StudentsPage data={data} query={query} setQuery={setQuery} />
  if (page === 'student-dashboard') return <StudentDashboard data={data} exams={myExams} user={user} navigate={navigate} />
  if (page === 'join') return <JoinPage exams={data.exams} data={data} user={user} update={update} notice={notice} initialCode={searchParams.get('code')} navigate={navigate} />
  if (page === 'waiting') return <WaitingPage exams={myExams} data={data} user={user} navigate={navigate} />
  if (page === 'take') return <TakeExam exams={myExams} data={data} user={user} update={update} navigate={navigate} />
  if (page === 'student-results') return <StudentResults exams={myExams} data={data} user={user} />
  if (page === 'progress') return <ProgressPage exams={myExams} data={data} user={user} />
  return <Empty>Page not found.</Empty>
}

function TeacherDashboard({ data, exams, lectures, navigate }) {
  const completed = exams.filter((e) => e.status === 'completed')
  const attempts = data.attempts.filter((a) => exams.some((e) => e.id === a.examId))
  const avg = attempts.length ? Math.round(attempts.reduce((sum, a) => sum + (a.total ? a.score / a.total * 100 : 0), 0) / attempts.length) : 0
  return <><PageTitle title="Teacher dashboard" detail="A quick view of your teaching activity." /><StatCards items={[["Lectures uploaded", lectures.length, 'Demo library'], ['Exams created', exams.length, `${exams.filter((e) => e.status === 'draft').length} drafts`], ['Student participations', attempts.length, 'Across your exams'], ['Average performance', `${avg}%`, 'Based on saved results']]} />
    <section className="panel"><h3>Quick actions</h3><div className="action-row"><button className="primary-button" onClick={() => navigate('/teacher/lectures')}>Upload lecture</button><button className="secondary-button" onClick={() => navigate('/teacher/create')}>Create exam</button><button className="secondary-button" onClick={() => navigate('/teacher/exams')}>View all exams</button><button className="secondary-button" onClick={() => navigate('/teacher/results')}>View results</button></div></section>
    <div className="two-columns"><section className="panel"><h3>Recent exams</h3>{exams.slice(0, 4).map((e) => <div className="list-row" key={e.id}><span><b>{e.title}</b><small>{dateText(e.createdAt)}</small></span><span className={`status-tag ${e.status}`}>{e.status}</span></div>)}{!exams.length && <Empty>Create an exam to get started.</Empty>}</section><section className="panel"><h3>Recent lecture uploads</h3>{lectures.slice(0, 4).map((l) => <div className="list-row" key={l.id}><span><b>{l.name}</b><small>{l.type} · {dateText(l.date)}</small></span><span className="status-tag published">{l.status}</span></div>)}{!lectures.length && <Empty>No lectures uploaded yet.</Empty>}</section></div>
    <section className="panel"><h3>Upcoming or active examinations</h3>{exams.filter((e) => ['published', 'active'].includes(e.status)).map((e) => <div className="list-row" key={e.id}><span><b>{e.title}</b><small>Code {e.code || 'generated when published'}</small></span><button className="secondary-button" onClick={() => navigate(`/teacher/host/${e.id}`)}>Open hosting</button></div>)}{!exams.some((e) => ['published', 'active'].includes(e.status)) && <Empty>No active examinations.</Empty>}</section>
  </>
}

function LecturesPage({ data, lectures, user, update, query, setQuery, filter, setFilter }) {
  const [detail, setDetail] = useState(null)
  const upload = (event) => {
    const files = Array.from(event.target.files || []); event.target.value = ''
    const supported = ['pdf', 'pptx', 'docx']; const additions = []
    for (const file of files) {
      const extension = file.name.split('.').pop().toLowerCase()
      if (!supported.includes(extension)) { window.alert(`${file.name}: choose a PDF, PPTX or DOCX file.`); continue }
      if (file.size > 20 * 1024 * 1024) { window.alert(`${file.name}: file must be 20 MB or smaller.`); continue }
      additions.push({ id: makeId(), ownerId: user.id, name: file.name, type: extension.toUpperCase(), size: file.size, date: new Date().toISOString(), status: 'Metadata saved' })
    }
    if (additions.length) update((d) => ({ ...d, lectures: [...d.lectures, ...additions] }))
  }
  const visible = lectures.filter((l) => l.name.toLowerCase().includes(query.toLowerCase()) && (['all', 'today', 'week'].includes(filter) ? filter === 'all' || (Date.now() - new Date(l.date).getTime()) <= (filter === 'today' ? 86400000 : 604800000) : l.type === filter))
  return <><PageTitle title="Lecture management" detail="The demo stores file details in this browser. Files are not sent to a server." actions={<label className="primary-button file-button"><Upload size={16} /> Upload lecture<input type="file" accept=".pdf,.pptx,.docx" multiple onChange={upload} /></label>} />
    <section className="panel"><div className="toolbar"><label className="search-box"><Search size={16} /><input placeholder="Search lectures" value={query} onChange={(e) => setQuery(e.target.value)} /></label><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All uploads</option><option value="today">Uploaded in last day</option><option value="week">Uploaded in last 7 days</option>{['PDF', 'PPTX', 'DOCX'].map((x) => <option key={x}>{x}</option>)}</select></div>
      {visible.length ? <div className="table-wrap"><table><thead><tr><th>File</th><th>Type</th><th>Size</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map((l) => <tr key={l.id}><td>{l.name}</td><td>{l.type}</td><td>{(l.size / 1024 / 1024).toFixed(2)} MB</td><td>{dateText(l.date)}</td><td>{l.status}</td><td><button className="text-button" onClick={() => setDetail(l)}>Details</button> <button className="text-button danger" onClick={() => { if (window.confirm(`Delete ${l.name}?`)) update((d) => ({ ...d, lectures: d.lectures.filter((x) => x.id !== l.id) })) }}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div> : <Empty>No lectures match. Upload a PDF, PPTX or DOCX file to begin.</Empty>}</section>
    {detail && <Modal title="Lecture details" close={() => setDetail(null)}><p><b>{detail.name}</b></p><p>{detail.type} · {(detail.size / 1024 / 1024).toFixed(2)} MB</p><p>Added {dateText(detail.date)}</p><p>Status: {detail.status}</p></Modal>}
  </>
}

function CreateExam({ data, lectures, user, update, navigate }) {
  const [step, setStep] = useState(1)
  const [lectureId, setLectureId] = useState('')
  const [counts, setCounts] = useState({ 'Multiple Choice': 2, 'True or False': 1, 'Short Answer': 0, 'Fill in the Blank': 0 })
  const [difficulty, setDifficulty] = useState('Medium')
  const [marks, setMarks] = useState({ 'Multiple Choice': 1, 'True or False': 1, 'Short Answer': 2, 'Fill in the Blank': 1 })
  const [questions, setQuestions] = useState([])
  const [draft, setDraft] = useState({ title: '', description: '', duration: 30, attempts: 1, startAt: '', endAt: '', instructions: '' })
  const [error, setError] = useState('')
  const selectedLecture = lectures.find((l) => l.id === lectureId)
  const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 0), 0)
  const proceed = () => {
    setError('')
    if (step === 1 && !selectedLecture) return setError('Select an uploaded lecture first.')
    if (step === 2 && !Object.values(counts).some((count) => Number(count) > 0)) return setError('Choose at least one question.')
    if (step === 3 && (!draft.title.trim() || !draft.duration || Number(draft.duration) < 1)) return setError('Enter an exam title and a valid duration.')
    if (step === 2) setQuestions(generateMockQuestions(counts, marks, difficulty))
    setStep((v) => Math.min(4, v + 1))
  }
  const saveExam = (status) => {
    const exam = { ...draft, duration: Number(draft.duration), attempts: Number(draft.attempts), id: makeId(), ownerId: user.id, lectureId, questions, status, code: status === 'published' ? `LG${Math.random().toString(36).slice(2, 6).toUpperCase()}` : '', createdAt: new Date().toISOString(), started: false, resultsPublished: false }
    update((d) => ({ ...d, exams: [exam, ...d.exams] })); navigate(`/teacher/preview/${exam.id}`)
  }
  return <><PageTitle title="Create examination" detail={`Step ${step} of 4 · ${['Select lecture', 'Configure questions', 'Exam settings', 'Review'][step - 1]}`} />
    <div className="stepper">{['Lecture', 'Questions', 'Settings', 'Review'].map((s, i) => <button className={step === i + 1 ? 'current' : step > i + 1 ? 'done' : ''} onClick={() => step > i + 1 && setStep(i + 1)} key={s}>{i + 1}. {s}</button>)}</div>
    <section className="panel workflow-panel">
      {step === 1 && <><h3>Choose a lecture</h3><p className="muted">Select a lecture to base the practice questions on.</p>{lectures.length ? <div className="choice-list">{lectures.map((l) => <label className={`choice-card ${lectureId === l.id ? 'chosen' : ''}`} key={l.id}><input type="radio" name="lecture" checked={lectureId === l.id} onChange={() => setLectureId(l.id)} /><span><b>{l.name}</b><small>{l.type} · {(l.size / 1024 / 1024).toFixed(2)} MB · {l.status}</small></span></label>)}</div> : <Empty>Upload a lecture before creating an exam. <Link to="/teacher/lectures">Go to lectures</Link></Empty>}</>}
      {step === 2 && <><h3>Configure questions</h3><label className="field-inline">Difficulty <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{['Easy', 'Medium', 'Hard'].map((x) => <option key={x}>{x}</option>)}</select></label><div className="table-wrap"><table><thead><tr><th>Question type</th><th>Count</th><th>Marks each</th></tr></thead><tbody>{Object.keys(counts).map((type) => <tr key={type}><td>{type}</td><td><input className="small-input" type="number" min="0" max="20" value={counts[type]} onChange={(e) => setCounts({ ...counts, [type]: Math.min(20, Number(e.target.value)) })} /></td><td><input className="small-input" type="number" min="1" value={marks[type]} onChange={(e) => setMarks({ ...marks, [type]: Number(e.target.value) })} /></td></tr>)}</tbody></table></div><p className="muted">Questions are generated from a local demo question bank.</p></>}
      {step === 3 && <><h3>Exam settings</h3><div className="form-grid"><label>Exam title<input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required /></label><label>Duration (minutes)<input type="number" min="1" value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })} /></label><label>Description<textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label><label>Number of attempts<input type="number" min="1" max="5" value={draft.attempts} onChange={(e) => setDraft({ ...draft, attempts: e.target.value })} /></label><label>Available from<input type="datetime-local" value={draft.startAt} onChange={(e) => setDraft({ ...draft, startAt: e.target.value })} /></label><label>Available until<input type="datetime-local" value={draft.endAt} onChange={(e) => setDraft({ ...draft, endAt: e.target.value })} /></label><label className="span-two">Instructions (optional)<textarea value={draft.instructions} onChange={(e) => setDraft({ ...draft, instructions: e.target.value })} /></label></div></>}
      {step === 4 && <><h3>Review your examination</h3><div className="review-grid"><div><small>LECTURE</small><b>{selectedLecture?.name}</b></div><div><small>QUESTION COUNT</small><b>{questions.length}</b></div><div><small>TOTAL MARKS</small><b>{totalMarks}</b></div><div><small>DIFFICULTY</small><b>{difficulty}</b></div><div><small>DURATION</small><b>{draft.duration} minutes</b></div><div><small>ATTEMPTS</small><b>{draft.attempts}</b></div></div><p><b>{draft.title}</b> — {draft.description || 'No description provided.'}</p><div className="button-row"><button className="secondary-button" onClick={() => saveExam('draft')}>Save as draft</button><button className="primary-button" onClick={() => saveExam('published')}>Save and publish</button></div></>}
      {error && <p className="form-error">{error}</p>}
      <div className="workflow-actions">{step > 1 && step < 4 && <button className="secondary-button" onClick={() => setStep((v) => v - 1)}>Back</button>}{step < 4 && <button className="primary-button" onClick={proceed}>Continue</button>}</div>
    </section>
  </>
}

function ExamsPage({ exams, data, update, navigate, query, setQuery, filter, setFilter }) {
  const filtered = exams.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()) && (filter === 'all' || e.status === filter))
  const publish = (exam) => update((d) => ({ ...d, exams: d.exams.map((x) => x.id === exam.id ? { ...x, status: 'published', code: x.code || `LG${Math.random().toString(36).slice(2, 6).toUpperCase()}` } : x), notifications: d.notifications.concat(d.users.filter((u) => u.role === 'student').map((u) => ({ id: makeId(), userId: u.id, text: `New examination available: ${exam.title}.`, read: false, date: new Date().toISOString() }))) }))
  const close = (exam) => { if (window.confirm(`Close ${exam.title}? Students will no longer be able to join.`)) update((d) => ({ ...d, exams: d.exams.map((x) => x.id === exam.id ? { ...x, status: 'completed', started: false } : x) })) }
  const copyLink = async (code) => { const url = `${location.origin}/student/join?code=${code}`; try { await navigator.clipboard.writeText(url); window.alert('Joining link copied.') } catch { window.prompt('Copy this joining link:', url) } }
  return <><PageTitle title="Exam management" detail="Manage drafts, published exams and completed sessions." actions={<button className="primary-button" onClick={() => navigate('/teacher/create')}><Plus size={16} /> Create exam</button>} /><section className="panel"><div className="toolbar"><label className="search-box"><Search size={16} /><input placeholder="Search exams" value={query} onChange={(e) => setQuery(e.target.value)} /></label><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All statuses</option>{['draft', 'published', 'active', 'completed'].map((x) => <option key={x}>{x}</option>)}</select></div>
    {filtered.length ? <div className="exam-list">{filtered.map((e) => { const lecture = data.lectures.find((x) => x.id === e.lectureId); const participants = data.attempts.filter((a) => a.examId === e.id); return <article className="exam-card" key={e.id}><div className="exam-card-main"><span className={`status-tag ${e.status}`}>{e.status}</span><h3>{e.title}</h3><p className="muted">{lecture?.name || 'Lecture unavailable'} · {e.questions.length} questions · {e.duration} min · {participants.length} participants</p><p>{e.description}</p><div className="button-row"><button className="secondary-button" onClick={() => navigate(`/teacher/preview/${e.id}`)}>Review / preview</button>{e.status === 'draft' ? <button className="primary-button" onClick={() => publish(e)}>Publish</button> : <><button className="secondary-button" onClick={() => { if (!e.code) publish(e); else copyLink(e.code) }}>Copy join link</button><button className="secondary-button" onClick={() => navigate(`/teacher/host/${e.id}`)}>Host exam</button></>}{['published', 'active'].includes(e.status) && <button className="text-button danger" onClick={() => close(e)}>Close exam</button>}</div>{e.code && <small>Join code: <b>{e.code}</b> · <Link to={`/teacher/preview/${e.id}`}>QR and details</Link></small>}</div></article> })}</div> : <Empty>No examinations match your search.</Empty>}</section></>
}

function ExamPreview({ exam, navigate }) {
  const { update } = useApp()
  const [localExam, setLocalExam] = useState(exam)
  if (!exam) return <Empty>Examination not found.</Empty>
  const save = (status) => { update((d) => ({ ...d, exams: d.exams.map((e) => e.id === exam.id ? { ...localExam, status: status || e.status, code: status === 'published' ? (e.code || `LG${Math.random().toString(36).slice(2, 6).toUpperCase()}`) : e.code } : e) })); if (status === 'published') navigate('/teacher/exams') }
  const patchQuestion = (questionId, values) => setLocalExam((current) => ({ ...current, questions: current.questions.map((q) => q.id === questionId ? { ...q, ...values } : q) }))
  const addManual = () => setLocalExam((current) => ({ ...current, questions: [...current.questions, { id: makeId(), type: 'Short Answer', text: 'Write your question here', options: [], answer: '', marks: 1, difficulty: 'Medium', topic: 'General' }] }))
  return <><PageTitle title="Question review and exam preview" detail="Review and edit the mock-generated questions before publishing." actions={<button className="secondary-button" onClick={() => navigate('/teacher/exams')}>Back to exams</button>} /><section className="panel"><div className="button-row spread"><div><span className={`status-tag ${localExam.status}`}>{localExam.status}</span><h3>{localExam.title}</h3><p className="muted">{localExam.description} · {localExam.duration} minutes · {localExam.attempts} attempt(s)</p></div><ExamQRCode code={localExam.code || 'DRAFT'} /></div>
    <div className="form-grid exam-metadata"><label>Exam title<input value={localExam.title} onChange={(e) => setLocalExam({ ...localExam, title: e.target.value })} /></label><label>Description<textarea value={localExam.description || ''} onChange={(e) => setLocalExam({ ...localExam, description: e.target.value })} /></label></div>
    {localExam.questions.map((q, index) => <article className="question-edit" key={q.id}><div className="question-heading"><b>Question {index + 1} · {q.type}</b><button className="text-button danger" onClick={() => setLocalExam({ ...localExam, questions: localExam.questions.filter((x) => x.id !== q.id) })}><Trash2 size={14} /> Remove</button></div><label>Question text<textarea value={q.text} onChange={(e) => patchQuestion(q.id, { text: e.target.value })} /></label>{q.options?.length > 0 && <div className="form-grid">{q.options.map((option, optionIndex) => <label key={optionIndex}>Option {optionIndex + 1}<input value={option} onChange={(e) => patchQuestion(q.id, { options: q.options.map((item, i) => i === optionIndex ? e.target.value : item) })} /></label>)}</div>}<div className="form-grid"><label>Correct answer{q.options?.length ? <select value={q.answer} onChange={(e) => patchQuestion(q.id, { answer: e.target.value })}>{q.options.map((option) => <option key={option}>{option}</option>)}</select> : <input value={q.answer} onChange={(e) => patchQuestion(q.id, { answer: e.target.value })} />}</label><label>Marks<input type="number" min="1" value={q.marks} onChange={(e) => patchQuestion(q.id, { marks: Number(e.target.value) })} /></label><label>Difficulty<select value={q.difficulty} onChange={(e) => patchQuestion(q.id, { difficulty: e.target.value })}>{['Easy', 'Medium', 'Hard'].map((x) => <option key={x}>{x}</option>)}</select></label><label>Topic<input value={q.topic} onChange={(e) => patchQuestion(q.id, { topic: e.target.value })} /></label></div><button className="text-button" onClick={() => patchQuestion(q.id, generateMockQuestions({ [q.type]: 1 }, { [q.type]: q.marks }, q.difficulty)[0])}>Regenerate this question</button></article>)}
    <div className="button-row"><button className="secondary-button" onClick={addManual}>Add question manually</button><button className="secondary-button" onClick={() => save()}>Save reviewed questions</button><button className="primary-button" onClick={() => save('published')}>Publish examination</button><button className="secondary-button" onClick={() => navigate(`/teacher/host/${exam.id}`)}>Open hosting</button></div></section></>
}

function HostPage({ exams, data, update, initialExamId = '' }) {
  const [examId, setExamId] = useState(initialExamId)
  const exam = exams.find((e) => e.id === examId) || exams.find((e) => e.status === 'active')
  const [clock, setClock] = useState(Date.now())
  useEffect(() => { if (!exam?.started) return; const timer = setInterval(() => setClock(Date.now()), 1000); return () => clearInterval(timer) }, [exam?.id, exam?.started])
  const secondsLeft = exam?.started ? Math.max(0, Math.ceil((new Date(exam.startTime).getTime() + exam.duration * 60000 - clock) / 1000)) : 0
  const participants = data.attempts.filter((a) => a.examId === exam?.id && !a.submittedAt)
  const start = () => { if (!window.confirm(`Start “${exam.title}” for ${participants.length} joined participant(s)?`)) return; update((d) => ({ ...d, exams: d.exams.map((e) => e.id === exam.id ? { ...e, status: 'active', started: true, startTime: new Date().toISOString() } : e), notifications: d.notifications.concat(d.users.filter((u) => participants.some((a) => a.studentId === u.id)).map((u) => ({ id: makeId(), userId: u.id, text: `${exam.title} has started.`, read: false, date: new Date().toISOString() }))) })) }
  const end = () => { if (!window.confirm(`End “${exam.title}” now?`)) return; update((d) => ({ ...d, exams: d.exams.map((e) => e.id === exam.id ? { ...e, status: 'completed', started: false, resultsPublished: true } : e), attempts: d.attempts.map((a) => { if (a.examId !== exam.id) return a; const score = exam.questions.reduce((sum, q) => sum + ((a.answers?.[q.id] || '').trim().toLowerCase() === (q.answer || '').trim().toLowerCase() ? Number(q.marks) : 0), 0); return { ...a, submittedAt: a.submittedAt || new Date().toISOString(), score: a.submittedAt ? a.score : score, total: exam.questions.reduce((s, q) => s + Number(q.marks), 0), published: true } }), notifications: d.notifications.concat(d.users.filter((u) => d.attempts.some((a) => a.examId === exam.id && a.studentId === u.id)).map((u) => ({ id: makeId(), userId: u.id, text: `Results are available for ${exam.title}.`, read: false, date: new Date().toISOString() }))) })) }
  const remove = (attempt) => update((d) => ({ ...d, attempts: d.attempts.filter((a) => a.id !== attempt.id) }))
  return <><PageTitle title="Live exam hosting" detail="Simulated exam room. Student presence is stored in this browser." /><section className="panel">{!initialExamId && <label className="field-inline">Choose exam <SelectExam exams={exams.filter((e) => ['published', 'active'].includes(e.status))} value={exam?.id || examId} onChange={setExamId} /></label>}{!exam ? <Empty>Publish an examination first. Students can join with the code shown in exam management.</Empty> : <><div className="host-head"><div><span className={`status-tag ${exam.status}`}>{exam.status}</span><h3>{exam.title}</h3><p>{exam.duration} minutes · {exam.questions.length} questions · Code <b>{exam.code}</b></p></div><ExamQRCode code={exam.code} /></div><h3>Joined students ({participants.length})</h3>{participants.length ? participants.map((a) => { const student = data.users.find((u) => u.id === a.studentId); return <div className="list-row" key={a.id}><span><b>{student?.name || 'Demo student'}</b><small>{a.status || (exam.started ? 'In Progress' : 'Waiting')}</small></span><button className="text-button danger" onClick={() => remove(a)}>Remove</button></div> }) : <Empty>No students joined yet. Use the demo student account in this browser to join.</Empty>}
    {exam.status === 'active' && <><p className="timer-chip">Time remaining {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</p><h3>Submission progress</h3><p>{data.attempts.filter((a) => a.examId === exam.id && a.submittedAt).length} of {data.attempts.filter((a) => a.examId === exam.id).length} submitted</p><div className="progress-track"><i style={{ width: `${data.attempts.filter((a) => a.examId === exam.id && a.submittedAt).length / Math.max(1, data.attempts.filter((a) => a.examId === exam.id).length) * 100}%` }} /></div>{participants.map((a) => <div className="list-row" key={a.id}><span>{data.users.find((u) => u.id === a.studentId)?.name}</span><span className="status-tag">{a.status === 'disconnected' ? 'Disconnected' : 'In Progress'}</span><button className="text-button" onClick={() => update((d) => ({ ...d, attempts: d.attempts.map((x) => x.id === a.id ? { ...x, status: x.status === 'disconnected' ? 'in progress' : 'disconnected' } : x) }))}>Simulate disconnect</button></div>)}</>}
    <div className="button-row">{!exam.started && exam.status !== 'completed' && <button className="primary-button" onClick={start}>Start examination</button>}{exam.started && <button className="danger-button" onClick={end}>End examination</button>}<Link className="secondary-button" to="/teacher/results">View results</Link></div>
  </>}</section></>
}

function TeacherResults({ exams, data, query, setQuery }) {
  const [selected, setSelected] = useState('')
  const [studentId, setStudentId] = useState('')
  const [exportMessage, setExportMessage] = useState('')
  const completed = exams.filter((e) => e.status === 'completed' && e.resultsPublished)
  const rows = data.attempts.filter((a) => completed.some((e) => e.id === a.examId)).filter((a) => { const e = exams.find((x) => x.id === a.examId); const s = data.users.find((x) => x.id === a.studentId); return `${e?.title} ${s?.name}`.toLowerCase().includes(query.toLowerCase()) })
  const chosenExam = completed.find((e) => e.id === selected)
  const exportCsv = () => {
    const csvRows = [['Exam', 'Student', 'Score', 'Total', 'Percent', 'Submitted'], ...rows.map((a) => [exams.find((e) => e.id === a.examId)?.title, data.users.find((u) => u.id === a.studentId)?.name, a.score, a.total, a.total ? Math.round(a.score / a.total * 100) : 0, a.submittedAt])]
    const csv = csvRows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'learngap-demo-results.csv'; link.click(); URL.revokeObjectURL(link.href); setExportMessage('Demo report downloaded.')
  }
  return <><PageTitle title="Results and performance" detail="Completed examinations and saved demo results." actions={<button className="secondary-button" onClick={exportCsv}><Download size={15} /> Export CSV</button>} />{exportMessage && <p className="success-message">{exportMessage}</p>}<section className="panel"><div className="toolbar"><label className="search-box"><Search size={16} /><input placeholder="Search exam or student" value={query} onChange={(e) => setQuery(e.target.value)} /></label><select value={selected} onChange={(e) => setSelected(e.target.value)}><option value="">All completed exams</option>{completed.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></div>{rows.length ? <div className="table-wrap"><table><thead><tr><th>Examination</th><th>Student</th><th>Score</th><th>Percent</th><th>Submitted</th><th>Details</th></tr></thead><tbody>{rows.filter((a) => !selected || a.examId === selected).map((a) => <tr key={a.id}><td>{exams.find((e) => e.id === a.examId)?.title}</td><td>{data.users.find((u) => u.id === a.studentId)?.name || 'Student'}</td><td>{a.score}/{a.total}</td><td>{a.total ? Math.round(a.score / a.total * 100) : 0}%</td><td>{dateText(a.submittedAt)}</td><td><button className="text-button" onClick={() => setStudentId(a.id)}>View answers</button></td></tr>)}</tbody></table></div> : <Empty>No published results yet. Completed demo exams appear here.</Empty>}</section>{studentId && <ResultDetail attempt={data.attempts.find((a) => a.id === studentId)} exam={exams.find((e) => e.id === data.attempts.find((a) => a.id === studentId)?.examId)} student={data.users.find((u) => u.id === data.attempts.find((a) => a.id === studentId)?.studentId)} close={() => setStudentId('')} />}</>
}

function ResultDetail({ attempt, exam, student, close }) {
  if (!attempt || !exam) return null
  return <Modal title={`${student?.name || 'Student'} · ${exam.title}`} close={close}><p>Score: <b>{attempt.score}/{attempt.total}</b> ({attempt.total ? Math.round(attempt.score / attempt.total * 100) : 0}%)</p>{exam.questions.map((q, i) => <div className="list-row" key={q.id}><span><b>{i + 1}. {q.text}</b><small>Answer: {attempt.answers?.[q.id] || 'Unanswered'} · Correct: {q.answer}</small></span><span>{attempt.answers?.[q.id]?.toLowerCase() === q.answer?.toLowerCase() ? 'Correct' : 'Review'}</span></div>)}</Modal>
}

function AnalysisPage({ data, exams: teacherExams }) {
  const [examId, setExamId] = useState('')
  const exams = teacherExams.filter((e) => e.status === 'completed' && e.resultsPublished)
  const attempts = data.attempts.filter((a) => (!examId || a.examId === examId) && exams.some((e) => e.id === a.examId))
  const topicStats = {}
  for (const attempt of attempts) {
    const exam = exams.find((e) => e.id === attempt.examId)
    for (const q of exam.questions) { const entry = topicStats[q.topic] || { total: 0, correct: 0 }; entry.total += 1; if ((attempt.answers?.[q.id] || '').toLowerCase() === (q.answer || '').toLowerCase()) entry.correct += 1; topicStats[q.topic] = entry }
  }
  const topicRows = Object.entries(topicStats).map(([topic, value]) => ({ topic, score: value.total ? Math.round(100 * value.correct / value.total) : 0 }))
  const overall = attempts.length ? Math.round(attempts.reduce((sum, a) => sum + (a.total ? a.score / a.total * 100 : 0), 0) / attempts.length) : 0
  return <><PageTitle title="Learning gap analysis" detail="Simulated topic analysis based on saved demonstration answers; this is not AI analysis." /><section className="panel"><label className="field-inline">Filter examination <select value={examId} onChange={(e) => setExamId(e.target.value)}><option value="">All completed exams</option>{exams.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label><div className="analysis-overview"><div><small>Overall class performance</small><strong>{overall}%</strong></div><p>This view compares saved answers with each demo question's answer key.</p></div><h3>Topic performance</h3>{topicRows.length ? topicRows.map(({ topic, score }) => <div className="topic-performance" key={topic}><span>{topic}<b>{score}%</b></span><div className="progress-track"><i className={score < 60 ? 'weak-progress' : ''} style={{ width: `${score}%` }} /></div><small>{score >= 75 ? 'Class strength' : score < 60 ? 'Needs review' : 'Developing'}</small></div>) : <Empty>Complete an examination to see topic-level demo analysis.</Empty>}<h3>Students and recommended topics</h3>{attempts.map((a) => { const student = data.users.find((u) => u.id === a.studentId); const gaps = exams.find((e) => e.id === a.examId)?.questions.filter((q) => (a.answers?.[q.id] || '').toLowerCase() !== q.answer.toLowerCase()).map((q) => q.topic); return <div className="list-row" key={a.id}><span><b>{student?.name || 'Student'}</b><small>{a.total ? Math.round(a.score / a.total * 100) : 0}% performance</small></span><span>Review: {gaps?.length ? [...new Set(gaps)].join(', ') : 'No gaps in this attempt'}</span></div>})}</section></>
}

function StudentsPage({ data, query, setQuery }) {
  const [studentId, setStudentId] = useState('')
  const students = data.users.filter((u) => u.role === 'student' && data.attempts.some((a) => a.studentId === u.id)).filter((u) => u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase()))
  return <><PageTitle title="Student management" detail="Students who have participated in your examinations." /><section className="panel"><div className="toolbar"><label className="search-box"><Search size={16} /><input placeholder="Search students" value={query} onChange={(e) => setQuery(e.target.value)} /></label></div>{students.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Email</th><th>Exams</th><th>Average</th><th>Profile</th></tr></thead><tbody>{students.map((s) => { const a = data.attempts.filter((x) => x.studentId === s.id); const avg = Math.round(a.reduce((sum, x) => sum + (x.total ? x.score / x.total * 100 : 0), 0) / a.length); return <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{a.length}</td><td>{avg}%</td><td><button className="text-button" onClick={() => setStudentId(s.id)}>View profile</button></td></tr>})}</tbody></table></div> : <Empty>No students have participated yet. The demo student account can join a published exam.</Empty>}</section>{studentId && <StudentProfile student={data.users.find((u) => u.id === studentId)} data={data} close={() => setStudentId('')} />}</>
}
function StudentProfile({ student, data, close }) { const history = data.attempts.filter((a) => a.studentId === student.id); return <Modal title={student.name} close={close}><p>{student.email}</p><h3>Exam history</h3>{history.map((a) => <div className="list-row" key={a.id}><span><b>{data.exams.find((e) => e.id === a.examId)?.title}</b><small>{dateText(a.submittedAt)}</small></span><span>{a.score}/{a.total}</span></div>)}{!history.length && <Empty>No exam history yet.</Empty>}</Modal> }

function StudentDashboard({ data, exams, user, navigate }) {
  const available = exams.filter((e) => e.status === 'published' || e.status === 'active')
  const attempts = data.attempts.filter((a) => a.studentId === user.id && a.submittedAt)
  const average = attempts.length ? Math.round(attempts.reduce((s, a) => s + (a.total ? a.score / a.total * 100 : 0), 0) / attempts.length) : 0
  return <><PageTitle title={`Welcome, ${user.name.split(' ')[0]}`} detail="Your learning at a glance." /><StatCards items={[["Available examinations", available.length, 'Ready to join'], ['Upcoming examinations', available.filter((e) => e.startAt && new Date(e.startAt) > new Date()).length, 'Check availability'], ['Completed examinations', attempts.length, 'Saved attempts'], ['Average performance', `${average}%`, 'From completed attempts']]} /><section className="panel"><h3>Quick actions</h3><div className="action-row"><button className="primary-button" onClick={() => navigate('/student/join')}>Join exam</button><button className="secondary-button" onClick={() => navigate('/student/results')}>View results</button><button className="secondary-button" onClick={() => navigate('/student/progress')}>View learning progress</button></div></section><section className="panel"><h3>Available examinations</h3>{available.length ? available.map((e) => <div className="list-row" key={e.id}><span><b>{e.title}</b><small>{e.duration} minutes · {e.questions.length} questions · Code {e.code}</small></span><button className="secondary-button" onClick={() => navigate(`/student/join?code=${e.code}`)}>Join</button></div>) : <Empty>No exams available right now.</Empty>}</section><section className="panel"><h3>Recent exam results</h3>{attempts.map((a) => <div className="list-row" key={a.id}><span><b>{exams.find((e) => e.id === a.examId)?.title}</b><small>{dateText(a.submittedAt)}</small></span><b>{a.score}/{a.total}</b></div>)}{!attempts.length && <Empty>Completed results will appear here.</Empty>}</section></>
}

function JoinPage({ exams, data, user, update, notice, initialCode, navigate }) {
  const [code, setCode] = useState(initialCode || '')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const findExam = (event) => { event.preventDefault(); setError(''); const exam = exams.find((e) => e.code?.toLowerCase() === code.trim().toLowerCase()); if (!exam || !['published', 'active'].includes(exam.status)) return setError('That code is invalid or the examination is closed.'); if ((exam.startAt && Date.now() < new Date(exam.startAt).getTime()) || (exam.endAt && Date.now() > new Date(exam.endAt).getTime())) return setError('This examination is outside its available time.'); setSelected(exam) }
  const join = () => {
    const previous = data.attempts.filter((a) => a.studentId === user.id && a.examId === selected.id)
    const exam = selected
    if (previous.some((a) => !a.submittedAt)) { navigate('/student/waiting'); return }
    if (previous.length >= Number(exam.attempts)) return setError('You have used all available attempts for this examination.')
    const attempt = { id: makeId(), examId: exam.id, studentId: user.id, answers: {}, status: 'waiting', joinedAt: new Date().toISOString(), submittedAt: null, published: false }
    update((d) => ({ ...d, attempts: [...d.attempts, attempt], notifications: addNotice(d.notifications, exam.ownerId, `${user.name} joined ${exam.title}.`) }))
    notice(`You joined ${exam.title}.`); navigate('/student/waiting')
  }
  const teacher = data.users.find((u) => u.id === selected?.ownerId)
  return <><PageTitle title="Join an examination" detail="Enter a joining code or open a shared exam link." /><section className="panel narrow-panel"><form className="join-form" onSubmit={findExam}><label>Examination code<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="For example CELL42" required /></label><button className="primary-button">Find examination</button></form>{error && <p className="form-error">{error}</p>}{selected && <div className="join-confirm"><span className="status-tag published">Available</span><h3>{selected.title}</h3><p>{selected.description}</p><div className="review-grid"><div><small>TEACHER</small><b>{teacher?.name || 'Teacher'}</b></div><div><small>DURATION</small><b>{selected.duration} minutes</b></div><div><small>QUESTIONS</small><b>{selected.questions.length}</b></div><div><small>ATTEMPTS</small><b>{selected.attempts}</b></div></div><p>{selected.instructions}</p><button className="primary-button" onClick={join}>Confirm participation and join</button></div>}<p className="muted">Demo code: CELL42</p></section></>
}

function WaitingPage({ exams, data, user, navigate }) {
  const attempt = data.attempts.find((a) => a.studentId === user.id && !a.submittedAt)
  const exam = exams.find((e) => e.id === attempt?.examId)
  const teacher = data.users.find((u) => u.id === exam?.ownerId)
  if (exam?.started) return <div className="panel waiting-panel"><p className="eyebrow">The examination is live</p><h2>{exam.title}</h2><p>Your teacher has started the exam. You can begin when ready.</p><button className="primary-button" onClick={() => navigate('/student/take')}>Enter examination</button></div>
  return <div className="panel waiting-panel"><p className="eyebrow">Waiting room</p><h2>{exam?.title || 'No joined examination'}</h2>{exam ? <><p>Teacher: {teacher?.name || 'Teacher'}</p><p>{exam.instructions || 'Please wait here. Your teacher has not started the examination yet.'}</p><div className="waiting-status">Waiting for the teacher to start</div><button className="secondary-button" onClick={() => navigate('/student/join')}>Return to join page</button></> : <><p>Join an available examination to enter its waiting room.</p><button className="primary-button" onClick={() => navigate('/student/join')}>Join an examination</button></>}</div>
}

function TakeExam({ exams, data, user, update, navigate }) {
  const attempt = data.attempts.find((a) => a.studentId === user.id && !a.submittedAt)
  const exam = exams.find((e) => e.id === attempt?.examId)
  const [current, setCurrent] = useState(0)
  const [seconds, setSeconds] = useState(() => { const start = Number(localStorage.getItem(`learngap-timer-${attempt?.id}`)); return start || (exam?.duration || 1) * 60 })
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  useEffect(() => { if (!attempt || !exam) return; const key = `learngap-timer-${attempt.id}`; if (!localStorage.getItem(key)) localStorage.setItem(key, String((exam.duration || 1) * 60)) }, [attempt?.id, exam?.duration])
  if (!attempt || !exam) return <div className="panel"><Empty>No examination is in progress. Join a published exam first.</Empty><Link className="primary-button" to="/student/join">Join exam</Link></div>
  if (!exam.started) return <div className="panel waiting-panel"><h2>Waiting for your teacher</h2><p>The exam opens when your teacher starts it.</p><Link className="secondary-button" to="/student/waiting">Return to waiting room</Link></div>
  const question = exam.questions[current]
  const answers = attempt.answers || {}
  const submit = (automatic = false) => {
    if (!automatic && !window.confirm('Submit your examination now? You cannot change answers after submission.')) return
    const score = exam.questions.reduce((sum, q) => sum + ((answers[q.id] || '').trim().toLowerCase() === (q.answer || '').trim().toLowerCase() ? Number(q.marks) : 0), 0)
    const total = exam.questions.reduce((sum, q) => sum + Number(q.marks), 0)
    update((d) => ({ ...d, attempts: d.attempts.map((a) => a.id === attempt.id ? { ...a, answers, score, total, submittedAt: new Date().toISOString(), published: exam.resultsPublished } : a), notifications: addNotice(d.notifications, exam.ownerId, `${user.name} submitted ${exam.title}.`) }))
    localStorage.removeItem(`learngap-timer-${attempt.id}`); navigate('/student/results')
  }
  useEffect(() => { if (!attempt || !exam || attempt.submittedAt) return; if (seconds <= 0) { submit(true); return } const timeout = setTimeout(() => { const next = seconds - 1; setSeconds(next); localStorage.setItem(`learngap-timer-${attempt.id}`, String(next)) }, 1000); return () => clearTimeout(timeout) }, [attempt?.id, exam?.id, seconds])
  const saveAnswer = (value) => update((d) => ({ ...d, attempts: d.attempts.map((a) => a.id === attempt.id ? { ...a, answers: { ...(a.answers || {}), [question.id]: value } } : a) }))
  const unanswered = exam.questions.filter((q) => !answers[q.id] || answers[q.id] === 'Marked for review').length
  return <><PageTitle title={exam.title} detail={`Question ${current + 1} of ${exam.questions.length}`} actions={<span className="timer-chip">Time left {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>} /><div className="exam-taking-layout"><section className="panel question-panel"><div className="question-top"><span className="status-tag">{question.type}</span><span>{question.marks} mark(s)</span></div><h2>{question.text}</h2>{question.options?.length ? <div className="answer-options">{question.options.map((option) => <label className="choice-card" key={option}><input type="radio" name={question.id} checked={answers[question.id] === option} onChange={() => saveAnswer(option)} />{option}</label>)}</div> : <label>Your answer{question.type === 'Short Answer' ? <textarea rows="5" value={answers[question.id] || ''} onChange={(e) => saveAnswer(e.target.value)} /> : <input value={answers[question.id] || ''} onChange={(e) => saveAnswer(e.target.value)} />}</label>}<div className="button-row spread"><button className="secondary-button" disabled={current === 0} onClick={() => setCurrent((v) => v - 1)}>Previous</button>{current < exam.questions.length - 1 ? <button className="primary-button" onClick={() => setCurrent((v) => v + 1)}>Next</button> : <button className="primary-button" onClick={() => setConfirmSubmit(true)}>Submit examination</button>}</div></section><aside className="panel question-nav"><h3>Questions</h3><div className="question-number-grid">{exam.questions.map((q, i) => <button className={`${i === current ? 'current' : ''} ${answers[q.id] ? 'answered' : ''} ${(attempt.review || []).includes(q.id) ? 'review' : ''}`} key={q.id} onClick={() => setCurrent(i)}>{i + 1}</button>)}</div><p>{unanswered} unanswered</p><button className="text-button" onClick={() => update((d) => ({ ...d, attempts: d.attempts.map((a) => a.id === attempt.id ? { ...a, review: (a.review || []).includes(question.id) ? a.review.filter((id) => id !== question.id) : [...(a.review || []), question.id] } : a) }))}>{(attempt.review || []).includes(question.id) ? 'Remove review mark' : 'Mark for review'}</button><button className="danger-button full-button" onClick={() => setConfirmSubmit(true)}>Submit exam</button></aside></div>{confirmSubmit && <Modal title="Submit examination?" close={() => setConfirmSubmit(false)}><p>{unanswered} question(s) are unanswered. Submit now?</p><div className="button-row"><button className="secondary-button" onClick={() => setConfirmSubmit(false)}>Keep working</button><button className="primary-button" onClick={() => submit()}>Submit now</button></div></Modal>}</>
}

function StudentResults({ exams, data, user }) {
  const [selected, setSelected] = useState(null)
  const attempts = data.attempts.filter((a) => a.studentId === user.id && a.submittedAt && a.published && exams.some((e) => e.id === a.examId))
  const attempt = attempts.find((a) => a.id === selected)
  const exam = exams.find((e) => e.id === attempt?.examId)
  return <><PageTitle title="My results" detail="Results appear after an examination is completed and made available." /><section className="panel">{attempts.length ? attempts.map((a) => { const e = exams.find((x) => x.id === a.examId); return <div className="list-row" key={a.id}><span><b>{e?.title}</b><small>{dateText(a.submittedAt)}</small></span><b>{a.score}/{a.total} · {a.total ? Math.round(a.score / a.total * 100) : 0}%</b><button className="text-button" onClick={() => setSelected(a.id)}>View feedback</button></div> }) : <Empty>No published results are available yet.</Empty>}</section>{attempt && exam && <section className="panel"><h3>{exam.title} feedback</h3><p>Score: {attempt.score}/{attempt.total} · {attempt.total ? Math.round(attempt.score / attempt.total * 100) : 0}%</p>{exam.questions.map((q, i) => { const correct = (attempt.answers?.[q.id] || '').toLowerCase() === q.answer.toLowerCase(); return <div className="list-row" key={q.id}><span><b>{i + 1}. {q.text}</b><small>Your answer: {attempt.answers?.[q.id] || 'Unanswered'} · Correct answer: {q.answer}</small></span><span className={correct ? 'good-text' : 'danger'}>{correct ? 'Correct' : `Review ${q.topic}`}</span></div> })}</section>}</>
}

function ProgressPage({ exams, data, user }) {
  const attempts = data.attempts.filter((a) => a.studentId === user.id && a.submittedAt && a.published)
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + (a.total ? a.score / a.total * 100 : 0), 0) / attempts.length) : 0
  const stats = {}
  for (const a of attempts) { const exam = exams.find((e) => e.id === a.examId); for (const q of exam?.questions || []) { const item = stats[q.topic] || { correct: 0, total: 0 }; item.total++; if ((a.answers?.[q.id] || '').toLowerCase() === q.answer.toLowerCase()) item.correct++; stats[q.topic] = item } }
  const topics = Object.entries(stats).map(([topic, n]) => ({ topic, percent: Math.round(n.correct / n.total * 100) }))
  return <><PageTitle title="Learning progress" detail="A simulated learning summary based on published exam results." /><StatCards items={[["Overall performance", `${avg}%`, 'Across available results'], ['Completed exams', attempts.length, 'Published results'], ['Topics tracked', topics.length, 'From your exam questions'], ['Recommended review', topics.filter((t) => t.percent < 70).length, 'Topics below 70%']]} /><section className="panel"><h3>Topic progress</h3>{topics.length ? topics.map((t) => <div className="topic-performance" key={t.topic}><span>{t.topic}<b>{t.percent}%</b></span><div className="progress-track"><i className={t.percent < 60 ? 'weak-progress' : ''} style={{ width: `${t.percent}%` }} /></div><small>{t.percent >= 75 ? 'Strength' : 'Recommended: review this topic'}</small></div>) : <Empty>Take an exam and wait for results to be published to see your topic progress.</Empty>}</section><section className="panel"><h3>Performance history</h3>{attempts.map((a) => <div className="list-row" key={a.id}><span><b>{exams.find((e) => e.id === a.examId)?.title}</b><small>{dateText(a.submittedAt)}</small></span><b>{a.score}/{a.total}</b></div>)}</section></>
}

function Modal({ title, close, children }) { return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && close()}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><h3>{title}</h3><button className="text-button" onClick={close}>Close</button></div>{children}</section></div> }
