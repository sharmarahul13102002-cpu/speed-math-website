import { useEffect, useState } from "react";
import { timeLeft, useBoard, useMyProgress } from "@/lib/leaderboard";
import { BadgeCircle, GroupChips, Podium, RankRow, YouStrip } from "./BoardParts";

// The full "This week's champions" page (dark): podium, ranks 4-10, my rank and my badges.
// It opens on top of the Games page. Only enrolled students can get here.
export default function Champions({ onClose, initialGroup = "1-2", leadId = "" }) {
  const [group, setGroup] = useState(initialGroup);
  const { data, loading, error } = useBoard("enrolled", group, leadId);
  const me = useMyProgress(leadId);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const top = data?.top || [];
  const rest = top.filter((r) => r.rank >= 4).slice(0, 7);
  const badges = me?.badges || [];
  const earned = badges.filter((b) => b.earned).length;

  return (
    <div className="fixed inset-0 z-[1100] overflow-y-auto bg-[#0d0d22] text-white">
      <div className="max-w-[900px] mx-auto px-5 py-6">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h1 className="text-3xl font-bold mr-auto">⚡ This week's champions</h1>
          {data?.resetsAt && <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-[#2b2b57] text-[#9fa8ff]">Resets in {timeLeft(data.resetsAt)}</span>}
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-full bg-[#a78bfa] text-[#12122b] font-bold">Close</button>
        </div>

        <div className="mb-5"><GroupChips group={group} onChange={setGroup} /></div>

        {loading && !data ? (
          <p className="text-center text-[#9fa8ff] py-16">Loading the board…</p>
        ) : error ? (
          <p className="text-center text-red-300 py-16">{error}</p>
        ) : top.length === 0 ? (
          <div className="rounded-[22px] border border-[#2b2b57] bg-[#1d1d42] p-10 text-center">
            <div className="text-5xl mb-2">🎮</div>
            <h2 className="text-xl font-bold mb-1">No scores on this board yet</h2>
            <p className="text-[#9fa8ff]">Finish a game this week and your name will be the first one here.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-[1.1fr_1fr] items-start">
            <Podium top={top} maxBar={230} />
            <ol className="space-y-2">
              {rest.length === 0 ? <li className="py-6 text-center text-[#9fa8ff]">Ranks 4 to 10 will show here.</li> : rest.map((r) => <RankRow key={`${r.rank}-${r.name}`} r={r} />)}
            </ol>
          </div>
        )}

        <div className="mt-5"><YouStrip me={data?.me} top={top} signedIn={!!leadId} /></div>

        {leadId && badges.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-bold mb-3">🎖️ My badges <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2b2b57] text-[#9fa8ff] align-middle">{earned} of {badges.length}</span></h2>
            <div className="rounded-[22px] border border-[#2b2b57] bg-[#1d1d42] p-5 flex flex-wrap gap-x-2 gap-y-4">
              {badges.map((b) => <BadgeCircle key={b.id} b={b} size={60} />)}
            </div>
          </div>
        )}

        <p className="text-[12.5px] text-[#9fa8ff] mt-5 pb-6">
          XP = your best score in each game this week, added up. Names show first name and the first letter of the surname. The board starts again every Monday.
        </p>
      </div>
    </div>
  );
}
