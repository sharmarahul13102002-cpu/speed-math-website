// Everything the Teacher Panel needs to talk to the Bhanzu server.
// A teacher proves who they are with a 6-digit code sent to their e-mail.
// After that, this browser keeps a long random token (no password).

import { API } from "@/lib/gameLead";

const KEY = "bhanzuTeacher";
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const loadTeacher = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s?.token ? s : null;
  } catch {
    return null;
  }
};

export const saveTeacher = (s) => {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* private mode - ignore */ }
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

const auth = (token) => ({ "X-Teacher-Token": token });
const authedJson = (token, method, body) => ({
  method,
  headers: { ...auth(token), "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// panel = "teacher" or "admin"
export const sendTeacherCode = (email, panel) => call("/api/teacher/otp/send", json({ email, panel }), 40000);
export const verifyTeacherCode = (email, panel, code) => call("/api/teacher/otp/verify", json({ email, panel, code }), 30000);
export const signOutTeacher = (token) =>
  call("/api/teacher/logout", { method: "POST", headers: auth(token) }, 15000).catch(() => {});

export const fetchBatches = (token) => call("/api/teacher/batches", { headers: auth(token) }, 30000);

// Remarks
export const fetchRemarks = (token, batchId) => call(`/api/teacher/batches/${batchId}/remarks`, { headers: auth(token) }, 20000);
export const addRemark = (token, batchId, body) => call(`/api/teacher/batches/${batchId}/remarks`, authedJson(token, "POST", body), 20000);
export const deleteRemark = (token, batchId, id) => call(`/api/teacher/batches/${batchId}/remarks/${id}`, { method: "DELETE", headers: auth(token) }, 20000);

// Lesson files
export const fetchFiles = (token, batchId) => call(`/api/teacher/batches/${batchId}/files`, { headers: auth(token) }, 20000);
export const deleteFile = (token, batchId, id) => call(`/api/teacher/batches/${batchId}/files/${id}`, { method: "DELETE", headers: auth(token) }, 20000);

export const uploadFile = (token, batchId, file) =>
  new Promise((resolve, reject) => {
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error("This file is bigger than 10 MB. Please upload a smaller one."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.onload = () => {
      const dataBase64 = String(reader.result || "").split(",")[1] || "";
      call(`/api/teacher/batches/${batchId}/files`, authedJson(token, "POST", { name: file.name, mimeType: file.type, dataBase64 }), 120000)
        .then(resolve)
        .catch(reject);
    };
    reader.readAsDataURL(file);
  });

// The file is sent with the token in a header, so it is fetched here and then saved by the browser
export async function downloadFile(token, batchId, id, name) {
  const res = await fetch(`${API}/api/teacher/batches/${batchId}/files/${id}/download`, { headers: auth(token) });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw Object.assign(new Error(data.message || "Could not download the file"), { status: res.status });
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export const validEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || "").trim());

export const friendlyError = (x) =>
  x.name === "AbortError"
    ? "This is taking longer than usual. Please try again in a few seconds."
    : x.message === "Failed to fetch"
    ? "Could not connect. Please check your internet and try again."
    : x.message || "Something went wrong. Please try again.";