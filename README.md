# Speed Math Website

The public website and student/teacher portal for Bhanzu's **Speed Math** program: curriculum, level check, speed-math games with leaderboards, enrollment, a student activity dashboard and a teacher panel.

> Started as a Base44 project and extended with custom pages and components. The Base44 SDK is used for authentication. Student and teacher data features call a separate Express API (see [tech-quiz](https://github.com/sharmarahul13102002-cpu/tech-quiz)).

## Live Demo

| Site | Link |
|------|------|
| Main website (this repo) | https://bhanzu-speedmath.onrender.com/ |
| Proctored test app | https://bhanzu-speedmath-quiz.onrender.com/ |
| Admin dashboard | https://bhanzu-speedmath-admin-1.onrender.com/ |

The **Take the test** button on this website opens the proctored test app. Test results appear in the admin dashboard.

> Hosted on Render's free tier, so the first load may take a few seconds.

## Screenshots

![Home](screenshots/home.png)
![Games](screenshots/games.png)
![Curriculum](screenshots/curriculum.png)
![Check your level](screenshots/check%20your%20level.png)
![Enroll and pricing](screenshots/enroll.png)
![Enrollment form](screenshots/enroll1.png)

## Features

- **Learning journey and curriculum:** Foundation (Levels 1-5), Basic (6-15), Advanced (16-40) and Higher (41+), with a grade-wise curriculum for Grades 1 to 7+
- **Check your level:** level check that leads into the proctored test
- **Speed Math Games:** Flash Anzan, Memory Cascade, Number Hangman, Hectoc, KenKen, Nullify, Sudoku and Queens; every game has 5 free plays, enrolled students get unlimited plays
- **Leaderboard and champions** for the games
- **Enroll and pricing:** plan selection and an enrollment form
- **Student activity dashboard:** progress report, streak, worksheets and certificate view
- **Teacher panel:** passwordless OTP sign-in and a teacher dashboard

## Tech Stack

| Area | Technology |
|------|-----------|
| UI | React 18, Vite, React Router, Tailwind CSS |
| Components | Radix UI primitives, Lucide icons, Framer Motion |
| Data and forms | TanStack Query, React Hook Form, Zod |
| Charts and PDF | Recharts, jsPDF, html2canvas |
| Auth and platform | Base44 SDK |
| Hosting | Render (static site) |

## Project Structure

```
src/
├── components/   # site, games, activity (student) and teacher components
├── pages/        # Home, Games, GamePlay, Enroll, MyActivity, TeacherPanel, ...
├── lib/          # API helpers (student, teacher, leaderboard, game leads)
└── hooks/
```

## Getting Started

**Requirements:** Node.js 18+, the [Base44 CLI](https://docs.base44.com/developers/references/cli/commands/introduction) and [Deno](https://docs.deno.com/runtime/getting_started/installation/).

```bash
git clone https://github.com/sharmarahul13102002-cpu/speed-math-website.git
cd speed-math-website
npm install
npm install -g base44@latest

base44 login   # one-time per machine
base44 link    # one-time per clone
base44 dev     # local backend + frontend together
```

Open the frontend URL that `base44 dev` prints (usually `http://localhost:5173`). To check a production build, run `npm run build`.

### Environment variables

Create a `.env` file in the project root. **Never commit real values.**

```
# Base URL of the backend API used by the games
VITE_GAMES_API_URL=
```

The Base44 app id is set up by `base44 link`.

## Related Repository

Backend API, proctored test app and admin dashboard: [tech-quiz](https://github.com/sharmarahul13102002-cpu/tech-quiz)

## Author

**Rahul Sharma**: MCA graduate, aspiring full-stack developer
[LinkedIn](https://www.linkedin.com/in/rahul1310) · sharma.rahul13102002@gmail.com