# Sign-in and free-plays popup: what was added

Everything is additive. The design and the games are untouched.

## New files
- `src/lib/gameLead.js`                  talks to the server (sign-in, play counting)
- `src/components/gate/GateContext.jsx`  the logic: who is signed in, how many plays are used
- `src/components/gate/SignInSheet.jsx`  form that slides down from the top (Name, Email, Mobile - all required)
- `src/components/gate/UpgradeSheet.jsx` popup that rises from the bottom after 5 free plays of a game

## Changed files (small edits only)
- `src/App.jsx`            : 1 import line, the `/games/:id` route is wrapped in `<GameGate>`, and `<AuthenticatedApp />` is wrapped in `<GateProvider>`
- `src/pages/GamePlay.jsx` : `useEffect` import, `useGate` import, `const gate = useGate();`, one `useEffect` line,
                             and `if (!gate.beforePlay(id, enrolled)) return;` at the start of `start`

## How it works
- Clicking a game without a saved sign-in opens the form. The details are saved on the Bhanzu quiz server (not Base44).
- Plays are counted on that server by the person's mobile number and email, so clearing the browser or signing in
  again does not give new free plays. Each game has its own 5 free plays.
- On the next attempt after the 5th play, the "free plays finished" popup appears with an Enroll now button (goes to /enroll).
- The server address is one line in `src/lib/gameLead.js` (`GAMES_API_URL`).
- The server must allow this website's address (CORS). Today: https://speed-math-bhanzu.netlify.app.
  When the site moves to the Bhanzu website, that new address must be added on the server too.

## Netlify note (added file)
`public/_redirects` (one line: `/*    /index.html   200`) makes direct links and page refresh
(e.g. /games or /games/sudoku) work on Netlify. Without it Netlify shows "Page not found"
when a page is opened directly. If you already have a redirect rule in Netlify settings, you can delete this file.
