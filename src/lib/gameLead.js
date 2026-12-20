// Everything the sign-in / free-plays gate needs to talk to the Bhanzu Games API.
// Plays are counted on the SERVER (by the person's email), so clearing the
// browser or signing in again never gives fresh free plays.

// Address of the server that stores the sign-ins and counts the free plays (the Bhanzu quiz server on Render).
// If this ever changes, change only this line.
const GAMES_API_URL = "https://tech-quiz-api.onrender.com";

export const API = (import.meta.env.VITE_GAMES_API_URL || GAMES_API_URL).replace(/\/$/, "");

const LEAD_KEY = "bhanzuGameLead";

export const loadLead = () => {
  try {
    const l = JSON.parse(localStorage.getItem(LEAD_KEY));
    return l?.leadId ? l : null;
  } catch {
    return null;
  }
};

export const saveLead = (lead) => {
  try {
    if (lead) localStorage.setItem(LEAD_KEY, JSON.stringify(lead));
    else localStorage.removeItem(LEAD_KEY);
  } catch { /* private mode - ignore */ }
};

// The original game page reads its free-play counter from this key.
// We copy the server's numbers into it so both always agree.
export const syncLocalPlays = (plays) => {
  try { localStorage.setItem("gamePlays", JSON.stringify(plays || {})); } catch { /* ignore */ }
};

async function call(path, options = {}, ms = 60000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    // keep any headers the caller gave (e.g. X-Student-Token) and add JSON when there is a body
    const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) };
    const res = await fetch(API + path, { ...options, headers, signal: ctrl.signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.message || "Something went wrong"), { status: res.status });
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// The Student Dashboard keeps its sign-in here (see studentApi.js). Only an ENROLLED student counts.
export const studentToken = () => {
  try {
    const s = JSON.parse(localStorage.getItem("bhanzuStudent"));
    return s?.token && s.enrolled ? s.token : null;
  } catch {
    return null;
  }
};

// The server sleeps when nobody uses it. A tiny ping when the site opens wakes it up early.
export const wakeServer = () => { fetch(API + "/").catch(() => {}); };

export const registerLead = (body) => call("/api/games/register", { method: "POST", body: JSON.stringify(body) });
// Enrolled student already signed in to the dashboard: no form, plays kept against the enrollment number
export const registerEnrolled = (token) =>
  call("/api/games/register-enrolled", { method: "POST", headers: { "X-Student-Token": token } }, 30000);
// Enrolled child on the games page: enrollment number + the parent's e-mail must match one enrollment
export const registerEnrolledForm = (body) => call("/api/games/register-enrolled-form", { method: "POST", body: JSON.stringify(body) }, 30000);
export const fetchPlays = (leadId, ms = 60000) => call(`/api/games/status/${leadId}`, {}, ms);
export const logPlay = (leadId, gameId) => call("/api/games/play", { method: "POST", body: JSON.stringify({ leadId, gameId }) }, 20000);

// ---------- weekly leaderboard and badges ----------

// Send the raw result of a finished game. The server works out the points itself.
// (The play is counted a moment before, so if the server says "no play yet" we try once more.)
export const submitScore = async (leadId, gameId, run) => {
  const send = () => call("/api/games/score", { method: "POST", body: JSON.stringify({ leadId, gameId, run }) }, 20000);
  try {
    return await send();
  } catch (e) {
    if (e.status !== 409) throw e;
    await new Promise((r) => setTimeout(r, 1500));
    return send();
  }
};

export const fetchLeaderboard = ({ board, group, leadId, limit = 10, week = "current" }) => {
  const q = new URLSearchParams();
  if (board) q.set("board", board);
  if (group) q.set("group", group);
  if (leadId) q.set("leadId", leadId);
  q.set("limit", String(limit));
  q.set("week", week);
  return call(`/api/games/leaderboard?${q.toString()}`, {}, 25000);
};

export const fetchMyProgress = (leadId) => call(`/api/games/me/${leadId}`, {}, 25000);

// A visitor tells us the class (1 to 7) so they can join the class-wise board
export const saveGrade = (leadId, grade) => call("/api/games/grade", { method: "POST", body: JSON.stringify({ leadId, grade }) }, 20000);

// The sign-in popup asks: child's name, parent's email, enrolled or not (+ the enrollment number if enrolled).
export const validate = ({ name, email, status, enrollmentNo }) => {
  const e = {};
  if (name.trim().length < 2) e.name = "Please enter the child's name";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = "Please enter a valid email";
  if (status !== "enrolled" && status !== "visitor") e.status = "Please choose Enrolled or Not enrolled";
  if (status === "enrolled" && String(enrollmentNo || "").trim().length < 4) e.enrollmentNo = "Please fill the enrollment number";
  return e;
};
