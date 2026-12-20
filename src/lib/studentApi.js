// Everything the "My activity" page needs to talk to the Bhanzu server.
// The student proves who they are with a 6-digit code sent to their e-mail.
// After that, this browser keeps a long random token (no password, no phone number).

import { API } from "@/lib/gameLead";

const KEY = "bhanzuStudent";

export const loadStudent = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s?.token ? s : null;
  } catch {
    return null;
  }
};

export const saveStudent = (s) => {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* private mode - ignore */ }
  // tell the navbar and footer (same tab) that the student changed
  try { window.dispatchEvent(new Event("bhanzu-student")); } catch { /* ignore */ }
};

async function call(path, options = {}, ms = 60000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(API + path, { ...options, signal: ctrl.signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.message || "Something went wrong"), { status: res.status });
    return data;
  } finally {
    clearTimeout(timer);
  }
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// Sign-in = child's name + enrollment number + e-mail (student's e-mail for a student, parent's e-mail for a parent)
export const sendCode = (name, email, enrollmentNo) => call("/api/student/otp/send", json({ name, email, enrollmentNo }));
export const verifyCode = (email, enrollmentNo, code) => call("/api/student/otp/verify", json({ email, enrollmentNo, code }));
// The Enroll form saves here (the same TeCH database the admin panel reads)
export const enrollStudent = (payload) => call("/api/student/enroll", json(payload), 30000);
export const fetchActivity = (token) => call("/api/student/activity", { headers: { "X-Student-Token": token } });
const authed = (token) => ({ method: "POST", headers: { "X-Student-Token": token } });
export const joinClass = (token, id) => call(`/api/student/class/${id}/join`, authed(token), 20000);
export const pingClass = (token, id) => call(`/api/student/class/${id}/ping`, authed(token), 15000);
export const markPresent = (token, id) => call(`/api/student/class/${id}/present`, authed(token), 20000);
export const signOutServer = (token) =>
  call("/api/student/logout", { method: "POST", headers: { "X-Student-Token": token } }, 15000).catch(() => {});

// Same wording rules as the games sign-in form
export const validateDetails = ({ name, email, enrollmentNo }) => {
  const e = {};
  if (name.trim().length < 2) e.name = "Please enter the child's name";
  if (!/\d/.test(enrollmentNo || "")) e.enrollmentNo = "Please enter the enrollment number, like SM-271026-000001";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = "Please enter a valid email";
  return e;
};

export const friendlyError = (x) =>
  x.name === "AbortError"
    ? "This is taking longer than usual. Please try again in a few seconds."
    : x.message === "Failed to fetch"
    ? "Could not connect. Please check your internet and try again."
    : x.message || "Something went wrong. Please try again.";

// Worksheets (the answers never leave the server)
export const fetchWorksheets = (token) => call("/api/student/worksheets", { headers: { "X-Student-Token": token } }, 20000);
export const fetchWorksheet = (token, id) => call(`/api/student/worksheets/${id}`, { headers: { "X-Student-Token": token } }, 20000);
export const submitWorksheet = (token, id, answers, explanations) =>
  call(`/api/student/worksheets/${id}/submit`, {
    method: "POST",
    headers: { "X-Student-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ answers, explanations }),
  }, 30000);