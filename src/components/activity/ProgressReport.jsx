import { useState } from "react";
import Btn from "@/components/site/Btn";

const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

function Ring({ percent }) {
  const r = 52, C = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 130 130" className="w-[130px] h-[130px] shrink-0" role="img" aria-label={`Attendance ${percent}%`}>
      <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="12" />
      <circle cx="65" cy="65" r={r} fill="none" stroke="white" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${(percent / 100) * C} ${C}`} transform="rotate(-90 65 65)" />
      <text x="65" y="64" textAnchor="middle" fontSize="30" fontWeight="700" fill="white">{percent}%</text>
      <text x="65" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="white" opacity="0.9">attendance</text>
    </svg>
  );
}

function Report({ data, onClose }) {
  const c = data.classes;
  const earned = (c.badges || []).filter((b) => b.on);
  const mins = c.sessions.filter((s) => s.minutes).map((s) => s.minutes);
  const avg = mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : null;
  const doneMods = c.modules.filter((m) => m.done === m.total).length;
  const now = c.modules.find((m) => m.done < m.total);
  const missed = c.heldSessions - c.attended;
  const tiles = [
    ["✅", c.attended, "Classes attended", "bg-brand-green/10 text-brand-green"],
    ["❌", missed, "Classes missed", "bg-destructive/10 text-destructive"],
    ["⏱️", avg ? `${avg} min` : "–", "Avg time in class", "bg-secondary text-navy"],
    ["🧩", `${doneMods}/${c.modules.length}`, "Modules finished", "bg-highlight/60 text-navy"],
  ];
  return (
    <div className="fixed inset-0 z-50 bg-navy/70 backdrop-blur-sm overflow-y-auto p-4">
      <div className="max-w-[860px] mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="relative bg-gradient-to-br from-primary to-[hsl(12_80%_45%)] text-white px-8 py-7">
            <button type="button" onClick={onClose} aria-label="Close report" className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-lg font-bold">✕</button>
            <div className="flex flex-wrap items-center gap-6">
              <div className="mr-auto min-w-[240px]">
                <p className="text-[12px] font-bold tracking-widest opacity-90">BHANZU · SPEED MATH</p>
                <h2 className="text-4xl font-bold leading-tight mt-1">Progress Report</h2>
                <p className="mt-3 text-xl font-bold">{data.name}</p>
                <p className="opacity-90">Grade {c.program.group} · {c.program.stage} · {fmtDate(new Date())}</p>
                {c.sample && <span className="inline-block mt-3 text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white/90 text-navy">Sample data</span>}
              </div>
              <Ring percent={c.attendancePercent} />
            </div>
          </div>

          <div className="p-8 pt-6">
            <div className="grid grid-cols-4 gap-3">
              {tiles.map(([ic, v, l, cls]) => (
                <div key={l} className={`rounded-2xl p-4 ${cls}`}>
                  <div className="text-xl">{ic}</div>
                  <div className="text-3xl font-bold leading-tight mt-1">{v}</div>
                  <div className="text-[12.5px] font-bold text-muted-foreground">{l}</div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <div className="flex items-baseline gap-2 mb-3">
                <h3 className="text-lg font-bold mr-auto">Module progress</h3>
                {now && <span className="text-sm text-muted-foreground">Now learning <b className="text-foreground">{now.name}</b></span>}
              </div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                {c.modules.map((m) => {
                  const full = m.done === m.total;
                  return (
                    <div key={m.num}>
                      <div className="flex justify-between text-sm font-bold mb-1">
                        <span>{full ? "✓ " : ""}{m.name}</span>
                        <span className="text-muted-foreground">{m.done}/{m.total}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                        <div className={`h-full rounded-full ${full ? "bg-brand-green" : "bg-primary"}`} style={{ width: `${(m.done / m.total) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mt-7">
              {c.growth && (
                <div>
                  <h3 className="text-lg font-bold mb-3">Module quiz scores</h3>
                  <div className="space-y-3">
                    {c.growth.scores.map((s) => (
                      <div key={s.name} className="grid grid-cols-[110px_1fr_44px] items-center gap-3 text-sm">
                        <span className="font-bold">{s.name}</span>
                        <div className="h-2.5 rounded-full bg-secondary overflow-hidden"><div className="h-full rounded-full bg-navy" style={{ width: `${s.percent}%` }} /></div>
                        <span className="font-bold text-right">{s.percent}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold mb-3">Badges earned <span className="text-muted-foreground font-medium">({earned.length} of {c.badges.length})</span></h3>
                <div className="flex flex-wrap gap-2">
                  {earned.map((b) => (
                    <span key={b.name} className="text-[13px] font-bold px-3 py-1.5 rounded-full bg-highlight/60">{b.icon} {b.name}</span>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-[12px] text-muted-foreground mt-7 pt-4 border-t-2 border-border text-center">bhanzu.com · Created from your Student Dashboard</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProgressReportCard({ data, card }) {
  const [open, setOpen] = useState(false);
  const ready = !!data?.classes;
  return (
    <div className={card}>
      <h2 className="text-xl font-bold mb-2">📄 Progress report</h2>
      <p className="text-muted-foreground mb-3">A one-page summary of your attendance, modules, quiz scores and badges.</p>
      <Btn variant="orange" disabled={!ready} onClick={() => setOpen(true)}>View my report</Btn>
      {open && ready && <Report data={data} onClose={() => setOpen(false)} />}
    </div>
  );
}