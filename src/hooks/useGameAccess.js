import { useEffect, useState } from "react";
import { FREE_PLAYS } from "@/lib/games";

// Enrolled = signed in to the Student Dashboard as an enrolled student (see studentApi.js).
// The play counts are kept on the server; the gate copies them into "gamePlays" in this browser.
const isEnrolled = () => {
  try {
    const s = JSON.parse(localStorage.getItem("bhanzuStudent"));
    return !!(s?.token && s.enrolled);
  } catch {
    return false;
  }
};
const readPlays = () => {
  try { return JSON.parse(localStorage.getItem("gamePlays") || "{}"); } catch { return {}; }
};

export default function useGameAccess(id) {
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [plays, setPlays] = useState(readPlays);

  // follow sign-in / sign-out of the dashboard
  useEffect(() => {
    const sync = () => { setEnrolled(isEnrolled()); setPlays(readPlays()); };
    window.addEventListener("bhanzu-student", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("bhanzu-student", sync); window.removeEventListener("storage", sync); };
  }, []);

  const leftFor = (gid) => Math.max(0, FREE_PLAYS - (plays[gid] || 0));

  // The server counts the play (GateContext.beforePlay). This only keeps the number on screen up to date.
  const recordPlay = () => {
    const next = { ...plays, [id]: (plays[id] || 0) + 1 };
    setPlays(next);
    try { localStorage.setItem("gamePlays", JSON.stringify(next)); } catch { /* ignore */ }
  };

  return { enrolled, leftFor, left: leftFor(id), recordPlay };
}