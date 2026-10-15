// Everything the sign-in / free-plays gate needs to talk to the Bhanzu Games API.
// Plays are counted on the SERVER (by the person's mobile / email), so clearing the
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
    const res = await fetch(API + path, {
      ...options,
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.message || "Something went wrong"), { status: res.status });
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// The server sleeps when nobody uses it. A tiny ping when the site opens wakes it up early.
export const wakeServer = () => { fetch(API + "/").catch(() => {}); };

export const registerLead = (body) => call("/api/games/register", { method: "POST", body: JSON.stringify(body) });
export const fetchPlays = (leadId, ms = 60000) => call(`/api/games/status/${leadId}`, {}, ms);
export const logPlay = (leadId, gameId) => call("/api/games/play", { method: "POST", body: JSON.stringify({ leadId, gameId }) }, 20000);

// "+91 98765 43210" -> "9876543210"
export const cleanMobile = (v) => {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  return d;
};

export const validate = ({ name, email, mobile }) => {
  const e = {};
  if (name.trim().length < 2) e.name = "Please enter your name";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = "Please enter a valid email";
  if (!/^\d{10}$/.test(cleanMobile(mobile))) e.mobile = "Please enter a 10-digit mobile number";
  return e;
};
