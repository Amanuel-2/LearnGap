const now = new Date().toISOString()

export const seedData = {
  users: [
    { id: 'teacher-demo', name: 'Taylor Morgan', email: 'teacher@learngap.demo', password: 'learn123', role: 'teacher' },
    { id: 'student-demo', name: 'Sam Rivera', email: 'student@learngap.demo', password: 'learn123', role: 'student' },
    { id: 'student-lee', name: 'Jordan Lee', email: 'jordan@learngap.demo', password: 'learn123', role: 'student' },
  ],
  exams: [{
    id: 'exam-cell', ownerId: 'teacher-demo', title: 'Cell Biology Check-in', description: 'A short review of core cell biology concepts.', duration: 20, attempts: 2, status: 'active', code: 'CELL42', createdAt: now, started: true, startTime: now, resultsPublished: true,
    questions: [
      { id: 'q1', type: 'Multiple Choice', text: 'Which organelle produces most of a cell’s usable energy?', options: ['Ribosome', 'Mitochondrion', 'Nucleus', 'Golgi apparatus'], answer: 'Mitochondrion', marks: 2, difficulty: 'Easy', topic: 'Cell structure' },
      { id: 'q2', type: 'True or False', text: 'The cell membrane helps control what enters and leaves a cell.', options: ['True', 'False'], answer: 'True', marks: 1, difficulty: 'Easy', topic: 'Cell structure' },
      { id: 'q3', type: 'Short Answer', text: 'Name one function of the nucleus.', options: [], answer: 'Stores genetic information', marks: 2, difficulty: 'Medium', topic: 'Cell structure' },
    ],
  }],
  attempts: [{ id: 'attempt-demo', examId: 'exam-cell', studentId: 'student-demo', answers: { q1: 'Mitochondrion', q2: 'True', q3: 'Stores genetic information' }, submittedAt: now, score: 5, total: 5, published: true }],
  notifications: [
    { id: 'notice-teacher', userId: 'teacher-demo', text: 'A new demo student is ready to join an examination.', read: false, date: now },
    { id: 'notice-student', userId: 'student-demo', text: 'Cell Biology Check-in results are available.', read: false, date: now },
  ],
}

export function loadData() {
  try {
    const saved = localStorage.getItem('learngap-demo-data')
    if (saved) {
      const data = JSON.parse(saved)
      const { lectures, ...examOnlyData } = data
      return { ...examOnlyData, exams: (examOnlyData.exams || []).map(({ lectureId, startAt, endAt, instructions, ...exam }) => (
        exam.id === 'exam-cell' && exam.status === 'published' && !exam.started
          ? { ...exam, status: 'active', started: true, startTime: now }
          : exam
      )) }
    }
  } catch { /* Restore clean sample data if saved data is unreadable. */ }
  return structuredClone(seedData)
}

export function saveData(data) {
  localStorage.setItem('learngap-demo-data', JSON.stringify(data))
}
