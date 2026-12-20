import { useState } from "react";
import { card } from "@/components/site/ModCard";
import CertificateModal from "@/components/activity/CertificateView";

const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const statusStyle = { present: "bg-[#dff3e9] text-[#1c7a52]", absent: "bg-[#fde4dc] text-[#b8481c]", upcoming: "bg-secondary text-muted-foreground" };

/* BEFORE 45% ➜ AFTER 80%  (+35 points), on one horizontal line */
export function BeforeAfter({ before, after }) {
  if (after == null) return <p className="text-sm text-muted-foreground">Module quiz score will appear here once it is added.</p>;
  if (before == null) return <p className="text-sm font-bold">Module quiz score: {after}%</p>;
  const d = after - before;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <span className="px-3 py-1 rounded-full bg-secondary">BEFORE {before}%</span>
        <span className="text-primary text-lg">➜</span>
        <span className="px-3 py-1 rounded-full bg-primary text-white">AFTER {after}%</span>
        <span className={`px-3 py-1 rounded-full ${d >= 0 ? "bg-[#dff3e9] text-[#1c7a52]" : "bg-[#fde4dc] text-[#b8481c]"}`}>{d >= 0 ? "+" : ""}{d} points</span>
      </div>
      <div className="relative h-3 rounded-full bg-secondary mt-3 overflow-hidden">
        <div className="absolute inset-y-0 left-0 rounded-full bg-primary/90" style={{ width: `${Math.max(0, Math.min(100, after))}%` }} />
        <div className="absolute inset-y-0 left-0 rounded-full bg-[#F5B820]" style={{ width: `${Math.max(0, Math.min(100, before))}%` }} />
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground mt-1"><span>0%</span><span>100%</span></div>
    </div>
  );
}

function Child({ c }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-5">
      <div className={card}>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h2 className="text-2xl font-bold mr-auto">{c.name}</h2>
          <span className="text-sm font-bold px-3 py-1 rounded-full bg-secondary">Class {c.classGroup}</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="rounded-2xl bg-secondary/70 p-4"><div className="text-3xl font-bold">{c.attendancePercent}%</div><div className="text-[13px] text-muted-foreground">Attendance</div></div>
          <div className="rounded-2xl bg-secondary/70 p-4"><div className="text-3xl font-bold">{c.attended}/{c.held}</div><div className="text-[13px] text-muted-foreground">Classes attended</div></div>
          <div className="rounded-2xl bg-secondary/70 p-4"><div className="text-3xl font-bold">🔥 {c.streak.current}</div><div className="text-[13px] text-muted-foreground">Day streak (best {c.streak.best})</div></div>
          <div className="rounded-2xl bg-secondary/70 p-4"><div className="text-3xl font-bold">🎓 {c.certificates.length}</div><div className="text-[13px] text-muted-foreground">Certificates</div></div>
        </div>
      </div>

      <div className={card}>
        <h3 className="text-xl font-bold mb-3">📈 Progress by module</h3>
        {c.modules.length === 0 ? (
          <p className="text-muted-foreground">The first module has not started yet.</p>
        ) : (
          <div className="space-y-5">
            {c.modules.map((m) => (
              <div key={m.module.num} className="rounded-2xl border-2 border-border p-4">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <b className="mr-auto">{m.module.tag} · {m.module.name}</b>
                  <span className="text-[13px] text-muted-foreground">{m.attendance.present} of {m.attendance.held} classes attended</span>
                </div>
                <BeforeAfter before={m.before} after={m.after} />
              </div>
            ))}
          </div>
        )}
      </div>

      {c.recent.length > 0 && (
        <div className={card}>
          <h3 className="text-xl font-bold mb-3">🗓️ Recent classes</h3>
          <div className="divide-y divide-border">
            {c.recent.map((r) => (
              <div key={r.n} className="flex items-center gap-3 py-2.5 text-[14px]">
                <span className="w-16 text-muted-foreground">{fmtDate(r.date)}</span>
                <span className="mr-auto">Class {r.n}: {r.topic}</span>
                {r.status === "absent" && r.minutes > 0 && r.tooShort && <span className="text-[12px] text-muted-foreground">{r.minutes} min</span>}
                <span className={`text-[12.5px] font-bold px-2.5 py-0.5 rounded-full ${statusStyle[r.status] || statusStyle.upcoming}`}>{r.status === "present" ? "Present" : r.status === "absent" ? "Absent" : r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {c.certificates.length > 0 && (
        <div className={card}>
          <h3 className="text-xl font-bold mb-3">🎓 Certificates earned</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {c.certificates.map((x) => (
              <div key={x.id} className="rounded-2xl border-2 border-highlight bg-highlight/40 p-4 flex items-center gap-3">
                <div className="text-3xl">{x.kind === "streak" ? "🔥" : x.kind === "course" ? "🎓" : "🏆"}</div>
                <div className="mr-auto font-bold">{x.title}</div>
                <button onClick={() => setOpen(x)} className="px-4 py-2 rounded-full bg-primary text-white font-bold text-sm">View</button>
              </div>
            ))}
          </div>
        </div>
      )}
      {open && <CertificateModal cert={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export default function ParentDashboard({ kids }) {
  return (
    <div className="space-y-10">
      {kids.map((c) => <Child key={c.id} c={c} />)}
    </div>
  );
}