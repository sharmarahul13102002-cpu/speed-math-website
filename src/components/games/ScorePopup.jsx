import { useState } from "react";
import { MEDALS } from "@/lib/leaderboard";
import Champions from "./Champions";

// Shown when an enrolled student finishes a game: points earned, rank this week and any new badge.
export default function ScorePopup({ score, lead, onClose }) {
  const [champs, setChamps] = useState(false);

  const first = (lead?.name || "").trim().split(/\s+/)[0] || "champ";
  const rank = score.rank ?? null;
  const group = score.group || "";
  const medal = rank && rank <= 3 ? MEDALS[rank - 1] : "";

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/65 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-[460px] max-h-[92vh] overflow-y-auto rounded-[26px] border border-[#2b2b57] bg-[#12122b] p-6 text-center text-white shadow-2xl">
        <div className="text-5xl mb-1">🎉</div>
        <h2 className="text-2xl font-bold">Great round, {first}!</h2>

        <div className="mt-2 text-6xl font-extrabold text-[#ffd166]">{score.points}</div>
        <p className="text-[#9fa8ff] text-sm">
          XP out of {score.maxPoints} · {score.detail}
          {score.isBest ? " · your best this week" : ""}
        </p>

        {rank ? (
          <div className="mt-4 rounded-2xl border border-[#a78bfa] bg-gradient-to-r from-[#3b1d7a] to-[#1d1d42] px-4 py-3">
            <div className="font-bold">You are #{rank} this week {medal}</div>
            <div className="text-sm text-[#c4b5fd]">{group ? `Class ${group} · ` : ""}{score.weekTotal} XP in all</div>
          </div>
        ) : null}

        {(score.newBadges || []).map((b) => (
          <div key={b.id} className="mt-3 rounded-2xl bg-gradient-to-r from-[#FFE9A8] to-[#FFD166] px-4 py-3 flex items-center gap-3 text-left text-[#12122b]">
            <span className="text-4xl">{b.icon}</span>
            <div>
              <div className="font-bold">New badge unlocked: {b.title}!</div>
              <div className="text-sm">{b.desc}</div>
            </div>
          </div>
        ))}

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-full bg-[#a78bfa] text-[#12122b] font-bold">Keep playing</button>
          <button type="button" onClick={() => setChamps(true)} className="px-6 py-2.5 rounded-full border border-[#a78bfa] text-[#c4b5fd] font-bold">See leaderboard</button>
        </div>
      </div>

      {champs && <Champions onClose={() => setChamps(false)} initialGroup={group || "1-2"} leadId={lead?.leadId || ""} />}
    </div>
  );
}
