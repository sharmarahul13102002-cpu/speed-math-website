import { useState } from "react";
import { card } from "@/components/site/ModCard";
import CertificateModal from "@/components/activity/CertificateView";

const dot = {
  done: "bg-[#F5B820] text-navy",
  frozen: "bg-[#BFE3FF] text-navy",
  today: "bg-white border-2 border-[#F5B820] text-white",
  missed: "bg-white/15 text-white/60",
  future: "bg-white/10 text-white/40",
};

/* ---------- Streak + streak badges ---------- */
export function StreakCard({ s }) {
  if (!s) return null;
  const earned = s.badges.filter((b) => b.on).length;
  return (
    <div className="rounded-3xl p-6 bg-navy text-white">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-bold mr-auto">🔥 {s.current}-day streak</h2>
        <span className="text-sm opacity-80">Best: {s.best} days</span>
      </div>
      <div className="flex justify-between mt-4 mb-3 max-w-md">
        {s.week.map((w, i) => (
          <div key={i} className="text-center">
            <div className="text-xs opacity-70 mb-1">{w.label}</div>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${dot[w.status]}`}>
              {w.status === "done" ? "✓" : w.status === "frozen" ? "❄" : ""}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm mb-1">
        {s.doneToday ? "Great! Today counts. " : "Join a class, do a worksheet or play a game today to keep your streak. "}
        {s.next ? `${s.next.left} more ${s.next.left === 1 ? "day" : "days"} to the ${s.next.days}-day ${s.next.name} badge${s.next.certificate ? " and a certificate" : ""}.` : "You have collected every streak badge!"}
      </p>
      <p className="text-sm opacity-80 mb-4">❄️ {s.freezes} streak {s.freezes === 1 ? "freeze" : "freezes"} ready. A freeze saves your streak if you miss a day.</p>
      <div className="font-bold mb-2">Streak badges · {earned} of {s.badges.length}</div>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {s.badges.map((b) => (
          <div key={b.name} className={`rounded-2xl p-3 text-center bg-white/10 ${b.on ? "" : "opacity-40"}`}>
            <div className={`text-3xl ${b.on ? "" : "grayscale"}`}>{b.icon}</div>
            <div className="text-[12px] font-bold mt-1 leading-tight">{b.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- My certificates ---------- */
export function CertificatesCard({ list }) {
  const [open, setOpen] = useState(null);
  return (
    <div className={card}>
      <h2 className="text-xl font-bold mb-1">🎓 My certificates</h2>
      {!list?.length ? (
        <p className="text-muted-foreground">Finish a module (all classes, worksheets and activities) or reach a 30-day streak to earn your first certificate. Finish all 5 modules for the big Foundation certificate!</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 mt-3">
          {list.map((c) => (
            <div key={c.id} className="rounded-2xl border-2 border-highlight bg-highlight/40 p-4 flex items-center gap-3">
              <div className="text-4xl">{c.kind === "streak" ? "🔥" : c.kind === "course" ? "🎓" : "🏆"}</div>
              <div className="mr-auto">
                <div className="font-bold">{c.title}</div>
                <div className="text-[12.5px] text-muted-foreground">{new Date(c.issuedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
              </div>
              <button onClick={() => setOpen(c)} className="px-4 py-2 rounded-full bg-primary text-white font-bold text-sm">View</button>
            </div>
          ))}
        </div>
      )}
      {open && <CertificateModal cert={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
