import { useEffect, useState } from "react";
import { fetchLeaderboard, fetchMyProgress } from "@/lib/gameLead";

// Helpers for the weekly leaderboard, badges and the score popup.

export const GROUPS = ["1-2", "3-4", "5-7"];
export const MEDALS = ["🥇", "🥈", "🥉"];
export const BOARD_LABEL = { enrolled: "Enrolled" };

// The games show their result as a sentence ("You got 7 of 10 right.").
// This pulls the numbers out of that sentence so the server can work out the points.
// Returns null when the game gives no points (for example "All 5 wrong").
export function parseRun(id, text, settings) {
  const t = String(text || "");
  const nums = (re) => {
    const m = t.match(re);
    return m ? m.slice(1).map((x) => (x === undefined ? 0 : Number(x))) : null;
  };
  if (id === "flash-anzan" || id === "memory-cascade") {
    const m = nums(/got (\d+) of (\d+) right/);
    return m ? { settings, correct: m[0] } : null;
  }
  if (id === "hangman") {
    const m = nums(/(\d+) of 5 correct/);
    return m ? { settings, correct: m[0] } : null;
  }
  if (id === "hectoc") {
    const m = nums(/Solved (\d+) of (\d+) puzzles in (\d+)s/);
    return m ? { settings, solved: m[0], seconds: m[2] } : null;
  }
  if (id === "kenken") {
    const m = nums(/in (\d+)s with (\d+) errors(?: and (\d+) hints?)?/);
    return m ? { settings, seconds: m[0], errors: m[1], hints: m[2] } : null;
  }
  if (id === "sudoku") {
    const m = nums(/in (\d+)s with (\d+) mistakes/);
    return m ? { settings, seconds: m[0], errors: m[1] } : null;
  }
  if (id === "queens") {
    const m = nums(/in (\d+)s!/);
    return m ? { settings, seconds: m[0] } : null;
  }
  return null;
}

// "2d 5h" / "3h 10m" until the board starts again
export const timeLeft = (iso) => {
  const ms = new Date(iso).getTime() - Date.now();
  if (!Number.isFinite(ms) || ms <= 0) return "soon";
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

const COLORS = ["#F0A93B", "#7F9BD6", "#D9835F", "#6FAAA8", "#A980B5", "#5FAF7A", "#D9697F"];
export const avatarColor = (name = "") => {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return COLORS[h % COLORS.length];
};

// The weekly board (top 10 + my own row)
export function useBoard(board, group, leadId, refreshKey = 0, enabled = true) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  useEffect(() => {
    let off = false;
    if (!enabled) { setState({ data: null, loading: false, error: "" }); return undefined; }
    setState((s) => ({ ...s, loading: true, error: "" }));
    fetchLeaderboard({ board, group, leadId, limit: 10 })
      .then((data) => { if (!off) setState({ data, loading: false, error: "" }); })
      .catch(() => { if (!off) setState({ data: null, loading: false, error: "Could not load the leaderboard. Please try again in a moment." }); });
    return () => { off = true; };
  }, [board, group, leadId, refreshKey, enabled]);
  return state;
}

// My class, my badges and my best scores this week
export function useMyProgress(leadId, refreshKey = 0) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let off = false;
    if (!leadId) { setData(null); return undefined; }
    fetchMyProgress(leadId)
      .then((d) => { if (!off) setData(d); })
      .catch(() => { if (!off) setData(null); });
    return () => { off = true; };
  }, [leadId, refreshKey]);
  return data;
}
