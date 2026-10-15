import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { FREE_PLAYS } from "@/lib/games";

// Plays are logged per signed-in account, so logging out or clearing the browser never resets them.
export default function useGameAccess(id) {
  const { user } = useAuth();
  const email = user?.email?.toLowerCase();
  const [enrolled, setEnrolled] = useState(null);
  const [plays, setPlays] = useState({});

  useEffect(() => {
    if (!email) {
      setEnrolled(false);
      setPlays(JSON.parse(localStorage.getItem("gamePlays") || "{}"));
      return;
    }
    base44.entities.Enrollment.count({ email, status: "approved" }).then((n) => setEnrolled(n > 0));
    base44.entities.GamePlayLog.aggregate({ query: { user_email: email }, groupBy: "game_id" })
      .then(({ rows }) => setPlays(Object.fromEntries(rows.map((r) => [r.game_id, r.count]))));
  }, [email]);

  const leftFor = (gid) => Math.max(0, FREE_PLAYS - (plays[gid] || 0));
  const recordPlay = () => {
    const next = { ...plays, [id]: (plays[id] || 0) + 1 };
    setPlays(next);
    if (!email) return localStorage.setItem("gamePlays", JSON.stringify(next));
    return base44.entities.GamePlayLog.create({ user_email: email, game_id: id });
  };

  return { enrolled, leftFor, left: leftFor(id), recordPlay };
}