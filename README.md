# LearnGap

LearnGap is an AI-based lecture content assessment and learning gap detection project. Stage 1 is a browser-only frontend prototype: it uses realistic mock data in `localStorage` to exercise teacher and student workflows. It does not call the FastAPI backend or PostgreSQL, and its question generation and learning analysis are simulated.

## Run the frontend

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```powershell
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

## Demo accounts

- Teacher: `teacher@learngap.demo` / `learn123`
- Student: `student@learngap.demo` / `learn123`
- A sample active examination is available with code `CELL42`, so you can join and take it immediately.

You can also register new teacher or student demo accounts. Because the two roles use a shared browser store, switch accounts by logging out and logging in as the other role in the same browser. Data stays in that browser and is not shared across devices or browsers.

## Manual testing guide

### Teacher workflow

1. Log in as the teacher demo account, or register as a teacher.
2. Open **Create exam** and select a PDF, PPTX, or DOCX resource up to 20 MB directly in the exam workflow. Confirm its name appears for this session only; it is not written into browser storage.
3. Set question counts and marks, configure the title, duration and attempts, then review the configuration. Question generation currently uses the demo question bank and does not extract the selected file's content.
4. Save as a draft and open **Exams**. Review the draft, edit its questions and metadata, regenerate a question, add a manual question, and save the review.
5. Publish the exam. Its join code and QR code appear in the preview. Copy the join link from the exam list.
6. Publish the exam, log out, and log in as the student in the same browser. Join with its code. Log out and back in as the teacher to see the participant in **Live hosting** and start the exam.
7. Log back in as the student and take it, then return to the teacher and end the exam. The host has a simulated countdown and participant status controls. Browser profiles do not share demo data.
8. Open **Results** to inspect submissions and download a CSV. Open **Learning gaps** to see simulated topic performance and recommendations.
9. Open **Students** to inspect participant profiles and exam history.

### Student workflow

1. Log in as the student demo account, or register as a student.
2. Join the sample examination with code `CELL42` (the teacher must start an exam before its waiting-room start action becomes available).
3. Enter the examination code under **Join exam**. After joining, the waiting room appears there until the teacher starts the exam.
4. Navigate questions, save answers, mark for review, refresh to confirm answers and remaining time persist, and submit.
5. Open **Results** after the teacher ends the exam and publishes results. Open **Learning progress** for topic strengths and suggested review areas.

### Other checks

- Refresh pages to check account, exam, notification, and attempt persistence. A selected resource is temporary and is intentionally not persisted.
- Log out, sign in again, and try opening a route for the other role; it should redirect to your own workspace.
- Try duplicate email registration, mismatched passwords, an unsupported file, and a file over 20 MB.
- Try empty search results and filters. Use **Reset demo data** in the sidebar to restore seeded data and sign out.
- Open notifications, mark one or all as read, then clear them.

## Structure

```text
frontend/src/
  components/layout/    Shared teacher/student shell and QR code
  context/              Session and local demo state
  data/                 Seed data and exam-only localStorage persistence
  pages/auth/           Registration and login
  pages/workspace/      Teacher and student workflows
  services/mock/        Replaceable mock question-generation service
  App.jsx               Role-protected routes
  main.jsx              React entry point
  styles.css            Tailwind import and wireframe interface styles
backend/app/             FastAPI foundation (not connected in Stage 1)
```

## Scope and limitations

- Demo passwords are stored as plain browser data. Do not use real credentials.
- Browser storage is local to one browser profile. Live participation is simulated through shared local state, not networking, so separate devices cannot see each other's changes.
- A selected resource is held only in memory while creating an exam. It is not uploaded or saved in browser storage; the exam and questions are saved.
- Generated questions come from a small local sample bank. Scoring uses simple answer-string matching, which is suitable only for the prototype.
- Learning-gap charts and recommendations summarize mock answers; no AI analysis runs.
- The backend, PostgreSQL, and JWT settings remain a separate foundation and are not used by this frontend stage.
