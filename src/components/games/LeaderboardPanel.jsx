import { useState } from "react";
import { Link } from "react-router-dom";
import { useGate } from "@/components/gate/GateContext";
import { timeLeft, useBoard, useMyProgress } from "@/lib/leaderboard";
import { BadgeCircle, GroupChips, Podium, RankRow, YouStrip } from "./BoardParts";
import Champions from "./Champions";

const box = "rounded-[24px] bg-[#12122b] p-5 text-white shadow-lg";

// Not enrolled (or not signed in yet): no board, no badges - just an invitation.
function LockedPanel() {
  return (
    <aside className="space-y-4 lg:sticky lg:top-4">
      <div className={`${box} text-center`}>
        <div className="text-4xl mb-1">🏆</div>
        <h2 className="text-xl font-bold mb-1">Weekly leaderboard</h2>
        <p className="text-[14px] text-[#9fa8ff] mb-4">
          The weekly leaderboard and badges are for enrolled students. Enroll to play without a limit, climb the podium and collect badges.
        </p>
        <Link to="/enroll" className="inline-block rounded-full bg-[#a78bfa] px-6 py-2.5 font-bold text-[#12122b] hover:opacity-90">Enroll now</Link>
      </div>
    </aside>
  );
}

// The side panel for an enrolled student: weekly podium and my badges.
function EnrolledPanel({ lead }) {
  const leadId = lead.leadId;
  const me = useMyProgress(leadId);
  const [groupPick, setGroupPick] = useState("");
  const [open, setOpen] = useState(false);
  const group = groupPick || me?.group || "1-2";
  const { data, loading, error } = useBoard("enrolled", group, leadId);

  const top = (data?.top || []).slice(0, 10);
  const rows45 = top.filter((r) => r.rank >= 4).slice(0, 2);
  const badges = me?.badges || [];
  const earned = badges.filter((b) => b.earned).length;

  return (
    <aside className="space-y-4 lg:sticky lg:top-4">
      <div className={box}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-xl font-bold">🏆 Weekly Podium</h2>
          {data?.resetsAt && <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#2b2b57] text-[#9fa8ff]">Resets in {timeLeft(data.resetsAt)}</span>}
        </div>
        <div className="mb-3"><GroupChips group={group} onChange={setGroupPick} /></div>

        {loading && !data ? (
          <p className="text-sm text-[#9fa8ff] py-6 text-center">Loading the board…</p>
        ) : error ? (
          <p className="text-sm text-red-300 py-4">{error}</p>
        ) : top.length === 0 ? (
          <p className="text-sm text-[#9fa8ff] py-6 text-center">No scores on this board yet. Be the first this week!</p>
        ) : (
          <>
            <Podium top={top} maxBar={150} />
            {rows45.length > 0 && <ol className="mt-2 space-y-2">{rows45.map((r) => <RankRow key={`${r.rank}-${r.name}`} r={r} />)}</ol>}
          </>
        )}

        <div className="mt-3"><YouStrip me={data?.me} top={top} signedIn /></div>
        <p className="text-[11.5px] text-[#9fa8ff] mt-2">XP = your best score in each game this week, added up. Harder settings can earn more.</p>

        <button type="button" onClick={() => setOpen(true)} className="mt-3 w-full px-4 py-2.5 rounded-full border border-[#a78bfa] text-[#c4b5fd] font-bold hover:bg-[#a78bfa] hover:text-[#12122b] transition">
          See full leaderboard
        </button>
      </div>

      <div className={box}>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-xl font-bold">🎖️ My badges</h2>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2b2b57] text-[#9fa8ff]">{earned} of {badges.length || 6}</span>
        </div>
        {badges.length === 0 ? (
          <p className="text-sm text-[#9fa8ff]">Finish a game to start collecting badges.</p>
        ) : (
          <div className="flex flex-wrap gap-x-1 gap-y-3">{badges.map((b) => <BadgeCircle key={b.id} b={b} size={50} />)}</div>
        )}
      </div>

      {open && <Champions onClose={() => setOpen(false)} initialGroup={group} leadId={leadId} />}
    </aside>
  );
}

export default function LeaderboardPanel() {
  const { lead } = useGate();
  if (!lead?.enrolled) return <LockedPanel />;
  return <EnrolledPanel lead={lead} />;
}
