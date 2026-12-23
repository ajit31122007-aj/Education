# ExamCook — Competitive Exam Practice Demo

**Tagline:** Practice smarter. Score higher.

ExamCook is a responsive, multi-page frontend demo built with HTML5, CSS3 and vanilla JavaScript. It uses browser LocalStorage for demo accounts and progress. There is no backend or production authentication service.

## Included pages

1. `index.html` — Home page and live preview of the current browser user's results.
2. `pages/dashboard.html` — Student KPIs, activity, and charts based on saved browser data.
3. `pages/mock-tests.html` — 10 timed sample CBT sets using a 25-question sample bank, with scoring and answer explanations.
4. `pages/pyq.html` — 9 exam-style practice samples. These are **not verified official previous-year papers**.
5. `pages/daily-practice.html` — 16 sample questions, daily solved-question reset, streak tracking, and explanations.
6. `pages/study-material.html` — 6 short study-note resources that can be downloaded as plain-text `.txt` files. They are not PDF files.
7. `pages/login.html` and `pages/signup.html` — Local demo account forms. Google sign-in and password reset delivery are not connected.
8. `pages/profile.html` — Profile preferences, browser-stored progress, and account controls.

## Demo login

- **Email:** `student@examcook.in`
- **Password:** `ExamCook@123`

The demo stores account credentials in the browser (passwords are only Base64-encoded). This is **not secure authentication** and must not be used for real users or sensitive information. For production, connect a backend and a trusted authentication provider.

## Run locally

Open `index.html` directly, or use VS Code Live Server. You can also run:

```bash
npx serve .
```

## Deploy to Vercel / GitHub Pages

Upload the contents of this `ExamCook` folder to the repository root, or set the Vercel Root Directory to `ExamCook` if the repository contains this folder. No build command is required for this static demo.

## Important scope notes

- User progress is stored locally per demo account and browser. It does not sync between devices. Clearing browser storage removes the locally saved demo data.
- The built-in question bank and notes are sample learning content, not a complete exam syllabus or official paper archive. Check official exam notifications and papers with the relevant exam authority.
- Google OAuth, email delivery, password reset delivery, server-side validation, secure password hashing, and cloud backups require backend/provider configuration and are not implemented here.
- Downloads are honest plain-text `.txt` files, not PDFs.
